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
    upload: '<path d="M12 16V5M7 9l5-5 5 5"/><path d="M5 20h14"/>'
  };
  const svg = (k) => '<svg class="ic" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (P[k] || P.check) + "</svg>";

  const ID = { cmsHomeBtn: "back", cmsResetDefaultsBtn: "reset", cmsLogoutBtn: "logout", cmsCancelEditProjectBtn: "x", cmsProjectAiDraftBtn: "wand",
    cmsMediaImportButton: "upload", cmsPublishProjectPdfsBtn: "save", cmsProjectSubmitBtn: "upload", blogAdminAddBtn: "plus", bpSaveBtn: "check", bpCancelBtn: "x",
    cmsUseSignatureLogoBtn: "pen", closeProjectImageLightboxBtn: "x", blogViewerClose: "x", blogViewerPrev: "left", blogViewerNext: "right" };
  const TAB = { home: "home", projects: "folder", content: "text", resume: "file", partners: "users", about: "user", contact: "phone", identity: "palette", marketing: "spark", blog: "book" };
  const GO = { "blog-new": "plus", "projects-new": "folder", blog: "book", contact: "phone", content: "text", about: "user", resume: "file", partners: "users", identity: "palette", marketing: "spark" };
  const RULES = [
    [/delete|remove|حذف|مسح|^[×✕]$/i, "trash"], [/cancel|إلغاء/i, "x"], [/^\+|add|new|جديد|import/i, "plus"],
    [/save|publish|apply|update|حفظ|نشر/i, "save"], [/edit|تعديل/i, "pen"], [/view|معاينة/i, "eye"], [/^up$|top/i, "up"], [/^down$|bottom/i, "down"],
    [/left/i, "left"], [/right/i, "right"], [/center/i, "align"], [/grid|شبكة/i, "grid"], [/free|canvas|مساحة/i, "canvas"], [/signature|logo/i, "pen"],
    [/default|nordic|sand|emerald|gray|slate|stone|mist/i, "palette"], [/password|key/i, "key"], [/ai|ذكاء/i, "wand"]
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
    if (d.act) return d.act === "del" ? "trash" : "pen";
    if (d.sa) return { left: "left", right: "right", rm: "trash" }[d.sa];
    const oc = b.getAttribute("onclick") || "";
    if (/deleteCmsProject|removeCms/.test(oc)) return "trash";
    if (/editCmsProject/.test(oc)) return "pen";
    if (/openProjectPage/.test(oc)) return "eye";
    const t = (b.getAttribute("aria-label") || b.dataset.label || b.textContent || "").trim();
    for (const [re, k] of RULES) if (re.test(t)) return k;
    return "check";
  }

  function iconize(b) {
    if (b.id === "admMore" || b.dataset.iconized || b.classList.contains("cms-layout-remove") || b.classList.contains("cms-layout-layer") || b.classList.contains("cms-layout-crop-toggle")) return;
    if (b.querySelector("svg.ic")) return;
    const label = (b.getAttribute("aria-label") || b.textContent || "").replace(/\s+/g, " ").replace(/^[⌂＋+◫✎☎☺☰♥◐✦×✕‹›]|^\d\d|^Aa/g, "").trim();
    const key = pick(b);
    if (!key) return;
    if (!b.getAttribute("aria-label")) b.setAttribute("aria-label", label || key);
    if (!b.title) b.title = b.getAttribute("aria-label");
    b.dataset.iconized = "1";
    b.classList.add("ic-btn");
    b.innerHTML = svg(key);
  }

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
    if (b && !window.confirm("Delete this project? / تمسح المشروع؟")) { e.stopPropagation(); e.preventDefault(); }
  }, true);

  // mobile FAB menu: icon-only with accessible names
  const fab = document.querySelector(".mobile-fab-panel");
  if (fab) {
    const names = () => fab.querySelectorAll(".mfab-item").forEach((b) => { const t = b.textContent.trim(); if (t) { b.setAttribute("aria-label", t); b.title = t; } });
    names();
    new MutationObserver(names).observe(fab, { characterData: true, subtree: true, childList: true });
  }
})();
