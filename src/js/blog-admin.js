/* Admin Blog tab: add / edit / delete posts stored in portfolio_content.content.blogPosts */
(function () {
  const $ = (id) => document.getElementById(id);
  const list = $("blogAdminList");
  const form = $("blogAdminForm");
  if (!list || !form) return;
  const L = (en, ar) => (document.documentElement.lang === "ar" ? ar : en);
  const SERIES = {
    basics: ["Design Basics", "أساسيات الجرافيك"],
    african: ["African Civilization", "التصميم والحضارة الأفريقية"],
    islamic: ["Islamic Civilization", "التصميم والحضارة الإسلامية"],
    reels: ["Reels", "الريلز"]
  };
  document.addEventListener("adm-lang", () => { try { renderList(); } catch (e) {} });
  const listCard = list.closest(".glass-card");
  let posts = null;
  let editing = null; // working copy
  let editingIsNew = false;

  const esc = (v) => String(v == null ? "" : v).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const bridge = () => window.__cmsBlogBridge;
  const status = (msg, bad) => {
    const el = $("bpUploadStatus");
    el.textContent = msg || "";
    el.style.color = bad ? "#b3261e" : "";
  };

  function current() {
    if (!posts) {
      const src = Array.isArray(window.__cmsBlogPosts) ? window.__cmsBlogPosts : (window.BLOG_POSTS || []);
      posts = JSON.parse(JSON.stringify(window.__blogDedupe ? window.__blogDedupe(src) : src));
    }
    return posts;
  }

  let fType = "all", fSort = "new";
  const FILTERS = [["all", "grid", "All", "الكل"], ["carousel", "slides", "Carousels", "الكاروسيل"], ["reel", "play", "Reels", "الريلز"], ["draft", "eyeoff", "Drafts", "المسودات"], ["soon", "clock", "Soon", "قريبًا"], ["sort", "sort", "Sort", "ترتيب"]];
  function renderFilters() {
    const box = $("blogAdminFilters");
    if (!box) return;
    box.innerHTML = FILTERS.map(([k, ic, en, ar]) => { const lb = L(en, ar); return `<button type="button" data-f="${k}" data-ik="${ic}" aria-label="${lb}" title="${lb}" class="${(k === fType || (k === "sort" && fSort === "old")) ? "on" : ""}">${window.__admSvg ? window.__admSvg(ic) : lb}</button>`; }).join("");
  }
  const matches = (p, q) => {
    if (q && !((p.titleEn || "") + " " + (p.titleAr || "")).toLowerCase().includes(q)) return false;
    if (fType === "carousel") return p.type !== "reel";
    if (fType === "reel") return p.type === "reel";
    if (fType === "draft") return !!p.draft;
    if (fType === "soon") return !!p.comingSoon;
    return true;
  };
  function renderList() {
    const all = current();
    renderFilters();
    { const nd = all.filter((p) => p.draft).length, n = all.length, num = (x) => `<bdi>${x}</bdi>`;
      const arN = (x, one, two, few, many) => x === 1 ? one : x === 2 ? two : x <= 10 ? `${num(x)} ${few}` : `${num(x)} ${many}`;
      const parts = [L(`${num(n)} ${n === 1 ? "post" : "posts"}`, arN(n, "منشور واحد", "منشوران", "منشورات", "منشورًا"))];
      if (nd) parts.push(L(`${num(nd)} ${nd === 1 ? "draft" : "drafts"}`, arN(nd, "مسودة واحدة", "مسودتان", "مسودات", "مسودة")));
      if (!Array.isArray(window.__cmsBlogPosts)) parts.push(L("not saved online yet", "لم يُحفظ على الإنترنت بعد"));
      $("blogAdminCount").innerHTML = parts.join(" · "); }
    const q = (($("blogAdminSearch") || {}).value || "").trim().toLowerCase();
    let rows = all.map((p, i) => ({ p, i })).filter(({ p }) => matches(p, q));
    if (fSort === "old") rows = rows.slice().sort((a, b) => String(a.p.date || "").localeCompare(String(b.p.date || "")));
    const emptyHtml = `<div class="adm-empty">${window.__admSvg ? window.__admSvg("news") : ""}<b>${all.length ? L("No results", "لا توجد نتائج") : L("No posts yet", "لا توجد منشورات بعد")}</b><small>${all.length ? L("Try another filter or keyword", "جرّب فلترًا أو كلمة أخرى") : L("Tap + to add your first post", "اضغط + لإضافة أول منشور")}</small></div>`;
    list.innerHTML = !rows.length ? emptyHtml : rows.map(({ p, i }) => {
      const thumb = (p.slides && p.slides[0]) || "";
      const title = L(p.titleEn || p.titleAr, p.titleAr || p.titleEn) || p.id;
      const kind = p.type === "reel" ? L("Reel", "ريل") : L("Carousel", "كاروسيل");
      const badges = (p.draft ? '<span class="adm-badge adm-badge-draft">' + L("DRAFT", "مسودة") + "</span>" : "") + (p.comingSoon ? '<span class="adm-badge">' + L("SOON", "قريبًا") + "</span>" : "");
      return `<div class="bl-row" data-i="${i}">
        <div data-act="edit" class="bl-main" role="button" tabindex="0">
          <img class="bl-thumb" src="${esc(thumb)}" alt="" loading="lazy" />
          <div class="bl-text">
            <p class="bl-title">${esc(title)}</p>
            <p class="bl-meta">${esc(kind)} · <bdi>${esc(p.date || "")}</bdi></p>
            ${badges ? '<div class="bl-badges">' + badges + "</div>" : ""}
          </div>
        </div>
        <div class="bl-actions">
          <button type="button" data-act="dup" aria-label="${L("Duplicate", "تكرار")}" class="rounded-full">D</button>
          ${p.link ? `<button type="button" data-act="lnk" aria-label="${L("Copy link", "نسخ الرابط")}" class="rounded-full">L</button>` : ""}
          <button type="button" data-act="del" aria-label="${L("Delete", "حذف")}" class="rounded-full">X</button>
        </div>
      </div>`;
    }).join("");
  }
  $("blogAdminFilters").addEventListener("click", (e) => {
    const b = e.target.closest("[data-f]");
    if (!b) return;
    if (b.dataset.f === "sort") fSort = fSort === "new" ? "old" : "new"; else fType = b.dataset.f;
    renderList();
  });

  function renderSlides() {
    const wrap = $("bpSlides");
    const isReel = editing.type === "reel";
    $("bpMediaHeading").textContent = isReel ? L("Cover + Video", "الغلاف والفيديو") : L("Slides", "الشرائح");
    $("bpSlideLabel").textContent = isReel ? L("Cover image (1080x1920)", "صورة الغلاف (1080×1920)") : L("Add slide images (in order)", "أضف صور الشرائح بالترتيب");
    $("bpSlideFiles").multiple = !isReel;
    $("bpVideoWrap").classList.toggle("hidden", !isReel);
    renderPreview();
    $("bpVideoCurrent").textContent = editing.video ? L("Current video: ", "الفيديو الحالي: ") + editing.video : L("No video yet", "لا يوجد فيديو بعد");
    wrap.innerHTML = (editing.slides || []).map((u, i) => `<div style="position:relative" data-s="${i}">
      <img src="${esc(u)}" alt="" style="width:100%;aspect-ratio:4/5;object-fit:cover;border-radius:10px;background:#eee" />
      <span style="position:absolute;left:4px;top:4px;background:#111;color:#fff;border-radius:8px;font-size:10px;padding:1px 6px">${i + 1}</span>
      <div style="display:flex;gap:4px;margin-top:4px">
        <button type="button" data-sa="left" class="rounded-full bg-white/80 text-[11px] px-2 py-1" aria-label="Move earlier">‹</button>
        <button type="button" data-sa="right" class="rounded-full bg-white/80 text-[11px] px-2 py-1" aria-label="Move later">›</button>
        <button type="button" data-sa="rm" class="rounded-full bg-white/80 text-[11px] px-2 py-1" style="color:#b3261e" aria-label="Remove">✕</button>
      </div></div>`).join("");
  }

  function fillForm() {
    const p = editing;
    $("blogAdminFormTitle").textContent = editingIsNew ? L("New post", "منشور جديد") : L("Edit post", "تعديل المنشور");
    $("bpType").value = p.type || "carousel";
    $("bpSeries").value = p.series || "basics";
    $("bpTitleEn").value = p.titleEn || "";
    $("bpTitleAr").value = p.titleAr || "";
    $("bpDate").value = p.date || "";
    $("bpLink").value = p.link || "";
    $("bpSoon").checked = !!p.comingSoon;
    $("bpDraft").checked = !!p.draft;
    $("bpPublishAt").value = p.publishAt || "";
    $("bpAutosave").textContent = "";
    $("bpCaption").value = p.captionAr || p.captionEn || "";
    status("");
    renderSlides();
  }

  function readForm() {
    const p = editing;
    p.type = $("bpType").value;
    p.series = p.type === "reel" ? "reels" : $("bpSeries").value;
    p.seriesEn = SERIES[p.series][0];
    p.seriesAr = SERIES[p.series][1];
    p.titleEn = $("bpTitleEn").value.trim();
    p.titleAr = $("bpTitleAr").value.trim();
    p.date = $("bpDate").value;
    p.link = $("bpLink").value.trim();
    p.comingSoon = $("bpSoon").checked;
    if ($("bpDraft").checked) p.draft = true; else delete p.draft;
    if ($("bpPublishAt").value) p.publishAt = $("bpPublishAt").value; else delete p.publishAt;
    const cap = $("bpCaption").value.trim();
    p.captionAr = cap;
    p.captionEn = cap;
    return p;
  }

  const draftKey = (p) => "admBlogDraft:" + (editingIsNew ? "new" : p.id);
  let autoTimer;
  function autosave() {
    if (!editing) return;
    clearTimeout(autoTimer);
    $("bpAutosave").textContent = "…";
    autoTimer = setTimeout(() => {
      try { const p = readForm(); localStorage.setItem(draftKey(p), JSON.stringify(Object.assign({ __t: Date.now() }, p))); $("bpAutosave").textContent = L("✓ Draft autosaved on this device", "✓ حُفظت المسودة تلقائيًا على هذا الجهاز"); } catch (e) {}
    }, 700);
  }
  form.addEventListener("input", autosave);
  form.addEventListener("change", autosave);
  function clearDraft() { try { localStorage.removeItem("admBlogDraft:" + (editingIsNew ? "new" : (editing && editing.id))); } catch (e) {} }
  // paste an Instagram link: detect type and clear "soon"
  $("bpLink").addEventListener("input", () => {
    const m = $("bpLink").value.match(/instagram\.com\/(?:[^/]+\/)?(reel|reels|p|tv)\/([\w-]+)/i);
    if (!m) return;
    $("bpType").value = /reel|tv/i.test(m[1]) ? "reel" : "carousel";
    if ($("bpType").value === "reel") $("bpSeries").value = "reels";
    $("bpSoon").checked = false;
    readForm(); renderSlides();
  });
  function openForm(p, isNew) {
    editing = JSON.parse(JSON.stringify(p));
    editingIsNew = isNew;
    try {
      const saved = JSON.parse(localStorage.getItem(draftKey(editing)) || "null");
      if (saved && saved.id && (isNew || saved.__t > 0)) { editing = saved; delete editing.__t; toast(L("Saved draft restored", "تمت استعادة المسودة المحفوظة")); }
    } catch (e) {}
    fillForm();
    form.classList.remove("hidden");
    window.scrollTo(0, 0);
  }
  function closeForm() {
    form.classList.add("closing");
    setTimeout(() => { form.classList.remove("closing"); form.classList.add("hidden"); editing = null; }, 200);
  }

  function newId() {
    const nums = current().map((p) => parseInt(String(p.id).replace(/\D/g, ""), 10)).filter(Number.isFinite);
    return "p" + (Math.max(0, ...nums) + 1 + Math.floor(Math.random() * 1000));
  }

  function compress(file) {
    return new Promise((resolve) => {
      if (!/^image\/(jpeg|png|webp)$/.test(file.type) || file.size < 400 * 1024) return resolve(file);
      const img = new Image();
      const url = URL.createObjectURL(file);
      img.onload = () => {
        const max = 1920, r = Math.min(1, max / Math.max(img.width, img.height));
        const c = document.createElement("canvas");
        c.width = Math.round(img.width * r); c.height = Math.round(img.height * r);
        c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
        c.toBlob((b) => {
          URL.revokeObjectURL(url);
          if (!b || b.size >= file.size) return resolve(file);
          resolve(new File([b], file.name.replace(/\.[^.]+$/, "") + ".jpg", { type: "image/jpeg" }));
        }, "image/jpeg", 0.86);
      };
      img.onerror = () => resolve(file);
      img.src = url;
    });
  }

  async function translate(text, pair) {
    try {
      const r = await fetch("https://api.mymemory.translated.net/get?q=" + encodeURIComponent(text) + "&langpair=" + pair);
      const j = await r.json();
      const t = j && j.responseData && j.responseData.translatedText;
      return t && !/MYMEMORY|INVALID/i.test(t) ? t : "";
    } catch (e) { return ""; }
  }
  $("bpTitleAr").addEventListener("blur", async () => {
    const v = $("bpTitleAr").value.trim();
    if (v && !$("bpTitleEn").value.trim()) { const t = await translate(v, "ar|en"); if (t && !$("bpTitleEn").value.trim()) { $("bpTitleEn").value = t; renderPreview(); } }
  });
  $("bpTitleEn").addEventListener("blur", async () => {
    const v = $("bpTitleEn").value.trim();
    if (v && !$("bpTitleAr").value.trim()) { const t = await translate(v, "en|ar"); if (t && !$("bpTitleAr").value.trim()) { $("bpTitleAr").value = t; renderPreview(); } }
  });

  function renderPreview() {
    if (!editing) return;
    const t = $("bpTitleAr").value.trim() || $("bpTitleEn").value.trim() || L("(Untitled)", "(بدون عنوان)");
    const thumb = (editing.slides && editing.slides[0]) || "";
    $("bpPreview").innerHTML = (thumb ? `<img src="${esc(thumb)}" alt="" />` : `<div class="bp-ph">${window.__admSvg ? window.__admSvg("image") : ""}</div>`) + `<div><b></b><span></span></div>`;
    $("bpPreview").querySelector("b").textContent = t;
    $("bpPreview").querySelector("span").textContent = (editing.type === "reel" ? L("Reel", "ريل") : L("Carousel", "كاروسيل") + " · " + (editing.slides || []).length + " " + L("slides", "شرائح")) + ($("bpSoon").checked ? " · " + L("SOON", "قريبًا") : "");
  }
  ["bpTitleAr", "bpTitleEn", "bpSoon", "bpType"].forEach((id) => $(id).addEventListener("input", renderPreview));
  $("bpSoon").addEventListener("change", renderPreview);

  // drag & drop images
  const drop = $("bpDrop");
  ["dragover", "dragenter"].forEach((ev) => drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.add("over"); }));
  ["dragleave", "drop"].forEach((ev) => drop.addEventListener(ev, () => drop.classList.remove("over")));
  drop.addEventListener("drop", (e) => {
    e.preventDefault();
    const files = Array.from(e.dataTransfer.files || []).filter((f) => f.type.startsWith("image/"));
    if (files.length) handleImages(files);
  });

  let toastTimer;
  function toast(msg, undo) {
    let t = $("blogToast");
    if (!t) { t = document.createElement("div"); t.id = "blogToast"; document.body.appendChild(t); }
    t.innerHTML = "<span></span>" + (undo ? "<button type=button>" + L("Undo", "تراجع") + "</button>" : "");
    t.firstChild.textContent = msg;
    if (undo) t.querySelector("button").onclick = () => { t.remove(); undo(); };
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.remove(), 7000);
  }

  async function uploadFiles(files, kind) {
    if (!bridge() || !bridge().canEdit()) { status(L("Sign in as admin first", "سجّل الدخول كمسؤول أولًا"), true); return []; }
    const urls = [];
    for (let i = 0; i < files.length; i++) {
      let f = files[i];
      if (kind === "image") f = await compress(f);
      const ext = (f.name.split(".").pop() || "bin").toLowerCase().replace(/[^a-z0-9]/g, "");
      const path = `blog/${editing.id}-${Date.now()}-${i}.${ext}`;
      try {
        status(L("Uploading", "جارٍ الرفع") + ` ${i + 1}/${files.length}… 0%`);
        const url = await bridge().upload(f, path, (a, t) => status(L("Uploading", "جارٍ الرفع") + ` ${i + 1}/${files.length}… ${Math.round((a / t) * 100)}%`));
        urls.push(url);
      } catch (e) {
        status(L("Upload failed: ", "تعذّر الرفع: ") + (e && e.message ? e.message : e), true);
        return urls;
      }
    }
    status(kind === "video" ? L("Video uploaded ✓", "تم رفع الفيديو ✓") : L(urls.length + " image(s) uploaded ✓", "تم رفع " + urls.length + " صورة ✓"));
    return urls;
  }

  $("bpSlideFiles").addEventListener("change", (e) => {
    const files = Array.from(e.target.files || []);
    e.target.value = "";
    handleImages(files);
  });
  async function handleImages(files) {
    if (!files.length || !editing) return;
    readForm();
    const urls = await uploadFiles(files, "image");
    if (editing.type === "reel") editing.slides = urls.slice(0, 1).length ? urls.slice(0, 1) : editing.slides;
    else editing.slides = (editing.slides || []).concat(urls);
    renderSlides();
  }
  $("bpVideoFile").addEventListener("change", async (e) => {
    const f = e.target.files && e.target.files[0];
    e.target.value = "";
    if (!f || !editing) return;
    readForm();
    const urls = await uploadFiles([f], "video");
    if (urls[0]) editing.video = urls[0];
    renderSlides();
  });
  $("bpSlides").addEventListener("click", (e) => {
    const b = e.target.closest("[data-sa]");
    if (!b) return;
    const i = Number(b.closest("[data-s]").dataset.s);
    const s = editing.slides;
    if (b.dataset.sa === "rm") s.splice(i, 1);
    else if (b.dataset.sa === "left" && i > 0) [s[i - 1], s[i]] = [s[i], s[i - 1]];
    else if (b.dataset.sa === "right" && i < s.length - 1) [s[i + 1], s[i]] = [s[i], s[i + 1]];
    renderSlides();
  });
  $("bpType").addEventListener("change", () => {
    const keep = readForm();
    if (keep.type === "reel") $("bpSeries").value = "reels";
    renderSlides();
  });

  async function persist(next, okMsg) {
    if (!bridge() || !bridge().canEdit()) {
      alert(L("Sign in as admin first, then try again.", "سجّل الدخول كمسؤول أولًا ثم أعد المحاولة."));
      return false;
    }
    const ok = await bridge().save(next);
    if (ok) { posts = JSON.parse(JSON.stringify(next)); try { localStorage.setItem("admLastEdit", new Date().toISOString()); } catch (e) {} renderList(); if (okMsg) status(okMsg); }
    else alert("Not saved: " + (bridge().error() || "unknown error"));
    return ok;
  }

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const p = readForm();
    if (!p.titleEn && !p.titleAr) { status(L("Add a title", "أضف عنوانًا"), true); return; }
    if (!p.slides || !p.slides.length) { status(L("Add at least one image", "أضف صورة واحدة على الأقل"), true); return; }
    if (p.type === "reel" && !p.video) { status(L("Add the reel video", "أضف فيديو الريل"), true); return; }
    if (!p.date) p.date = new Date().toISOString().slice(0, 10);
    if (p.type !== "reel") delete p.video;
    const others = current().filter((x) => x.id !== p.id);
    const dup = window.__blogConflict ? window.__blogConflict(p, others) : null;
    if (dup) {
      const nm = dup.other.titleAr || dup.other.titleEn || dup.other.id;
      status(dup.kind === "link"
        ? L("This Instagram link is already on the blog: ", "رابط إنستغرام هذا موجود بالفعل في المدونة: ") + nm
        : L("A post with this title already exists: ", "يوجد منشور بنفس العنوان بالفعل: ") + nm, true);
      return;
    }
    const btn = $("bpSaveBtn");
    btn.disabled = true;
    const next = current().slice();
    const idx = next.findIndex((x) => x.id === p.id);
    if (idx >= 0) next[idx] = p; else next.unshift(p);
    const before = current().slice();
    const ok = await persist(next);
    if (ok) toast(L("Saved and published ✓", "تم الحفظ والنشر ✓"), () => persist(before));
    btn.disabled = false;
    if (ok) { clearDraft(); closeForm(); if (typeof window.renderBlogContent === "function") window.renderBlogContent(); }
  });
  $("bpCancelBtn").addEventListener("click", closeForm);
  $("blogAdminAddBtn").addEventListener("click", () => {
    openForm({ id: newId(), type: "carousel", series: "basics", slides: [], date: new Date().toISOString().slice(0, 10) }, true);
  });
  list.addEventListener("click", async (e) => {
    const b = e.target.closest("[data-act]");
    if (!b) return;
    const i = Number(b.closest("[data-i]").dataset.i);
    const p = current()[i];
    if (b.dataset.act === "edit") openForm(p, false);
    else if (b.dataset.act === "lnk") {
      try { await navigator.clipboard.writeText(p.link); toast(L("Link copied ✓", "تم نسخ الرابط ✓")); } catch (err) { prompt(L("Copy:", "انسخ:"), p.link); }
    } else if (b.dataset.act === "dup") {
      const copy = JSON.parse(JSON.stringify(p));
      copy.id = newId(); copy.draft = true; copy.link = ""; copy.date = new Date().toISOString().slice(0, 10);
      copy.titleEn = (copy.titleEn ? copy.titleEn + " (copy)" : ""); copy.titleAr = (copy.titleAr ? copy.titleAr + " (نسخة)" : "");
      const before = current().slice();
      const next = before.slice(); next.unshift(copy);
      if (await persist(next)) toast(L("Duplicated as a draft ✓", "تم النسخ كمسودة ✓"), () => persist(before));
    }
    else if (b.dataset.act === "del") {
      if (!confirm(L("Delete this post?", "هل تريد حذف هذا المنشور؟") + "\n" + (p.titleEn || p.titleAr || p.id))) return;
      const next = current().filter((_, k) => k !== i);
      const before = current().slice();
      if (await persist(next)) toast(L("Deleted", "تم الحذف"), () => persist(before));
    }
  });

  $("blogAdminSearch").addEventListener("input", renderList);
  window.addEventListener("blog-admin-edit", (e) => { const p = current().find((x) => x.id === e.detail); if (p) openForm(p, false); });
  window.addEventListener("cms-blog-updated", () => { posts = null; renderList(); });
  document.querySelectorAll('[data-cms-tab="blog"]').forEach((b) => b.addEventListener("click", renderList));
  renderList();
})();
