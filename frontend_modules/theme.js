/* ===== OJ 首页背景特效选择器（付费：每小时5金币·开启即扣，不足1小时按1小时计） ===== */
(function () {
  if (window.__OJ_THEME_LOADED__) return;
  window.__OJ_THEME_LOADED__ = true;
  var LS = 'oj_theme', TAU = Math.PI * 2, PER = 3600000; // 1小时
  function rand(a, b) { return a + Math.random() * (b - a); }
  function pick(a) { return a[(Math.random() * a.length) | 0]; }
  function gauss() { return (Math.random() + Math.random() + Math.random() - 1.5) / 1.5; }
  function csrf() { var m = document.cookie.match(/(?:^|; )csrftoken=([^;]+)/); return m ? m[1] : ''; }
  function authed() { try { return localStorage.getItem('authed') === 'true'; } catch (e) { return false; } }

  // ---- 背景 canvas ----
  var cv = document.createElement('canvas'); cv.id = 'oj-bgfx';
  cv.setAttribute('style', 'position:fixed;inset:0;width:100%;height:100%;z-index:0;pointer-events:none;');
  var x = cv.getContext('2d'), W, H, DPR, raf = 0, stopFn = null, current = 'free';
  function size() { DPR = Math.min(window.devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight; cv.width = W * DPR; cv.height = H * DPR; x.setTransform(DPR, 0, 0, DPR, 0, 0); }
  window.addEventListener('resize', size);
  function injectBase() {
    var st = document.createElement('style'); st.id = 'oj-bgfx-style';
    st.textContent =
      'html,body{background:transparent!important}' +
      '#app{background:transparent!important}' +
      '.ivu-card{background:rgba(255,255,255,.4)!important;-webkit-backdrop-filter:blur(16px) saturate(1.5);backdrop-filter:blur(16px) saturate(1.5)}' +
      '.ivu-card,.ivu-card-bordered{border-color:rgba(255,255,255,.5)!important;box-shadow:0 6px 24px rgba(0,0,0,.15)!important}' +
      '.CodeMirror,.CodeMirror-gutters{background:rgba(255,255,255,.35)!important;-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px)}' +
      'body,.ivu-table,.ivu-table td,.ivu-table th,.ivu-table-cell,.ivu-tag,.ivu-menu,.ivu-menu-item,.ivu-btn,.ivu-page-item,.ivu-page,.ivu-card,.ivu-card-body,.ivu-input,.ivu-form-item,.ivu-dropdown-item,.ivu-tabs-tab,p:not(.ojsa-modal p),a:not(.ojsa-modal a),span:not(.CodeMirror span):not(pre span):not(code span):not(.ojsa-modal span),li:not(.ojsa-modal li),td:not(.ojsa-modal td),th:not(.ojsa-modal th),label:not(.ojsa-modal label),b:not(.ojsa-modal b),strong:not(.ojsa-modal strong),h1:not(.ojsa-modal h1),h2:not(.ojsa-modal h2),h3:not(.ojsa-modal h3),h4:not(.ojsa-modal h4),h5:not(.ojsa-modal h5){color:#000!important;font-weight:700!important}.CodeMirror,.CodeMirror span,.CodeMirror-line,pre,pre span,code,code span{font-weight:400}' +
      '#oj-theme-trigger{color:#515a6e!important;background:transparent!important;border:none!important;box-shadow:none!important;border-radius:0!important}' +
      '#oj-theme-trigger:hover{color:#2d8cf0!important;background:transparent!important}' +
      '#oj-theme-panel{background:#ffffff!important;border:1px solid #dcdee2!important;box-shadow:0 6px 20px rgba(0,0,0,.14)!important;color:#1f2733!important}' +
      '#oj-theme-panel,#oj-theme-panel *{color:#1f2733!important}' +
      '#oj-theme-panel .ojt-row{background:#f8f8f9!important;border-color:#e8eaec!important}' +
      '#oj-theme-panel .ojt-price{color:#ff9900!important}' +
      '#oj-theme-panel .ojt-price-free{color:#19be6b!important}' +
      '#oj-theme-panel .ojt-row.on,#oj-theme-panel .ojt-row.on *{color:#2d8cf0!important}' +
      '#oj-theme-panel #oj-theme-status{color:#515a6e!important}' +
      '#oj-theme-panel #oj-theme-status b,#oj-theme-panel #oj-theme-status .cd{color:#2d8cf0!important}' +
      '#oj-theme-panel #oj-theme-coin{color:#ff9900!important}' +
      '@supports not ((backdrop-filter:blur(1px)) or (-webkit-backdrop-filter:blur(1px))){.ivu-card{background:rgba(255,255,255,.82)!important}.CodeMirror,.CodeMirror-gutters{background:rgba(255,255,255,.88)!important}}';
    document.head.appendChild(st);
    if (!document.getElementById('oj-bgfx')) document.body.insertBefore(cv, document.body.firstChild);
    size();
  }

  // ---- 引擎 ----
  var PAL = {
    b2: [['#ff2d95', '#ff006e'], ['#00e5ff', '#00b3ff'], ['#ffe600', '#ff9500'], ['#00ffa3', '#1dd1a1'], ['#b14bff', '#7a5cff'], ['#ff5ec4', '#f368e0']],
    b4: [['#ff6b6b', '#ee5253'], ['#feca57', '#ff9f43'], ['#48dbfb', '#0abde3'], ['#1dd1a1', '#10ac84'], ['#f368e0', '#c56cf0'], ['#54a0ff', '#2e86de'], ['#ff9ff3', '#feca57'], ['#a29bfe', '#6c5ce7']]
  };
  function balloons(pal, count, speed) {
    var bal = [];
    function mk(y) { var p = pal[(Math.random() * pal.length) | 0]; return { x: rand(0, W), y: y, r: rand(14, 34), vy: rand(speed[0], speed[1]), ph: rand(0, TAU), sw: rand(.6, 1.6), c: p[0], c2: p[1], tilt: rand(-.15, .15) }; }
    (function init() { bal = []; var n = Math.max(12, Math.floor(W * count)); for (var i = 0; i < n; i++) bal.push(mk(rand(0, H))); })();
    function draw(o) { var sq = o.r * 1.22; x.save(); x.translate(o.x, o.y); x.rotate(Math.sin(o.ph) * .06 + o.tilt);
      x.strokeStyle = 'rgba(255,255,255,.5)'; x.lineWidth = 1.4; x.beginPath(); x.moveTo(0, sq); for (var i = 1; i <= 12; i++) x.lineTo(Math.sin(i * .5 + o.ph) * 7, sq + i * (o.r * .5)); x.stroke();
      x.fillStyle = o.c2; x.beginPath(); x.moveTo(-5, sq); x.lineTo(5, sq); x.lineTo(0, sq + 9); x.closePath(); x.fill();
      var g = x.createLinearGradient(-o.r, -sq, o.r, sq); g.addColorStop(0, 'rgba(255,255,255,.5)'); g.addColorStop(.35, o.c); g.addColorStop(1, o.c2); x.fillStyle = g; x.beginPath(); x.ellipse(0, 0, o.r, sq, 0, 0, TAU); x.fill();
      x.globalAlpha = .5; x.fillStyle = '#fff'; x.beginPath(); x.ellipse(-o.r * .35, -sq * .4, o.r * .22, sq * .16, -.5, 0, TAU); x.fill(); x.restore(); x.globalAlpha = 1; }
    return function () { x.clearRect(0, 0, W, H); for (var i = 0; i < bal.length; i++) { var o = bal[i]; o.y -= o.vy; o.ph += .02; o.x += Math.sin(o.ph) * o.sw * .4; if (o.y < -o.r * 3) { o = mk(H + o.r * 3); bal[i] = o; } draw(o); } };
  }
  function matrix() {
    var fs = 18, cols = [], G = 'アカサタナハマヤラワ0123456789ABCDEF<>/{}[]()=+*#$%✓';
    (function init() { var n = Math.floor(W / fs); for (var i = 0; i < n; i++) cols.push({ x: i * fs + 2, y: rand(-H, 0), sp: rand(2, 7) }); })();
    return function () { x.fillStyle = 'rgba(2,6,10,0.09)'; x.fillRect(0, 0, W, H); x.font = fs + 'px Consolas,monospace'; x.textAlign = 'left';
      for (var i = 0; i < cols.length; i++) { var col = cols[i], ch = G[(Math.random() * G.length) | 0]; x.fillStyle = 'rgba(0,255,140,.85)'; x.fillText(ch, col.x, col.y); x.fillStyle = 'rgba(234,255,0,.9)'; x.fillText(ch, col.x, col.y - fs); col.y += col.sp; if (col.y > H + rand(0, 300)) { col.y = rand(-200, -20); col.sp = rand(2, 7); } } };
  }
  // 星空底 + 星点
  function starLayer(dens) { var stars = []; var n = Math.floor(W * H / dens); for (var i = 0; i < n; i++) stars.push({ x: rand(0, W), y: rand(0, H), r: rand(.3, 1.6), a: rand(.2, 1), tw: rand(0, 6.28), sp: rand(.01, .05), big: Math.random() < 0.03 }); return stars; }
  function drawStars(stars) { for (var s = 0; s < stars.length; s++) { var st = stars[s]; st.tw += st.sp; var al = st.a * (.5 + .5 * Math.sin(st.tw)); if (st.big) { var bg = x.createRadialGradient(st.x, st.y, 0, st.x, st.y, st.r * 7); bg.addColorStop(0, 'rgba(255,255,255,' + al + ')'); bg.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = bg; x.beginPath(); x.arc(st.x, st.y, st.r * 7, 0, 7); x.fill(); } x.globalAlpha = al; x.fillStyle = '#fff'; x.beginPath(); x.arc(st.x, st.y, st.r, 0, 7); x.fill(); } }
  function nebulaClouds(cnt, cols) { var neb = []; for (var j = 0; j < cnt; j++) { var cc = cols[j % cols.length]; neb.push({ x: rand(0, W), y: rand(0, H), r: rand(160, 360), c: cc, a: rand(.06, .14), vx: rand(-.08, .08), vy: rand(-.06, .06), ph: rand(0, 6.28) }); } return neb; }
  function drawNebula(neb) { for (var i = 0; i < neb.length; i++) { var o = neb[i]; o.x += o.vx; o.y += o.vy; o.ph += .004; if (o.x < -o.r) o.x = W + o.r; if (o.x > W + o.r) o.x = -o.r; if (o.y < -o.r) o.y = H + o.r; if (o.y > H + o.r) o.y = -o.r; var a = o.a * (0.7 + 0.3 * Math.sin(o.ph)); var rg = x.createRadialGradient(o.x, o.y, 0, o.x, o.y, o.r); rg.addColorStop(0, 'rgba(' + o.c[0] + ',' + o.c[1] + ',' + o.c[2] + ',' + a + ')'); rg.addColorStop(1, 'rgba(' + o.c[0] + ',' + o.c[1] + ',' + o.c[2] + ',0)'); x.fillStyle = rg; x.beginPath(); x.arc(o.x, o.y, o.r, 0, 7); x.fill(); } }
  var NEBCOL = [[160, 90, 255], [255, 80, 180], [80, 160, 255], [60, 220, 200], [255, 150, 80]];
  function meteorSystem() { var arr = []; function spawn() { var ang = rand(0.6, 0.95), sp = rand(9, 20); arr.push({ x: rand(W * 0.2, W * 1.1), y: rand(-H * 0.2, H * 0.3), vx: -Math.cos(ang) * sp, vy: Math.sin(ang) * sp, len: rand(120, 260), life: 1, hue: pick([190, 210, 260, 300, 45]), w: rand(1.5, 3) }); }
    return function (prob) { if (Math.random() < prob) spawn(); for (var i = arr.length - 1; i >= 0; i--) { var m = arr[i]; m.x += m.vx; m.y += m.vy; m.life -= 0.012; if (m.life <= 0 || m.y > H + 50 || m.x < -50) { arr.splice(i, 1); continue; } var tx = m.x - m.vx / Math.hypot(m.vx, m.vy) * m.len, ty = m.y - m.vy / Math.hypot(m.vx, m.vy) * m.len; var lg = x.createLinearGradient(m.x, m.y, tx, ty); lg.addColorStop(0, 'hsla(' + m.hue + ',100%,88%,' + m.life + ')'); lg.addColorStop(1, 'hsla(' + m.hue + ',100%,70%,0)'); x.strokeStyle = lg; x.lineWidth = m.w; x.beginPath(); x.moveTo(m.x, m.y); x.lineTo(tx, ty); x.stroke(); x.globalAlpha = m.life; x.fillStyle = '#fff'; x.beginPath(); x.arc(m.x, m.y, m.w * 1.1, 0, 7); x.fill(); } }; }
  function spaceBg(a, b, cc) { var g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, a); g.addColorStop(.5, b); g.addColorStop(1, cc); x.fillStyle = g; x.fillRect(0, 0, W, H); }

  function meteorShower() { var stars = starLayer(5000), mt = meteorSystem(); return function () { spaceBg('#050716', '#0a0c24', '#0b0820'); x.globalCompositeOperation = 'lighter'; drawStars(stars); mt(0.14); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; }; }
  function nebula() { var stars = starLayer(3500), neb = nebulaClouds(9, NEBCOL); return function () { spaceBg('#06040f', '#0a0620', '#080418'); x.globalCompositeOperation = 'lighter'; drawNebula(neb); drawStars(stars); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; }; }
  function milkyway() { var stars = starLayer(6000), band = []; var m = Math.floor(W * H / 2600); for (var j = 0; j < m; j++) { var u = rand(0, 1); band.push({ x: u * W, y: u * H * 0.7 + H * 0.12 + gauss() * H * 0.12, r: rand(.4, 1.8), a: rand(.4, 1), tw: rand(0, 6.28), sp: rand(.01, .06), hue: rand(200, 280) }); }
    return function () { spaceBg('#04060f', '#070a1c', '#05040f'); x.globalCompositeOperation = 'lighter';
      for (var b = 0; b < 10; b++) { var u = b / 9, bx = u * W, by = u * H * 0.7 + H * 0.12, rr = 120 + Math.sin(b) * 30; var rg = x.createRadialGradient(bx, by, 0, bx, by, rr); rg.addColorStop(0, 'rgba(140,170,255,.10)'); rg.addColorStop(1, 'rgba(140,170,255,0)'); x.fillStyle = rg; x.beginPath(); x.arc(bx, by, rr, 0, 7); x.fill(); }
      for (var s = 0; s < band.length; s++) { var st = band[s]; st.tw += st.sp; x.globalAlpha = st.a * (.5 + .5 * Math.sin(st.tw)); x.fillStyle = 'hsl(' + st.hue + ',80%,85%)'; x.beginPath(); x.arc(st.x, st.y, st.r, 0, 7); x.fill(); }
      drawStars(stars); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; }; }
  function nebulaMeteor() { var stars = starLayer(4500), neb = nebulaClouds(7, NEBCOL), mt = meteorSystem(); return function () { spaceBg('#05040f', '#0a0620', '#070418'); x.globalCompositeOperation = 'lighter'; drawNebula(neb); drawStars(stars); mt(0.12); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; }; }

  function setTheme(k) {
    if (raf) { cancelAnimationFrame(raf); raf = 0; } current = k;
    if (k === 'free') { stopFn = null; x.clearRect(0, 0, W, H); updateTrigger(); return; }
    if (k === 'b2') stopFn = balloons(PAL.b2, 1 / 70, [.5, 1.3]);
    else if (k === 'b4') stopFn = balloons(PAL.b4, 1 / 55, [.5, 1.5]);
    else if (k === 'mx') stopFn = matrix();
    else if (k === 'mxt') { stopFn = null; x.clearRect(0, 0, W, H); }
    else if (k === 'mt') stopFn = meteorShower();
    else if (k === 'nb') stopFn = nebula();
    else if (k === 'gw') stopFn = milkyway();
    else if (k === 'nm') stopFn = nebulaMeteor();
    (function loop() { if (current !== k) return; if (stopFn) stopFn(); raf = requestAnimationFrame(loop); })();
    updateTrigger();
  }

  // ---- 计费 ----
  var usedMs = 0, lastTick = 0, timerId = null, charging = false;
  function fmt(ms) { var s = Math.max(0, Math.ceil((PER - ms % PER) / 1000)); return (s / 60 | 0) + ':' + ('0' + (s % 60)).slice(-2); }
  function tick() {
    if (!charging || document.hidden) return;
    var now = Date.now(); usedMs += now - lastTick; lastTick = now;
    if (usedMs >= PER) { usedMs -= PER; charge(); }
    renderStatus();
  }
  function charge() {
    fetch('/api/theme/charge/', { method: 'POST', credentials: 'same-origin', headers: { 'X-CSRFToken': csrf(), 'Content-Type': 'application/json' }, body: '{}' })
      .then(function (r) { return r.json(); })
      .then(function (j) {
        if (j.error) { setStatus('金币不足，已切回默认', true); stopCharging(); setTheme('free'); save('free'); setActive('free'); return; }
        if (j.data && typeof j.data.coin === 'number' && coinEl) coinEl.textContent = j.data.coin;
      }).catch(function () {});
  }
  function startCharging() { charging = true; usedMs = 0; lastTick = Date.now(); charge(); if (timerId) clearInterval(timerId); timerId = setInterval(tick, 1000); }
  function stopCharging() { charging = false; if (timerId) { clearInterval(timerId); timerId = null; } }

  // ---- UI ----
  var coinEl, statusEl, panel, trigger, rows = [];
  var FONT = 'font-family:-apple-system,"Segoe UI","Microsoft YaHei",sans-serif;';
  var OPTS = [
    { k: 'free', name: '默认（无特效）', price: '免费', free: true },
    { k: 'b2', name: '气球 · 霓虹', price: '每小时 −5🪙' },
    { k: 'b4', name: '气球 · 缤纷', price: '每小时 −5🪙' },
    { k: 'mx', name: '代码雨', price: '每小时 −5🪙' },
    { k: 'mxt', name: '代码雨题库', price: '每小时 −5🪙' },
    { k: 'mt', name: '流星雨', price: '每小时 −5🪙' },
    { k: 'nb', name: '太空星云', price: '每小时 −5🪙' },
    { k: 'gw', name: '银河', price: '每小时 −5🪙' },
    { k: 'nm', name: '星云流星', price: '每小时 −5🪙' }
  ];
  var ROW = 'display:flex;align-items:center;justify-content:space-between;gap:10px;padding:9px 12px;margin:5px 0;border-radius:8px;cursor:pointer;font-size:15px;font-weight:700;color:#1f2733;background:#f8f8f9;border:1px solid #e8eaec';
  function buildWidget() {
    if (document.getElementById('oj-theme-trigger')) return;
    trigger = document.createElement('button'); trigger.id = 'oj-theme-trigger';
    trigger.setAttribute('style', 'position:fixed;top:0;left:0;z-index:10001;' + FONT + 'background:transparent;color:#515a6e;border:none;box-shadow:none;padding:0 16px;font-size:14px;font-weight:700;cursor:pointer;height:60px;line-height:60px;border-radius:0');
    trigger.textContent = '✨ 特效 ▾';
    panel = document.createElement('div'); panel.id = 'oj-theme-panel';
    panel.setAttribute('style', 'position:fixed;top:60px;left:0;z-index:10000;display:none;overflow:auto;max-height:80vh;' + FONT + 'background:#ffffff;border:1px solid #dcdee2;border-radius:10px;padding:12px 14px;box-shadow:0 6px 20px rgba(0,0,0,.14);width:250px;color:#1f2733');
    var html = '<div style="font-size:14px;color:#1f2733;font-weight:800;margin-bottom:6px">页面特效</div>';
    for (var i = 0; i < OPTS.length; i++) {
      var o = OPTS[i];
      html += '<div class="ojt-row" data-k="' + o.k + '" style="' + ROW + '">' +
        '<span>' + o.name + '</span>' +
        '<span class="' + (o.free ? 'ojt-price-free' : 'ojt-price') + '" style="font-size:13px;font-weight:800;color:' + (o.free ? '#19be6b' : '#ff9900') + '">' + o.price + '</span></div>';
    }
    html += '<div id="oj-theme-status" style="margin-top:10px;font-size:13px;color:#515a6e;line-height:1.5;font-weight:700">当前：默认（免费）· 未计费</div>' +
      '<div style="font-size:13px;color:#ff9900;margin-top:7px;font-weight:700">🪙 余额: <span id="oj-theme-coin" style="color:#ff9900">-</span></div>' +
      '<div style="font-size:12px;color:#808695;margin-top:8px;line-height:1.5">点击使用即扣 5🪙（不足 1 小时按 1 小时计，每满 1 小时再扣 5🪙）；金币不足自动切回默认；切到后台暂停计时。</div>';
    panel.innerHTML = html;
    document.body.appendChild(trigger); document.body.appendChild(panel);
    statusEl = panel.querySelector('#oj-theme-status'); coinEl = panel.querySelector('#oj-theme-coin');
    rows = [].slice.call(panel.querySelectorAll('.ojt-row'));
    rows.forEach(function (r) {
      r.addEventListener('mouseenter', function () { if (!r.classList.contains('on')) r.style.background = '#f0f7ff'; });
      r.addEventListener('mouseleave', function () { if (!r.classList.contains('on')) r.style.background = '#f8f8f9'; });
      r.addEventListener('click', function () { selectTheme(r.dataset.k); });
    });
    trigger.addEventListener('click', function (e) { e.stopPropagation(); panel.style.display = (panel.style.display === 'none' || !panel.style.display) ? 'block' : 'none'; placeTrigger(); });
    document.addEventListener('click', function (e) { if (panel.style.display !== 'none' && !panel.contains(e.target) && e.target !== trigger) panel.style.display = 'none'; });
  }
  function placeTrigger() {
    if (!trigger) return;
    var b = document.getElementById('ac-coin-badge');
    if (b) {
      var r = b.getBoundingClientRect();
      trigger.style.left = Math.round(r.right) + 'px'; trigger.style.right = 'auto'; trigger.style.top = Math.round(r.top) + 'px';
      if (panel) {
        var pw = 250, ml = Math.max(10, Math.min(Math.round(r.right), (innerWidth || document.documentElement.clientWidth) - pw - 12));
        panel.style.left = ml + 'px'; panel.style.right = 'auto'; panel.style.top = Math.round(r.top + r.height) + 'px';
      }
    } else {
      trigger.style.left = 'auto'; trigger.style.right = '120px'; trigger.style.top = '0px';
      if (panel) { panel.style.left = 'auto'; panel.style.right = '60px'; panel.style.top = '60px'; }
    }
  }
  function selectTheme(k) {
    if (k === 'free') { stopCharging(); setTheme('free'); save('free'); setActive('free'); renderStatus(); return; }
    if (!authed()) { setStatus('请先登录后再开启付费特效', true); setActive(current); return; }
    if (charging) stopCharging();
    setTheme(k); startCharging(); save(k); getCoin(); setActive(k); renderStatus();
  }
  function setActive(k) {
    rows.forEach(function (r) {
      var on = r.dataset.k === k;
      r.classList.toggle('on', on);
      r.style.background = on ? '#e8f3ff' : '#f8f8f9';
      r.style.borderColor = on ? '#2d8cf0' : '#e8eaec';
      r.style.boxShadow = on ? '0 0 0 2px rgba(45,140,240,.15)' : 'none';
    });
  }
  function updateTrigger() { if (trigger) trigger.textContent = (current === 'free' ? '✨ 特效 ▾' : '✨ ' + label(current) + ' ▾'); }
  function setStatus(t, warn) { if (statusEl) statusEl.innerHTML = '<span style="color:' + (warn ? '#ed4014' : '#1f2733') + ';font-weight:800">' + t + '</span>'; }
  function renderStatus() {
    if (!statusEl) return;
    if (!charging) { statusEl.innerHTML = '<span style="color:#19be6b;font-weight:800">当前：默认（免费）· 未计费</span>'; return; }
    statusEl.innerHTML = '当前：<b style="color:#1f2733">' + label(current) + '</b> · 下次扣费 <b class="cd" style="color:#2d8cf0">' + fmt(usedMs) + '</b>';
  }
  function label(k) { return { free: '默认', b2: '气球霓虹', b4: '气球缤纷', mx: '代码雨', mxt: '代码雨题库', mt: '流星雨', nb: '太空星云', gw: '银河', nm: '星云流星' }[k]; }
  function save(k) { try { localStorage.setItem(LS, k); } catch (e) {} }
  function load() { try { return localStorage.getItem(LS) || 'free'; } catch (e) { return 'free'; } }
  function getCoin() { fetch('/api/coin/', { credentials: 'same-origin' }).then(function (r) { return r.json(); }).then(function (j) { if (j.data && coinEl) coinEl.textContent = j.data.coin; }).catch(function () {}); }

  function mount() {
    if (!document.body) { setTimeout(mount, 200); return; }
    injectBase(); buildWidget();
    if (authed()) getCoin();
    var k = load();
    if (k !== 'free' && authed()) { setTheme(k); startCharging(); setActive(k); }
    else { if (k !== 'free') save('free'); setActive('free'); }
    renderStatus(); updateTrigger();
    placeTrigger();
    setInterval(placeTrigger, 700);
    window.addEventListener('resize', placeTrigger);
  }
  document.addEventListener('visibilitychange', function () { lastTick = Date.now(); });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount();
})();
