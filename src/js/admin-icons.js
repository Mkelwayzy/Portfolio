/* Icon-only buttons for the admin panel (labels kept as aria-label/title) + mobile FAB menu labels */
(function () {
  const P = {
    back: '<path d="M15 6l-6 6 6 6"/><path d="M9 12h11"/>',
    reset: '<path d="M3 12a9 9 0 1 0 3-6.7"/><path d="M3 4v5h5"/>',
    logout: '<path d="M9 4H5v16h4"/><path d="M16 8l4 4-4 4"/><path d="M20 12H9"/>',
    home: '<path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/>',
    folder: '<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M3 9h18"/>',
    text: '<path d="M4 6V4h16v2"/><path d="M12 4v16"/><path d="M9 20h6"/>',
    file: '<path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5"/>',
    users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.6-3.6 3-5.5 6.5-5.5s5.9 1.9 6.5 5.5"/><path d="M16 5a3.5 3.5 0 0 1 0 6.5"/><path d="M18 14.7c2 .6 3.2 2.3 3.5 5.3"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c.8-4.5 4-6.5 8-6.5s7.2 2 8 6.5"/>',
    phone: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>',
    palette: '<path d="M12 3a9 9 0 1 0 0 18c1.5 0 2-1 1.5-2-.6-1.3.2-2.5 1.6-2.5H17a4 4 0 0 0 4-4c0-5-4-9.5-9-9.5z"/><circle cx="7.5" cy="11" r="1"/><circle cx="10" cy="7" r="1"/><circle cx="15" cy="7.5" r="1"/>',
    spark: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 17l.7 2 2 .7-2 .7-.7 2-.7-2-2-.7 2-.7z"/>',
    pen: '<path d="M4 20l1-4L16.5 4.5a2 2 0 0 1 3 3L8 19z"/><path d="M14 7l3 3"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    save: '<path d="M5 4h11l3 3v13H5z"/><path d="M8 4v5h7V4"/><rect x="8" y="14" width="8" height="6"/>',
    check: '<path d="M4 12.5l5 5L20 6.5"/>',
    x: '<path d="M6 6l12 12M18 6L6 18"/>',
    trash: '<path d="M4 7h16"/><path d="M9 7V4h6v3"/><path d="M6 7l1 13h10l1-13"/><path d="M10 11v6M14 11v6"/>',
    eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    up: '<path d="M12 19V5M6 11l6-6 6 6"/>',
    down: '<path d="M12 5v14M6 13l6 6 6-6"/>',
    left: '<path d="M15 6l-6 6 6 6"/>',
    right: '<path d="M9 6l6 6-6 6"/>',
    image: '<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="1.6"/><path d="M4 18l5-5 4 4 3-3 4 4"/>',
    grid: '<rect x="4" y="4" width="6" height="6" rx="1"/><rect x="14" y="4" width="6" height="6" rx="1"/><rect x="4" y="14" width="6" height="6" rx="1"/><rect x="14" y="14" width="6" height="6" rx="1"/>',
    canvas: '<rect x="3" y="4" width="18" height="16" rx="2"/><rect x="7" y="8" width="6" height="5" rx="1"/><path d="M15 12l3 4"/>',
    key: '<circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M16 7l3 3"/>',
    wand: '<path d="M4 20L15 9"/><path d="M14 4l1 2 2 1-2 1-1 2-1-2-2-1 2-1z"/><path d="M19 12l.7 1.3L21 14l-1.3.7L19 16l-.7-1.3L17 14l1.3-.7z"/>',
    book: '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 19V5"/><path d="M9 7h6"/>',
    download: '<path d="M12 4v11M7 11l5 5 5-5"/><path d="M5 20h14"/>',
    chat: '<path d="M4 5h16v11H9l-5 4z"/>',
    align: '<path d="M4 6h16M4 12h10M4 18h16"/>',
    upload: '<path d="M12 16V5M7 9l5-5 5 5"/><path d="M5 20h14"/>',
    layers: '<path d="M12 3l9 5-9 5-9-5z"/><path d="M3 13l9 5 9-5"/>',
    news: '<path d="M5 4h11a2 2 0 0 1 2 2v14H7a2 2 0 0 1-2-2z"/><path d="M18 9h2v9a2 2 0 0 1-2 2"/><path d="M8 8h7M8 12h7M8 16h4"/>',
    sqpen: '<path d="M12 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-6"/><path d="M18.5 3.5a2 2 0 0 1 3 3L13 15l-4 1 1-4z"/>',
    folderplus: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M12 11v6M9 14h6"/>',
    briefcase: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V4h6v3"/><path d="M3 13h18"/>',
    chart: '<path d="M4 20V4"/><path d="M4 20h16"/><path d="M8 16v-5M13 16V8M18 16v-3"/>',
    monitor: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>',
    star: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
    building: '<rect x="5" y="3" width="14" height="18" rx="1"/><path d="M9 7h2M13 7h2M9 11h2M13 11h2M10 21v-4h4v4"/>',
    tag: '<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1.2"/>',
    layout: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18M9 10v10"/>',
    cap: '<path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11.5V16c0 1.5 3 3 6 3s6-1.500 6-3v-4.500"/>',
    imgplus: '<path d="M14 4H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><circle cx="8.500" cy="9.500" r="1.500"/><path d="M4 18l5-5 4 4"/><path d="M18 3v6M15 6h6"/>',
    rocket: '<path d="M5 19c0-3 1-5 3-6l5-5c3-3 6-3 7-4 0 1 0 4-4 7l-5 5c-1 2-3 3-6 3z"/><path d="M5 19l-1.500 1.500"/><circle cx="15" cy="9" r="1.300"/>',
    filecheck: '<path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5"/><path d="M10 14.500l2 2 3.500-3.500"/>',
    moon: '<path d="M20 14.500A8 8 0 1 1 9.500 4a6.500 6.500 0 0 0 10.500 10.500z"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.500 1.500M17.500 17.500L19 19M5 19l1.500-1.500M17.500 6.500L19 5"/>',
    centerv: '<path d="M4 12h16"/><path d="M8 8l4-4 4 4M8 16l4 4 4-4"/>',
    centerh: '<path d="M12 4v16"/><path d="M8 8l-4 4 4 4M16 8l4 4-4 4"/>',
    handshake: '<path d="M3 12l4-4 4 3 3-2 7 6"/><path d="M7 16l3 3M11 17l2 2"/>',
    copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',
    link: '<path d="M10 14a4 4 0 0 0 5.700 0l3-3a4 4 0 0 0-5.700-5.700l-1 1"/><path d="M14 10a4 4 0 0 0-5.700 0l-3 3a4 4 0 0 0 5.700 5.700l1-1"/>',
    play: '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M10 9l5 3-5 3z"/>',
    eyeoff: '<path d="M3 3l18 18"/><path d="M10.600 6.100A9.600 9.600 0 0 1 12 5c6.500 0 10 7 10 7a17 17 0 0 1-3.200 4"/><path d="M6.500 7.500C3.800 9.300 2 12 2 12s3.500 7 10 7c1.500 0 2.800-.4 4-.9"/>',
    sort: '<path d="M7 4v16M3 16l4 4 4-4"/><path d="M17 20V4M13 8l4-4 4 4"/>',
    slides: '<rect x="6" y="5" width="12" height="14" rx="2"/><path d="M3 8v8M21 8v8"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    shield: '<path d="M12 3l8 3v6c0 5-3.500 8-8 9-4.500-1-8-4-8-9V6z"/>',
    pin: '<path d="M12 21s7-6 7-12a7 7 0 0 0-14 0c0 6 7 12 7 12z"/><circle cx="12" cy="9" r="2.500"/>'
  };
  const svg = (k) => '<svg class="ic" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (P[k] || P.check) + "</svg>";

  window.__admSvg = svg;
  const ID = { cmsHomeBtn: "back", cmsResetDefaultsBtn: "reset", cmsLogoutBtn: "logout", cmsCancelEditProjectBtn: "x", cmsProjectAiDraftBtn: "wand",
    cmsMediaImportButton: "imgplus", cmsPublishProjectPdfsBtn: "filecheck", cmsProjectSubmitBtn: "rocket", blogAdminAddBtn: "plus", bpSaveBtn: "check", bpCancelBtn: "x",
    cmsUseSignatureLogoBtn: "pen", closeProjectImageLightboxBtn: "x", blogViewerClose: "x", blogViewerPrev: "left", blogViewerNext: "right", admThemeBtn: "moon" };
  const TAB = { home: "home", projects: "layers", content: "text", resume: "file", partners: "users", about: "user", contact: "phone", identity: "palette", marketing: "spark", blog: "news" };
  const GO = { "blog-new": "sqpen", "projects-new": "folderplus", blog: "news", contact: "phone", content: "text", about: "user", resume: "file", partners: "users", identity: "palette", marketing: "spark" };
  const RULES = [
    [/education/i, "cap"], [/password|key/i, "key"], [/^(save|update|apply|publish)/i, "save"],
    [/experience/i, "briefcase"], [/statistic|stat\b/i, "chart"], [/software/i, "monitor"], [/expertise|skill/i, "star"], [/sector/i, "building"],
    [/partner/i, "handshake"], [/\btag\b/i, "tag"], [/section/i, "layout"], [/education/i, "cap"], [/resume/i, "file"], [/about/i, "user"], [/contact/i, "phone"], [/content/i, "text"],
    [/delete|remove|حذف|مسح|^[×✕]$/i, "trash"], [/cancel|إلغاء/i, "x"], [/^\+|add|new|جديد|import/i, "plus"],
    [/save|publish|apply|update|حفظ|نشر/i, "save"], [/edit|تعديل/i, "pen"], [/view|معاينة/i, "eye"], [/^up$|top/i, "up"], [/^down$|bottom/i, "down"],
    [/left/i, "left"], [/right/i, "right"], [/center y/i, "centerv"], [/center x/i, "centerh"], [/center/i, "align"], [/grid|شبكة/i, "grid"], [/free|canvas|مساحة/i, "canvas"], [/signature|logo/i, "pen"],
    [/gray/i, "grid"], [/nordic|slate/i, "shield"], [/sand|stone/i, "layout"], [/emerald|mist/i, "pin"], [/password|key/i, "key"], [/\bai\b|ذكاء/i, "wand"]
  ];

  function pick(b) {
    if (b.id && ID[b.id]) return ID[b.id];
    if (b.dataset.cmsTab) return TAB[b.dataset.cmsTab];
    if (b.dataset.go) return GO[b.dataset.go];
    const d = b.dataset;
    if (d.projectMove) return d.projectMove === "up" ? "up" : "down";
    if (d.mediaLayer) return d.mediaLayer === "front" ? "up" : "down";
    if (d.legacyMediaAction) return d.legacyMediaAction === "remove" ? "trash" : d.legacyMediaAction;
    if (d.pdfRemove != null || d.mediaRemove != null) return "trash";
    if (d.act) return { del: "trash", dup: "copy", lnk: "link" }[d.act] || "pen";
    if (d.sa) return { left: "left", right: "right", rm: "trash" }[d.sa];
    const oc = b.getAttribute("onclick") || "";
    if (/deleteCmsProject|removeCms/.test(oc)) return "trash";
    if (/editCmsProject/.test(oc)) return "pen";
    if (/openProjectPage/.test(oc)) return "eye";
    const t = (b.getAttribute("aria-label") || b.dataset.label || b.textContent || "").trim();
    for (const [re, k] of RULES) if (re.test(t)) return k;
    window.__admUnmatched = (window.__admUnmatched || []).concat(t.slice(0, 40));
    return t.length > 22 ? null : "check";
  }

  function iconize(b) {
    if (b.id === "admMore" || b.id === "admThemeBtn" || b.dataset.iconized || b.classList.contains("cms-layout-remove") || b.classList.contains("cms-layout-layer") || b.classList.contains("cms-layout-crop-toggle")) return;
    if (b.querySelector("svg.ic")) return;
    const label = (b.getAttribute("aria-label") || b.textContent || "").replace(/\s+/g, " ").replace(/^[⌂＋+◫✎☎☺☰♥◐✦×✕‹›]|^\d\d|^Aa/g, "").trim();
    const key = pick(b);
    if (!key) return;
    b.dataset.ik = key;
    if (b.classList.contains("adm-tile")) {
      b.dataset.iconized = "1";
      if (!b.getAttribute("aria-label")) b.setAttribute("aria-label", b.textContent.trim());
      const old = b.querySelector("i"); if (old) old.remove();
      b.insertAdjacentHTML("afterbegin", '<em class="adm-ic">' + svg(key) + "</em>");
      return;
    }
    if (!b.getAttribute("aria-label")) b.setAttribute("aria-label", label || key);
    if (!b.title) b.title = b.getAttribute("aria-label");
    b.dataset.iconized = "1";
    b.classList.add("ic-btn");
    b.innerHTML = svg(key);
  }

  window.__admIconize = (b, key) => { b.dataset.iconized = '1'; b.dataset.ik = key; b.classList.add('ic-btn'); b.innerHTML = svg(key); };
  function run() {
    document.querySelectorAll("#adminDashboardView button, #blogViewer .blog-viewer-btn").forEach(iconize);
  }
  let t;
  const schedule = () => { clearTimeout(t); t = setTimeout(run, 60); };
  const view = document.getElementById("adminDashboardView");
  if (view) new MutationObserver(schedule).observe(view, { childList: true, subtree: true });
  run();

  // confirm project deletion (list buttons have no text anymore)
  document.addEventListener("click", (e) => {
    const b = e.target.closest("button[onclick*='deleteCmsProject']");
    if (b && !window.confirm(document.documentElement.lang === "ar" ? "هل تريد حذف هذا المشروع؟" : "Delete this project?")) { e.stopPropagation(); e.preventDefault(); }
  }, true);

  // mobile FAB menu: icon-only with accessible names
  const fab = document.querySelector(".mobile-fab-panel");
  if (fab) {
    const names = () => fab.querySelectorAll(".mfab-item").forEach((b) => { const t = b.textContent.trim(); if (t) { b.setAttribute("aria-label", t); b.title = t; } });
    names();
    new MutationObserver(names).observe(fab, { characterData: true, subtree: true, childList: true });
  }
})();
