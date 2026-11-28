/* Mobile admin shell: Home quick actions, search, collapsible sections */
(function () {
  const mq = window.matchMedia("(max-width: 1023px)");
  const view = document.getElementById("adminDashboardView");
  if (!view) return;
  const tabBtn = (t) => document.querySelector('.cms-tab-btn[data-cms-tab="' + t + '"]');
  const go = (t) => { const b = tabBtn(t); if (b) b.click(); window.scrollTo(0, 0); };

  // ---- tiles
  document.getElementById("admTiles").addEventListener("click", (e) => {
    const b = e.target.closest("[data-go]");
    if (!b) return;
    const k = b.dataset.go;
    if (k === "blog-new") { go("blog"); setTimeout(() => document.getElementById("blogAdminAddBtn").click(), 50); }
    else if (k === "projects-new") { go("projects"); }
    else go(k);
  });

  // ---- progressive disclosure: show 4 tiles, rest behind a toggle
  const tiles = document.getElementById("admTiles");
  const more = document.createElement("button");
  more.id = "admMore"; more.type = "button"; more.setAttribute("aria-label", "More"); more.title = "More";
  more.innerHTML = '<svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="19" cy="12" r="1.8"/></svg>';
  tiles.insertAdjacentElement("afterend", more);
  more.addEventListener("click", () => { tiles.classList.toggle("adm-more"); more.style.transform = tiles.classList.contains("adm-more") ? "rotate(90deg)" : ""; });

  const L = window.__L || ((en, ar) => en);
  // ---- stats
  const statsEl = document.getElementById("admStats");
  const fmtAgo = (iso) => {
    if (!iso) return "—";
    const diff = (new Date(iso).getTime() - Date.now()) / 1000;
    const units = [["day", 86400], ["hour", 3600], ["minute", 60]];
    const rtf = new Intl.RelativeTimeFormat(document.documentElement.lang === "ar" ? "ar" : "en", { numeric: "auto" });
    for (const [u, sec] of units) if (Math.abs(diff) >= sec) return rtf.format(Math.round(diff / sec), u);
    return L("just now", "الآن");
  };
  function postCount() { return (Array.isArray(window.__cmsBlogPosts) ? window.__cmsBlogPosts : window.BLOG_POSTS || []).length; }
  async function renderStats() {
    const ic = window.__admSvg || (() => "");
    const card = (c, icon, num, label) => `<div class="adm-stat" style="--c:${c}"><span class="adm-stat-ic">${ic(icon)}</span><b class="${num == null ? "adm-skel" : ""}">${num == null ? "&nbsp;&nbsp;&nbsp;" : num}</b><small>${label}</small></div>`;
    const br = window.__cmsBlogBridge;
    const local = (() => { try { return localStorage.getItem("admLastEdit"); } catch (e) { return null; } })();
    statsEl.innerHTML = card("#ff7a45", "news", postCount(), L("Posts", "المنشورات")) + card("#8b7bff", "layers", br ? br.projectCount() : 0, L("Projects", "المشاريع")) + card("#22d3c5", "clock", null, L("Last edit", "آخر تعديل"));
    let iso = br && br.lastEdit ? await br.lastEdit() : null;
    if (!iso) iso = local;
    statsEl.innerHTML = card("#ff7a45", "news", postCount(), L("Posts", "المنشورات")) + card("#8b7bff", "layers", br ? br.projectCount() : 0, L("Projects", "المشاريع")) + card("#22d3c5", "clock", fmtAgo(iso), L("Last edit", "آخر تعديل"));
  }
  window.__admRenderStats = renderStats;
  tabBtn("home").addEventListener("click", () => setTimeout(renderStats, 30));
  window.addEventListener("cms-blog-updated", () => { if (!document.getElementById("cmsTabHome").classList.contains("hidden")) renderStats(); });

  // ---- tap feedback (haptic-like)
  document.addEventListener("pointerdown", (e) => {
    if (e.pointerType === "mouse") return;
    const b = e.target.closest("#adminDashboardView button, #adminDashboardView .adm-tile");
    if (b && navigator.vibrate) { try { navigator.vibrate(8); } catch (x) {} }
  }, { passive: true });

  // ---- search
  const search = document.getElementById("admSearch");
  const results = document.getElementById("admResults");
  search.addEventListener("input", () => {
    const q = search.value.trim().toLowerCase();
    if (q) tiles.classList.add("adm-more");
    document.querySelectorAll("#admTiles .adm-tile").forEach((t) => {
      t.style.display = !q || t.textContent.toLowerCase().includes(q) ? "" : "none";
    });
    if (!q) { results.classList.add("hidden"); results.innerHTML = ""; return; }
    const posts = (Array.isArray(window.__cmsBlogPosts) ? window.__cmsBlogPosts : window.BLOG_POSTS || [])
      .filter((p) => ((p.titleEn || "") + " " + (p.titleAr || "") + " " + (p.captionAr || "")).toLowerCase().includes(q)).slice(0, 8);
    results.innerHTML = posts.length ? "<p class=adm-eyebrow>BLOG POSTS</p>" + posts.map((p) =>
      `<button type="button" class="adm-result" data-post="${String(p.id).replace(/"/g, "")}"><b></b><span>${p.type === "reel" ? "Reel" : "Carousel"}</span></button>`).join("") : "";
    results.querySelectorAll(".adm-result").forEach((r, i) => { r.querySelector("b").textContent = posts[i].titleAr || posts[i].titleEn || posts[i].id; });
    results.classList.toggle("hidden", !posts.length);
  });
  results.addEventListener("click", (e) => {
    const r = e.target.closest("[data-post]");
    if (!r) return;
    go("blog");
    window.dispatchEvent(new CustomEvent("blog-admin-edit", { detail: r.dataset.post }));
  });

  // ---- collapsible cards on phones
  function enhance() {
    if (!mq.matches) return;
    document.querySelectorAll("#adminDashboardView .cms-tab-panel").forEach((panel) => {
      if (panel.id === "cmsTabHome" || panel.id === "cmsTabBlog") return;
      const cards = Array.from(panel.querySelectorAll(".glass-card, .ios-subcard")).filter((c) => !c.parentElement.closest(".glass-card, .ios-subcard") || c.parentElement.closest(".cms-tab-panel") === panel && !c.parentElement.closest(".glass-card, .ios-subcard"));
      let first = false;
      cards.forEach((card) => {
        if (card.dataset.admCollapsible) return;
        const heading = card.querySelector("h3, h4");
        if (!heading) return;
        let head = heading;
        while (head.parentElement && head.parentElement !== card) head = head.parentElement;
        if (head.parentElement !== card) return;
        card.dataset.admCollapsible = "1";
        head.classList.add("adm-head");
        card.classList.add("adm-card");
        if (!first) card.classList.add("adm-collapsed");
        first = false;
        head.addEventListener("click", (e) => {
          if (e.target.closest("button, a, input, select, textarea, label")) return;
          card.classList.toggle("adm-collapsed");
        });
      });
    });
  }

  // ---- open on Home when the dashboard appears (phones)
  let wasOpen = false;
  const sync = () => {
    const open = !view.classList.contains("hidden");
    if (open && !wasOpen) { enhance(); if (mq.matches) go("home"); }
    wasOpen = open;
  };
  new MutationObserver(sync).observe(view, { attributes: true, attributeFilter: ["class"] });
  sync();
  window.__admEnhance = enhance;
})();

/* Theme: dark app-like admin by default, light switchable */
(function () {
  const root = document.documentElement;
  const KEY = "admTheme";
  const get = () => { try { return localStorage.getItem(KEY) || "dark"; } catch (e) { return "dark"; } };
  const apply = (th) => {
    root.classList.toggle("adm-dark", th === "dark");
    const b = document.getElementById("admThemeBtn");
    if (b) {
      b.setAttribute("aria-label", th === "dark" ? "Light mode" : "Dark mode"); b.title = b.getAttribute("aria-label");
      if (window.__admIconize) window.__admIconize(b, th === "dark" ? "sun" : "moon");
    }
  };
  const header = document.querySelector("#adminDashboardView header > div:last-child");
  if (header && !document.getElementById("admThemeBtn")) {
    const b = document.createElement("button");
    b.type = "button"; b.id = "admThemeBtn";
    b.className = "rounded-full bg-white/80 px-4 py-2.5 text-xs font-semibold text-obsidian";
    header.insertBefore(b, header.firstChild);
    b.addEventListener("click", () => { const n = get() === "dark" ? "light" : "dark"; try { localStorage.setItem(KEY, n); } catch (e) {} apply(n); });
  }
  apply(get()); setTimeout(() => apply(get()), 0); setTimeout(() => apply(get()), 600);
})();
