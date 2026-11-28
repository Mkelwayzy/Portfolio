/* Beige Studio design-education blog: carousel archive + viewer. */
(function () {
  /* Duplicate guards shared with the admin: same id, same Instagram post/reel, or same title. */
  function igKey(u) {
    const m = /instagram\.com\/(?:[\w.]+\/)?(?:p|reel|reels|tv)\/([\w-]+)/i.exec(String(u || ""));
    return m ? "ig:" + m[1] : "";
  }
  function titleKey(t) {
    return String(t || "").toLowerCase().replace(/[\u064B-\u065F\u0670\u0640]/g, "").replace(/[\s\p{P}\p{S}]+/gu, "");
  }
  function conflictKeys(p) {
    return [p.id ? "id:" + p.id : "", igKey(p.link), titleKey(p.titleAr) ? "ta:" + titleKey(p.titleAr) : "", titleKey(p.titleEn) ? "te:" + titleKey(p.titleEn) : ""].filter(Boolean);
  }
  window.__blogConflict = function (post, others) {
    const mine = conflictKeys(post);
    for (const o of others) {
      if (o === post || (o.id && o.id === post.id && post.__self)) continue;
      const theirs = conflictKeys(o);
      const hit = mine.find((k) => theirs.includes(k));
      if (hit) return { other: o, kind: hit.startsWith("ig:") ? "link" : hit.startsWith("id:") ? "id" : "title" };
    }
    return null;
  };
  window.__blogDedupe = function (list) {
    const seen = new Set(), out = [];
    for (const p of list || []) {
      const keys = conflictKeys(p);
      if (keys.some((k) => seen.has(k))) continue;
      keys.forEach((k) => seen.add(k));
      out.push(p);
    }
    return out;
  };

  let activeFilter = "all";
  let viewerPost = null;
  let viewerIndex = 0;
  let touchStartX = null;
  let touchStartY = null;

  function isAr() {
    return document.documentElement.lang === "ar";
  }

  function esc(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function formatDate(iso) {
    try {
      const locale = isAr() ? "ar-EG-u-nu-latn" : "en-GB";
      return new Intl.DateTimeFormat(locale, { day: "numeric", month: "long", year: "numeric" }).format(new Date(iso + "T12:00:00"));
    } catch (e) {
      return iso;
    }
  }

  function getPosts() {
    const all = Array.isArray(window.__cmsBlogPosts) ? window.__cmsBlogPosts : (Array.isArray(window.BLOG_POSTS) ? window.BLOG_POSTS : []);
    const now = Date.now();
    return window.__blogDedupe(all).filter((p) => !p.draft && !(p.publishAt && new Date(p.publishAt).getTime() > now));
  }

  window.addEventListener("cms-blog-updated", function () {
    const v = document.getElementById("blogView");
    if (v && !v.classList.contains("hidden") && typeof window.renderBlogContent === "function") window.renderBlogContent();
  });

  try { fetch("/assets/blog-en.json").then((r) => (r.ok ? r.json() : {})).then((j) => { window.__BEN = j; }).catch(() => {}); } catch (e) {}
  let ARTS = null, artsLoading = false;
  function loadArts() {
    if (ARTS || artsLoading) return;
    artsLoading = true;
    fetch("/assets/articles.json", { cache: "no-cache" }).then((r) => (r.ok ? r.json() : [])).then((j) => {
      ARTS = Array.isArray(j) ? j : [];
      const v = document.getElementById("blogView");
      if (v && !v.classList.contains("hidden")) window.renderBlogContent();
    }).catch(() => { ARTS = []; });
  }
  function filteredArts() {
    const a = ARTS || [];
    if (activeFilter === "all" || activeFilter === "articles") return a;
    if (activeFilter === "arfonts") return a.filter((x) => x.cat === "خطوط عربية");
    return [];
  }
  function filteredPosts() {
    const posts = getPosts();
    if (activeFilter === "articles" || activeFilter === "arfonts") return [];
    if (activeFilter === "all") return posts;
    return posts.filter((p) => p.series === activeFilter);
  }

  function renderFilters() {
    const wrap = document.getElementById("blogFilters");
    if (!wrap) return;
    const ar = isAr();
    const filters = [
      { key: "all", label: ar ? "الكل" : "All" },
      ...(ARTS && ARTS.length ? [{ key: "articles", label: ar ? "مقالات" : "Articles" }] : []),
      ...(ARTS && ARTS.some((x) => x.cat === "خطوط عربية") ? [{ key: "arfonts", label: ar ? "خطوط عربية" : "Arabic Fonts" }] : []),
      { key: "basics", label: ar ? "أساسيات الجرافيك" : "Design Basics" },
      { key: "african", label: ar ? "التصميم والحضارة الأفريقية" : "African Civilization" },
      { key: "islamic", label: ar ? "التصميم والحضارة الإسلامية" : "Islamic Civilization" },
      { key: "reels", label: ar ? "الريلز" : "Reels" }
    ];
    wrap.innerHTML = filters
      .map(
        (f) => `
        <button type="button" data-blog-filter="${f.key}"
          class="blog-filter-btn ${activeFilter === f.key ? "active" : ""}">${esc(f.label)}</button>`
      )
      .join("");
    wrap.querySelectorAll("[data-blog-filter]").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeFilter = btn.getAttribute("data-blog-filter");
        window.renderBlogContent();
      });
    });
  }

  function renderGrid() {
    const grid = document.getElementById("blogGrid");
    if (!grid) return;
    const ar = isAr();
    const posts = filteredPosts();
    const arts = filteredArts();
    const artCard = (a) => { const en = !ar && a.te; const T = en ? a.te : a.t, C = en ? a.ce : a.cat, H = (en ? "/en" : "") + "/articles/" + a.slug + ".html"; return `
        <a class="blog-card is-art" href="${esc(H)}" aria-label="${esc(T)}" style="display:block;text-decoration:none;color:inherit">
          <div class="blog-card-cover" style="aspect-ratio:1200/630"><img src="/assets/articles/${esc(a.slug)}${en ? "-en" : ""}.jpg" alt="${esc(en ? a.ae : a.alt)}" width="1200" height="630" loading="lazy" decoding="async" /><span class="blog-card-slides">${ar ? "مقال" : "Article"} · ${a.min} ${ar ? "د" : "min"}</span></div>
          <div class="blog-card-body"><span class="blog-card-series">${esc(C)}</span><h3 class="blog-card-title">${esc(T)}</h3><span class="blog-card-date">${formatDate(a.d)}</span></div>
        </a>`; };
    const artsHtml = arts.map(artCard).join("");
    if (!posts.length && !arts.length) {
      grid.innerHTML = `<p class="blog-empty">${ar ? "لا توجد مقالات بعد." : "No posts yet."}</p>`;
      return;
    }
    grid.innerHTML = artsHtml + posts
      .map((p) => {
        const title = ar ? p.titleAr : p.titleEn;
        const series = ar ? p.seriesAr : p.seriesEn;
        return `
        <article class="blog-card" data-blog-id="${esc(p.id)}" role="button" tabindex="0" aria-label="${esc(title)}">
          <div class="blog-card-cover${p.type === "reel" ? " is-reel" : ""}">
            <img src="${esc(__O(p.slides[0], 480))}" alt="${esc(title)}" loading="lazy" decoding="async" />
            <span class="blog-card-slides">${p.type === "reel" ? (ar ? "ريل" : "Reel") : p.slides.length + " " + (ar ? "سلايدات" : "slides")}</span>
            ${p.comingSoon ? `<span class="blog-card-soon">${ar ? "قريبًا" : "Soon"}</span>` : ""}
          </div>
          <div class="blog-card-body">
            <span class="blog-card-series">${esc(series)}</span>
            <h3 class="blog-card-title">${esc(title)}</h3>
            ${p.date ? `<span class="blog-card-date">${formatDate(p.date)}</span>` : ""}
          </div>
        </article>`;
      })
      .join("");
    grid.querySelectorAll("[data-blog-id]").forEach((card) => {
      const open = () => window.openBlogViewer(card.getAttribute("data-blog-id"));
      card.addEventListener("click", open);
      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          open();
        }
      });
    });
  }

  window.renderBlogContent = function () {
    const ar = isAr();
    const titleEl = document.getElementById("blogTitle");
    const subEl = document.getElementById("blogSubtitle");
    if (titleEl) titleEl.textContent = ar ? "المدونة" : "Blog";
    if (subEl)
      subEl.textContent = ar
        ? "كل كاروسيلات بيج إستوديو التعليمية في مكان واحد: تصفّحها سلايد بسلايد."
        : "Every Beige Studio educational carousel in one place, browsable slide by slide.";
    loadArts();
    renderFilters();
    renderGrid();
  };

  function updateViewer() {
    if (!viewerPost) return;
    const ar = isAr();
    const img = document.getElementById("blogViewerImage");
    const counter = document.getElementById("blogViewerCounter");
    const caption = document.getElementById("blogViewerCaption");
    const titleEl = document.getElementById("blogViewerTitle");
    const linkEl = document.getElementById("blogViewerLink");
    const dots = document.getElementById("blogViewerDots");
    if (img) {
      img.src = __O(viewerPost.slides[viewerIndex], 828);
      img.alt = (ar ? viewerPost.titleAr : viewerPost.titleEn) + " - " + (viewerIndex + 1);
    }
    let vid = document.getElementById("blogViewerVideo");
    if (viewerPost.video) {
      if (!vid) {
        vid = document.createElement("video");
        vid.id = "blogViewerVideo";
        vid.className = "blog-viewer-image";
        vid.controls = true;
        vid.playsInline = true;
        vid.preload = "metadata";
        img.parentNode.insertBefore(vid, img);
      }
      if (vid.getAttribute("data-src") !== viewerPost.video) {
        vid.setAttribute("data-src", viewerPost.video);
        vid.src = viewerPost.video;
        vid.poster = viewerPost.slides[0];
      }
      vid.style.display = "";
      if (img) img.style.display = "none";
    } else {
      if (vid) { vid.pause(); vid.style.display = "none"; }
      if (img) img.style.display = "";
    }
    if (counter) counter.textContent = `${viewerIndex + 1} / ${viewerPost.slides.length}`;
    if (titleEl) titleEl.textContent = ar ? viewerPost.titleAr : viewerPost.titleEn;
    if (caption) caption.textContent = ar ? (viewerPost.captionAr || "") : ((window.__BEN && window.__BEN[viewerPost.id]) || viewerPost.captionEn || viewerPost.captionAr || "");
    if (counter) counter.style.display = viewerPost.slides.length > 1 ? "" : "none";
    if (linkEl) {
      if (viewerPost.link) {
        linkEl.classList.remove("hidden");
        linkEl.href = viewerPost.link;
        linkEl.textContent = ar ? "شاهد المنشور ↗" : "View post ↗";
      } else {
        linkEl.classList.add("hidden");
        linkEl.removeAttribute("href");
      }
    }
    if (dots) {
      dots.innerHTML = viewerPost.slides
        .map(
          (_, i) =>
            `<button type="button" data-slide-dot="${i}" aria-label="${i + 1}" class="blog-dot ${i === viewerIndex ? "active" : ""}"></button>`
        )
        .join("");
      dots.querySelectorAll("[data-slide-dot]").forEach((dot) => {
        dot.addEventListener("click", () => {
          viewerIndex = Number(dot.getAttribute("data-slide-dot"));
          updateViewer();
        });
      });
    }
    ensureShareButton();
    const shareBtn = document.getElementById("blogViewerShare");
    if (shareBtn) shareBtn.textContent = ar ? "مشاركة" : "Share";
    const likeBtn = document.getElementById("blogViewerLike");
    if (likeBtn && viewerPost) {
      let liked = {};
      try { liked = JSON.parse(localStorage.getItem("mk-liked") || "{}"); } catch (e) {}
      likeBtn.setAttribute("aria-pressed", liked[viewerPost.id] ? "true" : "false");
      likeBtn.querySelector("span").textContent = ar ? "أعجبني" : "Like";
    }
    const followBtn = document.getElementById("blogViewerFollow");
    if (followBtn) followBtn.textContent = ar ? "تابعنا على إنستجرام" : "Follow on Instagram";
    try { history.replaceState(null, "", "#blog/" + viewerPost.id); } catch (e) {}
    const prevBtn = document.getElementById("blogViewerPrev");
    const nextBtn = document.getElementById("blogViewerNext");
    if (prevBtn) prevBtn.disabled = viewerIndex === 0;
    if (nextBtn) nextBtn.disabled = viewerIndex === viewerPost.slides.length - 1;
  }

  function postUrl(p) {
    return location.origin + "/p/" + encodeURIComponent(p.id) + ".html";
  }

  function ensureShareButton() {
    if (document.getElementById("blogViewerShare")) return;
    const meta = document.querySelector("#blogViewerModal .blog-viewer-meta");
    const link = document.getElementById("blogViewerLink");
    if (!meta || !link) return;
    const row = document.createElement("div");
    row.className = "blog-viewer-actions";
    const share = document.createElement("button");
    share.id = "blogViewerShare";
    share.type = "button";
    share.className = "blog-viewer-link";
    share.addEventListener("click", async () => {
      if (!viewerPost) return;
      const ar = isAr();
      const title = ar ? viewerPost.titleAr : viewerPost.titleEn;
      const data = { title, text: title, url: postUrl(viewerPost) };
      try {
        if (navigator.share) await navigator.share(data);
        else { await navigator.clipboard.writeText(data.url); share.textContent = ar ? "تم نسخ الرابط" : "Link copied"; setTimeout(updateViewer, 1500); }
      } catch (e) {}
    });
    const follow = document.createElement("a");
    follow.id = "blogViewerFollow";
    follow.className = "blog-viewer-link";
    follow.target = "_blank";
    follow.rel = "noopener";
    follow.href = "https://www.instagram.com/beigestudio.eg/";
    link.parentNode.insertBefore(row, link);
    row.appendChild(link);
    const like = document.createElement("button");
    like.id = "blogViewerLike";
    like.type = "button";
    like.className = "blog-viewer-link mk-like";
    like.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 21l7.8-7.6 1-1a5.5 5.5 0 0 0 0-7.8z"/></svg><span></span>' + [0, 1, 2, 3, 4, 5].map((n) => '<i style="--a:' + n * 60 + 'deg;--n:' + n + '"></i>').join("");
    like.addEventListener("click", () => {
      if (!viewerPost) return;
      let liked = {};
      try { liked = JSON.parse(localStorage.getItem("mk-liked") || "{}"); } catch (e) {}
      if (liked[viewerPost.id]) delete liked[viewerPost.id]; else liked[viewerPost.id] = 1;
      try { localStorage.setItem("mk-liked", JSON.stringify(liked)); } catch (e) {}
      like.classList.remove("mk-pop"); void like.offsetWidth;
      if (liked[viewerPost.id]) like.classList.add("mk-pop");
      updateViewer();
    });
    row.appendChild(like);
    row.appendChild(share);
    row.appendChild(follow);
  }

  window.openBlogViewer = function (postId) {
    const post = getPosts().find((p) => p.id === postId);
    const modal = document.getElementById("blogViewerModal");
    if (!post || !modal) return;
    viewerPost = post;
    viewerIndex = 0;
    if (window.mkGC) mkGC("/post/" + post.id, post.titleEn || post.id);
    modal.classList.remove("hidden");
    modal.classList.add("flex");
    document.body.classList.add("blog-viewer-open");
    updateViewer();
    const closeBtn = document.getElementById("blogViewerClose");
    if (closeBtn) closeBtn.focus();
  };

  function closeBlogViewer() {
    const _v = document.getElementById("blogViewerVideo");
    if (_v) _v.pause();
    const modal = document.getElementById("blogViewerModal");
    if (modal) {
      modal.classList.add("hidden");
      modal.classList.remove("flex");
    }
    document.body.classList.remove("blog-viewer-open");
    viewerPost = null;
    if (/^#blog\//.test(location.hash)) { try { history.replaceState(null, "", "#blog"); } catch (e) {} }
  }

  function stepViewer(delta) {
    if (!viewerPost) return;
    const next = viewerIndex + delta;
    if (next < 0 || next >= viewerPost.slides.length) return;
    viewerIndex = next;
    updateViewer();
  }

  document.addEventListener("DOMContentLoaded", () => {
    const modal = document.getElementById("blogViewerModal");
    if (!modal) return;
    document.getElementById("blogViewerClose")?.addEventListener("click", closeBlogViewer);
    modal.addEventListener("click", (e) => {
      if (e.target === modal) closeBlogViewer();
    });
    document.getElementById("blogViewerPrev")?.addEventListener("click", () => stepViewer(-1));
    document.getElementById("blogViewerNext")?.addEventListener("click", () => stepViewer(1));
    document.addEventListener("keydown", (e) => {
      if (!viewerPost) return;
      if (e.key === "Escape") closeBlogViewer();
      if (e.key === "ArrowLeft") stepViewer(-1);
      if (e.key === "ArrowRight") stepViewer(1);
    });
    const stage = document.getElementById("blogViewerStage");
    if (stage) {
      stage.addEventListener("touchstart", (e) => {
        touchStartX = e.touches[0].clientX;
        touchStartY = e.touches[0].clientY;
      }, { passive: true });
      stage.addEventListener("touchend", (e) => {
        if (touchStartX === null) return;
        const dx = e.changedTouches[0].clientX - touchStartX;
        const dy = e.changedTouches[0].clientY - touchStartY;
        touchStartX = null;
        touchStartY = null;
        if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.4) {
          stepViewer(dx < 0 ? 1 : -1);
        }
      }, { passive: true });
    }
    window.renderBlogContent();
    const m = /^#blog\/([\w-]+)/.exec(location.hash);
    if (m) {
      const id = m[1];
      const tryOpen = () => { if (getPosts().some((p) => p.id === id)) { window.PortfolioDataBridge?.switchPage?.("blog"); window.openBlogViewer(id); return true; } return false; };
      if (!tryOpen()) window.addEventListener("cms-blog-updated", tryOpen, { once: true });
    }
  });
})();
