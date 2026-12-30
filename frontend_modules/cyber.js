/* ===== AC Cyber Celebration (V4) — 一次性, 由 window.__acCyberShow(cfg) 触发 ===== */
(function () {
  if (window.__acCyberShow) return;
  var TAU = Math.PI * 2;
  function rand(a, b) { return a + Math.random() * (b - a); }
  function pick(a) { return a[(Math.random() * a.length) | 0]; }
  function eob(v) { var c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(v - 1, 3) + c1 * Math.pow(v - 1, 2); }
  function hA(c, a) { var n = parseInt(c.slice(1), 16); return 'rgba(' + ((n >> 16) & 255) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + a + ')'; }
  var gcache = {};
  function glow(col) {
    if (gcache[col]) return gcache[col];
    var s = 64, cv = document.createElement('canvas'); cv.width = cv.height = s;
    var g = cv.getContext('2d'); var rg = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
    rg.addColorStop(0, '#fff'); rg.addColorStop(0.22, col); rg.addColorStop(0.5, hA(col, 0.25)); rg.addColorStop(1, hA(col, 0));
    g.fillStyle = rg; g.fillRect(0, 0, s, s); gcache[col] = cv; return cv;
  }

  window.__acCyberShow = function (cfg) {
    try { run(cfg || {}); } catch (e) { /* never break the page */ try { cleanup(); } catch (_) {} }
  };

  var state = null;
  function cleanup() {
    if (!state) return;
    try { cancelAnimationFrame(state.raf); } catch (e) {}
    if (state.onR) { try { window.removeEventListener('resize', state.onR); } catch (e) {} }
    if (state.rain && state.rain.parentNode) state.rain.parentNode.removeChild(state.rain);
    if (state.fx && state.fx.parentNode) state.fx.parentNode.removeChild(state.fx);
    state = null;
  }

  function run(cfg) {
    cleanup();
    var main = (cfg.ac_celebrate_text) || '恭喜通过';
    var sub = (cfg.ac_celebrate_subtitle != null) ? cfg.ac_celebrate_subtitle : '全部测试点通过';
    var showSub = !(cfg.ac_celebrate_show_subtitle === false);
    var GREEN = ['#6fffb0', '#b6ffcf', '#eaffee', '#00e676', '#39ff88'];
    var GOLD = ['#ffe066', '#ffcf3c', '#fff4c2', '#ff9500', '#ffde59'];
    var G = '01ABCDEF<>/{}[]()=+*#%&$アカサタナハマヤラワ✓√≠≈λΔΣΩ';
    var LINES = ['$ g++ main.cpp -O2 -std=c++17', '[ 12% ] compiling ...', '[ 48% ] linking ...', '$ ./judge --tests=120', '  tests ███████████ 120/120', 'verdict  ►'];

    var rain = document.createElement('canvas'); rain.id = 'ac-cyber-rain';
    var fx = document.createElement('canvas'); fx.id = 'ac-cyber-fx';
    var st = 'position:fixed;inset:0;width:100%;height:100%;z-index:999998;pointer-events:none;background:#000;';
    rain.setAttribute('style', st);
    fx.setAttribute('style', 'position:fixed;inset:0;width:100%;height:100%;z-index:999999;pointer-events:none;');
    document.body.appendChild(rain); document.body.appendChild(fx);
    var rctx = rain.getContext('2d'), x = fx.getContext('2d');
    var DPR = Math.min(window.devicePixelRatio || 1, 2), W = 0, H = 0;
    function size() {
      W = window.innerWidth; H = window.innerHeight;
      rain.width = W * DPR; rain.height = H * DPR; fx.width = W * DPR; fx.height = H * DPR;
      rctx.setTransform(DPR, 0, 0, DPR, 0, 0); x.setTransform(DPR, 0, 0, DPR, 0, 0);
      rctx.fillStyle = '#000'; rctx.fillRect(0, 0, W, H);
      initRain();
    }
    var cols = [];
    function initRain() { cols = []; var fs = 16, n = Math.floor(W / fs); for (var i = 0; i < n; i++) cols.push({ x: i * fs + 2, y: rand(-H, 0), sp: rand(3, 12), on: false, rush: false }); }
    state = { raf: 0, rain: rain, fx: fx };
    window.addEventListener('resize', size); state.onR = size;
    size();

    var phase = 'type', pt = 0, t = 0, li = 0, ci = 0, shake = 0, flashA = 0, slow = 1, gold = false;
    var splat = [], fw = [], fall = [];
    var whiteGlow = glow('#eafff2');
    var deadline = setTimeout(cleanup, 9000); // safety teardown

    function typeStep() { ci += 2; if (ci >= LINES[li].length) { li++; ci = 0; if (li >= LINES.length) { phase = 'scan'; pt = 0; } } }
    function toRain() { phase = 'rain'; pt = 0; gold = true; for (var i = 0; i < cols.length; i++) { cols[i].on = Math.random() < 0.85; cols[i].rush = true; cols[i].sp = rand(14, 26); } }
    function toStamp() { phase = 'stamp'; pt = 0; slow = 0.35; setTimeout(function () { slow = 1; }, 260); flashA = 0.12; for (var i = 0; i < cols.length; i++) cols[i].rush = false; }
    function impact() {
      shake = 22; flashA = 0.65;
      for (var i = 0; i < 90; i++) { var a = rand(0, TAU), sp = rand(3, 18); splat.push({ x: W / 2, y: H / 2, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 3, r: rand(2, 7), life: rand(40, 95), max: 95, c: pick(gold ? GREEN.concat(GOLD) : GREEN) }); }
      for (var k = 0; k < 3; k++) fw.push({ delay: k * 20, x: rand(W * 0.2, W * 0.8), y: rand(H * 0.18, H * 0.4) });
    }
    function bloom(cx, cy) { var pal = pick([GREEN, GOLD]), n = Math.floor(rand(60, 110)); for (var i = 0; i < n; i++) { var a = rand(0, TAU), sp = rand(1.5, 7); fw.push({ p: { x: cx, y: cy, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, c: pick(pal), life: rand(40, 80), max: 80, r: rand(2, 3.6) } }); } }

    function drawRain() {
      rctx.fillStyle = 'rgba(0,8,4,' + (phase === 'type' ? 0.17 : 0.11) + ')'; rctx.fillRect(0, 0, W, H);
      rctx.font = '16px Consolas,monospace';
      for (var i = 0; i < cols.length; i++) { var c = cols[i]; if (phase === 'type' && !c.on && Math.random() < 0.7) continue; var ch = G[(Math.random() * G.length) | 0];
        rctx.fillStyle = gold ? 'rgba(255,205,80,.75)' : 'rgba(40,220,110,.45)'; rctx.fillText(ch, c.x, c.y);
        rctx.fillStyle = gold ? 'rgba(255,248,210,.95)' : 'rgba(150,255,190,.92)'; rctx.fillText(ch, c.x, c.y - 16);
        c.y += c.sp * slow; if (c.y > H + rand(0, 240)) { c.y = rand(-160, -20); if (c.rush) c.sp = rand(14, 26); } }
    }
    function drawTerminal() {
      x.font = '15px Consolas,monospace'; x.textAlign = 'left'; x.textBaseline = 'alphabetic'; var lh = 24, x0 = 28, y0 = 40;
      for (var i = 0; i < li && i < LINES.length; i++) { x.fillStyle = (i === LINES.length - 1) ? '#ffd24d' : '#6fffb0'; x.shadowColor = '#00e676'; x.shadowBlur = 8; x.fillText(LINES[i], x0, y0 + i * lh); }
      if (li < LINES.length) { var s = LINES[li].slice(0, ci); x.fillStyle = '#6fffb0'; x.shadowColor = '#00e676'; x.shadowBlur = 10; x.fillText(s, x0, y0 + li * lh); if (t % 40 < 20) { x.fillStyle = '#6fffb0'; x.fillRect(x0 + x.measureText(s).width + 3, y0 + li * lh - 13, 9, 16); } }
      x.shadowBlur = 0;
    }
    function drawScan() {
      var yy = ((pt * 22) % (H + 40)) - 20; x.globalCompositeOperation = 'lighter';
      var g = x.createLinearGradient(0, yy - 30, 0, yy + 30); g.addColorStop(0, 'rgba(110,255,180,0)'); g.addColorStop(0.5, 'rgba(140,255,190,.5)'); g.addColorStop(1, 'rgba(110,255,180,0)');
      x.fillStyle = g; x.fillRect(0, yy - 30, W, 60);
      x.globalAlpha = 0.6; x.fillStyle = '#6fffb0'; x.font = '700 15px Consolas,monospace'; x.textAlign = 'left'; x.fillText('scanning judge result...', 28, yy + 5); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over';
    }
    function drawSeal() {
      if (phase !== 'stamp' && phase !== 'hold' && phase !== 'fade') return;
      var cx = W / 2, cy = H / 2, ww = Math.min(W * 0.62, 470), hh = ww * 0.52, s = 1, al = 1, rot = -0.12;
      if (phase === 'stamp' && pt < 12) { var k = pt / 12; s = 4 - 3 * eob(k); al = k; }
      else if (phase === 'stamp') { var k2 = Math.min(1, (pt - 12) / 10); s = 1 + Math.sin(k2 * Math.PI) * 0.06; al = 1; }
      if (phase === 'fade') al = Math.max(0, 1 - pt / 34);
      var pulse = (phase === 'hold') ? (1 + Math.sin(t * 0.08) * 0.02) : 1;
      x.save(); x.translate(cx, cy); x.rotate(rot); x.scale(s * pulse, s * pulse); x.globalAlpha = Math.max(0, Math.min(1, al));
      x.strokeStyle = '#00e676'; x.lineWidth = 6; x.shadowColor = '#6fffb0'; x.shadowBlur = 28; x.strokeRect(-ww / 2, -hh / 2, ww, hh); x.lineWidth = 2; x.strokeRect(-ww / 2 + 10, -hh / 2 + 10, ww - 20, hh - 20);
      x.fillStyle = '#6fffb0'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.shadowBlur = 22; x.font = '900 ' + Math.floor(ww * 0.22) + 'px "Segoe UI","Microsoft YaHei",Consolas,sans-serif';
      x.fillText('✓ ' + main, 0, showSub ? -hh * 0.08 : 0);
      if (showSub) { x.font = '700 ' + Math.floor(ww * 0.08) + 'px Consolas,monospace'; x.fillStyle = '#b6ffcf'; x.shadowBlur = 8; x.fillText(sub, 0, hh * 0.26); }
      x.shadowBlur = 0; x.restore(); x.globalAlpha = 1;
    }
    function drawSplat() { for (var i = splat.length - 1; i >= 0; i--) { var p = splat[i]; p.vy += 0.22 * slow; p.x += p.vx * slow; p.y += p.vy * slow; p.vx *= 0.98; p.life -= slow; if (p.life <= 0) { splat.splice(i, 1); continue; } x.globalAlpha = p.life / p.max; x.fillStyle = p.c; x.beginPath(); x.arc(p.x, p.y, p.r, 0, TAU); x.fill(); } }
    function drawFw() {
      for (var i = fw.length - 1; i >= 0; i--) { var o = fw[i];
        if (o.delay != null) { if (phase !== 'hold' && phase !== 'stamp') continue; o.delay -= 1; if (o.delay <= 0) { bloom(o.x, o.y); fw.splice(i, 1); } continue; }
        var p = o.p; p.vy += 0.06 * slow; p.x += p.vx * slow; p.y += p.vy * slow; p.vx *= 0.985; p.life -= slow; if (p.life <= 0) { fw.splice(i, 1); continue; }
        var a = Math.max(0, p.life / p.max), sz = p.r * (0.6 + a * 0.8); x.globalAlpha = a; x.drawImage(glow(p.c), p.x - sz, p.y - sz, sz * 2, sz * 2); x.fillStyle = p.c; x.beginPath(); x.arc(p.x, p.y, Math.max(0.7, p.r * 0.55), 0, TAU); x.fill(); }
    }
    function drawFall() {
      if (phase === 'stamp' && pt >= 12 && pt % 2 === 0) for (var k = 0; k < 3; k++) fall.push({ x: rand(0, W), y: -10, vy: rand(2, 6), vx: rand(-0.5, 0.5), r: rand(2, 5), c: pick(GOLD.concat('#fff')), rot: rand(0, TAU), rv: rand(-0.2, 0.2), life: rand(120, 240) });
      for (var i = fall.length - 1; i >= 0; i--) { var g = fall[i]; g.vy += 0.05 * slow; g.x += g.vx + Math.sin((t + i) * 0.08) * 0.5; g.y += g.vy * slow; g.rot += g.rv; g.life -= slow; if (g.life <= 0 || g.y > H + 20) { fall.splice(i, 1); continue; }
        x.globalAlpha = Math.min(1, g.life / 60); x.fillStyle = g.c; x.beginPath(); x.arc(g.x, g.y, g.r * 0.6, 0, TAU); x.fill(); x.globalAlpha = Math.min(1, g.life / 60) * 0.5; x.drawImage(glow(g.c), g.x - g.r * 2, g.y - g.r * 2, g.r * 4, g.r * 4); }
    }
    function drawFX() {
      x.setTransform(DPR, 0, 0, DPR, 0, 0); x.clearRect(0, 0, W, H);
      if (shake > 0.2) { x.save(); x.translate(rand(-shake, shake), rand(-shake, shake)); shake *= 0.86; } else if (shake) shake = 0;
      if (phase === 'type') drawTerminal();
      if (phase === 'scan') drawScan();
      x.globalCompositeOperation = 'lighter';
      if (flashA > 0.01) { var g = x.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, Math.max(W, H) * 0.7); g.addColorStop(0, 'rgba(190,255,215,.9)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.globalAlpha = flashA; x.fillStyle = g; x.fillRect(0, 0, W, H); x.strokeStyle = '#6fffb0'; x.lineWidth = 4; x.beginPath(); x.arc(W / 2, H / 2, (1 - flashA) * Math.max(W, H) * 0.62, 0, TAU); x.stroke(); x.globalAlpha = 1; flashA *= 0.9; }
      drawFw(); drawFall();
      x.globalCompositeOperation = 'source-over'; drawSeal(); drawSplat();
      if (shake > 0) x.restore();
      x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; var vg = x.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.3, W / 2, H / 2, Math.max(W, H) * 0.75); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.62)'); x.fillStyle = vg; x.fillRect(0, 0, W, H);
    }
    function frame() {
      t++;
      if (phase === 'type') typeStep();
      else if (phase === 'scan') { pt++; if (pt > 34) toRain(); }
      else if (phase === 'rain') { pt++; if (pt > 26) toStamp(); }
      else if (phase === 'stamp') { pt++; if (pt === 12) impact(); if (pt > 52) { phase = 'hold'; pt = 0; } }
      else if (phase === 'hold') { pt++; if (pt > 210) { phase = 'fade'; pt = 0; } }
      else if (phase === 'fade') { pt++; if (pt > 34) { clearTimeout(deadline); cleanup(); return; } }
      drawRain(); drawFX();
      state.raf = requestAnimationFrame(frame);
    }
    state.raf = requestAnimationFrame(frame);
  }
})();
