/* eslint-disable one-var, brace-style */
/**
 * AC 庆祝特效（源码化模块）
 *
 * 触发方式：题目页判题轮询拿到 AC 时调用 celebrateIfEnabled(websiteConfig)。
 * 配置来源：后台「系统配置 → AC 特效管理」写入 options，经 /api/website/ 进入
 *          store.state.website，由调用方传入（本模块不自行拉取配置）。
 * 风格分派：ac_celebrate_style = 'cyber'（赛博终端，默认线上风格）| 'fireworks'（霓虹烟花）。
 * 兼容桥接：window.__acCyberShow 保留为遗留注入模块（problem_list.js 通关动画）的入口。
 *
 * 注意：视觉逻辑逐行移植自旧注入补丁（coin_badge.js / cyber.js），改动需线上双风格回归。
 */

let running = false

function release () {
  running = false
}

/**
 * 按后台配置触发一次庆祝；同一时刻最多一个。
 * @param {object} cfg store.state.website（含 ac_celebrate_* 字段）
 */
export function celebrateIfEnabled (cfg) {
  cfg = cfg || {}
  if (cfg.ac_celebrate_enabled === false) return
  if (running) return
  running = true
  if (cfg.ac_celebrate_style === 'cyber') {
    showCyber(cfg, release)
  } else {
    showFireworks(cfg, release)
  }
}

/* ---------------------------------------------------------------- *
 * 风格一：赛博终端（V4）
 * ---------------------------------------------------------------- */

const TAU = Math.PI * 2

function rand (a, b) { return a + Math.random() * (b - a) }
function pick (arr) { return arr[(Math.random() * arr.length) | 0] }
function easeOutBack (v) {
  const c1 = 1.70158
  const c3 = c1 + 1
  return 1 + c3 * Math.pow(v - 1, 3) + c1 * Math.pow(v - 1, 2)
}
function hexAlpha (c, a) {
  const n = parseInt(c.slice(1), 16)
  return 'rgba(' + ((n >> 16) & 255) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + a + ')'
}

const glowCache = {}
function glow (col) {
  if (glowCache[col]) return glowCache[col]
  const s = 64
  const cv = document.createElement('canvas')
  cv.width = cv.height = s
  const g = cv.getContext('2d')
  const rg = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2)
  rg.addColorStop(0, '#fff')
  rg.addColorStop(0.22, col)
  rg.addColorStop(0.5, hexAlpha(col, 0.25))
  rg.addColorStop(1, hexAlpha(col, 0))
  g.fillStyle = rg
  g.fillRect(0, 0, s, s)
  glowCache[col] = cv
  return cv
}

let cyberState = null

function cyberCleanup () {
  if (!cyberState) return
  try { window.cancelAnimationFrame(cyberState.raf) } catch (e) {}
  try { clearTimeout(cyberState.deadline) } catch (e) {}
  if (cyberState.onR) {
    try { window.removeEventListener('resize', cyberState.onR) } catch (e) {}
  }
  if (cyberState.rain && cyberState.rain.parentNode) cyberState.rain.parentNode.removeChild(cyberState.rain)
  if (cyberState.fx && cyberState.fx.parentNode) cyberState.fx.parentNode.removeChild(cyberState.fx)
  cyberState = null
}

function showCyber (cfg, onDone) {
  try {
    runCyber(cfg || {}, onDone)
  } catch (e) {
    // 特效绝不能拖垮页面
    try { cyberCleanup() } catch (_) {}
    if (onDone) onDone()
  }
}

function runCyber (cfg, onDone) {
  cyberCleanup()
  const main = cfg.ac_celebrate_text || '恭喜通过'
  const sub = (cfg.ac_celebrate_subtitle != null) ? cfg.ac_celebrate_subtitle : '全部测试点通过'
  const showSub = !(cfg.ac_celebrate_show_subtitle === false)
  const GREEN = ['#6fffb0', '#b6ffcf', '#eaffee', '#00e676', '#39ff88']
  const GOLD = ['#ffe066', '#ffcf3c', '#fff4c2', '#ff9500', '#ffde59']
  const G = '01ABCDEF<>/{}[]()=+*#%&$アカサタナハマヤラワ✓√≠≈λΔΣΩ'
  const LINES = ['$ g++ main.cpp -O2 -std=c++17', '[ 12% ] compiling ...', '[ 48% ] linking ...', '$ ./judge --tests=120', '  tests ███████████ 120/120', 'verdict  ►']

  const rain = document.createElement('canvas')
  rain.id = 'ac-cyber-rain'
  const fx = document.createElement('canvas')
  fx.id = 'ac-cyber-fx'
  rain.setAttribute('style', 'position:fixed;inset:0;width:100%;height:100%;z-index:999998;pointer-events:none;background:#000;')
  fx.setAttribute('style', 'position:fixed;inset:0;width:100%;height:100%;z-index:999999;pointer-events:none;')
  document.body.appendChild(rain)
  document.body.appendChild(fx)
  const rctx = rain.getContext('2d')
  const x = fx.getContext('2d')
  const DPR = Math.min(window.devicePixelRatio || 1, 2)
  let W = 0
  let H = 0

  let cols = []
  function initRain () {
    cols = []
    const fs = 16
    const n = Math.floor(W / fs)
    for (let i = 0; i < n; i++) cols.push({ x: i * fs + 2, y: rand(-H, 0), sp: rand(3, 12), on: false, rush: false })
  }
  function size () {
    W = window.innerWidth
    H = window.innerHeight
    rain.width = W * DPR
    rain.height = H * DPR
    fx.width = W * DPR
    fx.height = H * DPR
    rctx.setTransform(DPR, 0, 0, DPR, 0, 0)
    x.setTransform(DPR, 0, 0, DPR, 0, 0)
    rctx.fillStyle = '#000'
    rctx.fillRect(0, 0, W, H)
    initRain()
  }
  cyberState = { raf: 0, rain: rain, fx: fx, onR: size, deadline: 0 }
  window.addEventListener('resize', size)
  size()

  let phase = 'type'
  let pt = 0
  let t = 0
  let li = 0
  let ci = 0
  let shake = 0
  let flashA = 0
  let slow = 1
  let gold = false
  const splat = []
  const fw = []
  const fall = []
  cyberState.deadline = setTimeout(finish, 9000)

  function finish () {
    cyberCleanup()
    if (onDone) onDone()
  }
  function typeStep () {
    ci += 2
    if (ci >= LINES[li].length) {
      li++
      ci = 0
      if (li >= LINES.length) { phase = 'scan'; pt = 0 }
    }
  }
  function toRain () {
    phase = 'rain'; pt = 0; gold = true
    for (let i = 0; i < cols.length; i++) { cols[i].on = Math.random() < 0.85; cols[i].rush = true; cols[i].sp = rand(14, 26) }
  }
  function toStamp () {
    phase = 'stamp'; pt = 0; slow = 0.35
    setTimeout(function () { slow = 1 }, 260)
    flashA = 0.12
    for (let i = 0; i < cols.length; i++) cols[i].rush = false
  }
  function impact () {
    shake = 22
    flashA = 0.65
    for (let i = 0; i < 90; i++) {
      const a = rand(0, TAU), sp = rand(3, 18)
      splat.push({ x: W / 2, y: H / 2, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 3, r: rand(2, 7), life: rand(40, 95), max: 95, c: pick(gold ? GREEN.concat(GOLD) : GREEN) })
    }
    for (let k = 0; k < 3; k++) fw.push({ delay: k * 20, x: rand(W * 0.2, W * 0.8), y: rand(H * 0.18, H * 0.4) })
  }
  function bloom (cx, cy) {
    const pal = pick([GREEN, GOLD])
    const n = Math.floor(rand(60, 110))
    for (let i = 0; i < n; i++) {
      const a = rand(0, TAU), sp = rand(1.5, 7)
      fw.push({ p: { x: cx, y: cy, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, c: pick(pal), life: rand(40, 80), max: 80, r: rand(2, 3.6) } })
    }
  }
  function drawRain () {
    rctx.fillStyle = 'rgba(0,8,4,' + (phase === 'type' ? 0.17 : 0.11) + ')'
    rctx.fillRect(0, 0, W, H)
    rctx.font = '16px Consolas,monospace'
    for (let i = 0; i < cols.length; i++) {
      const c = cols[i]
      if (phase === 'type' && !c.on && Math.random() < 0.7) continue
      const ch = G[(Math.random() * G.length) | 0]
      rctx.fillStyle = gold ? 'rgba(255,205,80,.75)' : 'rgba(40,220,110,.45)'
      rctx.fillText(ch, c.x, c.y)
      rctx.fillStyle = gold ? 'rgba(255,248,210,.95)' : 'rgba(150,255,190,.92)'
      rctx.fillText(ch, c.x, c.y - 16)
      c.y += c.sp * slow
      if (c.y > H + rand(0, 240)) { c.y = rand(-160, -20); if (c.rush) c.sp = rand(14, 26) }
    }
  }
  function drawTerminal () {
    x.font = '15px Consolas,monospace'
    x.textAlign = 'left'
    x.textBaseline = 'alphabetic'
    const lh = 24, x0 = 28, y0 = 40
    for (let i = 0; i < li && i < LINES.length; i++) {
      x.fillStyle = (i === LINES.length - 1) ? '#ffd24d' : '#6fffb0'
      x.shadowColor = '#00e676'
      x.shadowBlur = 8
      x.fillText(LINES[i], x0, y0 + i * lh)
    }
    if (li < LINES.length) {
      const s = LINES[li].slice(0, ci)
      x.fillStyle = '#6fffb0'
      x.shadowColor = '#00e676'
      x.shadowBlur = 10
      x.fillText(s, x0, y0 + li * lh)
      if (t % 40 < 20) {
        x.fillStyle = '#6fffb0'
        x.fillRect(x0 + x.measureText(s).width + 3, y0 + li * lh - 13, 9, 16)
      }
    }
    x.shadowBlur = 0
  }
  function drawScan () {
    const yy = ((pt * 22) % (H + 40)) - 20
    x.globalCompositeOperation = 'lighter'
    const g = x.createLinearGradient(0, yy - 30, 0, yy + 30)
    g.addColorStop(0, 'rgba(110,255,180,0)')
    g.addColorStop(0.5, 'rgba(140,255,190,.5)')
    g.addColorStop(1, 'rgba(110,255,180,0)')
    x.fillStyle = g
    x.fillRect(0, yy - 30, W, 60)
    x.globalAlpha = 0.6
    x.fillStyle = '#6fffb0'
    x.font = '700 15px Consolas,monospace'
    x.textAlign = 'left'
    x.fillText('scanning judge result...', 28, yy + 5)
    x.globalAlpha = 1
    x.globalCompositeOperation = 'source-over'
  }
  function drawSeal () {
    if (phase !== 'stamp' && phase !== 'hold' && phase !== 'fade') return
    const cx = W / 2, cy = H / 2
    const ww = Math.min(W * 0.62, 470), hh = ww * 0.52
    let s = 1, al = 1
    const rot = -0.12
    if (phase === 'stamp' && pt < 12) { const k = pt / 12; s = 4 - 3 * easeOutBack(k); al = k } else if (phase === 'stamp') {
      const k2 = Math.min(1, (pt - 12) / 10)
      s = 1 + Math.sin(k2 * Math.PI) * 0.06
      al = 1
    }
    if (phase === 'fade') al = Math.max(0, 1 - pt / 34)
    const pulse = (phase === 'hold') ? (1 + Math.sin(t * 0.08) * 0.02) : 1
    x.save()
    x.translate(cx, cy)
    x.rotate(rot)
    x.scale(s * pulse, s * pulse)
    x.globalAlpha = Math.max(0, Math.min(1, al))
    x.strokeStyle = '#00e676'
    x.lineWidth = 6
    x.shadowColor = '#6fffb0'
    x.shadowBlur = 28
    x.strokeRect(-ww / 2, -hh / 2, ww, hh)
    x.lineWidth = 2
    x.strokeRect(-ww / 2 + 10, -hh / 2 + 10, ww - 20, hh - 20)
    x.fillStyle = '#6fffb0'
    x.textAlign = 'center'
    x.textBaseline = 'middle'
    x.shadowBlur = 22
    x.font = '900 ' + Math.floor(ww * 0.22) + 'px "Segoe UI","Microsoft YaHei",Consolas,sans-serif'
    x.fillText('✓ ' + main, 0, showSub ? -hh * 0.08 : 0)
    if (showSub) {
      x.font = '700 ' + Math.floor(ww * 0.08) + 'px Consolas,monospace'
      x.fillStyle = '#b6ffcf'
      x.shadowBlur = 8
      x.fillText(sub, 0, hh * 0.26)
    }
    x.shadowBlur = 0
    x.restore()
    x.globalAlpha = 1
  }
  function drawSplat () {
    for (let i = splat.length - 1; i >= 0; i--) {
      const p = splat[i]
      p.vy += 0.22 * slow
      p.x += p.vx * slow
      p.y += p.vy * slow
      p.vx *= 0.98
      p.life -= slow
      if (p.life <= 0) { splat.splice(i, 1); continue }
      x.globalAlpha = p.life / p.max
      x.fillStyle = p.c
      x.beginPath()
      x.arc(p.x, p.y, p.r, 0, TAU)
      x.fill()
    }
  }
  function drawFw () {
    for (let i = fw.length - 1; i >= 0; i--) {
      const o = fw[i]
      if (o.delay != null) {
        if (phase !== 'hold' && phase !== 'stamp') continue
        o.delay -= 1
        if (o.delay <= 0) { bloom(o.x, o.y); fw.splice(i, 1) }
        continue
      }
      const p = o.p
      p.vy += 0.06 * slow
      p.x += p.vx * slow
      p.y += p.vy * slow
      p.vx *= 0.985
      p.life -= slow
      if (p.life <= 0) { fw.splice(i, 1); continue }
      const a = Math.max(0, p.life / p.max), sz = p.r * (0.6 + a * 0.8)
      x.globalAlpha = a
      x.drawImage(glow(p.c), p.x - sz, p.y - sz, sz * 2, sz * 2)
      x.fillStyle = p.c
      x.beginPath()
      x.arc(p.x, p.y, Math.max(0.7, p.r * 0.55), 0, TAU)
      x.fill()
    }
  }
  function drawFall () {
    if (phase === 'stamp' && pt >= 12 && pt % 2 === 0) {
      for (let k = 0; k < 3; k++) {
        fall.push({ x: rand(0, W), y: -10, vy: rand(2, 6), vx: rand(-0.5, 0.5), r: rand(2, 5), c: pick(GOLD.concat('#fff')), rot: rand(0, TAU), rv: rand(-0.2, 0.2), life: rand(120, 240) })
      }
    }
    for (let i = fall.length - 1; i >= 0; i--) {
      const g = fall[i]
      g.vy += 0.05 * slow
      g.x += g.vx + Math.sin((t + i) * 0.08) * 0.5
      g.y += g.vy * slow
      g.rot += g.rv
      g.life -= slow
      if (g.life <= 0 || g.y > H + 20) { fall.splice(i, 1); continue }
      x.globalAlpha = Math.min(1, g.life / 60)
      x.fillStyle = g.c
      x.beginPath()
      x.arc(g.x, g.y, g.r * 0.6, 0, TAU)
      x.fill()
      x.globalAlpha = Math.min(1, g.life / 60) * 0.5
      x.drawImage(glow(g.c), g.x - g.r * 2, g.y - g.r * 2, g.r * 4, g.r * 4)
    }
  }
  function drawFX () {
    x.setTransform(DPR, 0, 0, DPR, 0, 0)
    x.clearRect(0, 0, W, H)
    if (shake > 0.2) { x.save(); x.translate(rand(-shake, shake), rand(-shake, shake)); shake *= 0.86 } else if (shake) shake = 0
    if (phase === 'type') drawTerminal()
    if (phase === 'scan') drawScan()
    x.globalCompositeOperation = 'lighter'
    if (flashA > 0.01) {
      const g = x.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, Math.max(W, H) * 0.7)
      g.addColorStop(0, 'rgba(190,255,215,.9)')
      g.addColorStop(1, 'rgba(0,0,0,0)')
      x.globalAlpha = flashA
      x.fillStyle = g
      x.fillRect(0, 0, W, H)
      x.strokeStyle = '#6fffb0'
      x.lineWidth = 4
      x.beginPath()
      x.arc(W / 2, H / 2, (1 - flashA) * Math.max(W, H) * 0.62, 0, TAU)
      x.stroke()
      x.globalAlpha = 1
      flashA *= 0.9
    }
    drawFw()
    drawFall()
    x.globalCompositeOperation = 'source-over'
    drawSeal()
    drawSplat()
    if (shake > 0) x.restore()
    x.globalCompositeOperation = 'source-over'
    x.globalAlpha = 1
    const vg = x.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.3, W / 2, H / 2, Math.max(W, H) * 0.75)
    vg.addColorStop(0, 'rgba(0,0,0,0)')
    vg.addColorStop(1, 'rgba(0,0,0,.62)')
    x.fillStyle = vg
    x.fillRect(0, 0, W, H)
  }
  function frame () {
    t++
    if (phase === 'type') typeStep()
    else if (phase === 'scan') { pt++; if (pt > 34) toRain() }
    else if (phase === 'rain') { pt++; if (pt > 26) toStamp() }
    else if (phase === 'stamp') { pt++; if (pt === 12) impact(); if (pt > 52) { phase = 'hold'; pt = 0 } }
    else if (phase === 'hold') { pt++; if (pt > 210) { phase = 'fade'; pt = 0 } }
    else if (phase === 'fade') { pt++; if (pt > 34) { finish(); return } }
    drawRain()
    drawFX()
    cyberState.raf = window.requestAnimationFrame(frame)
  }
  cyberState.raf = window.requestAnimationFrame(frame)
}

/* ---------------------------------------------------------------- *
 * 风格二：霓虹烟花（旧 fireworks 引擎，去除 DOM 嗅探后保留渲染部分）
 * ---------------------------------------------------------------- */

let fwStop = null

function fwInjectStyle () {
  if (document.getElementById('acfw-style')) return
  const css = [
    '.acfw-mask{position:fixed;inset:0;z-index:2147483000;overflow:hidden;',
    'background:radial-gradient(ellipse at 50% 30%,rgba(24,6,44,.72),rgba(3,0,10,.92));',
    'display:flex;align-items:center;justify-content:center;animation:fwFade .35s ease both;',
    "font-family:'Share Tech Mono','Consolas','PingFang SC','Microsoft YaHei',monospace;}",
    '.acfw-canvas{position:absolute;inset:0;width:100%;height:100%;}',
    '.acfw-grid{position:absolute;left:-50%;right:-50%;bottom:-8%;height:55%;',
    'background-image:linear-gradient(rgba(5,217,232,.28) 1px,transparent 1px),linear-gradient(90deg,rgba(255,42,109,.28) 1px,transparent 1px);',
    'background-size:46px 46px;transform:perspective(340px) rotateX(66deg);transform-origin:bottom;opacity:.5;animation:fwGrid 3s linear infinite;}',
    '.acfw-scan{position:absolute;inset:0;pointer-events:none;background:repeating-linear-gradient(0deg,rgba(0,0,0,0) 0 2px,rgba(0,0,0,.22) 2px 3px);mix-blend-mode:overlay;}',
    '.acfw-close{position:absolute;top:18px;right:24px;width:44px;height:44px;border:1px solid rgba(5,217,232,.7);border-radius:6px;',
    'background:rgba(5,217,232,.08);color:#7df9ff;font-size:24px;line-height:42px;cursor:pointer;text-shadow:0 0 8px #05d9e8;box-shadow:0 0 12px rgba(5,217,232,.4);z-index:4;}',
    '.acfw-close:hover{background:rgba(5,217,232,.22);}',
    '.acfw-text{position:relative;z-index:3;font-weight:800;letter-spacing:.08em;font-size:clamp(44px,10vw,140px);',
    'color:#fff;text-shadow:0 0 8px #fff,0 0 22px #ff2a6d,0 0 40px #05d9e8;-webkit-text-stroke:1px rgba(5,217,232,.5);',
    'animation:fwGlitch 2.6s infinite;text-align:center;padding:0 6vw;}',
    '.acfw-sub{position:relative;z-index:3;color:#7df9ff;letter-spacing:.3em;font-size:clamp(14px,2.4vw,24px);',
    'text-shadow:0 0 10px #05d9e8;margin-top:2vh;text-align:center;}',
    '@keyframes fwFade{from{opacity:0}to{opacity:1}}',
    '@keyframes fwGrid{from{background-position:0 0}to{background-position:0 46px}}',
    '@keyframes fwGlitch{0%,90%,100%{transform:none;text-shadow:0 0 8px #fff,0 0 22px #ff2a6d,0 0 40px #05d9e8}',
    '92%{transform:translate(-3px,1px);text-shadow:3px 0 #05d9e8,-3px 0 #ff2a6d}94%{transform:translate(3px,-1px);text-shadow:-3px 0 #05d9e8,3px 0 #ff2a6d}}'
  ].join('')
  const s = document.createElement('style')
  s.id = 'acfw-style'
  s.textContent = css
  document.head.appendChild(s)
}

function startFireworks (canvas) {
  const ctx = canvas.getContext('2d')
  let W, H, raf
  let alive = true
  function size () { W = canvas.width = canvas.clientWidth; H = canvas.height = canvas.clientHeight }
  size()
  window.addEventListener('resize', size)
  const parts = [], rockets = []
  let frame = 0, nextLaunch = 0
  const palette = [[255, 42, 109], [5, 217, 232], [189, 78, 255], [57, 255, 20], [255, 214, 0], [255, 95, 158], [0, 180, 255], [255, 255, 255]]
  function launch () {
    rockets.push({ x: rand(W * 0.12, W * 0.88), y: H + 8, ty: rand(H * 0.14, H * 0.46), vy: -rand(10, 14), col: pick(palette) })
  }
  function explode (px, py, col) {
    const n = rand(90, 160) | 0
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, sp = rand(0.6, 7.5)
      const c = Math.random() < 0.22 ? [255, 255, 255] : col
      parts.push({ x: px, y: py, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 1, decay: rand(0.006, 0.018), col: c, size: rand(1, 2.8), spark: Math.random() < 0.18 })
    }
  }
  function frameLoop () {
    if (!alive) return
    ctx.globalCompositeOperation = 'source-over'
    ctx.fillStyle = 'rgba(6,2,16,0.24)'
    ctx.fillRect(0, 0, W, H)
    ctx.globalCompositeOperation = 'lighter'
    for (let i = rockets.length - 1; i >= 0; i--) {
      const r = rockets[i]
      r.y += r.vy
      r.vy += 0.12
      ctx.fillStyle = 'rgba(' + r.col[0] + ',' + r.col[1] + ',' + r.col[2] + ',0.95)'
      ctx.beginPath()
      ctx.arc(r.x, r.y, 2.4, 0, 7)
      ctx.fill()
      if (r.vy >= -1 || r.y <= r.ty) { explode(r.x, r.y, r.col); rockets.splice(i, 1) }
    }
    for (let j = parts.length - 1; j >= 0; j--) {
      const p = parts[j]
      p.x += p.vx
      p.y += p.vy
      p.vy += 0.05
      p.vx *= 0.985
      p.vy *= 0.985
      p.life -= p.decay
      if (p.life <= 0) { parts.splice(j, 1); continue }
      let al = p.life
      if (p.spark && Math.random() < 0.5) al *= 0.35
      ctx.fillStyle = 'rgba(' + p.col[0] + ',' + p.col[1] + ',' + p.col[2] + ',' + al + ')'
      ctx.beginPath()
      ctx.arc(p.x, p.y, p.size, 0, 7)
      ctx.fill()
    }
    frame++
    if (frame >= nextLaunch) { launch(); nextLaunch = frame + (rand(22, 55) | 0) }
    raf = window.requestAnimationFrame(frameLoop)
  }
  for (let s = 0; s < 3; s++) launch()
  frameLoop()
  return function () {
    alive = false
    window.cancelAnimationFrame(raf)
    window.removeEventListener('resize', size)
  }
}

function showFireworks (cfg, onDone) {
  fwInjectStyle()
  const text = cfg.ac_celebrate_text || '恭喜通过'
  const sub = (cfg.ac_celebrate_subtitle != null) ? cfg.ac_celebrate_subtitle : 'ACCEPTED · 全部测试点通过'
  const showSub = !(cfg.ac_celebrate_show_subtitle === false)
  let closed = false
  const mask = document.createElement('div')
  mask.className = 'acfw-mask'
  mask.innerHTML =
    '<canvas class="acfw-canvas"></canvas>' +
    '<div class="acfw-grid"></div>' +
    '<div style="position:relative;z-index:3;text-align:center;">' +
    '<div class="acfw-text">' + text.replace(/</g, '&lt;') + '</div>' +
    (showSub ? '<div class="acfw-sub">' + sub.replace(/</g, '&lt;') + '</div>' : '') +
    '</div>' +
    '<div class="acfw-scan"></div>' +
    '<button class="acfw-close">×</button>'

  function dismiss () {
    if (closed) return
    closed = true
    if (fwStop) { try { fwStop() } catch (e) {} }
    fwStop = null
    mask.style.animation = 'fwFade .3s ease reverse both'
    setTimeout(function () { if (mask.parentNode) mask.parentNode.removeChild(mask) }, 300)
    document.removeEventListener('keydown', onKey)
    if (onDone) onDone()
  }
  function onKey (e) { if (e.key === 'Escape') dismiss() }
  mask.querySelector('.acfw-close').addEventListener('click', dismiss)
  mask.addEventListener('click', function (e) { if (e.target === mask) dismiss() })
  document.addEventListener('keydown', onKey)
  document.body.appendChild(mask)
  fwStop = startFireworks(mask.querySelector('.acfw-canvas'))
  setTimeout(dismiss, 9000)
}

/* ---------------------------------------------------------------- *
 * 遗留注入模块桥接（problem_list.js 通关动画调用 window.__acCyberShow）
 * ---------------------------------------------------------------- */
if (!window.__acCyberShow) {
  window.__acCyberShow = function (cfg) { showCyber(cfg || {}, release) }
}
