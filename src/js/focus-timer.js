(function () {
  var root = document.getElementById("fs"); if (!root) return;
  var en = root.getAttribute("data-ui") === "en";
  var T = en ? {
    min: "min", start: "Start", pause: "Pause", resume: "Resume", reset: "Reset", custom: "Custom", done: "Session done. A star is yours.", week: "This week", stars: "stars", mins: "focus minutes",
    clear: "Clear stars", note: "Stars and minutes are saved on this device only.", focus: "Focus", left: "left", days: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"], first: 1, sound: "Sound", keep: "Keep this page open while the timer runs."
  } : {
    min: "دقيقة", start: "ابدأ", pause: "إيقاف مؤقت", resume: "استئناف", reset: "إعادة", custom: "مخصص", done: "انتهت الجلسة. حصلت على نجمة.", week: "هذا الأسبوع", stars: "نجمة", mins: "دقيقة تركيز",
    clear: "مسح النجوم", note: "النجوم والدقائق محفوظة على هذا الجهاز فقط.", focus: "تركيز", left: "متبقي", days: ["الإثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت", "الأحد"], first: 5, sound: "الصوت", keep: "أبقِ هذه الصفحة مفتوحة أثناء العدّ."
  };
  var KEY = "mk-focus-v1", sess = load(), dur = 25, endAt = 0, left = 25 * 60, tick = 0, wl = null, sound = true;
  function load() { try { var o = JSON.parse(localStorage.getItem(KEY)); if (Array.isArray(o)) return o.filter(function (x) { return x && x.d && x.m > 0; }).slice(-500); } catch (e) {} return []; }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(sess)); } catch (e) {} }
  function el(t, c, h) { var e = document.createElement(t); if (c) e.className = c; if (h != null) e.textContent = h; return e; }
  function ymd(d) { var m = d.getMonth() + 1, x = d.getDate(); return d.getFullYear() + "-" + (m < 10 ? "0" : "") + m + "-" + (x < 10 ? "0" : "") + x; }
  function weekDays() { var n = new Date(), off = T.first === 5 ? (n.getDay() + 1) % 7 : (n.getDay() + 6) % 7, s = new Date(n.getFullYear(), n.getMonth(), n.getDate() - off), out = []; for (var i = 0; i < 7; i++) out.push(new Date(s.getFullYear(), s.getMonth(), s.getDate() + i)); return out; }
  function dayName(d) { var i = (d.getDay() + 6) % 7; return T.days[i]; }
  function fmt(s) { var m = Math.floor(s / 60), x = s % 60; return (m < 10 ? "0" : "") + m + ":" + (x < 10 ? "0" : "") + x; }
  function beep() { if (!sound) return; try { var C = window.AudioContext || window.webkitAudioContext, c = new C(), o = c.createOscillator(), g = c.createGain(); o.frequency.value = 660; g.gain.value = 0.12; o.connect(g); g.connect(c.destination); o.start(); g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + 1.2); o.stop(c.currentTime + 1.2); } catch (e) {} }
  function relock() { try { if (navigator.wakeLock && !wl) navigator.wakeLock.request("screen").then(function (l) { wl = l; l.addEventListener("release", function () { wl = null; }); }, function () {}); } catch (e) {} }
  function unlock() { try { if (wl) { wl.release(); wl = null; } } catch (e) {} }
  function finish() { clearInterval(tick); tick = 0; endAt = 0; unlock(); sess.push({ d: ymd(new Date()), m: dur }); save(); left = dur * 60; beep(); try { navigator.vibrate && navigator.vibrate([200, 100, 200]); } catch (e) {} msg = T.done; render(); }
  var msg = "";
  function run() { var l = Math.max(0, Math.round((endAt - Date.now()) / 1000)); left = l; if (l <= 0) { finish(); return; } upd(); }
  function start() { if (tick) return; msg = ""; endAt = Date.now() + left * 1000; tick = setInterval(run, 500); relock(); render(); }
  function pause() { if (!tick) return; run(); clearInterval(tick); tick = 0; endAt = 0; unlock(); render(); }
  function reset() { clearInterval(tick); tick = 0; endAt = 0; unlock(); left = dur * 60; msg = ""; render(); }
  document.addEventListener("visibilitychange", function () { if (document.visibilityState === "visible" && tick) { run(); relock(); } });
  var timeEl, ringEl;
  function upd() { if (timeEl) timeEl.textContent = fmt(left); if (ringEl) ringEl.setAttribute("stroke-dashoffset", String(565 * (1 - left / (dur * 60)))); document.title = tick ? fmt(left) + " " + T.focus : document.title.replace(/^\d\d:\d\d \S+ /, ""); }
  function render() {
    root.textContent = "";
    var card = el("div", "fs-card"), seg = el("div", "pc-seg fs-seg");
    [15, 25, 45, 60].forEach(function (m) { var b = el("button", "", m + " " + T.min); b.type = "button"; b.setAttribute("aria-pressed", dur === m ? "true" : "false"); b.disabled = !!tick; b.onclick = function () { dur = m; left = m * 60; msg = ""; render(); }; seg.appendChild(b); });
    var cb = el("button", "", T.custom); cb.type = "button"; cb.disabled = !!tick; cb.onclick = function () { var v = parseInt(prompt(T.min + " (1-180)", String(dur)), 10); if (v >= 1 && v <= 180) { dur = v; left = v * 60; msg = ""; render(); } }; seg.appendChild(cb);
    card.appendChild(seg);
    var ring = el("div", "fs-ring");
    ring.innerHTML = '<svg viewBox="0 0 200 200" width="240" height="240" aria-hidden="true"><circle cx="100" cy="100" r="90" fill="none" stroke="currentColor" stroke-opacity=".12" stroke-width="8"/><circle id="fsr" cx="100" cy="100" r="90" fill="none" stroke="currentColor" stroke-width="8" stroke-linecap="round" stroke-dasharray="565" stroke-dashoffset="0" transform="rotate(-90 100 100)"/></svg>';
    timeEl = el("div", "fs-time", fmt(left)); timeEl.setAttribute("role", "timer"); ring.appendChild(timeEl); card.appendChild(ring); ringEl = ring.querySelector("#fsr");
    var acts = el("div", "fs-acts");
    var main = el("button", "pc-cta", tick ? T.pause : (left < dur * 60 ? T.resume : T.start)); main.type = "button"; main.onclick = tick ? pause : start; acts.appendChild(main);
    var rs = el("button", "pc-lnk", T.reset); rs.type = "button"; rs.onclick = reset; acts.appendChild(rs);
    var sl = el("label", "fs-snd"); var ck = el("input"); ck.type = "checkbox"; ck.checked = sound; ck.onchange = function () { sound = ck.checked; }; sl.appendChild(ck); sl.appendChild(document.createTextNode(" " + T.sound)); acts.appendChild(sl);
    card.appendChild(acts);
    if (msg) { var m = el("p", "fs-msg", msg); m.setAttribute("role", "status"); card.appendChild(m); }
    card.appendChild(el("p", "pc-pn", T.keep)); root.appendChild(card);
    var wk = el("div", "fs-week"), days = weekDays(), tot = 0, totm = 0; wk.appendChild(el("h2", "", T.week));
    var grid = el("div", "fs-grid"), today = ymd(new Date());
    days.forEach(function (d) { var k = ymd(d), n = sess.filter(function (x) { return x.d === k; }), cell = el("div", "fs-day" + (k === today ? " now" : "")); cell.appendChild(el("div", "fs-dn", dayName(d))); var st = el("div", "fs-st", n.length ? "★".repeat(Math.min(n.length, 8)) + (n.length > 8 ? "+" : "") : "·"); cell.appendChild(st); tot += n.length; n.forEach(function (x) { totm += x.m; }); grid.appendChild(cell); });
    wk.appendChild(grid); wk.appendChild(el("p", "fs-tot", tot + " " + T.stars + " | " + totm + " " + T.mins));
    var cl = el("button", "pc-lnk", T.clear); cl.type = "button"; cl.onclick = function () { sess = []; save(); render(); }; wk.appendChild(cl);
    wk.appendChild(el("p", "pc-pn", T.note)); root.appendChild(wk);
    upd();
  }
  render();
})();
