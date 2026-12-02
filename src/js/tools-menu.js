(function () {
  var box = document.getElementById("headerUtilityControls"); if (!box || document.getElementById("toolsMenuBtn")) return;
  var lb = document.getElementById("langToggleBtn");
  function en() { var t = lb ? lb.textContent.trim() : ""; return /^AR/i.test(t); }
  var items = [
    ["/tools/", "أدواتي (تثبيت على الهاتف)", "/en/tools/", "My tools (install on phone)"],
    ["/portfolio-ranker/", "ترتيب البورتفوليو", "/en/portfolio-ranker/", "Portfolio ranker"],
    ["/quote-link/", "رابط عرض سعر", "/en/quote-link/", "Quote link"],
    ["/pricing/", "حاسبة التسعير", "/en/pricing/", "Pricing calculator"],
    ["/installments-tracker/", "متابعة الأقساط", "/en/installments-tracker/", "Installment tracker"],
    ["/margin-calculator/", "حاسبة خصم وهامش ربح", "/en/margin-calculator/", "Discount & margin calculator"],
    ["/hourly-rate/", "سعر ساعتك الحقيقي", "/en/hourly-rate/", "Real hourly rate"],
    ["/file-namer/", "تسمية ملفات التسليم", "/en/file-namer/", "Delivery file namer"],
    ["/client-time-zones/", "مناطق عملائك الزمنية", "/en/client-time-zones/", "Client time zones"],
    ["/file-requirements/", "متطلبات ملفات العميل", "/en/file-requirements/", "Client file requirements"],
    ["/three-task-day/", "يوم بثلاث مهام", "/en/three-task-day/", "3-task day"],
    ["/income-tracker/", "كشف الدخل", "/en/income-tracker/", "Income tracker"],
    ["/revision-counter/", "عدّاد جولات التعديل", "/en/revision-counter/", "Revision counter"],
    ["/late-fee/", "حاسبة غرامة التأخير", "/en/late-fee/", "Late fee calculator"],
    ["/vat-calc/", "حاسبة الضريبة", "/en/vat-calc/", "VAT calculator"],
    ["/send-size/", "فاحص حجم الإرسال", "/en/send-size/", "Send size checker"],
    ["/project-timer/", "مؤقت المشروع", "/en/project-timer/", "Project timer"],
    ["/quote-followup/", "رسائل متابعة عرض السعر", "/en/quote-followup/", "Quote follow-up messages"],
    ["/payment-schedule/", "جدول دفعات المشروع", "/en/payment-schedule/", "Payment schedule"],
    ["/brand-handover/", "دليل الهوية البصرية", "/en/brand-handover/", "Brand guidelines"],
    ["/feedback-board/", "لوحة الملاحظات", "/en/feedback-board/", "Feedback board"],
    ["/cv-builder/", "منشئ السيرة الذاتية", "/en/cv-builder/", "CV builder"]
  ];
  var b = document.createElement("button"); b.id = "toolsMenuBtn"; b.type = "button"; b.setAttribute("aria-haspopup", "true"); b.setAttribute("aria-expanded", "false");
  b.className = "h-8 w-8 rounded-full flex items-center justify-center text-[#111214] hover:bg-white/60 transition-all cursor-pointer";
  b.innerHTML = '<svg class="w-4 h-4 pointer-events-none" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>';
  var sep = document.createElement("span"); sep.className = "w-px h-4 bg-[#111214]/15 mx-0.5";
  var pop = document.createElement("div"); pop.id = "toolsMenuPop"; pop.hidden = true; pop.setAttribute("role", "menu");
  function label() { var e = en(); b.setAttribute("aria-label", e ? "Free tools" : "أدوات مجانية"); b.title = e ? "Free tools" : "أدوات مجانية"; }
  function fill() {
    var e = en(); pop.textContent = ""; pop.dir = e ? "ltr" : "rtl";
    var h = document.createElement("div"); h.className = "tm-h"; h.textContent = e ? "Free tools" : "أدوات مجانية"; pop.appendChild(h);
    items.forEach(function (x) { var a = document.createElement("a"); a.href = e ? x[2] : x[0]; a.setAttribute("role", "menuitem"); a.textContent = e ? x[3] : x[1]; pop.appendChild(a); });
  }
  function close() { pop.hidden = true; b.setAttribute("aria-expanded", "false"); }
  b.onclick = function (ev) { ev.stopPropagation(); if (pop.hidden) { fill(); pop.hidden = false; b.setAttribute("aria-expanded", "true"); } else close(); };
  document.addEventListener("click", function (ev) { if (!box.contains(ev.target)) close(); });
  document.addEventListener("keydown", function (ev) { if (ev.key === "Escape") close(); });
  box.insertBefore(sep, box.firstChild); box.insertBefore(b, box.firstChild); box.appendChild(pop); label();
  if (lb) lb.addEventListener("click", function () { setTimeout(function () { label(); if (!pop.hidden) fill(); }, 50); });
})();
