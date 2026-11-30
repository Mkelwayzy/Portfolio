(() => {
  "strict";

  const LS = {
    theme: "mk-theme-v1",
    visitor: "mk-visitor-v1",
    session: "mk-session-v1",
    preferences: "mk-portfolio-preferences-v1"
  };
  const escape = (value) => String(value ?? "").replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#039;" }[char]));
  const isArabic = () => window.PortfolioDataBridge?.getLanguage?.() === "ar";
  const projects = () => window.PortfolioDataBridge?.getProjects?.() || [];
  let supabase = null;
  let availability = { status: "available", message_en: "Available for selected projects.", message_ar: "متاح للمشاريع المختارة.", expected_date: null, inquiries_enabled: true };

  function randomKey(prefix) {
    const bytes = new Uint8Array(16);
    crypto.getRandomValues(bytes);
    return `${prefix}_${Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("")}`;
  }

  function visitorKeys() {
    let visitor = localStorage.getItem(LS.visitor);
    if (!visitor) {
      visitor = randomKey("visitor");
      localStorage.setItem(LS.visitor, visitor);
    }
    let session = sessionStorage.getItem(LS.session);
    if (!session) {
      session = randomKey("session");
      sessionStorage.setItem(LS.session, session);
    }
    return { visitor, session };
  }

  async function getSupabase() {
    if (supabase) return supabase;
    supabase = window.PortfolioDataBridge?.getSupabase?.() || null;
    if (!supabase) {
      await new Promise((resolve) => setTimeout(resolve, 300));
      supabase = window.PortfolioDataBridge?.getSupabase?.() || null;
    }
    return supabase;
  }

  function modalShell(id, title, content, compact = false) {
    const existing = document.getElementById(id);
    if (existing) existing.remove();
    const el = document.createElement("div");
    el.id = id;
    el.className = "upgrade-modal";
    el.setAttribute("role", "dialog");
    el.setAttribute("aria-modal", "true");
    el.innerHTML = `<div class="upgrade-dialog ${compact ? "compact" : ""}"><div class="upgrade-actions"><div><span class="upgrade-kicker">${isArabic() ? "استوديو مصطفى خالد" : "Mostafa Khaled Studio"}</span><h2 class="upgrade-title">${escape(title)}</h2></div><button type="button" class="upgrade-close" aria-label="${isArabic() ? "إغلاق" : "Close"}">×</button></div>${content}</div>`;
    document.body.appendChild(el);
    el.querySelector(".upgrade-close").addEventListener("click", () => el.remove());
    el.addEventListener("mousedown", (event) => { if (event.target === el) el.remove(); });
    el.querySelector("input,textarea,select,button")?.focus();
    return el;
  }

  function applyTheme(theme, animate = true) {
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (animate && !reduced) document.body.classList.add("theme-transition");
    document.documentElement.dataset.theme = theme;
    if (animate) localStorage.setItem(LS.theme, theme);
    document.querySelectorAll('meta[name="theme-color"]').forEach((meta) => { meta.content = theme === "dark" ? "#141517" : "#D9DADB"; });
    document.documentElement.style.colorScheme = theme;
    if (animate && !reduced) setTimeout(() => document.body.classList.remove("theme-transition"), 260);
  }

  function initializeTheme() {
    let theme = localStorage.getItem(LS.theme);
    if (!theme) theme = matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    applyTheme(theme, false);
    try { matchMedia("(prefers-color-scheme: dark)").addEventListener("change", (e) => { if (!localStorage.getItem(LS.theme)) { document.documentElement.dataset.theme = e.matches ? "dark" : "light"; } }); } catch (err) {}
    const utilities = document.getElementById("headerUtilityControls");
    if (!utilities || document.getElementById("themeToggleBtn")) return;
    const button = document.createElement("button");
    button.id = "themeToggleBtn";
    button.type = "button";
    button.className = "h-8 px-2.5 rounded-full text-[#111214] hover:bg-white/60 transition-all";
    button.setAttribute("aria-label", "Toggle theme");
    const SUN = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
    const MOON = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>';
    const paint = () => { const d = document.documentElement.dataset.theme === "dark"; button.innerHTML = d ? SUN : MOON; button.setAttribute("aria-label", d ? "Switch to light theme" : "Switch to dark theme"); };
    paint();
    new MutationObserver(paint).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    utilities.insertBefore(button, utilities.firstChild);
    button.addEventListener("click", () => applyTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark"));
  }

  function normalizeText(value) {
    return String(value || "")
      .toLocaleLowerCase()
      .normalize("NFKC")
      .replace(/[إأآا]/g, "ا")
      .replace(/ى/g, "ي")
      .replace(/ة/g, "ه")
      .replace(/[^\p{L}\p{N}\s]+/gu, " ");
  }

  function searchProjects(query) {
    const normalized = normalizeText(query);
    if (!normalized.trim()) return projects();
    const terms = normalized.split(/\s+/).filter(Boolean);
    const scores = { "3d": ["3d", "cgi", "blender", "product", "exhibition", "booth"], branding: ["brand", "branding", "identity", "logo"], social: ["social", "campaign", "marketing"], realestate: ["real estate", "عقار", "compound", "property"], packaging: ["packaging", "package", "product"], ui: ["ui", "interface", "app", "application"] };
    return projects().map((project) => {
      const text = normalizeText([
        project.titleEn, project.titleAr, project.categoryEn, project.categoryAr,
        project.descriptionEn, project.descriptionAr, project.deliverablesEn, project.deliverablesAr,
        project.location, project.locationAr, ...(project.tools || [])
      ].filter(Boolean).join(" "));
      let score = 0;
      terms.forEach((term) => {
        if (text.includes(term)) score += 4;
        Object.entries(scores).forEach(([, words]) => {
          if (words.includes(term) && words.some((word) => text.includes(word))) score += 2;
        });
      });
      return { project, score };
    }).filter((entry) => entry.score > 0).sort((a, b) => b.score - a.score).map((entry) => entry.project).slice(0, 9);
  }

  function openSearch() {
    const title = isArabic() ? "ابحث في الأعمال" : "Search projects";
    const modal = modalShell("portfolioSearchModal", title, `
      <div class="upgrade-search"><input id="portfolioSearchInput" type="search" autocomplete="off" placeholder="${isArabic() ? "مثال: هوية عقارية أو معرض 3D..." : "Try: 3D product, exhibition, branding..."}" /></div>
      <div id="portfolioSearchResults" class="upgrade-results"></div>
    `);
    const input = modal.querySelector("#portfolioSearchInput");
    const results = modal.querySelector("#portfolioSearchResults");
    const render = () => {
      const found = searchProjects(input.value);
      results.innerHTML = found.map((project) => `
        <button type="button" class="upgrade-result" data-project-id="${project.id}">
          <img src="${escape(project.imageUrl)}" alt="" loading="lazy" />
          <div><strong>${escape(isArabic() ? project.titleAr : project.titleEn)}</strong><span>${escape(isArabic() ? project.categoryAr : project.categoryEn)} · ${escape(project.year)}</span></div>
        </button>
      `).join("") || `<p>${isArabic() ? "لا توجد نتائج مطابقة." : "No matching projects found."}</p>`;
      results.querySelectorAll("[data-project-id]").forEach((button) => button.addEventListener("click", () => {
        modal.remove();
        window.PortfolioDataBridge?.openProject?.(Number(button.dataset.projectId));
      }));
    };
    input.addEventListener("input", render);
    render();
  }

  function openCommandPalette() {
    const commands = [
      { label: isArabic() ? "العودة للرئيسية" : "Go to Home", action: () => window.PortfolioDataBridge?.switchPage?.("home") },
      { label: isArabic() ? "تصفح الأعمال" : "Browse Projects", action: openSearch },
      { label: isArabic() ? "السيرة المهنية" : "Open Resume", action: () => window.PortfolioDataBridge?.switchPage?.("resume") },
      { label: isArabic() ? "الشركاء" : "Open Partners", action: () => window.PortfolioDataBridge?.switchPage?.("partners") },
      { label: isArabic() ? "نبذة عني" : "Open About", action: () => window.PortfolioDataBridge?.switchPage?.("about") },
      { label: isArabic() ? "التواصل" : "Open Contact", action: openContactForm },
      { label: isArabic() ? "سؤال موجز للمشروع" : "Create Project Brief", action: openBrief },
      { label: isArabic() ? "توليد بورتفوليو PDF" : "Create Custom PDF", action: openPdfSelector },
      { label: isArabic() ? "التبديل للوضع الداكن" : "Switch to Dark Theme", action: () => applyTheme("dark") },
      { label: isArabic() ? "التبديل للوضع الفاتح" : "Switch to Light Theme", action: () => applyTheme("light") }
    ];
    const blogList = Array.isArray(window.__cmsBlogPosts) ? window.__cmsBlogPosts : (window.BLOG_POSTS || []);
    blogList.filter((p) => p && p.id && !p.draft && !p.comingSoon && !(p.publishAt && new Date(p.publishAt) > new Date())).forEach((p) => {
      commands.push({ label: `${isArabic() ? "مدونة: " : "Blog: "}${p.titleAr} ${p.titleEn || ""}`.trim(), action: () => { window.PortfolioDataBridge?.switchPage?.("blog"); setTimeout(() => window.openBlogViewer?.(p.id), 150); } });
    });
    const modal = modalShell("commandPalette", isArabic() ? "لوحة الأوامر" : "Command palette", `<div class="command-palette"><input id="commandInput" type="search" autocomplete="off" placeholder="${isArabic() ? "ابحث عن أمر..." : "Search commands..."}" /><div id="commandList" class="command-list"></div></div>`, true);
    const input = modal.querySelector("#commandInput");
    const list = modal.querySelector("#commandList");
    let filtered = commands;
    let active = 0;
    const render = () => {
      list.innerHTML = filtered.map((command, index) => `<button type="button" class="command-item ${index === active ? "active" : ""}" data-index="${index}"><span>${escape(command.label)}</span><span>↵</span></button>`).join("");
      list.querySelectorAll(".command-item").forEach((item) => item.addEventListener("click", () => {
        modal.remove();
        filtered[Number(item.dataset.index)].action();
      }));
    };
    input.addEventListener("input", () => {
      const term = normalizeText(input.value);
      filtered = commands.filter((command) => normalizeText(command.label).includes(term));
      active = 0;
      render();
    });
    input.addEventListener("keydown", (event) => {
      if (event.key === "ArrowDown") { active = Math.min(filtered.length - 1, active + 1); event.preventDefault(); render(); }
      if (event.key === "ArrowUp") { active = Math.max(0, active - 1); event.preventDefault(); render(); }
      if (event.key === "Enter" && filtered[active]) { modal.remove(); filtered[active].action(); }
      if (event.key === "Escape") modal.remove();
    });
    render();
  }

  async function recordEvent(eventType, metadata = {}) {
    if (sessionStorage.getItem("mk-analytics-opt-out") === "1" || sessionStorage.getItem("mk-no-analytics-table") === "1") return;
    const keys = visitorKeys();
    try {
      const client = await getSupabase();
      if (!client) return;
      const { error: insertError } = await client.from("portfolio_analytics_events").insert({
        visitor_key: keys.visitor,
        session_key: keys.session,
        event_type: eventType,
        project_id: metadata.projectId ? String(metadata.projectId) : null,
        path: location.hash || location.pathname,
        metadata
      });
      if (insertError && (insertError.code === "PGRST205" || insertError.code === "42P01")) sessionStorage.setItem("mk-no-analytics-table", "1");
    } catch (error) {
      console.debug("Analytics event was not recorded.", error);
    }
  }

  let availabilityLoaded = false;
  async function loadAvailability() {
    try {
      if (sessionStorage.getItem("mk-no-availability-table") === "1") return;
      const client = await getSupabase();
      if (!client) return;
      const { data, error: availError } = await client.from("portfolio_availability").select("*").eq("id", 1).maybeSingle();
      if (availError && (availError.code === "PGRST205" || availError.code === "42P01")) sessionStorage.setItem("mk-no-availability-table", "1");
      if (data) { availability = data; availabilityLoaded = true; }
    } catch (error) {
      console.debug("Availability could not be loaded.", error);
    }
  }

  function availabilityBanner() {
    if (!availabilityLoaded) return;
    if (!availability?.status) return;
    const current = document.getElementById("availabilityUpgradeBanner");
    if (current) current.remove();
    const arabic = isArabic();
    const statusLabel = availability.status === "limited" ? (arabic ? "توفر محدود" : "Limited Availability") : availability.status === "unavailable" ? (arabic ? "غير متاح حاليًا" : "Currently Unavailable") : (arabic ? "متاح للمشاريع" : "Available for Projects");
    const message = arabic ? availability.message_ar : availability.message_en;
    const banner = document.createElement("aside");
    banner.id = "availabilityUpgradeBanner";
    banner.className = "availability-banner";
    banner.innerHTML = `<button type="button"><span class="upgrade-status"><span class="upgrade-status-dot ${availability.status}"></span>${escape(statusLabel)}</span><span style="display:block;margin-top:6px;font-size:11px;line-height:1.5">${escape(message)}${availability.expected_date ? `<br>${escape(arabic ? "موعد عودة الاتاحة" : "Next availability")}: ${escape(availability.expected_date)}` : ""}</span></button>`;
    banner.querySelector("button").addEventListener("click", openContactForm);
    document.body.appendChild(banner);
  }

  function contactTargets() {
    const wa = (document.getElementById("contactWaLink")?.href || "").match(/wa\.me\/(\d+)/);
    const em = (document.getElementById("contactEmailLink")?.getAttribute("href") || "").replace(/^mailto:/i, "").split("?")[0];
    return { wa: wa ? wa[1] : "201002779252", email: em || "mkelwayzy@gmail.com" };
  }

  function sendViaWhatsApp(payload, lines) {
    const t = contactTargets();
    const text = (isArabic() ? "مرحبًا مصطفى، لدي استفسار عن مشروع:" : "Hi Mostafa, I have a project inquiry:") + "\n\n" + lines.filter(([, v]) => String(v || "").trim()).map(([k, v]) => `${k}: ${String(v).trim()}`).join("\n");
    const url = `https://wa.me/${t.wa}?text=${encodeURIComponent(text)}`;
    const mail = `mailto:${t.email}?subject=${encodeURIComponent(isArabic() ? "استفسار عن مشروع" : "Project inquiry")}&body=${encodeURIComponent(text)}`;
    const w = window.open(url, "_blank", "noopener");
    if (!w) location.href = url;
    return mail;
  }

  function emailFallbackHtml(mail) {
    return `${isArabic() ? "تم فتح واتساب برسالة جاهزة. " : "WhatsApp opened with your message ready. "}<a href="${mail}" style="text-decoration:underline">${isArabic() ? "أو أرسلها بالبريد" : "Or send by email"}</a>`;
  }

  async function deliverInquiry(subjectTag, lines, statusEl, replyTo) {
    const t = contactTargets();
    const L = isArabic();
    const fields = lines.filter(([, v]) => String(v || "").trim());
    const text = (L ? "مرحبًا مصطفى، لدي استفسار عن مشروع:" : "Hi Mostafa, I have a project inquiry:") + "\n\n" + fields.map(([k, v]) => `${k}: ${String(v).trim()}`).join("\n");
    const wa = `https://wa.me/${t.wa}?text=${encodeURIComponent(text)}`;
    const mail = `mailto:${t.email}?subject=${encodeURIComponent(L ? "استفسار عن مشروع" : "Project inquiry")}&body=${encodeURIComponent(text)}`;
    statusEl.textContent = L ? "جارٍ الإرسال…" : "Sending…";
    try {
      const body = { _subject: `Portfolio ${subjectTag}: ${fields[0] ? fields[0][1] : ""}`.slice(0, 150), _template: "table", _captcha: "false", message: text };
      fields.forEach(([k, v]) => { body[k] = String(v); });
      if (replyTo) body._replyto = replyTo;
      const res = await fetch(`https://formsubmit.co/ajax/${encodeURIComponent(t.email)}`, { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify(body) });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || String(data.success) !== "true") throw new Error(data.message || "send failed");
      statusEl.innerHTML = `${L ? "تم الإرسال، وهنرد عليك قريبًا. " : "Sent. I will get back to you soon. "}<a href="${wa}" target="_blank" rel="noopener" style="text-decoration:underline">${L ? "كلمني على واتساب" : "Chat on WhatsApp too"}</a>`;
      return true;
    } catch (error) {
      console.warn("form delivery failed, using WhatsApp", error);
      const w = window.open(wa, "_blank", "noopener");
      if (!w) location.href = wa;
      statusEl.innerHTML = `${L ? "تم فتح واتساب برسالة جاهزة. " : "WhatsApp opened with your message ready. "}<a href="${mail}" style="text-decoration:underline">${L ? "أو أرسلها بالبريد" : "Or send by email"}</a>`;
      return false;
    }
  }

  async function submitInquiry(payload) {
    payload.description = payload.description || payload.brief?.description || "";
    payload.spam_score = spamScore(payload);
    if (payload.spam_score >= 3) payload.status = "spam";
    const client = await getSupabase();
    if (!client) throw new Error(isArabic() ? "الخدمة غير متاحة حاليًا." : "Submission service is unavailable.");
    const { error } = await client.from("portfolio_inquiries").insert(payload);
    if (error) throw error;
  }

  function spamScore(payload) {
    let score = 0;
    const text = `${payload.name || ""} ${payload.description || ""}`.toLowerCase();
    if (/https?:\/\/|www\./i.test(text)) score += 2;
    if (/buy now|crypto|casino|seo.{0,20}guarantee/i.test(text)) score += 2;
    if (!payload.email && !payload.description) score += 1;
    return score;
  }

  function openContactForm() {
    if (availability.status === "unavailable" || availability.inquiries_enabled === false) {
      alert(isArabic() ? "الاستفسارات مغلقة حاليًا. يرجى التواصل عبر القنوات المتاحة." : "New inquiries are currently closed. Please use an existing contact channel.");
      return;
    }
    const modal = modalShell("projectContactModal", isArabic() ? "ابدأ مشروعك" : "Start a Project", `
      <form id="upgradeContactForm">
        <div class="brief-progress"><span id="contactProgress" style="width:50%"></span></div>
        <section class="brief-step active" data-cstep="1">
          <div class="upgrade-grid">
            <label class="upgrade-field">${isArabic() ? "الاسم" : "Name"}<input name="name" required maxlength="120" /></label>
            <label class="upgrade-field">${isArabic() ? "البريد الإلكتروني" : "Email"}<input name="email" type="email" required maxlength="180" /></label>
            <label class="upgrade-field">${isArabic() ? "نوع المشروع" : "Project type"}<select name="project_type"><option value="Graphic Design">${isArabic() ? "تصميم جرافيك" : "Graphic Design"}</option><option value="Branding & Visual Identity">${isArabic() ? "العلامة التجارية والهوية البصرية" : "Branding & Visual Identity"}</option><option value="Social Media Design">${isArabic() ? "تصميم السوشيال ميديا" : "Social Media Design"}</option><option value="Print & Editorial">${isArabic() ? "تصميم المطبوعات والتحرير" : "Print & Editorial"}</option><option value="3D Product Visualization">${isArabic() ? "تصوير المنتجات ثلاثي الأبعاد" : "3D Product Visualization"}</option><option value="Exhibition & Spatial Design">${isArabic() ? "تصميم المعارض والمساحات" : "Exhibition & Spatial Design"}</option><option value="Motion Graphics">${isArabic() ? "موشن جرافيك" : "Motion Graphics"}</option><option value="Other">${isArabic() ? "أخرى" : "Other"}</option></select></label>
            <label class="upgrade-field">${isArabic() ? "الميزانية" : "Budget"}<select name="budget"><option value="Not specified">${isArabic() ? "غير محددة" : "Not specified"}</option><option value="Under $1,000">${isArabic() ? "أقل من 1,000 دولار" : "Under $1,000"}</option><option value="$1,000–$3,000">${isArabic() ? "من 1,000 إلى 3,000 دولار" : "$1,000–$3,000"}</option><option value="$3,000–$7,000">${isArabic() ? "من 3,000 إلى 7,000 دولار" : "$3,000–$7,000"}</option><option value="$7,000+">${isArabic() ? "7,000 دولار أو أكثر" : "$7,000+"}</option></select></label>
          </div>
        </section>
        <section class="brief-step" data-cstep="2">
          <label class="upgrade-field">${isArabic() ? "وصف المشروع" : "Project description"}<textarea name="description" required maxlength="5000" rows="5"></textarea></label>
          <div class="upgrade-grid">
            <label class="upgrade-field">${isArabic() ? "اسم الشركة (اختياري)" : "Company (optional)"}<input name="company" maxlength="160" /></label>
            <label class="upgrade-field">${isArabic() ? "الدولة (اختياري)" : "Country (optional)"}<input name="country" maxlength="100" /></label>
          </div>
        </section>
        <input name="website" type="text" tabindex="-1" autocomplete="off" aria-hidden="true" style="position:absolute;left:0;top:0;width:1px;height:1px;opacity:0;overflow:hidden;pointer-events:none" />
        <p id="upgradeContactStatus" class="upgrade-kicker" aria-live="polite"></p>
        <div class="upgrade-actions"><button type="button" class="upgrade-btn secondary" id="contactSecondary">${isArabic() ? "إنشاء موجز تفصيلي" : "Create detailed brief"}</button><button type="submit" class="upgrade-btn" id="contactPrimary">${isArabic() ? "التالي" : "Next"}</button></div>
      </form>
    `);
    const cForm = modal.querySelector("form");
    const cSecondary = modal.querySelector("#contactSecondary");
    const cPrimary = modal.querySelector("#contactPrimary");
    let cStep = 1;
    cForm.noValidate = true;
    const showCStep = () => {
      cForm.querySelectorAll("[data-cstep]").forEach((el) => el.classList.toggle("active", Number(el.dataset.cstep) === cStep));
      modal.querySelector("#contactProgress").style.width = `${cStep * 50}%`;
      cSecondary.textContent = cStep === 1 ? (isArabic() ? "إنشاء موجز تفصيلي" : "Create detailed brief") : (isArabic() ? "السابق" : "Back");
      cPrimary.textContent = cStep === 1 ? (isArabic() ? "التالي" : "Next") : (isArabic() ? "إرسال" : "Send");
      cPrimary.classList.toggle("is-send", cStep === 2);
    };
    cSecondary.addEventListener("click", () => { if (cStep === 1) { modal.remove(); openBrief(); } else { cStep = 1; showCStep(); } });
    modal.querySelector("form").addEventListener("submit", async (event) => {
      event.preventDefault();
      if (event.currentTarget.website?.value) return;
      if (cStep === 1) {
        const bad = [...cForm.querySelectorAll('[data-cstep="1"] [required]')].find((f) => !f.reportValidity());
        if (!bad) { cStep = 2; showCStep(); }
        return;
      }
      if (!cForm.elements.description.reportValidity()) return;
      const form = new FormData(event.currentTarget);
      const payload = {
        kind: "contact",
        name: String(form.get("name") || "").trim(),
        company: String(form.get("company") || "").trim(),
        email: String(form.get("email") || "").trim(),
        country: String(form.get("country") || "").trim(),
        project_type: String(form.get("project_type") || "").trim(),
        budget: String(form.get("budget") || "").trim(),
        description: String(form.get("description") || "").trim(),
        brief: {},
        attachment_names: [],
        status: "new"
      };
      const status = modal.querySelector("#upgradeContactStatus");
      const L = isArabic();
      const btn = event.submitter; if (btn) { btn.disabled = true; btn.classList.add("plane-go"); setTimeout(() => btn.classList.remove("plane-go"), 950); }
      await deliverInquiry("inquiry", [
        [L ? "الاسم" : "Name", payload.name], [L ? "الشركة" : "Company", payload.company], [L ? "البريد" : "Email", payload.email],
        [L ? "الدولة" : "Country", payload.country], [L ? "نوع المشروع" : "Project type", payload.project_type],
        [L ? "الميزانية" : "Budget", payload.budget], [L ? "الوصف" : "Description", payload.description]
      ], status, payload.email);
      if (btn) btn.disabled = false;
    });
  }

  function openBrief() {
    if (availability.status === "unavailable" || availability.inquiries_enabled === false) {
      openContactForm();
      return;
    }
    const modal = modalShell("projectBriefModal", isArabic() ? "مولد موجز المشروع" : "Project Brief Generator", `
      <form id="upgradeBriefForm">
        <div class="brief-progress"><span id="briefProgress" style="width:25%"></span></div>
        <section class="brief-step active" data-step="1">
          <label class="upgrade-field">${isArabic() ? "عنوان المشروع" : "Project title"}<input name="title" required maxlength="160" /></label>
          <label class="upgrade-field">${isArabic() ? "نوع المشروع" : "Project type"}<select name="projectType" required><option value="Graphic Design">${isArabic() ? "تصميم جرافيك" : "Graphic Design"}</option><option value="Branding & Visual Identity">${isArabic() ? "العلامة التجارية والهوية البصرية" : "Branding & Visual Identity"}</option><option value="Social Media Design">${isArabic() ? "تصميم السوشيال ميديا" : "Social Media Design"}</option><option value="Print & Editorial">${isArabic() ? "تصميم المطبوعات والتحرير" : "Print & Editorial"}</option><option value="3D Product Visualization">${isArabic() ? "تصوير المنتجات ثلاثي الأبعاد" : "3D Product Visualization"}</option><option value="Exhibition & Spatial Design">${isArabic() ? "تصميم المعارض والمساحات" : "Exhibition & Spatial Design"}</option><option value="Motion Graphics">${isArabic() ? "موشن جرافيك" : "Motion Graphics"}</option><option value="Other">${isArabic() ? "أخرى" : "Other"}</option></select></label>
          <label class="upgrade-field">${isArabic() ? "اسم الشركة أو العلامة" : "Company / brand"}<input name="company" maxlength="160" /></label>
        </section>
        <section class="brief-step" data-step="2">
          <div class="upgrade-grid"><label class="upgrade-field">${isArabic() ? "المجال الصناعي" : "Industry"}<input name="industry" maxlength="160" /></label><label class="upgrade-field">${isArabic() ? "الجمهور المستهدف" : "Target audience"}<input name="audience" maxlength="240" /></label><label class="upgrade-field">${isArabic() ? "الدولة المستهدفة" : "Target country"}<input name="targetCountry" maxlength="100" /></label><label class="upgrade-field">${isArabic() ? "الميزانية" : "Budget"}<input name="budget" maxlength="100" /></label></div>
          <label class="upgrade-field">${isArabic() ? "الأهداف والمتطلبات التفصيلية" : "Objectives & requirements"}<textarea name="requirements" required maxlength="5000" rows="6"></textarea></label>
        </section>
        <section class="brief-step" data-step="3">
          <label class="upgrade-field">${isArabic() ? "المخرجات المطلوبة" : "Required deliverables"}<textarea name="deliverables" required maxlength="3000" rows="4"></textarea></label>
          <div class="upgrade-grid"><label class="upgrade-field">${isArabic() ? "حجم المشروع" : "Estimated size"}<select name="size"><option value="Small">${isArabic() ? "صغير" : "Small"}</option><option value="Medium">${isArabic() ? "متوسط" : "Medium"}</option><option value="Large">${isArabic() ? "كبير" : "Large"}</option></select></label><label class="upgrade-field">${isArabic() ? "الجدول الزمني" : "Timeline"}<input name="timeline" maxlength="160" /></label></div>
          <label class="upgrade-field">${isArabic() ? "طريقة التواصل المفضلة" : "Preferred communication"}<select name="communication"><option value="WhatsApp">${isArabic() ? "واتساب" : "WhatsApp"}</option><option value="Email">${isArabic() ? "البريد الإلكتروني" : "Email"}</option><option value="Video call">${isArabic() ? "مكالمة فيديو" : "Video call"}</option></select></label>
          <label class="upgrade-field">${isArabic() ? "مراجع وملفات (أسماء الملفات فقط)" : "Reference files (names only)"}<input name="files" type="file" multiple accept=".pdf,.jpg,.jpeg,.png,.webp,.zip" /></label>
        </section>
        <section class="brief-step" data-step="4"><div id="briefReview" class="upgrade-grid"></div></section>
        <p id="briefStatus" class="upgrade-kicker" aria-live="polite"></p>
        <div class="upgrade-actions"><button type="button" id="briefBack" class="upgrade-btn secondary">${isArabic() ? "السابق" : "Back"}</button><button type="button" id="briefNext" class="upgrade-btn">${isArabic() ? "التالي" : "Next"}</button></div>
      </form>
    `);
    let step = 1;
    const form = modal.querySelector("form");
    const progress = modal.querySelector("#briefProgress");
    const back = modal.querySelector("#briefBack");
    const next = modal.querySelector("#briefNext");
    const status = modal.querySelector("#briefStatus");
    const showStep = () => {
      modal.querySelectorAll(".brief-step").forEach((section) => section.classList.toggle("active", Number(section.dataset.step) === step));
      progress.style.width = `${step * 25}%`;
      back.disabled = step === 1;
      next.textContent = step === 4 ? (isArabic() ? "إرسال عبر واتساب" : "Send via WhatsApp") : (isArabic() ? "التالي" : "Next");
      if (step === 4) {
        const data = new FormData(form);
        const names = [...(form.elements.files?.files || [])].map((file) => file.name);
        const entries = [
          ["title", data.get("title")], ["projectType", data.get("projectType")], ["company", data.get("company")],
          ["industry", data.get("industry")], ["audience", data.get("audience")], ["targetCountry", data.get("targetCountry")],
          ["budget", data.get("budget")], ["deliverables", data.get("deliverables")], ["timeline", data.get("timeline")],
          ["communication", data.get("communication")], ["files", names.join(", ") || "None"]
        ];
        modal.querySelector("#briefReview").innerHTML = entries.map(([key, value]) => `<div><span class="upgrade-kicker">${escape(key)}</span><p style="margin:4px 0 0;font-size:12px">${escape(value)}</p></div>`).join("");
      }
    };
    back.addEventListener("click", () => { if (step > 1) { step -= 1; showStep(); } });
    next.addEventListener("click", async () => {
      if (step < 4) {
        const section = modal.querySelector(`.brief-step[data-step="${step}"]`);
        const fields = [...section.querySelectorAll("[required]")];
        if (fields.some((field) => !field.reportValidity())) return;
        step += 1;
        showStep();
        return;
      }
      const data = new FormData(form);
      const names = [...(form.elements.files?.files || [])].map((file) => file.name).filter((name) => name.length <= 180);
      const brief = {
        title: String(data.get("title") || ""),
        projectType: String(data.get("projectType") || ""),
        company: String(data.get("company") || ""),
        industry: String(data.get("industry") || ""),
        audience: String(data.get("audience") || ""),
        targetCountry: String(data.get("targetCountry") || ""),
        budget: String(data.get("budget") || ""),
        requirements: String(data.get("requirements") || ""),
        deliverables: String(data.get("deliverables") || ""),
        size: String(data.get("size") || ""),
        timeline: String(data.get("timeline") || ""),
        communication: String(data.get("communication") || "")
      };
      const L = isArabic();
      next.disabled = true;
      await deliverInquiry("brief", [
        [L ? "عنوان المشروع" : "Project title", brief.title], [L ? "النوع" : "Type", brief.projectType], [L ? "الشركة" : "Company", brief.company],
        [L ? "المجال" : "Industry", brief.industry], [L ? "الجمهور" : "Audience", brief.audience], [L ? "الدولة المستهدفة" : "Target country", brief.targetCountry],
        [L ? "الميزانية" : "Budget", brief.budget], [L ? "المتطلبات" : "Requirements", brief.requirements], [L ? "المخرجات" : "Deliverables", brief.deliverables],
        [L ? "الحجم" : "Size", brief.size], [L ? "الجدول الزمني" : "Timeline", brief.timeline], [L ? "التواصل المفضل" : "Preferred contact", brief.communication],
        [L ? "ملفات (أرسلها في المحادثة)" : "Files (send in chat)", names.join(", ")]
      ], status, null);
      next.disabled = false;
    });
    showStep();
  }

  async function openPdfSelector() {
    const modal = modalShell("customPdfModal", isArabic() ? "أنشئ بورتفوليو مخصص" : "Create a Custom Portfolio PDF", `
      <div class="upgrade-actions"><label class="upgrade-field" style="width:220px">${isArabic() ? "تصفية حسب التصنيف" : "Filter by category"}<select id="pdfCategoryFilter"><option value="">${isArabic() ? "كل التصنيفات" : "All categories"}</option></select></label><button type="button" id="selectAllPdfProjects" class="upgrade-btn secondary">${isArabic() ? "تحديد الكل" : "Select all"}</button></div>
      <div id="pdfProjectList" class="pdf-project-list"></div>
      <p id="pdfStatus" class="upgrade-kicker" aria-live="polite"></p>
      <button type="button" id="generatePdfBtn" class="upgrade-btn">${isArabic() ? "إنشاء PDF وتنزيله" : "Generate & download PDF"}</button>
    `);
    const filter = modal.querySelector("#pdfCategoryFilter");
    const list = modal.querySelector("#pdfProjectList");
    const categories = [...new Set(projects().map((project) => isArabic() ? project.categoryAr : project.categoryEn).filter(Boolean))].sort();
    filter.innerHTML += categories.map((category) => `<option value="${escape(category)}">${escape(category)}</option>`).join("");
    const renderList = () => {
      const category = filter.value;
      const visible = projects().filter((project) => !category || (isArabic() ? project.categoryAr : project.categoryEn) === category);
      list.innerHTML = visible.map((project) => `<label class="pdf-project-option"><input type="checkbox" name="selectedPdfProject" value="${project.id}" checked /><span><strong>${escape(isArabic() ? project.titleAr : project.titleEn)}</strong><br><span class="upgrade-kicker">${escape(isArabic() ? project.categoryAr : project.categoryEn)}</span></span></label>`).join("");
    };
    filter.addEventListener("change", renderList);
    modal.querySelector("#selectAllPdfProjects").addEventListener("click", () => list.querySelectorAll("input").forEach((input) => { input.checked = true; }));
    renderList();
    modal.querySelector("#generatePdfBtn").addEventListener("click", async () => {
      const selectedIds = new Set([...list.querySelectorAll("input:checked")].map((input) => Number(input.value)));
      const selected = projects().filter((project) => selectedIds.has(project.id));
      if (!selected.length) {
        modal.querySelector("#pdfStatus").textContent = isArabic() ? "اختر مشروعًا واحدًا على الأقل." : "Select at least one project.";
        return;
      }
      const status = modal.querySelector("#pdfStatus");
      status.textContent = isArabic() ? "جارٍ إنشاء ملف PDF…" : "Generating PDF…";
      try {
        if (!window.jspdf) await loadScript("https://cdn.jsdelivr.net/npm/jspdf@2.5.1/dist/jspdf.umd.min.js");
        const doc = new window.jspdf.jsPDF({ unit: "mm", format: "a4" });
        let y = 30;
        doc.setFont("helvetica", "bold");
        doc.setFontSize(24);
        doc.text(isArabic() ? "مصطفى خالد" : "Mostafa Khaled", 18, y);
        y += 12;
        doc.setFontSize(12);
        doc.text(isArabic() ? "بورتفوليو إبداعي مخصص" : "Selected Creative Portfolio", 18, y);
        y += 16;
        doc.setFont("helvetica", "normal");
        doc.setFontSize(10);
        doc.text(isArabic() ? "مختارات الأعمال" : "Selected Projects", 18, y);
        y += 10;
        selected.forEach((project) => {
          if (y > 255) { doc.addPage(); y = 22; }
          const title = isArabic() ? project.titleAr : project.titleEn;
          const description = isArabic() ? project.descriptionAr : project.descriptionEn;
          doc.setFont("helvetica", "bold");
          doc.setFontSize(13);
          doc.text(String(title || ""), 18, y);
          y += 7;
          doc.setFont("helvetica", "normal");
          doc.setFontSize(9);
          const category = isArabic() ? project.categoryAr : project.categoryEn;
          doc.text(`${category || ""} | ${project.year || ""} | ${isArabic() ? project.locationAr : project.location || ""}`, 18, y);
          y += 6;
          const lines = doc.splitTextToSize(String(description || ""), 174);
          doc.text(lines, 18, y);
          y += lines.length * 4.5 + 8;
        });
        doc.save("Mostafa_Khaled_Selected_Portfolio.pdf");
        await recordEvent("pdf_download", { selected: selected.length });
        status.textContent = isArabic() ? "تم إنشاء وتنزيل ملف PDF." : "PDF generated and downloaded.";
      } catch (error) {
        status.textContent = isArabic() ? "تعذر إنشاء ملف PDF." : "Unable to generate PDF.";
        console.error(error);
      }
    });
  }

  function loadScript(src) {
    return new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = src;
      script.onload = resolve;
      script.onerror = reject;
      document.head.appendChild(script);
    });
  }

  function addUtilityButtons() {
    const utilities = document.getElementById("headerUtilityControls");
    if (!utilities) return;
    const oldSearch = document.getElementById("portfolioSearchBtn");
    if (oldSearch) oldSearch.remove();
  }

  function renderSubscribeBox() {
    const grid = document.getElementById("blogGrid");
    if (!grid) return;
    let box = document.getElementById("blogSubscribe");
    if (!box) {
      box = document.createElement("form");
      box.id = "blogSubscribe";
      box.className = "blog-subscribe";
      grid.parentNode.insertBefore(box, grid.nextSibling);
      box.addEventListener("submit", async (event) => {
        event.preventDefault();
        const L = isArabic();
        const email = box.elements.email.value.trim();
        const note = box.querySelector(".blog-subscribe-note");
        if (box.elements.website.value) return;
        note.textContent = L ? "جارٍ الاشتراك…" : "Subscribing…";
        const t = contactTargets();
        try {
          const res = await fetch(`https://formsubmit.co/ajax/${encodeURIComponent(t.email)}`, { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify({ _subject: "New blog subscriber", _captcha: "false", _replyto: email, email, source: "blog" }) });
        const data = await res.json().catch(() => ({}));
          if (!res.ok || String(data.success) !== "true") throw new Error("failed");
          note.textContent = L ? "تم الاشتراك. شكرًا لك!" : "Subscribed. Thank you!";
          box.elements.email.value = "";
        } catch (e) {
          note.innerHTML = `<a href="mailto:${t.email}?subject=${encodeURIComponent("Subscribe")}&body=${encodeURIComponent(email)}" style="text-decoration:underline">${L ? "تعذر الاشتراك الآن، اضغط للاشتراك بالبريد" : "Could not subscribe now, tap to subscribe by email"}</a>`;
        }
      });
    }
    const L = isArabic();
    const keep = box.elements.email ? box.elements.email.value : "";
    box.innerHTML = `<p class="blog-subscribe-title">${L ? "اشترك لتصلك الكاروسيلات الجديدة" : "Get new carousels by email"}</p><div class="blog-subscribe-row"><input name="email" type="email" required maxlength="180" placeholder="${L ? "بريدك الإلكتروني" : "Your email"}" aria-label="${L ? "البريد الإلكتروني" : "Email"}" /><button type="submit">${L ? "اشترك" : "Subscribe"}</button></div><input name="website" type="text" tabindex="-1" autocomplete="off" aria-hidden="true" style="position:absolute;left:0;top:0;width:1px;height:1px;opacity:0;overflow:hidden;pointer-events:none" /><p class="blog-subscribe-note" aria-live="polite"></p>`;
    box.elements.email.value = keep;
  }

  function addWhatsAppFab() {
    if (document.getElementById("waFab")) return;
    const a = document.createElement("a");
    a.id = "waFab";
    a.className = "wa-fab";
    a.target = "_blank";
    a.rel = "noopener";
    a.setAttribute("aria-label", "WhatsApp");
    a.innerHTML = '<svg viewBox="0 0 32 32" width="26" height="26" aria-hidden="true"><path fill="#fff" d="M16 3C9 3 3.4 8.6 3.4 15.5c0 2.3.6 4.4 1.7 6.3L3 29l7.4-1.9c1.8 1 3.7 1.5 5.7 1.5 6.9 0 12.6-5.6 12.6-12.5S22.900 3 16 3zm0 22.900c-1.800 0-3.500-.5-5-1.400l-.4-.2-4.400 1.100 1.200-4.300-.3-.4a10.300 10.300 0 0 1-1.600-5.500C5.500 9.800 10.200 5.200 16 5.200s10.500 4.600 10.500 10.300S21.800 25.900 16 25.900zm5.700-7.700c-.3-.2-1.900-.9-2.200-1s-.5-.2-.7.200-.8 1-1 1.200-.4.200-.7.100a8.500 8.500 0 0 1-4.200-3.700c-.3-.6.300-.5.900-1.600.1-.2 0-.4 0-.5l-1-2.300c-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.6.100-.9.400s-1.200 1.200-1.200 2.800 1.200 3.300 1.400 3.500 2.400 3.700 5.900 5.200c2.200.9 3 1 4.100.800.700-.1 1.900-.8 2.200-1.500s.3-1.400.2-1.500-.3-.2-.6-.4z"/></svg>';
    a.addEventListener("click", () => {
      const L = isArabic();
      const t = contactTargets();
      const hash = (location.hash || "#home").replace("#", "");
      let about;
      if (hash.startsWith("project/")) {
        const title = (document.querySelector("#modalProjectTitle") || {}).textContent || "";
        about = (L ? "مهتم بمشروع: " : "I'm interested in the project: ") + title.trim();
      } else if (hash === "blog") about = L ? "شفت المدونة وعايز أتكلم عن مشروع" : "I saw your blog and want to discuss a project";
      else if (hash === "resume") about = L ? "شفت سيرتك الذاتية وعايز أتكلم عن شغل" : "I saw your resume and want to discuss work";
      else if (hash === "partners") about = L ? "شفت صفحة الشركاء وعايز أتعاون" : "I saw your partners page and want to collaborate";
      else if (hash === "about") about = L ? "شفت صفحة التعريف وعايز أتكلم عن مشروع" : "I read your about page and want to discuss a project";
      else about = L ? "شفت شغلك وعايز أتكلم عن مشروع" : "I saw your work and want to discuss a project";
      a.href = `https://wa.me/${t.wa}?text=${encodeURIComponent((L ? "السلام عليكم يا مصطفى، " : "Hi Mostafa, ") + about)}`;
    }, true);
    a.href = `https://wa.me/${contactTargets().wa}`;
    document.body.appendChild(a);
  }

  function addUpgradeFloatingActions() {
    if (document.getElementById("upgradeActionDock")) return;
    const dock = document.createElement("div");
    dock.id = "upgradeActionDock";
    dock.className = "fixed bottom-4 start-1/2 z-[9500] hidden -translate-x-1/2 items-center gap-2 rounded-full border border-white/80 bg-white/75 p-1.5 shadow-lg backdrop-blur md:flex";
    dock.innerHTML = `
      <button type="button" data-upgrade-action="brief" class="rounded-full px-3 py-2 text-[10px] font-bold text-[#111214] hover:bg-white">${isArabic() ? "موجز مشروع" : "Project brief"}</button>
      <button type="button" data-upgrade-action="pdf" class="rounded-full px-3 py-2 text-[10px] font-bold text-[#111214] hover:bg-white">${isArabic() ? "PDF مخصص" : "Custom PDF"}</button>
    `;
    dock.querySelector('[data-upgrade-action="brief"]').addEventListener("click", openBrief);
    dock.querySelector('[data-upgrade-action="pdf"]').addEventListener("click", openPdfSelector);
    document.body.appendChild(dock);
  }

  function installPwa() {
    if ("serviceWorker" in navigator) {
      const hadCtl = !!navigator.serviceWorker.controller;
      navigator.serviceWorker.register("./sw.js", { updateViaCache: "none" }).then((r) => r.update()).catch(console.error);
      navigator.serviceWorker.addEventListener("controllerchange", () => { if (hadCtl && !sessionStorage.getItem("mk-sw-reloaded")) { sessionStorage.setItem("mk-sw-reloaded", "1"); location.reload(); } });
      // freshness check: if the server has a newer build than the one running, reload once
      try {
        const cur = (document.querySelector('script[src*="app.js?v="]') || {}).src || "";
        const mv = (cur.match(/v=(\d+)/) || [])[1];
        if (mv && navigator.onLine) fetch("/Portfolio.html", { cache: "no-store" }).then((r) => r.text()).then((t) => {
          const nv = (t.match(/app\.js\?v=(\d+)/) || [])[1];
          const last = Number(localStorage.getItem("mk-fresh-reload") || 0);
          if (nv && nv !== mv && Date.now() - last > 60000) { localStorage.setItem("mk-fresh-reload", String(Date.now())); location.reload(); }
        }).catch(() => {});
      } catch (e) {}
    }
    installPrompt();
    microInteractions();
    if (location.hash === "#contact") setTimeout(() => { try { history.replaceState(null, "", location.pathname + location.search); } catch (e) {} document.getElementById("contactNowBtn")?.click(); }, 900);
  }

  function microInteractions() {
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const contact = document.getElementById("contactNowBtn");
    if (contact && !reduced) {
      const ring = () => { contact.classList.remove("mk-ring"); void contact.offsetWidth; contact.classList.add("mk-ring"); };
      try { if (!sessionStorage.getItem("mk-ring")) { sessionStorage.setItem("mk-ring", "1"); setTimeout(ring, 4000); } } catch (e) {}
      contact.addEventListener("click", ring);
    }
    const pdf = document.getElementById("downloadPdfBtn");
    if (pdf) pdf.addEventListener("click", () => {
      if (pdf.classList.contains("mk-dl-busy")) return;
      pdf.classList.add("mk-dl-busy");
      setTimeout(() => {
        pdf.classList.remove("mk-dl-busy");
        const failed = document.querySelector("#projectContactModal, #contactModal:not(.hidden)");
        if (failed) return;
        pdf.classList.add("mk-dl-done");
        setTimeout(() => pdf.classList.remove("mk-dl-done"), 1200);
      }, 2400);
    });
  }

  function installPrompt() {
    const standalone = matchMedia("(display-mode: standalone)").matches || navigator.standalone;
    if (standalone) return;
    try { if (localStorage.getItem("mk-install-dismissed") && Date.now() - Number(localStorage.getItem("mk-install-dismissed")) < 30 * 864e5) return; } catch (e) {}
    const ios = /iphone|ipad|ipod/i.test(navigator.userAgent) && !/crios|fxios/i.test(navigator.userAgent);
    let deferred = null;
    const show = (text, onGo) => {
      if (document.getElementById("mkInstall")) return;
      const ar = isArabic();
      const bar = document.createElement("div");
      bar.id = "mkInstall";
      bar.setAttribute("role", "region");
      bar.style.cssText = "position:fixed;left:50%;bottom:14px;transform:translateX(-50%);z-index:9000;display:flex;align-items:center;gap:6px;max-width:calc(100vw - 120px);padding:5px 6px 5px 14px;border-radius:999px;background:#141517;color:#f4f4f1;font:600 12px/1.2 system-ui,sans-serif;box-shadow:0 6px 24px rgba(0,0,0,.28);white-space:nowrap";
      const label = document.createElement(onGo ? "button" : "span");
      label.textContent = text;
      label.style.cssText = "background:none;border:0;color:inherit;font:inherit;padding:6px 4px;cursor:pointer";
      if (onGo) label.addEventListener("click", onGo);
      const x = document.createElement("button");
      x.type = "button"; x.textContent = "\u00d7"; x.setAttribute("aria-label", ar ? "إغلاق" : "Close");
      x.style.cssText = "background:rgba(255,255,255,.14);border:0;color:inherit;width:26px;height:26px;border-radius:50%;font-size:16px;line-height:1;cursor:pointer";
      x.addEventListener("click", () => { bar.remove(); try { localStorage.setItem("mk-install-dismissed", String(Date.now())); } catch (e) {} });
      bar.append(label, x);
      document.body.appendChild(bar);
    };
    window.addEventListener("beforeinstallprompt", (e) => {
      e.preventDefault(); deferred = e;
      setTimeout(() => show(isArabic() ? "ثبّت التطبيق" : "Install app", () => { deferred.prompt(); deferred.userChoice.finally(() => { document.getElementById("mkInstall")?.remove(); deferred = null; }); }), 6000);
    });
    window.addEventListener("appinstalled", () => document.getElementById("mkInstall")?.remove());
    if (ios) setTimeout(() => show(isArabic() ? "للتثبيت: مشاركة ثم إضافة إلى الشاشة الرئيسية" : "Install: Share, then Add to Home Screen"), 8000);
  }

  function easterEggs() {
    let secret = "";
    window.addEventListener("keydown", (event) => {
      secret = (secret + event.key.toLocaleLowerCase()).slice(-2);
      if (secret === "mk") applyTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark");
    });
  }

  function enhanceImageLoading() {
    const observer = new MutationObserver(() => {
      document.querySelectorAll("img:not([data-upgrade-image])").forEach((image, index) => {
        image.dataset.upgradeImage = "1";
        if (!image.loading) image.loading = index === 0 ? "eager" : "lazy";
        if (!image.decoding) image.decoding = "async";
      });
    });
    observer.observe(document.body, { childList: true, subtree: true });
  }

  window.openProjectContactForm = openContactForm;
  window.openProjectBrief = openBrief;
  window.openCustomPortfolioPdf = openPdfSelector;
  window.openPortfolioSearch = openSearch;
  window.openPortfolioCommandPalette = openCommandPalette;

  function adminPanel() {
    if (!window.PortfolioDataBridge?.isAdmin?.()) return;
    const nav = document.querySelector(".cms-dashboard-nav");
    const content = document.querySelector(".cms-dashboard-content");
    if (!nav || !content || document.querySelector('[data-cms-tab="analytics"]')) return;
    const tab = document.createElement("button");
    tab.type = "button";
    tab.dataset.cmsTab = "analytics";
    tab.className = "cms-tab-btn text-slateText font-semibold";
    tab.setAttribute("aria-pressed", "false");
    tab.innerHTML = '<span class="cms-tab-number">09</span><span class="cms-tab-label">Analytics & Inquiries</span>';
    nav.appendChild(tab);
    const panel = document.createElement("div");
    panel.id = "cmsTabAnalytics";
    panel.className = "cms-tab-panel hidden glass-card rounded-[28px] p-6 sm:p-8";
    panel.innerHTML = `
      <div class="flex flex-wrap items-center justify-between gap-3"><div><h3 class="text-lg font-bold text-obsidian">Portfolio analytics</h3><p class="text-xs text-slateText">Privacy-conscious first-party event totals.</p></div><button type="button" id="analyticsExportBtn" class="upgrade-btn secondary">Export CSV</button></div>
      <div id="availabilityAdminEditor" class="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2"></div>
      <div id="analyticsSummary" class="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4"></div>
      <h4 class="mt-8 mb-3 text-sm font-bold text-obsidian">Recent inquiries</h4><div id="inquiriesAdminList" class="space-y-3"></div>
    `;
    content.appendChild(panel);
    tab.setAttribute("aria-label", "Analytics");
    tab.title = "Analytics";
    if (window.__admIconize) window.__admIconize(tab, "chart");
    tab.addEventListener("click", () => {
      document.querySelectorAll(".cms-tab-btn").forEach((button) => {
        button.classList.remove("active", "bg-obsidian", "text-white", "font-bold");
        button.classList.add("text-slateText", "font-semibold");
        button.setAttribute("aria-pressed", "false");
      });
      document.querySelectorAll(".cms-tab-panel").forEach((section) => section.classList.add("hidden"));
      tab.classList.remove("text-slateText", "font-semibold");
      tab.classList.add("active", "bg-obsidian", "text-white", "font-bold");
      tab.setAttribute("aria-pressed", "true");
      panel.classList.remove("hidden");
      loadAdminPanel();
    });
  }

  async function loadAdminPanel() {
    const client = await getSupabase();
    if (!client) return;
    const availabilityResult = await client.from("portfolio_availability").select("*").eq("id", 1).maybeSingle();
    const current = availabilityResult.data || { status: "available", message_en: "", message_ar: "", expected_date: "", inquiries_enabled: true };
    const editor = document.getElementById("availabilityAdminEditor");
    editor.innerHTML = `
      <label class="upgrade-field">Status<select id="adminAvailabilityStatus"><option value="available" ${current.status === "available" ? "selected" : ""}>Available</option><option value="limited" ${current.status === "limited" ? "selected" : ""}>Limited</option><option value="unavailable" ${current.status === "unavailable" ? "selected" : ""}>Unavailable</option></select></label>
      <label class="upgrade-field">Next available date (optional)<input id="adminAvailabilityDate" type="date" value="${escape(current.expected_date || "")}" /></label>
      <label class="upgrade-field">Message (EN)<textarea id="adminAvailabilityEn" rows="3" placeholder="Optional note shown on the site, e.g. Booking from March">${escape(current.message_en || "")}</textarea></label>
      <label class="upgrade-field">Message (AR)<textarea id="adminAvailabilityAr" rows="3" dir="rtl" placeholder="ملاحظة اختيارية تظهر في الموقع">${escape(current.message_ar || "")}</textarea></label>
      <label class="upgrade-field"><span><input id="adminAvailabilityInquiries" type="checkbox" ${current.inquiries_enabled ? "checked" : ""} /> Enable project inquiries</span></label>
      <button type="button" id="saveAvailabilityBtn" class="upgrade-btn" style="align-self:end">Save availability</button>
    `;
    document.getElementById("saveAvailabilityBtn").addEventListener("click", async () => {
      await client.from("portfolio_availability").update({
        status: document.getElementById("adminAvailabilityStatus").value,
        expected_date: document.getElementById("adminAvailabilityDate").value || null,
        message_en: document.getElementById("adminAvailabilityEn").value,
        message_ar: document.getElementById("adminAvailabilityAr").value,
        inquiries_enabled: document.getElementById("adminAvailabilityInquiries").checked,
        updated_at: new Date().toISOString()
      }).eq("id", 1);
      await loadAvailability();
      availabilityBanner();
    });
    const eventsResult = await client.from("portfolio_analytics_events").select("event_type,project_id,created_at").order("created_at", { ascending: false }).limit(5000);
    const events = eventsResult.data || [];
    const counts = events.reduce((acc, event) => { acc[event.event_type] = (acc[event.event_type] || 0) + 1; return acc; }, {});
    const summaries = [
      ["Page / project views", (counts.project_view || 0) + (counts.page_view || 0)],
      ["PDF downloads", counts.pdf_download || 0],
      ["Contact submissions", counts.contact_submission || 0],
      ["Brief submissions", counts.brief_submission || 0]
    ];
    document.getElementById("analyticsSummary").innerHTML = summaries.map(([label, value]) => `<div class="ios-subcard rounded-2xl p-4"><span class="upgrade-kicker">${escape(label)}</span><strong style="display:block;font-size:24px;margin-top:5px">${value}</strong></div>`).join("");
    try {
      const gc = "https://mkelwayzy-portfolio.goatcounter.com/counter/";
      const num = async (p) => { try { const r = await fetch(gc + encodeURIComponent(p) + ".json"); if (!r.ok) return 0; const j = await r.json(); return parseInt(String(j.count).replace(/\D/g, ""), 10) || 0; } catch (e) { return 0; } };
      const posts = (Array.isArray(window.__cmsBlogPosts) ? window.__cmsBlogPosts : (window.BLOG_POSTS || []));
      const [total, ...per] = await Promise.all([num("TOTAL"), ...posts.map((p) => num("/post/" + p.id))]);
      const ranked = posts.map((p, i) => ({ p, n: per[i] })).sort((a, b) => b.n - a.n);
      const top = ranked[0] && ranked[0].n > 0 ? ranked[0] : null;
      const box = document.getElementById("analyticsSummary");
      box.insertAdjacentHTML("beforeend", `<div class="ios-subcard rounded-2xl p-4"><span class="upgrade-kicker">Site views (GoatCounter)</span><strong style="display:block;font-size:24px;margin-top:5px">${total}</strong></div><div class="ios-subcard rounded-2xl p-4" style="grid-column:span 2"><span class="upgrade-kicker">Most viewed post</span><strong style="display:block;font-size:15px;margin-top:5px">${top ? escape(top.p.titleEn || top.p.id) + " · " + top.n : "No post views yet"}</strong></div>`);
    } catch (e) { console.debug("GoatCounter stats unavailable", e); }
    const inquiriesResult = await client.from("portfolio_inquiries").select("*").order("created_at", { ascending: false }).limit(100);
    const inquiries = inquiriesResult.data || [];
    document.getElementById("inquiriesAdminList").innerHTML = inquiries.map((inquiry) => `
      <article class="ios-subcard rounded-2xl p-4"><div class="flex items-center justify-between gap-3"><strong>${escape(inquiry.name)}</strong><select data-inquiry-status="${escape(inquiry.id)}"><option ${inquiry.status === "new" ? "selected" : ""}>new</option><option ${inquiry.status === "reviewing" ? "selected" : ""}>reviewing</option><option ${inquiry.status === "approved" ? "selected" : ""}>approved</option><option ${inquiry.status === "closed" ? "selected" : ""}>closed</option><option ${inquiry.status === "spam" ? "selected" : ""}>spam</option></select></div><p class="mt-2 text-xs text-slateText">${escape(inquiry.project_type || inquiry.kind)} · ${escape(inquiry.description || "")}</p></article>
    `).join("") || `<p class="text-xs text-slateText">No inquiries yet.</p>`;
    document.querySelectorAll("[data-inquiry-status]").forEach((select) => select.addEventListener("change", async () => {
      await client.from("portfolio_inquiries").update({ status: select.value, updated_at: new Date().toISOString() }).eq("id", select.dataset.inquiryStatus);
    }));
    document.getElementById("analyticsExportBtn").onclick = () => {
      const csv = ["event_type,project_id,created_at", ...events.map((event) => [event.event_type, event.project_id || "", event.created_at].map((value) => `"${String(value).replace(/"/g, '""')}"`).join(","))].join("\n");
      const link = document.createElement("a");
      link.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
      link.download = "portfolio-analytics.csv";
      link.click();
      URL.revokeObjectURL(link.href);
    };
  }

  document.addEventListener("DOMContentLoaded", () => {
    initializeTheme();
    try {
      const want = new URLSearchParams(location.search).get("lang") || localStorage.getItem("mk-lang");
      if ((want === "ar" || want === "en") && document.documentElement.lang !== want) setTimeout(() => { if (document.documentElement.lang !== want) document.getElementById("langToggleBtn")?.click(); }, 1200);
      new MutationObserver(() => { try { localStorage.setItem("mk-lang", document.documentElement.lang); } catch (e) {} }).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
    } catch (e) {}
    addWhatsAppFab();
    if (typeof window.renderBlogContent === "function") {
      const baseRender = window.renderBlogContent;
      window.renderBlogContent = function () { baseRender.apply(this, arguments); renderSubscribeBox(); };
      renderSubscribeBox();
    }
    addUtilityButtons();
    enhanceImageLoading();
    installPwa();
    easterEggs();
    loadAvailability().then(availabilityBanner);
    recordEvent("page_view");
    // Prefetch the first blog covers when idle, unless data saver or a slow network is on.
    const idle = window.requestIdleCallback || ((fn) => setTimeout(fn, 2500));
    idle(() => {
      if (window.__slowNet || !window.BLOG_POSTS) return;
      (window.BLOG_POSTS || []).filter((p) => p.slides && p.slides[0] && !p.comingSoon).slice(0, 6).forEach((p) => {
        const l = document.createElement("link");
        l.rel = "prefetch"; l.as = "image"; l.href = window.__O(p.slides[0], 480);
        document.head.appendChild(l);
      });
    });

    document.addEventListener("keydown", (event) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLocaleLowerCase() === "k") {
        event.preventDefault();
        openCommandPalette();
      }
      if (event.key === "Escape") document.querySelectorAll(".upgrade-modal").forEach((modal) => modal.remove());
    });

    const hashObserver = setInterval(() => {
      if (location.hash.startsWith("#project/")) {
        const projectId = location.hash.split("/")[1];
        const key = `mk-project-viewed-${projectId}`;
        if (!sessionStorage.getItem(key)) {
          sessionStorage.setItem(key, "1");
          recordEvent("project_view", { projectId });
        }
      }
      adminPanel();
    }, 1500);
    window.addEventListener("beforeunload", () => clearInterval(hashObserver));
  });
})();
