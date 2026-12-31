/* ===== legacy patch (coin badge + reveal + login balloons) — 庆祝特效已源码化到 @oj/utils/acCelebration ===== */
;(function () {
  if (window.__AC_FLAG_LOADED__) return;
  window.__AC_FLAG_LOADED__ = true;

  function isAcRendered() {
    // Detail page (/status/<id>): the OVERALL result is an alert in #status.
    var al = document.querySelector("#status .ivu-alert");
    if (al) {
      var cl = al.className || "";
      if (cl.indexOf("ivu-alert-success") >= 0) return true;
      if (cl.indexOf("ivu-alert-") >= 0) return false;
    }
    // Problem page inline submit: overall status lives in .status (green tag = AC).
    var st = document.querySelector(".status");
    if (st) {
      var tags = st.querySelectorAll(".ivu-tag");
      for (var i = 0; i < tags.length; i++) {
        var c = tags[i].className || "", t = (tags[i].textContent || "").trim();
        if (c.indexOf("green") >= 0 && (t === "Accepted" || (t.indexOf("正确") >= 0 && t.indexOf("部分") < 0))) return true;
      }
      return false;
    }
    return false;
  }

  // ---- iMessage-style balloons on the login dialog ----
  var bActive = false, bStop = null, bCanvas = null;
  function loginModalOpen() {
    var wraps = document.querySelectorAll(".ivu-modal-wrap");
    for (var i = 0; i < wraps.length; i++) {
      var w = wraps[i];
      if (w.style && w.style.display === "none") continue;
      if (w.querySelector('input[type=password]')) return true;
    }
    return false;
  }
  function balloonFx(canvas) {
    var ctx = canvas.getContext("2d"), W, H, raf, alive = true;
    var DPR = Math.min(window.devicePixelRatio || 1, 2);
    function size() { W = canvas.width = canvas.clientWidth * DPR; H = canvas.height = canvas.clientHeight * DPR; }
    size(); window.addEventListener("resize", size);
    var COLORS = [["#ff453a", "#b3120a"], ["#ff9f0a", "#c26500"], ["#ffd60a", "#c9a100"], ["#32d74b", "#0f8a2a"],
      ["#0a84ff", "#0a4a9e"], ["#5ac8fa", "#1f8fb5"], ["#bf5af2", "#7a2fb0"], ["#ff375f", "#b8003a"], ["#ff6482", "#c23a5a"]];
    function lighten(hex, a) { var n = parseInt(hex.slice(1), 16), r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
      return "rgb(" + Math.round(r + (255 - r) * a) + "," + Math.round(g + (255 - g) * a) + "," + Math.round(b + (255 - b) * a) + ")"; }
    var rnd = function (a, b) { return a + Math.random() * (b - a); };
    var balloons = [], pops = [];
    function spawn(x) { var c = COLORS[(Math.random() * COLORS.length) | 0];
      balloons.push({ x: x != null ? x : rnd(0, W), y: H + rnd(40, 260), r: rnd(22, 46) * DPR, vy: rnd(0.7, 1.7) * DPR,
        swayA: rnd(10, 40) * DPR, swayF: rnd(0.006, 0.016), phase: rnd(0, 6.28), rot: rnd(-0.25, 0.25),
        col: c[0], dark: c[1], stringLen: rnd(45, 100) * DPR, wob: rnd(0, 6.28) }); }
    function addPop(x, y, col) { for (var i = 0; i < 12; i++) { var a = Math.random() * 6.28, s = rnd(1, 4.5) * DPR;
      pops.push({ x: x, y: y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 1, col: col }); } }
    function draw(b) { var sway = Math.sin(b.phase) * b.swayA, bx = b.x + sway, by = b.y;
      ctx.save(); ctx.translate(bx, by); ctx.rotate(Math.sin(b.phase) * 0.12 + b.rot);
      ctx.strokeStyle = "rgba(255,255,255,.35)"; ctx.lineWidth = 1.2 * DPR; ctx.beginPath(); ctx.moveTo(0, b.r * 1.02);
      ctx.bezierCurveTo(Math.sin(b.wob) * 8 * DPR, b.r + b.stringLen * .4, -Math.sin(b.wob) * 8 * DPR, b.r + b.stringLen * .7, Math.sin(b.wob * 1.3) * 10 * DPR, b.r + b.stringLen); ctx.stroke();
      var g = ctx.createRadialGradient(-b.r * .35, -b.r * .4, b.r * .15, 0, 0, b.r * 1.15);
      g.addColorStop(0, lighten(b.col, .55)); g.addColorStop(.45, b.col); g.addColorStop(1, b.dark);
      ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(0, 0, b.r * .86, b.r, 0, 0, 6.283); ctx.fill();
      ctx.fillStyle = b.dark; ctx.beginPath(); ctx.moveTo(-b.r * .12, b.r * .98); ctx.lineTo(b.r * .12, b.r * .98); ctx.lineTo(0, b.r * 1.12); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,.5)"; ctx.beginPath(); ctx.ellipse(-b.r * .32, -b.r * .42, b.r * .18, b.r * .3, -.5, 0, 6.283); ctx.fill();
      ctx.restore(); return bx; }
    function loop() { if (!alive) return; ctx.clearRect(0, 0, W, H);
      for (var i = balloons.length - 1; i >= 0; i--) { var b = balloons[i]; b.y -= b.vy; b.vy += 0.0025 * DPR; b.phase += b.swayF * 6; b.wob += 0.05;
        if (b.y < -b.r - b.stringLen) { addPop(b.x + Math.sin(b.phase) * b.swayA, b.y, b.col); balloons.splice(i, 1); continue; } draw(b); }
      for (var j = pops.length - 1; j >= 0; j--) { var p = pops[j]; p.x += p.vx; p.y += p.vy; p.vy += 0.06 * DPR; p.life -= 0.03;
        if (p.life <= 0) { pops.splice(j, 1); continue; } ctx.globalAlpha = p.life; ctx.fillStyle = p.col; ctx.beginPath(); ctx.arc(p.x, p.y, 2.4 * DPR * p.life + 1, 0, 6.283); ctx.fill(); ctx.globalAlpha = 1; }
      if (balloons.length < 12 && Math.random() < 0.06) spawn();
      raf = requestAnimationFrame(loop); }
    for (var s = 0; s < 8; s++) spawn();
    loop();
    return function () { alive = false; cancelAnimationFrame(raf); window.removeEventListener("resize", size); };
  }
  function ensureCanvas() {
    if (bCanvas && document.body.contains(bCanvas)) return bCanvas;
    bCanvas = document.createElement("canvas");
    bCanvas.id = "ac-login-balloons";
    bCanvas.style.cssText = "position:fixed;inset:0;width:100%;height:100%;z-index:999;pointer-events:none;";
    document.body.appendChild(bCanvas);
    return bCanvas;
  }
  function manageBalloons() {
    var open = loginModalOpen();
    if (open) { if (!bActive) { bActive = true; bStop = balloonFx(ensureCanvas()); } else if (!document.body.contains(bCanvas)) { bStop = balloonFx(ensureCanvas()); } }
    else if (bActive) { bActive = false; if (bStop) { try { bStop(); } catch (e) {} } bStop = null; if (bCanvas && bCanvas.parentNode) bCanvas.parentNode.removeChild(bCanvas); bCanvas = null; }
  }

  // ---- coin badge + spend-coins reveal ----
  var coinAt = 0, coinVal = null;
  function csrf() { var m = document.cookie.match(/csrftoken=([^;]+)/); return m ? m[1] : ""; }
  function isAuthed() { try { return localStorage.getItem("authed") === "true"; } catch (e) { return false; } }
  function fetchCoin(force, cb) {
    if (!force && coinVal != null && Date.now() - coinAt < 15000) { if (cb) cb(coinVal); return; }
    fetch("/api/coin/", { credentials: "same-origin" }).then(function (r) { return r.json(); }).then(function (res) {
      var d = (res && res.data) || {}; coinVal = (d.coin != null ? d.coin : 0); coinAt = Date.now(); if (cb) cb(coinVal);
    }).catch(function () { if (cb) cb(coinVal); });
  }
  function updateCoinBadge(force) {
    var menu = document.querySelector(".oj-menu");
    var dd = menu && menu.querySelector(".ivu-dropdown");
    var badge = document.getElementById("ac-coin-badge");
    if (!isAuthed()) { if (badge) badge.remove(); return; }
    if (!menu || !dd) return;
    if (!badge) {
      badge = document.createElement("div");
      badge.id = "ac-coin-badge";
      badge.className = "ivu-menu-item";
      badge.style.cssText = "color:#ff9f0a;font-weight:700;cursor:default;letter-spacing:.5px;";
      badge.textContent = "\ud83e\ude99 --";
      menu.insertBefore(badge, dd);
    }
    fetchCoin(force, function (v) { if (badge) badge.textContent = "\ud83e\ude99 " + (v == null ? "?" : v); });
  }
  function esc(s) { return (s == null ? "" : String(s)).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }
  function simpleModal(title, bodyHtml) {
    var m = document.createElement("div");
    m.style.cssText = "position:fixed;inset:0;z-index:2147483001;background:rgba(0,0,0,.5);display:flex;align-items:center;justify-content:center;font-family:inherit;";
    m.innerHTML = '<div style="width:640px;max-width:92vw;max-height:80vh;overflow:auto;background:#fff;border-radius:14px;box-shadow:0 20px 60px rgba(0,0,0,.4);padding:22px 24px;">' +
      '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;">' +
      '<div style="font-size:18px;font-weight:700;color:#c26500;">' + esc(title) + '</div>' +
      '<button style="border:none;background:#f2f2f2;border-radius:8px;width:32px;height:32px;font-size:18px;cursor:pointer;">\u00d7</button></div>' +
      '<div style="font-size:13px;color:#333;">' + bodyHtml + '</div></div>';
    function close() { if (m.parentNode) m.parentNode.removeChild(m); }
    m.addEventListener("click", function (e) { if (e.target === m) close(); });
    m.querySelector("button").addEventListener("click", close);
    document.body.appendChild(m);
  }
  function manageRevealButton() {
    var detail = location.pathname.match(/\/status\/([0-9a-fA-F]{32})/);
    var contest = /\/contest\//.test(location.pathname);
    var old = document.getElementById("ac-reveal-btn");
    if (!detail || contest) { if (old) old.remove(); return; }
    var host = document.getElementById("status");
    if (!host || isAcRendered()) { if (old) old.remove(); return; }
    if (old) return;
    var btn = document.createElement("button");
    btn.id = "ac-reveal-btn";
    btn.textContent = "消耗 10 金币查看错误测试样例";
    btn.style.cssText = "display:block;margin:12px 0 2px;padding:7px 16px;border-radius:8px;border:1px solid #ff9f0a;background:#fff7e6;color:#c26500;cursor:pointer;font-size:13px;font-weight:600;";
    btn.onclick = function () { reveal(detail[1], btn); };
    host.appendChild(btn);
  }
  function reveal(sid, btn) {
    btn.disabled = true; var t = btn.textContent; btn.textContent = "查看中...";
    fetch("/api/reveal_testcase/", { method: "POST", credentials: "same-origin", headers: { "Content-Type": "application/json", "X-CSRFToken": csrf() }, body: JSON.stringify({ submission_id: sid }) })
      .then(function (r) { return r.json(); }).then(function (res) {
        btn.disabled = false; btn.textContent = t;
        if (res && res.error) { simpleModal("无法查看", esc(res.data || res.error)); return; }
        var d = (res && res.data) || {};
        var html = '<div style="margin-bottom:10px;"><b>错误测试点 #' + esc(d.test_case) + '</b></div>' +
          '<div style="margin-bottom:8px;"><div style="font-weight:600;margin-bottom:4px;">输入</div><pre style="background:#f6f8fa;padding:10px;border-radius:8px;white-space:pre-wrap;word-break:break-all;max-height:220px;overflow:auto;">' + esc(d.input) + '</pre></div>' +
          '<div><div style="font-weight:600;margin-bottom:4px;">期望输出</div><pre style="background:#f6f8fa;padding:10px;border-radius:8px;white-space:pre-wrap;word-break:break-all;max-height:220px;overflow:auto;">' + esc(d.expected_output) + '</pre></div>';
        simpleModal("错误测试样例", html);
        updateCoinBadge(true);
      }).catch(function (e) { btn.disabled = false; btn.textContent = t; simpleModal("请求失败", esc(String(e))); });
  }

  function check() {
    manageBalloons();
    try { updateCoinBadge(false); } catch (e) {}
    try { manageRevealButton(); } catch (e) {}
  }

  var _sched = false;
  function schedule() {
    if (_sched) return;
    _sched = true;
    setTimeout(function () { _sched = false; try { check(); } catch (e) {} }, 200);
  }
  var mo = new MutationObserver(schedule);
  function start() {
    if (!document.body) { setTimeout(start, 200); return; }
    mo.observe(document.body, { subtree: true, childList: true });
    check();
    setInterval(schedule, 1000);
  }
  window.addEventListener("hashchange", schedule);
  var _push = history.pushState, _replace = history.replaceState;
  history.pushState = function () { _push.apply(this, arguments); schedule(); };
  history.replaceState = function () { _replace.apply(this, arguments); schedule(); };
  start();
})();
