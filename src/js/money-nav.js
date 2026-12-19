(function () {
  var r = document.querySelector("#inc,#ps,#hr,#pt,#wo"); if (!r || document.getElementById("moneyNav")) return;
  var en = r.getAttribute("data-ui") === "en", p = location.pathname.replace(/^\/en\//, "/");
  var L = [["/who-owes/", "مين عليه فلوس", "Who owes you"], ["/income-tracker/", "كشف الدخل", "Income tracker"], ["/payment-schedule/", "جدول الدفعات", "Payment schedule"], ["/hourly-rate/", "سعر الساعة", "Hourly rate"], ["/project-timer/", "مؤقت المشروع", "Project timer"]];
  var n = document.createElement("nav"); n.id = "moneyNav"; n.setAttribute("aria-label", en ? "Money tools" : "أدوات الفلوس"); n.style.cssText = "display:flex;flex-wrap:wrap;gap:8px;margin:0 0 14px;align-items:center";
  var h = document.createElement("span"); h.textContent = en ? "Money tools:" : "أدوات الفلوس:"; h.style.cssText = "font-size:13px;opacity:.7"; n.appendChild(h);
  L.forEach(function (x) { var a = document.createElement("a"); a.href = (en ? "/en" : "") + x[0]; a.textContent = en ? x[2] : x[1]; var cur = p.indexOf(x[0]) === 0; a.style.cssText = "padding:6px 12px;border-radius:999px;font-size:13px;text-decoration:none;border:1px solid currentColor;" + (cur ? "background:#111214;color:#fff;border-color:#111214" : "color:inherit"); if (cur) a.setAttribute("aria-current", "page"); n.appendChild(a); });
  r.parentNode.insertBefore(n, r);
})();
