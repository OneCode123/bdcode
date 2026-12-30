/* ===== legacy patch (celebration + coin badge + reveal) ported from base tail ===== */
;/*AC_FLAG_CELEBRATION*/
/* AC celebration (cyberpunk fireworks) for OnlineJudge (bdcode).
 * Fires when a submission on the problem page (or a submission-detail page)
 * newly turns Accepted. Renders realistic neon fireworks on a canvas, with a
 * backend-configurable main text ("恭喜通过") and optional subtitle. */
(function () {
  if (window.__AC_FLAG_LOADED__) return;
  window.__AC_FLAG_LOADED__ = true;

  var arm = {};           // pageKey -> {t, sawReset} after an explicit submit click
  var celebratedSub = {}; // detail submission ids already celebrated
  var celebrating = null; // {mask, until}
  var cfg = null, cfgAt = 0;

  function pageKey() {
    var p = location.pathname;
    var m = p.match(/\/status\/([0-9a-fA-F]{32})/);
    if (m) return "sub:" + m[1];
    var pr = p.match(/\/problem\/([0-9A-Za-z_-]+)/);
    if (pr) return "prob:" + pr[1];
    var c = p.match(/\/contest\/(\d+)\/(problem|status)\/([0-9a-zA-Z]+)/);
    if (c) return "ct:" + c[1] + ":" + c[3];
    return null;
  }

  function isAcRendered() {
    // Detail page (/status/<id>): the OVERALL result is an alert in #status.
    // success => Accepted; info/warning/error (e.g. 部分正确 PAC) => NOT accepted.
    // Do NOT trust per-testcase green tags in the results table.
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
        if (c.indexOf("green") >= 0 && (t === "Accepted" || (t.indexOf("\u6b63\u786e") >= 0 && t.indexOf("\u90e8\u5206") < 0))) return true;
      }
      return false;
    }
    return false;
  }

  function getConfig(cb) {
    if (cfg && Date.now() - cfgAt < 15000) { cb(cfg); return; }
    try {
      fetch("/api/website/", { credentials: "same-origin" })
        .then(function (r) { return r.json(); })
        .then(function (res) { var d = (res && res.data) || res || {}; cfg = d; cfgAt = Date.now(); cb(d); })
        .catch(function () { cb(cfg || {}); });
    } catch (e) { cb(cfg || {}); }
  }

  function injectStyle() {
    if (document.getElementById("acfw-style")) return;
    var css = [
      ".acfw-mask{position:fixed;inset:0;z-index:2147483000;overflow:hidden;",
      "background:radial-gradient(ellipse at 50% 30%,rgba(24,6,44,.72),rgba(3,0,10,.92));",
      "display:flex;align-items:center;justify-content:center;animation:fwFade .35s ease both;",
      "font-family:'Share Tech Mono','Consolas','PingFang SC','Microsoft YaHei',monospace;}",
      ".acfw-canvas{position:absolute;inset:0;width:100%;height:100%;}",
      ".acfw-grid{position:absolute;left:-50%;right:-50%;bottom:-8%;height:55%;",
      "background-image:linear-gradient(rgba(5,217,232,.28) 1px,transparent 1px),linear-gradient(90deg,rgba(255,42,109,.28) 1px,transparent 1px);",
      "background-size:46px 46px;transform:perspective(340px) rotateX(66deg);transform-origin:bottom;opacity:.5;animation:fwGrid 3s linear infinite;}",
      ".acfw-scan{position:absolute;inset:0;pointer-events:none;background:repeating-linear-gradient(0deg,rgba(0,0,0,0) 0 2px,rgba(0,0,0,.22) 2px 3px);mix-blend-mode:overlay;}",
      ".acfw-close{position:absolute;top:18px;right:24px;width:44px;height:44px;border:1px solid rgba(5,217,232,.7);border-radius:6px;",
      "background:rgba(5,217,232,.08);color:#7df9ff;font-size:24px;line-height:42px;cursor:pointer;text-shadow:0 0 8px #05d9e8;box-shadow:0 0 12px rgba(5,217,232,.4);z-index:4;}",
      ".acfw-close:hover{background:rgba(5,217,232,.22);}",
      ".acfw-text{position:relative;z-index:3;font-weight:800;letter-spacing:.08em;font-size:clamp(44px,10vw,140px);",
      "color:#fff;text-shadow:0 0 8px #fff,0 0 22px #ff2a6d,0 0 40px #05d9e8;-webkit-text-stroke:1px rgba(5,217,232,.5);",
      "animation:fwGlitch 2.6s infinite;text-align:center;padding:0 6vw;}",
      ".acfw-sub{position:relative;z-index:3;color:#7df9ff;letter-spacing:.3em;font-size:clamp(14px,2.4vw,24px);",
      "text-shadow:0 0 10px #05d9e8;margin-top:2vh;text-align:center;}",
      "@keyframes fwFade{from{opacity:0}to{opacity:1}}",
      "@keyframes fwGrid{from{background-position:0 0}to{background-position:0 46px}}",
      "@keyframes fwGlitch{0%,90%,100%{transform:none;text-shadow:0 0 8px #fff,0 0 22px #ff2a6d,0 0 40px #05d9e8}",
      "92%{transform:translate(-3px,1px);text-shadow:3px 0 #05d9e8,-3px 0 #ff2a6d}94%{transform:translate(3px,-1px);text-shadow:-3px 0 #05d9e8,3px 0 #ff2a6d}}"
    ].join("");
    var s = document.createElement("style");
    s.id = "acfw-style";
    s.textContent = css;
    document.head.appendChild(s);
  }

  // ---- realistic neon fireworks engine ----
  function startFireworks(canvas) {
    var ctx = canvas.getContext("2d"), W, H, raf, alive = true;
    function size() { W = canvas.width = canvas.clientWidth; H = canvas.height = canvas.clientHeight; }
    size();
    window.addEventListener("resize", size);
    var parts = [], rockets = [], frame = 0, nextLaunch = 0;
    var palette = [[255, 42, 109], [5, 217, 232], [189, 78, 255], [57, 255, 20], [255, 214, 0], [255, 95, 158], [0, 180, 255], [255, 255, 255]];
    function rand(a, b) { return a + Math.random() * (b - a); }
    function pick() { return palette[(Math.random() * palette.length) | 0]; }
    function launch() {
      var x = rand(W * 0.12, W * 0.88);
      rockets.push({ x: x, y: H + 8, ty: rand(H * 0.14, H * 0.46), vy: -rand(10, 14), col: pick() });
    }
    function explode(x, y, col) {
      var n = (rand(90, 160)) | 0;
      for (var i = 0; i < n; i++) {
        var a = Math.random() * Math.PI * 2, sp = rand(0.6, 7.5);
        var c = Math.random() < 0.22 ? [255, 255, 255] : col;
        parts.push({ x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 1, decay: rand(0.006, 0.018), col: c, size: rand(1, 2.8), spark: Math.random() < 0.18 });
      }
    }
    function frameLoop() {
      if (!alive) return;
      ctx.globalCompositeOperation = "source-over";
      ctx.fillStyle = "rgba(6,2,16,0.24)"; ctx.fillRect(0, 0, W, H);
      ctx.globalCompositeOperation = "lighter";
      for (var i = rockets.length - 1; i >= 0; i--) {
        var r = rockets[i]; r.y += r.vy; r.vy += 0.12;
        ctx.fillStyle = "rgba(" + r.col[0] + "," + r.col[1] + "," + r.col[2] + ",0.95)";
        ctx.beginPath(); ctx.arc(r.x, r.y, 2.4, 0, 7); ctx.fill();
        if (r.vy >= -1 || r.y <= r.ty) { explode(r.x, r.y, r.col); rockets.splice(i, 1); }
      }
      for (var j = parts.length - 1; j >= 0; j--) {
        var p = parts[j]; p.x += p.vx; p.y += p.vy; p.vy += 0.05; p.vx *= 0.985; p.vy *= 0.985; p.life -= p.decay;
        if (p.life <= 0) { parts.splice(j, 1); continue; }
        var al = p.life; if (p.spark && Math.random() < 0.5) al *= 0.35;
        ctx.fillStyle = "rgba(" + p.col[0] + "," + p.col[1] + "," + p.col[2] + "," + al + ")";
        ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, 7); ctx.fill();
      }
      frame++;
      if (frame >= nextLaunch) { launch(); nextLaunch = frame + (rand(22, 55) | 0); }
      raf = requestAnimationFrame(frameLoop);
    }
    for (var s = 0; s < 3; s++) launch();
    frameLoop();
    return function () { alive = false; cancelAnimationFrame(raf); window.removeEventListener("resize", size); };
  }

  function show(key, c) {
    if (c && c.ac_celebrate_enabled === false) return;
    if (c && c.ac_celebrate_style === "cyber") { try { window.__acCyberShow && window.__acCyberShow(c); } catch (e) {} return; }
    injectStyle();
    var text = (c && c.ac_celebrate_text) || "\u606d\u559c\u901a\u8fc7";
    var sub = (c && c.ac_celebrate_subtitle != null) ? c.ac_celebrate_subtitle : "ACCEPTED \u00b7 \u5168\u90e8\u6d4b\u8bd5\u70b9\u901a\u8fc7";
    var showSub = !(c && c.ac_celebrate_show_subtitle === false);

    var mask = document.createElement("div");
    mask.className = "acfw-mask";
    mask.innerHTML =
      '<canvas class="acfw-canvas"></canvas>' +
      '<div class="acfw-grid"></div>' +
      '<div style="position:relative;z-index:3;text-align:center;">' +
      '<div class="acfw-text">' + text.replace(/</g, "&lt;") + '</div>' +
      (showSub ? '<div class="acfw-sub">' + sub.replace(/</g, "&lt;") + '</div>' : '') +
      '</div>' +
      '<div class="acfw-scan"></div>' +
      '<button class="acfw-close">\u00d7</button>';

    var stop = null;
    function dismiss() {
      if (stop) { try { stop(); } catch (e) {} }
      celebrating = null;
      mask.style.animation = "fwFade .3s ease reverse both";
      setTimeout(function () { if (mask.parentNode) mask.parentNode.removeChild(mask); }, 300);
      document.removeEventListener("keydown", onKey);
    }
    function onKey(e) { if (e.key === "Escape") dismiss(); }
    mask.querySelector(".acfw-close").addEventListener("click", dismiss);
    mask.addEventListener("click", function (e) { if (e.target === mask) dismiss(); });
    document.addEventListener("keydown", onKey);

    document.body.appendChild(mask);
    stop = startFireworks(mask.querySelector(".acfw-canvas"));
    celebrating = { mask: mask, until: Date.now() + 9000 };
    setTimeout(dismiss, 9000);
  }

  function fire(key) {
    if (celebrating) return;
    celebrating = { mask: null, until: Date.now() + 9000 }; // reserve to avoid double fetch/show
    getConfig(function (c) {
      if (c && c.ac_celebrate_enabled === false) { celebrating = null; return; }
      celebrating = null;
      show(key, c);
    });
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
    // Only on a non-contest submission-detail page, when the overall result is NOT accepted.
    if (!detail || contest) { if (old) old.remove(); return; }
    var host = document.getElementById("status");
    if (!host || isAcRendered()) { if (old) old.remove(); return; }
    if (old) return;
    var btn = document.createElement("button");
    btn.id = "ac-reveal-btn";
    btn.textContent = "\u6d88\u8017 10 \u91d1\u5e01\u67e5\u770b\u9519\u8bef\u6d4b\u8bd5\u6837\u4f8b";
    btn.style.cssText = "display:block;margin:12px 0 2px;padding:7px 16px;border-radius:8px;border:1px solid #ff9f0a;background:#fff7e6;color:#c26500;cursor:pointer;font-size:13px;font-weight:600;";
    btn.onclick = function () { reveal(detail[1], btn); };
    host.appendChild(btn);
  }
  function reveal(sid, btn) {
    btn.disabled = true; var t = btn.textContent; btn.textContent = "\u67e5\u770b\u4e2d...";
    fetch("/api/reveal_testcase/", { method: "POST", credentials: "same-origin", headers: { "Content-Type": "application/json", "X-CSRFToken": csrf() }, body: JSON.stringify({ submission_id: sid }) })
      .then(function (r) { return r.json(); }).then(function (res) {
        btn.disabled = false; btn.textContent = t;
        if (res && res.error) { simpleModal("\u65e0\u6cd5\u67e5\u770b", esc(res.data || res.error)); return; }
        var d = (res && res.data) || {};
        var html = '<div style="margin-bottom:10px;"><b>\u9519\u8bef\u6d4b\u8bd5\u70b9 #' + esc(d.test_case) + '</b></div>' +
          '<div style="margin-bottom:8px;"><div style="font-weight:600;margin-bottom:4px;">\u8f93\u5165</div><pre style="background:#f6f8fa;padding:10px;border-radius:8px;white-space:pre-wrap;word-break:break-all;max-height:220px;overflow:auto;">' + esc(d.input) + '</pre></div>' +
          '<div><div style="font-weight:600;margin-bottom:4px;">\u671f\u671b\u8f93\u51fa</div><pre style="background:#f6f8fa;padding:10px;border-radius:8px;white-space:pre-wrap;word-break:break-all;max-height:220px;overflow:auto;">' + esc(d.expected_output) + '</pre></div>';
        simpleModal("\u9519\u8bef\u6d4b\u8bd5\u6837\u4f8b", html);
        updateCoinBadge(true);
      }).catch(function (e) { btn.disabled = false; btn.textContent = t; simpleModal("\u8bf7\u6c42\u5931\u8d25", esc(String(e))); });
  }

  function check() {
    manageBalloons();
    try { updateCoinBadge(false); } catch (e) {}
    try { manageRevealButton(); } catch (e) {}
    if (celebrating && celebrating.mask && !document.body.contains(celebrating.mask)) {
      if (Date.now() > celebrating.until) { celebrating = null; }
      else { try { document.body.appendChild(celebrating.mask); } catch (e) {} }
    }
    var key = pageKey();
    if (!key) return;
    var now = isAcRendered();
    var a = arm[key];
    if (a) {
      if (!now) { a.sawReset = true; }
      else if (a.sawReset || (Date.now() - a.t > 1500)) { delete arm[key]; fire(key); return; }
    }
    // NOTE: do NOT celebrate merely by viewing a submission detail page.
    // Celebration only fires via `arm` (i.e., right after the user submits on the problem page).
  }

  document.addEventListener("click", function (e) {
    var el = e.target;
    for (var d = 0; d < 4 && el; d++) {
      if (el.tagName === "BUTTON" && (el.textContent || "").trim() === "\u63d0\u4ea4") {
        var k = pageKey(); if (k) arm[k] = { t: Date.now(), sawReset: false };
        break;
      }
      el = el.parentElement;
    }
  }, true);

  // coalesce check() so bursts of DOM mutations don't run it thousands of times/sec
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

;
