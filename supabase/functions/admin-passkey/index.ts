// Supabase Edge Function: admin-passkey
// WebAuthn (passkey / fingerprint) sign-in for the portfolio administrator.
// No dependencies. Uses only fetch + WebCrypto. The service-role key is injected by Supabase
// (SUPABASE_SERVICE_ROLE_KEY) and never leaves this function.
// Deploy with "Verify JWT" OFF: this function does its own checks (user JWT is validated through
// Supabase Auth for enrollment, and every sign-in is checked against a one-time challenge + signature).

declare const Deno: any;
declare const process: any;
const env = (k: string): string | undefined => (typeof Deno !== "undefined" ? Deno.env.get(k) : process.env[k]);
const RP_ID = () => env("PK_RP_ID") || "mkelwayzy.vercel.app";
const ORIGINS = () => (env("PK_ORIGINS") || "https://mkelwayzy.vercel.app").split(",");
const RP_NAME = "Mostafa Khaled Portfolio";
const TTL_MS = 5 * 60 * 1000;
const MAX_PASSKEYS = 5;
const te = new TextEncoder();

/* ---------- helpers ---------- */
const b64u = (buf: ArrayBuffer | Uint8Array): string => {
  const u = buf instanceof Uint8Array ? buf : new Uint8Array(buf);
  let s = ""; for (let i = 0; i < u.length; i++) s += String.fromCharCode(u[i]);
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
};
const unb64u = (s: string): Uint8Array => {
  const t = s.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((s.length + 3) % 4);
  const bin = atob(t); const u = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
  return u;
};
const sha256 = async (d: Uint8Array | string): Promise<Uint8Array> => new Uint8Array(await crypto.subtle.digest("SHA-256", typeof d === "string" ? te.encode(d) : d));
const eq = (a: Uint8Array, b: Uint8Array) => { if (a.length !== b.length) return false; let r = 0; for (let i = 0; i < a.length; i++) r |= a[i] ^ b[i]; return r === 0; };
const randomChallenge = () => b64u(crypto.getRandomValues(new Uint8Array(32)));
class Fail extends Error { status: number; constructor(m: string, s = 401) { super(m); this.status = s; } }

/* ---------- minimal CBOR (enough for WebAuthn) ---------- */
function cbor(buf: Uint8Array, off = 0): [any, number] {
  const ib = buf[off++], mt = ib >> 5, ai = ib & 31;
  let n: number;
  if (ai < 24) n = ai;
  else if (ai === 24) n = buf[off++];
  else if (ai === 25) { n = (buf[off] << 8) | buf[off + 1]; off += 2; }
  else if (ai === 26) { n = ((buf[off] << 24) | (buf[off + 1] << 16) | (buf[off + 2] << 8) | buf[off + 3]) >>> 0; off += 4; }
  else throw new Fail("cbor");
  if (mt === 0) return [n, off];
  if (mt === 1) return [-1 - n, off];
  if (mt === 2) return [buf.slice(off, off + n), off + n];
  if (mt === 3) return [new TextDecoder().decode(buf.slice(off, off + n)), off + n];
  if (mt === 4) { const a: any[] = []; for (let i = 0; i < n; i++) { const [v, o] = cbor(buf, off); a.push(v); off = o; } return [a, off]; }
  if (mt === 5) { const m = new Map(); for (let i = 0; i < n; i++) { const [k, o1] = cbor(buf, off); const [v, o2] = cbor(buf, o1); m.set(k, v); off = o2; } return [m, off]; }
  throw new Fail("cbor");
}

/* ---------- WebAuthn parsing and checks ---------- */
function parseAuthData(ad: Uint8Array) {
  if (ad.length < 37) throw new Fail("authdata");
  const flags = ad[32];
  const counter = ((ad[33] << 24) | (ad[34] << 16) | (ad[35] << 8) | ad[36]) >>> 0;
  return { rpIdHash: ad.slice(0, 32), flags, up: !!(flags & 1), uv: !!(flags & 4), at: !!(flags & 64), counter, rest: ad.slice(37) };
}
function checkClient(cd: Uint8Array, type: string) {
  let c: any; try { c = JSON.parse(new TextDecoder().decode(cd)); } catch { throw new Fail("client"); }
  if (c.type !== type || typeof c.challenge !== "string") throw new Fail("client");
  if (!ORIGINS().includes(c.origin)) throw new Fail("origin");
  if (c.crossOrigin === true) throw new Fail("cross");
  return c;
}
async function checkRp(h: Uint8Array) { if (!eq(h, await sha256(RP_ID()))) throw new Fail("rp"); }
function coseToJwk(m: Map<number, any>) {
  const kty = m.get(1), alg = m.get(3);
  if (kty === 2 && alg === -7 && m.get(-1) === 1) return { alg: -7, jwk: { kty: "EC", crv: "P-256", x: b64u(m.get(-2)), y: b64u(m.get(-3)) } };
  if (kty === 3 && alg === -257) return { alg: -257, jwk: { kty: "RSA", n: b64u(m.get(-1)), e: b64u(m.get(-2)), alg: "RS256", ext: true } };
  throw new Fail("alg");
}
function derToRaw(sig: Uint8Array): Uint8Array {
  if (sig[0] !== 0x30) throw new Fail("sig");
  let o = 2; if (sig[1] & 0x80) o = 2 + (sig[1] & 0x7f);
  const rd = () => { if (sig[o++] !== 2) throw new Fail("sig"); let l = sig[o++]; let v = sig.slice(o, o + l); o += l; while (v.length > 32 && v[0] === 0) v = v.slice(1); const out = new Uint8Array(32); if (v.length > 32) throw new Fail("sig"); out.set(v, 32 - v.length); return out; };
  const r = rd(), s = rd(); const out = new Uint8Array(64); out.set(r, 0); out.set(s, 32); return out;
}

/* ---------- Supabase access (service role, fetch only) ---------- */
const SB = () => env("SUPABASE_URL")!;
const KEY = () => env("SUPABASE_SERVICE_ROLE_KEY")!;
async function rest(method: string, path: string, body?: any, prefer?: string) {
  const r = await fetch(`${SB()}/rest/v1/${path}`, { method, headers: { apikey: KEY(), Authorization: `Bearer ${KEY()}`, "Content-Type": "application/json", ...(prefer ? { Prefer: prefer } : {}) }, body: body === undefined ? undefined : JSON.stringify(body) });
  if (!r.ok) throw new Fail("db", 500);
  const t = await r.text(); return t ? JSON.parse(t) : null;
}
const q = (v: string) => encodeURIComponent(v);
async function userFromJwt(req: Request) {
  const a = req.headers.get("authorization") || ""; const jwt = a.replace(/^Bearer\s+/i, "");
  if (!jwt) throw new Fail("auth");
  const r = await fetch(`${SB()}/auth/v1/user`, { headers: { apikey: KEY(), Authorization: `Bearer ${jwt}` } });
  if (!r.ok) throw new Fail("auth");
  const u = await r.json(); if (!u || !u.id || !u.email) throw new Fail("auth");
  if (!(await isAdmin(u.id))) throw new Fail("forbidden", 403);
  return u;
}
async function isAdmin(uid: string) { const rows = await rest("GET", `portfolio_admins?user_id=eq.${q(uid)}&select=user_id`); return Array.isArray(rows) && rows.length === 1; }
async function newChallenge(kind: string, userId: string | null) {
  const nowIso = new Date().toISOString();
  await rest("DELETE", `admin_passkey_challenges?expires_at=lt.${q(nowIso)}`);
  const live = await rest("GET", `admin_passkey_challenges?select=challenge&limit=300`);
  if (Array.isArray(live) && live.length >= 300) throw new Fail("busy", 429);
  const challenge = randomChallenge();
  await rest("POST", "admin_passkey_challenges", { challenge, kind, user_id: userId, expires_at: new Date(Date.now() + TTL_MS).toISOString() });
  return challenge;
}
async function consumeChallenge(challenge: string, kind: string) {
  const rows = await rest("DELETE", `admin_passkey_challenges?challenge=eq.${q(challenge)}&kind=eq.${kind}&expires_at=gt.${q(new Date().toISOString())}`, undefined, "return=representation");
  if (!Array.isArray(rows) || rows.length !== 1) throw new Fail("challenge");
  return rows[0];
}

/* ---------- actions ---------- */
async function regOptions(req: Request) {
  const u = await userFromJwt(req);
  const existing = await rest("GET", `admin_passkeys?user_id=eq.${q(u.id)}&select=credential_id`);
  if (existing.length >= MAX_PASSKEYS) throw new Fail("limit", 400);
  const challenge = await newChallenge("reg", u.id);
  return {
    challenge, rp: { id: RP_ID(), name: RP_NAME }, user: { id: b64u(te.encode(u.id)), name: u.email, displayName: u.email },
    pubKeyCredParams: [{ type: "public-key", alg: -7 }, { type: "public-key", alg: -257 }], timeout: 60000, attestation: "none",
    excludeCredentials: existing.map((c: any) => ({ type: "public-key", id: c.credential_id })),
    authenticatorSelection: { authenticatorAttachment: "platform", residentKey: "required", requireResidentKey: true, userVerification: "required" },
  };
}
async function regVerify(req: Request, body: any) {
  const u = await userFromJwt(req);
  const cr = body.credential; if (!cr || !cr.response) throw new Fail("bad", 400);
  const cd = unb64u(cr.response.clientDataJSON);
  const c = checkClient(cd, "webauthn.create");
  const ch = await consumeChallenge(c.challenge, "reg");
  if (ch.user_id !== u.id) throw new Fail("challenge");
  const [att] = cbor(unb64u(cr.response.attestationObject));
  if (!(att instanceof Map) || att.get("fmt") !== "none") throw new Fail("fmt");
  const ad = parseAuthData(att.get("authData"));
  await checkRp(ad.rpIdHash);
  if (!ad.up || !ad.uv || !ad.at) throw new Fail("flags");
  const r = ad.rest; if (r.length < 18) throw new Fail("att");
  const idLen = (r[16] << 8) | r[17]; const credId = r.slice(18, 18 + idLen);
  if (idLen < 16 || idLen > 1023) throw new Fail("att");
  if (b64u(credId) !== cr.id) throw new Fail("id");
  const [cose] = cbor(r, 18 + idLen); if (!(cose instanceof Map)) throw new Fail("cose");
  const { alg, jwk } = coseToJwk(cose);
  const label = String(body.label || "").slice(0, 60);
  await rest("POST", "admin_passkeys", { credential_id: cr.id, user_id: u.id, public_key: JSON.stringify(jwk), alg, counter: ad.counter, transports: Array.isArray(cr.response.transports) ? cr.response.transports.slice(0, 6) : null, label });
  return { ok: true };
}
async function authOptions() {
  const challenge = await newChallenge("auth", null);
  return { challenge, rpId: RP_ID(), timeout: 60000, userVerification: "required", allowCredentials: [] };
}
async function authVerify(body: any) {
  const cr = body.credential; if (!cr || !cr.response || typeof cr.id !== "string") throw new Fail("bad", 400);
  const cd = unb64u(cr.response.clientDataJSON);
  const c = checkClient(cd, "webauthn.get");
  await consumeChallenge(c.challenge, "auth");
  const rows = await rest("GET", `admin_passkeys?credential_id=eq.${q(cr.id)}&select=*`);
  if (!Array.isArray(rows) || rows.length !== 1) throw new Fail("cred");
  const k = rows[0];
  const adBytes = unb64u(cr.response.authenticatorData);
  const ad = parseAuthData(adBytes);
  await checkRp(ad.rpIdHash);
  if (!ad.up || !ad.uv) throw new Fail("flags");
  const data = new Uint8Array(adBytes.length + 32); data.set(adBytes, 0); data.set(await sha256(cd), adBytes.length);
  const sig = unb64u(cr.response.signature); const jwk = JSON.parse(k.public_key);
  let ok = false;
  if (k.alg === -7) { const key = await crypto.subtle.importKey("jwk", jwk, { name: "ECDSA", namedCurve: "P-256" }, false, ["verify"]); ok = await crypto.subtle.verify({ name: "ECDSA", hash: "SHA-256" }, key, derToRaw(sig), data); }
  else if (k.alg === -257) { const key = await crypto.subtle.importKey("jwk", jwk, { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["verify"]); ok = await crypto.subtle.verify("RSASSA-PKCS1-v1_5", key, sig, data); }
  if (!ok) throw new Fail("sig");
  const stored = Number(k.counter);
  if ((ad.counter !== 0 || stored !== 0) && ad.counter <= stored) throw new Fail("counter");
  if (!(await isAdmin(k.user_id))) throw new Fail("forbidden", 403);
  const ur = await fetch(`${SB()}/auth/v1/admin/users/${q(k.user_id)}`, { headers: { apikey: KEY(), Authorization: `Bearer ${KEY()}` } });
  if (!ur.ok) throw new Fail("user"); const user = await ur.json(); if (!user.email) throw new Fail("user");
  await rest("PATCH", `admin_passkeys?credential_id=eq.${q(cr.id)}`, { counter: ad.counter, last_used_at: new Date().toISOString() });
  const lr = await fetch(`${SB()}/auth/v1/admin/generate_link`, { method: "POST", headers: { apikey: KEY(), Authorization: `Bearer ${KEY()}`, "Content-Type": "application/json" }, body: JSON.stringify({ type: "magiclink", email: user.email }) });
  if (!lr.ok) throw new Fail("link", 500); const link = await lr.json(); if (!link.hashed_token) throw new Fail("link", 500);
  return { token_hash: link.hashed_token };
}
async function list(req: Request) {
  const u = await userFromJwt(req);
  const rows = await rest("GET", `admin_passkeys?user_id=eq.${q(u.id)}&select=credential_id,label,created_at,last_used_at&order=created_at.asc`);
  return { passkeys: rows };
}
async function remove(req: Request, body: any) {
  const u = await userFromJwt(req);
  if (typeof body.id !== "string") throw new Fail("bad", 400);
  await rest("DELETE", `admin_passkeys?credential_id=eq.${q(body.id)}&user_id=eq.${q(u.id)}`);
  return { ok: true };
}

/* ---------- HTTP ---------- */
export async function handler(req: Request): Promise<Response> {
  const origin = req.headers.get("origin") || "";
  const cors: Record<string, string> = ORIGINS().includes(origin) ? { "Access-Control-Allow-Origin": origin, "Vary": "Origin", "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info", "Access-Control-Allow-Methods": "POST, OPTIONS" } : { "Vary": "Origin" };
  const json = (o: any, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { ...cors, "Content-Type": "application/json", "Cache-Control": "no-store" } });
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
  if (req.method !== "POST") return json({ error: "method" }, 405);
  if (!ORIGINS().includes(origin)) return json({ error: "origin" }, 403);
  try {
    const body = await req.json().catch(() => ({}));
    switch (body.action) {
      case "reg-options": return json(await regOptions(req));
      case "reg-verify": return json(await regVerify(req, body));
      case "auth-options": return json(await authOptions());
      case "auth-verify": return json(await authVerify(body));
      case "list": return json(await list(req));
      case "remove": return json(await remove(req, body));
      default: return json({ error: "action" }, 400);
    }
  } catch (e) {
    const s = e instanceof Fail ? e.status : 500;
    return json({ error: s === 500 ? "server" : s === 429 ? "busy" : "verification_failed" }, s);
  }
}
if (typeof Deno !== "undefined" && (Deno as any).serve) (Deno as any).serve(handler);
