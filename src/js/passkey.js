/* Fingerprint (passkey) sign-in for the admin. Verification happens on the server (Supabase Edge Function admin-passkey). */
(function () {
  "use strict";
  var EP = window.__PK_ENDPOINT || "https://anvadgrhanqewgxygisg.supabase.co/functions/v1/admin-passkey";
  var APIKEY = (window.PORTFOLIO_SUPABASE_CONFIG || {}).publishableKey || "";
  var HINT = "mk-pk-hint-v1", CRED = "mk-pk-cred-v1", lastCred = "";
  var L = function (en, ar) { return window.__L ? window.__L(en, ar) : en; };
  var $ = function (id) { return document.getElementById(id); };
  function b64u(buf) { var u = new Uint8Array(buf), s = ""; for (var i = 0; i < u.length; i++) s += String.fromCharCode(u[i]); return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); }
  function unb64u(s) { var t = s.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((s.length + 3) % 4), b = atob(t), u = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u.buffer; }
  function hooks() { return window.__mkAdminHooks; }
  function supported() { return !!(window.PublicKeyCredential && navigator.credentials && navigator.credentials.create && window.isSecureContext); }
  function platformReady() { return supported() && PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable ? PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable().catch(function () { return false; }) : Promise.resolve(false); }
  function call(action, body, jwt) {
    var h = { "Content-Type": "application/json", apikey: APIKEY }; if (jwt) h.Authorization = "Bearer " + jwt;
    return fetch(EP, { method: "POST", headers: h, body: JSON.stringify(Object.assign({ action: action }, body || {})) }).then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { if (!r.ok) { var e = new Error(j.error || "failed"); e.status = r.status; throw e; } return j; }); });
  }
  function token() { var c = hooks() && hooks().client(); return c ? c.auth.getSession().then(function (r) { return r.data && r.data.session ? r.data.session.access_token : null; }) : Promise.resolve(null); }
  function msg(e) {
    if (e && (e.name === "NotAllowedError" || e.name === "AbortError")) return L("Cancelled.", "تم الإلغاء.");
    if (e && e.name === "InvalidStateError") return L("This phone is already registered.", "هذا الهاتف مسجل بالفعل.");
    if (e && e.message === "limit") return L("Maximum number of passkeys reached. Remove one first.", "وصلت للحد الأقصى من البصمات. احذف واحدة أولاً.");
    if (e && (e.status === 404 || e instanceof TypeError)) return L("Fingerprint service is not available yet.", "خدمة البصمة غير متاحة بعد.");
    var d = ""; try { d = [e && e.name, e && e.status, e && e.message].filter(function (x) { return x && x !== "Error"; }).join(" / ").slice(0, 120); } catch (x) {}
    return L("Fingerprint sign-in failed. Use your password.", "فشل الدخول بالبصمة. استخدم كلمة المرور.") + (d ? " [" + d + "]" : "");
  }

  /* ----- sign in ----- */
  function signIn() {
    var errEl = $("adminLoginError"), btn = $("adminPasskeyBtn");
    function fail(t) { if (errEl) { errEl.textContent = t; errEl.classList.remove("hidden"); } }
    if (errEl) errEl.classList.add("hidden");
    btn.disabled = true;
    var H = hooks();
    return (H.client() ? Promise.resolve() : H.init()).then(function () {
      return call("auth-options");
    }).then(function (o) {
      return navigator.credentials.get({ publicKey: { challenge: unb64u(o.challenge), rpId: o.rpId, timeout: o.timeout, userVerification: "required", allowCredentials: (function () { try { var id = localStorage.getItem(CRED); return id ? [{ type: "public-key", id: unb64u(id), transports: ["internal"] }] : []; } catch (e) { return []; } })() } });
    }).then(function (c) {
      if (!c) throw new Error("none");
      var r = c.response;
      return call("auth-verify", { credential: { id: c.id, rawId: b64u(c.rawId), type: c.type, response: { clientDataJSON: b64u(r.clientDataJSON), authenticatorData: b64u(r.authenticatorData), signature: b64u(r.signature), userHandle: r.userHandle ? b64u(r.userHandle) : null } } });
    }).then(function (j) {
      return H.client().auth.verifyOtp({ token_hash: j.token_hash, type: "magiclink" });
    }).then(function (res) {
      if (res.error || !res.data || !res.data.user) throw new Error("otp");
      return H.finish(res.data.user, errEl);
    }).catch(function (e) { fail(msg(e)); }).then(function () { btn.disabled = false; });
  }

  /* ----- enroll and manage (inside the admin, after a normal sign-in) ----- */
  function status(t) { var s = $("pkStatus"); if (s) s.textContent = t || ""; }
  function renderList(rows) {
    var ul = $("pkList"); if (!ul) return; ul.innerHTML = "";
    rows.forEach(function (r) {
      var li = document.createElement("li"); li.className = "flex items-center justify-between gap-3 rounded-2xl border border-white bg-white/70 px-4 py-2 text-xs text-obsidian";
      var sp = document.createElement("span"); sp.textContent = (r.label || L("Passkey", "بصمة")) + " · " + String(r.created_at || "").slice(0, 10);
      var b = document.createElement("button"); b.type = "button"; b.className = "rounded-xl border border-black/15 px-3 py-1.5 font-bold"; b.textContent = L("Remove", "حذف");
      b.onclick = function () { token().then(function (t) { return call("remove", { id: r.credential_id }, t); }).then(refresh).catch(function (e) { status(msg(e)); }); };
      li.appendChild(sp); li.appendChild(b); ul.appendChild(li);
    });
  }
  function texts() {
    var c = $("pkCard"); if (!c) return;
    $("pkTitle").textContent = L("Fingerprint sign-in", "الدخول بالبصمة");
    $("pkHint").textContent = L("Register this phone once. Next time you can sign in with your fingerprint. The password login stays available.", "سجّل هذا الهاتف مرة واحدة، وفي المرة القادمة تدخل ببصمة إصبعك. الدخول بكلمة المرور يبقى متاحاً.");
    $("pkEnable").textContent = L("Enable fingerprint on this phone", "تفعيل البصمة على هذا الهاتف");
  }
  function refresh() {
    var c = $("pkCard"); if (!c || !hooks() || !hooks().isAdmin()) return Promise.resolve();
    texts();
    return token().then(function (t) { return t ? call("list", {}, t) : null; }).then(function (j) { if (j) renderList(j.passkeys || []); }).catch(function (e) { if (e && e.status === 404) status(L("Fingerprint service is not set up yet.", "خدمة البصمة لم تُفعَّل بعد.")); });
  }
  function enroll() {
    var btn = $("pkEnable"); btn.disabled = true; status("");
    return token().then(function (t) {
      if (!t) throw new Error("auth");
      return call("reg-options", {}, t).then(function (o) {
        var base = { challenge: unb64u(o.challenge), rp: o.rp, user: { id: unb64u(o.user.id), name: o.user.name, displayName: o.user.displayName }, timeout: o.timeout, attestation: "none" };
        var ex = (o.excludeCredentials || []).map(function (x) { return { type: "public-key", id: unb64u(x.id) }; });
        var attempts = [
          Object.assign({}, base, { pubKeyCredParams: o.pubKeyCredParams, excludeCredentials: ex, authenticatorSelection: o.authenticatorSelection }),
          Object.assign({}, base, { pubKeyCredParams: [{ type: "public-key", alg: -7 }], authenticatorSelection: { authenticatorAttachment: "platform", residentKey: "discouraged", requireResidentKey: false, userVerification: "required" } }),
          Object.assign({}, base, { pubKeyCredParams: [{ type: "public-key", alg: -7 }], authenticatorSelection: { residentKey: "discouraged", requireResidentKey: false, userVerification: "required" } })
        ];
        var tried = 0;
        function go() {
          return navigator.credentials.create({ publicKey: attempts[tried] }).catch(function (e) {
            var n = e && e.name;
            if (tried < attempts.length - 1 && (n === "NotReadableError" || n === "UnknownError" || n === "NotSupportedError" || n === "ConstraintError" || n === "DataError")) { tried++; return go(); }
            throw e;
          });
        }
        return go();
      }).then(function (c) {
        var r = c.response; lastCred = b64u(c.rawId);
        return call("reg-verify", { label: L("Phone", "الهاتف") + " " + new Date().toISOString().slice(0, 10), credential: { id: c.id, rawId: b64u(c.rawId), type: c.type, response: { clientDataJSON: b64u(r.clientDataJSON), attestationObject: b64u(r.attestationObject), transports: r.getTransports ? r.getTransports() : [] } } }, t);
      });
    }).then(function () { try { localStorage.setItem(HINT, "1"); } catch (e) {} try { localStorage.setItem(CRED, lastCred); } catch (e) {} status(L("Fingerprint enabled on this phone.", "تم تفعيل البصمة على هذا الهاتف.")); showLoginBtn(); return refresh(); })
      .catch(function (e) { status(msg(e)); }).then(function () { btn.disabled = false; });
  }
  function showLoginBtn() {
    var b = $("adminPasskeyBtn"); if (!b) return;
    var has = false; try { has = localStorage.getItem(HINT) === "1"; } catch (e) {}
    platformReady().then(function (ok) { b.hidden = !(ok && has); b.textContent = L("Sign in with fingerprint", "الدخول ببصمة الإصبع"); });
  }
  function init() {
    var b = $("adminPasskeyBtn"); if (b) { b.addEventListener("click", signIn); showLoginBtn(); }
    var e = $("pkEnable"); if (e) e.addEventListener("click", enroll);
    var c = $("pkCard");
    if (c) {
      platformReady().then(function (ok) { c.hidden = !ok; if (ok) texts(); });
      if ("IntersectionObserver" in window) new IntersectionObserver(function (en) { if (en[0].isIntersecting) refresh(); }).observe(c);
    }
    document.addEventListener("click", function (ev) { if (ev.target.closest && ev.target.closest("#openAdminLoginBtn,[data-admin-login]")) showLoginBtn(); });
  }
  window.__mkPasskey = { signIn: signIn, enroll: enroll, refresh: refresh };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
