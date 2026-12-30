/* ===== 特效「代码雨题库」：开启后接管 /problem 列表为代码雨卡片视图 ===== */
(function () {
  if (window.__OJ_CODERAIN_LOADED__) return;
  window.__OJ_CODERAIN_LOADED__ = true;
  var LS = 'oj_theme', mounted = false, req = 0;
  var state = { diff: '', kw: '', tags: [], ac: false, size: 30, page: 1, total: 0, rows: [] }; /* tags 存名称 */

  function theme() { try { return localStorage.getItem(LS) || 'free'; } catch (e) { return 'free'; } }
  function onProblem() { return /^\/problem(\?|$|\/$)/.test(location.pathname + (location.search || '')) || location.pathname === '/problem'; }

  var CSS = [
    '#oj-cr{position:fixed;inset:0;z-index:9000;background:#05080a;color:#aef3c8!important;overflow:auto;font-family:"PingFang SC","Microsoft YaHei",sans-serif}',
    '#oj-cr *{color:inherit;font-weight:inherit}',
    '#oj-cr,#oj-cr *{font-weight:inherit!important}',
    /* theme.js 基础规则会把 span/b/a 强制黑色，这里统一继承父色；带 class 的专属色规则特异性更高，不受影响 */
    '#oj-cr span,#oj-cr b,#oj-cr a,#oj-cr li,#oj-cr p{color:inherit!important}',
    '#oj-cr .crrain{position:fixed;inset:0;z-index:0;opacity:.55;pointer-events:none}',
    '#oj-cr .crwrap{position:relative;z-index:2;max-width:none;padding:16px 26px 50px}',
    '#oj-cr .crhd{display:flex;align-items:center;gap:12px;margin-bottom:14px;flex-wrap:wrap}',
    '#oj-cr .crhd b{font-family:ui-monospace,monospace;color:#4be380!important;font-size:16px;font-weight:800!important}',
    '#oj-cr .crhd .sub2{font-size:12px;color:#578a68!important;font-family:ui-monospace,monospace}',
    '#oj-cr .crhd .quit{margin-left:auto;border:1px solid #1d8348;background:rgba(10,25,16,.7);color:#4be380!important;border-radius:8px;padding:6px 14px;cursor:pointer;font-size:12.5px;font-family:ui-monospace,monospace}',
    '#oj-cr .crhd .quit:hover{background:#4be380;color:#04140a!important}',
    '#oj-cr .crtips{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-bottom:12px}',
    '#oj-cr .chip{font-family:ui-monospace,monospace;font-size:12.5px;color:#7fbf95!important;background:rgba(10,25,16,.7);border:1px solid #1e4a30;border-radius:8px;padding:6px 14px;cursor:pointer;user-select:none;transition:.15s}',
    '#oj-cr .chip:hover{border-color:#4be380;color:#4be380!important}',
    '#oj-cr .chip.on{background:#4be380;border-color:#4be380;color:#04140a!important;font-weight:700!important}',
    '#oj-cr .chip.gold{border-color:#8a6d1a;color:#ffd54f!important}',
    '#oj-cr .chip.gold.on{background:#ffd54f;border-color:#ffd54f;color:#3a2c00!important}',
    '#oj-cr .sp{flex:1}',
    '#oj-cr .crsrch{display:flex;align-items:center;background:rgba(10,20,14,.72);border:1px solid #1d8348;border-radius:12px;padding:0 0 0 14px;margin-bottom:14px}',
    '#oj-cr .crsrch:focus-within{border-color:#4be380}',
    '#oj-cr .crsrch .mag{color:#4be380!important}',
    '#oj-cr .crsrch input{flex:1;min-width:140px;background:none;border:none;outline:none;color:#aef3c8!important;font-size:14px;padding:11px 0}',
    '#oj-cr .crsrch input::placeholder{color:#3f7a55!important}',
    '#oj-cr .crsrch .reset{border:none;background:#4be380;color:#04140a!important;font-weight:800!important;font-size:13px;padding:11px 20px;cursor:pointer;border-radius:0 11px 11px 0;font-family:ui-monospace,monospace}',
    '#oj-cr .crlay{display:grid;grid-template-columns:1fr 212px;gap:16px;align-items:start}',
    '@media(max-width:940px){#oj-cr .crlay{grid-template-columns:1fr}#oj-cr .crside{position:static!important;max-height:260px!important}}',
    '#oj-cr .crstats{font-family:ui-monospace,monospace;font-size:12px;color:#7fbf95!important;margin-bottom:12px}',
    '#oj-cr .crstats b{color:#4be380!important}',
    '#oj-cr .crgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(212px,1fr));gap:12px}',
    '#oj-cr .crcard{position:relative;background:rgba(6,12,9,.84);border:1px solid #1d8348;border-radius:11px;padding:12px 13px 11px;cursor:pointer;transition:.18s;animation:crRise .4s backwards}',
    '@keyframes crRise{from{opacity:0;transform:translateY(14px)}to{opacity:1}}',
    '#oj-cr .crcard:hover{transform:translateY(-3px);border-color:#4be380;box-shadow:0 8px 24px rgba(29,131,72,.35)}',
    '#oj-cr .crcard a{color:inherit;text-decoration:none}',
    '#oj-cr .crcard .cd{font-family:ui-monospace,monospace;font-size:9.5px;color:#578a68!important;letter-spacing:1px}',
    '#oj-cr .crcard h3{font-size:14px;color:#d8ffe6!important;margin:3px 0 6px;font-weight:700!important;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '#oj-cr .crcard .mt{font-family:ui-monospace,monospace;font-size:10.5px;color:#7fbf95!important;display:flex;gap:10px}',
    '#oj-cr .crcard .rt{margin-top:8px;height:4px;background:#12241a;border-radius:99px;overflow:hidden}',
    '#oj-cr .crcard .rt i{display:block;height:100%;background:linear-gradient(90deg,#1d8348,#4be380)}',
    '#oj-cr .crcard .tgs{margin-top:7px;display:flex;gap:5px;flex-wrap:wrap;max-height:22px;overflow:hidden}',
    '#oj-cr .crcard .tg{font-size:9.5px;border:1px solid #1e4a30;border-radius:99px;padding:1px 8px;color:#5fae7d!important;background:rgba(29,131,72,.12);white-space:nowrap}',
    '#oj-cr .crcard .df{position:absolute;top:11px;right:11px;font-size:9.5px;border-radius:4px;padding:1px 6px;font-family:ui-monospace,monospace}',
    '#oj-cr .d-Low{color:#69f0ae!important;border:1px solid #2e7d32}#oj-cr .d-Mid{color:#ffcc80!important;border:1px solid #8a6d1a}#oj-cr .d-High{color:#ff8a80!important;border:1px solid #8a2a2a}',
    '#oj-cr .crcard.ac{border-color:#8a6d1a;background:rgba(18,14,4,.86)}',
    '#oj-cr .crcard.ac:hover{border-color:#ffd54f}',
    '#oj-cr .crcard.ac .fg{position:absolute;top:-9px;left:12px;background:#ffd54f;color:#3a2c00!important;font-size:9.5px;font-weight:800!important;border-radius:4px;padding:2px 7px;font-family:ui-monospace,monospace}',
    '#oj-cr .crcard.ac .rt i{background:linear-gradient(90deg,#b8860b,#ffd54f)}',
    '#oj-cr .crside{position:sticky;top:14px;background:rgba(8,14,10,.88);border:1px solid #16351f;border-radius:12px;padding:12px 13px;max-height:calc(100vh - 32px);display:flex;flex-direction:column}',
    '#oj-cr .crside h4{font-family:ui-monospace,monospace;font-size:13px;color:#4be380!important;margin-bottom:3px}',
    '#oj-cr .crside .sub{font-size:10px;color:#3d5c4a!important;font-family:ui-monospace,monospace;margin-bottom:9px}',
    '#oj-cr .crtags{overflow:auto;display:flex;flex-wrap:wrap;gap:5px;flex:1}',
    '#oj-cr .crtags::-webkit-scrollbar{width:6px}#oj-cr .crtags::-webkit-scrollbar-thumb{background:#16351f;border-radius:99px}',
    '#oj-cr .tg2{font-size:10.5px;border:1px solid #1e4a30;border-radius:99px;padding:2px 9px;color:#6fae85!important;cursor:pointer;font-family:ui-monospace,monospace;white-space:nowrap;user-select:none;transition:.15s}',
    '#oj-cr .tg2:hover{border-color:#4be380;color:#4be380!important}',
    '#oj-cr .tg2.on{background:#4be380;border-color:#4be380;color:#04140a!important;font-weight:700!important}',
    '#oj-cr .crfoot{display:flex;align-items:center;gap:8px;margin-top:14px;font-family:ui-monospace,monospace;font-size:12.5px;color:#7fbf95!important;flex-wrap:wrap}',
    '#oj-cr .psz{border:1px solid #1e4a30;border-radius:8px;padding:5px 13px;cursor:pointer;transition:.15s;user-select:none;color:#7fbf95!important}',
    '#oj-cr .psz.on{background:#4be380;border-color:#4be380;color:#04140a!important;font-weight:700!important}',
    '#oj-cr .pp{border:1px solid #1e4a30;border-radius:6px;padding:4px 11px;cursor:pointer;user-select:none;color:#7fbf95!important}',
    '#oj-cr .pp:hover{border-color:#4be380;color:#4be380!important}',
    '#oj-cr .pp.cur{background:#4be380;border-color:#4be380;color:#04140a!important;font-weight:700!important}',
    '#oj-cr .pp.dis{opacity:.3;pointer-events:none}',
    '#oj-cr .dots{color:#3f7a55!important}',
    '#oj-cr .crempty{text-align:center;padding:60px 0;font-family:ui-monospace,monospace;color:#578a68!important;font-size:14px;display:none}',
    '#oj-cr .crm{position:fixed;inset:0;background:rgba(2,5,4,.72);z-index:9500;display:none;align-items:center;justify-content:center;padding:20px}',
    '#oj-cr .crm.show{display:flex}',
    '#oj-cr .crmodal{width:min(620px,94vw);max-height:86vh;overflow:auto;background:#0a1014;border:1px solid #1d8348;border-radius:16px;padding:24px 26px}',
    '#oj-cr .crmodal .mc{font-family:ui-monospace,monospace;font-size:11px;color:#578a68!important;letter-spacing:2px}',
    '#oj-cr .crmodal h2{font-size:21px;color:#eafff2!important;margin:5px 0 10px;font-weight:800!important}',
    '#oj-cr .crmodal .mrow{display:flex;gap:14px;flex-wrap:wrap;font-family:ui-monospace,monospace;font-size:12px;color:#7fbf95!important;margin-bottom:14px}',
    '#oj-cr .crmodal .acx{color:#ffd54f!important;font-size:13px}',
    '#oj-cr .crmodal .ds{font-size:13.5px;line-height:1.9;color:#b9d9c5!important;background:rgba(29,131,72,.07);border-left:3px solid #1d8348;padding:10px 14px;border-radius:0 10px 10px 0;margin-bottom:10px;max-height:220px;overflow:auto}',
    '#oj-cr .crmodal pre{font-family:ui-monospace,Consolas,monospace;font-size:12.5px;background:#060c09;border:1px solid #16351f;border-radius:10px;padding:12px 15px;color:#8fd8a8!important;overflow-x:auto;margin-bottom:14px;white-space:pre-wrap}',
    '#oj-cr .crmodal .acts{display:flex;gap:10px}',
    '#oj-cr .crmodal .go{flex:1;text-align:center;background:#4be380;color:#04140a!important;font-weight:800!important;border-radius:10px;padding:12px 0;font-size:15px;font-family:ui-monospace,monospace;cursor:pointer;text-decoration:none}',
    '#oj-cr .crmodal .cl{border:1px solid #1d8348;color:#7fbf95!important;border-radius:10px;padding:12px 20px;cursor:pointer;font-size:13px}',
    '#oj-cr .crlog{font-family:ui-monospace,monospace;font-size:11.5px;color:#3f7a55!important;margin-top:12px;min-height:16px}'
  ].join('\n');

  function strip(html) {
    if (!html) return '';
    var d = document.createElement('div'); d.innerHTML = html;
    return (d.textContent || '').replace(/\n{3,}/g, '\n\n').trim();
  }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }

  function fetchTags() {
    fetch('/api/problem/tags', { credentials: 'same-origin' }).then(function (r) { return r.json(); }).then(function (j) {
      if (!mounted || !j.data) return;
      state.tagList = j.data;
      var box = root.querySelector('.crtags'); box.innerHTML = '';
      j.data.forEach(function (t) {
        var e = document.createElement('span'); e.className = 'tg2'; e.textContent = t.name; e.dataset.id = t.id;
        e.onclick = function () {
          var i = state.tags.indexOf(t.name);
          if (i < 0) state.tags.push(t.name); else state.tags.splice(i, 1);
          e.classList.toggle('on', state.tags.indexOf(t.name) >= 0);
          state.page = 1; load();
        };
        box.appendChild(e);
      });
    }).catch(function () {});
  }

  function load() {
    var my = ++req;
    var ps = new URLSearchParams();
    ps.set('paging', 'true'); ps.set('page', state.page); ps.set('limit', state.size);
    ps.set('offset', (state.page - 1) * state.size);
    if (state.diff) ps.set('difficulty', state.diff);
    if (state.kw) ps.set('keyword', state.kw);
    /* 后端按标签名过滤（tags__name），多选传逗号分隔名称 */
    if (state.tags.length) ps.set('tag', state.tags.join(','));
    fetch('/api/problem?' + ps.toString(), { credentials: 'same-origin' }).then(function (r) { return r.json(); }).then(function (j) {
      if (my !== req || !mounted) return;
      var d = j.data || {};
      state.total = d.total || 0; state.rows = d.results || [];
      renderList();
    }).catch(function () { if (my === req) { state.rows = []; state.total = 0; renderList(); } });
  }

  function renderList() {
    var grid = root.querySelector('.crgrid'); grid.innerHTML = '';
    var list = state.rows;
    if (state.ac) list = list.filter(function (p) { return p.my_status === 0; });
    list.forEach(function (p, i) {
      var sn = p.submission_number || 0, an = p.accepted_number || 0;
      var rate = sn ? (an / sn * 100) : 0;
      var c = document.createElement('div');
      c.className = 'crcard' + (p.my_status === 0 ? ' ac' : '');
      c.style.animationDelay = (i * 35) + 'ms';
      c.innerHTML = (p.my_status === 0 ? '<span class="fg">✓ AC</span>' : '')
        + '<span class="df d-' + p.difficulty + '">' + ({ Low: '低', Mid: '中', High: '高' }[p.difficulty] || p.difficulty) + '</span>'
        + '<div class="cd">~/p/' + p._id + '</div><h3>' + esc(p.title) + '</h3>'
        + '<div class="mt"><span>提交 ' + sn + '</span><span>通过 ' + rate.toFixed(1) + '%</span></div>'
        + '<div class="rt"><i style="width:' + rate + '%"></i></div>'
        + '<div class="tgs">' + (p.tags || []).map(function (t) { return '<span class="tg">' + esc(t) + '</span>' }).join('') + '</div>';
      c.onclick = function () { openM(p, rate); };
      grid.appendChild(c);
    });
    root.querySelector('.crempty').style.display = list.length ? 'none' : 'block';
    root.querySelector('.crstats').innerHTML = '共 <b>' + state.total + '</b> 题 · 本页 ' + list.length + ' · 每页 ' + state.size
      + (state.tags.length ? ' · 标签×' + state.tags.length : '') + (state.kw ? ' · 搜索"' + esc(state.kw) + '"' : '');
    renderPager();
    root.querySelector('.crlog').textContent = '筛选：' + (state.diff ? state.diff : '难度不限') + (state.ac ? ' · 仅已AC' : '') + ' → 第 ' + state.page + ' 页';
  }

  function renderPager() {
    var tp = Math.max(1, Math.ceil(state.total / state.size));
    if (state.page > tp) state.page = tp;
    var el = root.querySelector('.crpg');
    var h = '<span class="pp' + (state.page <= 1 ? ' dis' : '') + '" data-p="' + (state.page - 1) + '">‹</span>';
    var arr = []; for (var i = 1; i <= tp; i++) { if (tp <= 7 || i === 1 || i === tp || Math.abs(i - state.page) <= 1) arr.push(i); else if (arr[arr.length - 1] !== '…') arr.push('…'); }
    arr.forEach(function (x) { h += x === '…' ? '<span class="dots">…</span>' : '<span class="pp' + (x === state.page ? ' cur' : '') + '" data-p="' + x + '">' + x + '</span>' });
    h += '<span class="pp' + (state.page >= tp ? ' dis' : '') + '" data-p="' + (state.page + 1) + '">›</span>';
    el.innerHTML = h;
    [].slice.call(el.querySelectorAll('.pp')).forEach(function (b) { b.onclick = function () { state.page = parseInt(b.dataset.p); load(); root.scrollTop = 0; } });
  }

  function openM(p, rate) {
    var m = root.querySelector('.crm');
    var sn = p.submission_number || 0, an = p.accepted_number || 0;
    var io = '';
    (p.samples || []).forEach(function (s, i) { io += '样例' + (i + 1) + ' 输入：' + (s.input || '无') + '\n样例' + (i + 1) + ' 输出：' + (s.output || '') + '\n'; });
    m.querySelector('.crmodal').innerHTML = '<div class="mc">~/problems/' + p._id + '</div>'
      + '<h2>' + esc(p.title) + ' <span class="df d-' + p.difficulty + '" style="font-size:12px;position:static">' + ({ Low: '低', Mid: '中', High: '高' }[p.difficulty] || p.difficulty) + '难度</span>' + (p.my_status === 0 ? ' <span class="acx">✓ 已AC</span>' : '') + '</h2>'
      + '<div class="mrow"><span>提交 ' + sn + '</span><span>通过 ' + an + ' · ' + rate.toFixed(1) + '%</span><span>时限 ' + p.time_limit + 'ms · ' + p.memory_limit + 'MB</span></div>'
      + '<div class="ds">' + esc(strip(p.description)) + '</div>'
      + (p.input_description ? '<pre>【输入说明】\n' + esc(strip(p.input_description)) + '</pre>' : '')
      + (p.output_description ? '<pre>【输出说明】\n' + esc(strip(p.output_description)) + '</pre>' : '')
      + (io ? '<pre>' + esc(io) + '</pre>' : '')
      + '<div class="acts"><a class="go" href="/problem/' + p._id + '">./solve 开始解题 →</a><span class="cl" id="crmc">esc</span></div>';
    m.classList.add('show');
    m.querySelector('#crmc').onclick = function () { m.classList.remove('show'); };
  }

  var root = null, raf = 0;
  function startRain() {
    var cv = root.querySelector('.crrain'), cx = cv.getContext('2d'), fs = 14, cols, drops;
    var CH = '01{}[]();:=+-*/<>!&|forwhileifprintfreturnvoidintdoublestackqueuevectorstringcoutcin01';
    function size() { cv.width = innerWidth; cv.height = innerHeight; cols = Math.floor(cv.width / fs); drops = []; for (var i = 0; i < cols; i++) drops[i] = Math.random() * -100; }
    size(); window.addEventListener('resize', size);
    (function tick() {
      if (!mounted) return;
      cx.fillStyle = 'rgba(5,8,10,.14)'; cx.fillRect(0, 0, cv.width, cv.height);
      cx.font = fs + 'px Consolas,monospace';
      for (var i = 0; i < cols; i++) {
        var ch = CH[Math.floor(Math.random() * CH.length)]; var y = drops[i] * fs;
        cx.fillStyle = Math.random() < .03 ? 'rgba(255,213,79,.85)' : 'rgba(75,227,128,' + (0.25 + Math.random() * .5) + ')';
        cx.fillText(ch, i * fs, y);
        if (y > cv.height && Math.random() > .975) drops[i] = 0;
        drops[i]++;
      }
      raf = requestAnimationFrame(tick);
    })();
  }

  function mount() {
    if (mounted) return; mounted = true;
    var st = document.createElement('style'); st.id = 'oj-cr-style'; st.textContent = CSS; document.head.appendChild(st);
    root = document.createElement('div'); root.id = 'oj-cr';
    root.innerHTML = '<canvas class="crrain"></canvas><div class="crwrap">'
      + '<div class="crhd"><b>⛆ 代码雨题库</b><span class="sub2">bdcode.top /problem</span><span class="quit" id="crquit">✕ 退出（切回默认特效）</span></div>'
      + '<div class="crtips"><span class="chip on" data-d="">全部</span><span class="chip" data-d="Low">🍏 低</span><span class="chip" data-d="Mid">🍊 中</span><span class="chip" data-d="High">🍓 高</span><span class="chip gold" id="crac">✓ 仅已AC</span><span class="sp"></span><span class="chip" id="crrand">🎲 随机一题</span></div>'
      + '<div class="crsrch"><span class="mag">🔍</span>&nbsp;<input id="crkw" placeholder="搜索题号或题目名，如 10003 / 表达式"><button class="reset" id="crrst">⟳ 重置</button></div>'
      + '<div class="crstats"></div>'
      + '<div class="crlay"><main><div class="crgrid"></div><div class="crempty">/* 没有匹配的题目 */</div></main>'
      + '<aside class="crside"><h4>📛 标签 /tags</h4><div class="sub">多选(或) · 点击筛选</div><div class="crtags"></div><div style="margin-top:10px"><span class="chip" id="crtagclr" style="width:100%;text-align:center;display:block">清除标签</span></div></aside></div>'
      + '<div class="crfoot"><span>每页</span><span class="psz" data-n="10">10</span><span class="psz" data-n="20">20</span><span class="psz" data-n="30">30</span><span class="psz" data-n="40">40</span><span class="sp"></span><span class="crpg" style="display:flex;gap:6px;align-items:center"></span></div>'
      + '<div class="crlog"></div></div>'
      + '<div class="crm"><div class="crmodal"></div></div>';
    document.body.appendChild(root);
    root.querySelector('.psz[data-n="30"]').classList.add('on');

    [].slice.call(root.querySelectorAll('.chip[data-d]')).forEach(function (ch) {
      ch.onclick = function () {
        root.querySelectorAll('.chip[data-d]').forEach(function (x) { x.classList.remove('on'); });
        ch.classList.add('on'); state.diff = ch.dataset.d; state.page = 1; load();
      };
    });
    root.querySelector('#crac').onclick = function () { state.ac = !state.ac; this.classList.toggle('on', state.ac); renderList(); };
    root.querySelector('#crkw').addEventListener('input', function () { state.kw = this.value.trim(); state.page = 1; load(); });
    root.querySelector('#crrst').onclick = function () {
      state = { diff: '', kw: '', tags: [], ac: false, size: 30, page: 1, total: 0, rows: [] };
      root.querySelector('#crkw').value = '';
      root.querySelectorAll('.chip[data-d]').forEach(function (x) { x.classList.toggle('on', x.dataset.d === ''); });
      root.querySelector('#crac').classList.remove('on');
      root.querySelectorAll('.tg2').forEach(function (x) { x.classList.remove('on'); });
      root.querySelectorAll('.psz').forEach(function (x) { x.classList.toggle('on', x.dataset.n === '30'); });
      load();
    };
    [].slice.call(root.querySelectorAll('.psz')).forEach(function (b) {
      b.onclick = function () { root.querySelectorAll('.psz').forEach(function (x) { x.classList.remove('on'); }); b.classList.add('on'); state.size = parseInt(b.dataset.n); state.page = 1; load(); };
    });
    root.querySelector('#crtagclr').onclick = function () { state.tags = []; root.querySelectorAll('.tg2').forEach(function (x) { x.classList.remove('on'); }); state.page = 1; load(); };
    root.querySelector('#crquit').onclick = function () { try { localStorage.setItem(LS, 'free'); } catch (e) {} location.reload(); };
    root.querySelector('#crrand').onclick = function () {
      if (!state.total) return;
      var pg = 1 + Math.floor(Math.random() * Math.ceil(state.total / state.size));
      state.page = pg; load();
      setTimeout(function () {
        var cards = root.querySelectorAll('.crcard'); if (!cards.length) return;
        var c = cards[Math.floor(Math.random() * cards.length)];
        c.scrollIntoView({ block: 'center', behavior: 'smooth' });
        var p = state.rows[cards.indexOf ? [].slice.call(cards).indexOf(c) : 0];
        if (p) openM(p, (p.submission_number ? p.accepted_number / p.submission_number * 100 : 0));
      }, 700);
    };
    root.querySelector('.crm').onclick = function (e) { if (e.target === this) this.classList.remove('show'); };
    document.addEventListener('keydown', escClose);
    startRain(); fetchTags(); load();
  }
  function escClose(e) { if (e.key === 'Escape' && mounted) { var m = root.querySelector('.crm'); if (m.classList.contains('show')) m.classList.remove('show'); } }

  function unmount() {
    if (!mounted) return; mounted = false;
    if (raf) cancelAnimationFrame(raf);
    if (root) { root.remove(); root = null; }
    var st = document.getElementById('oj-cr-style'); if (st) st.remove();
    document.removeEventListener('keydown', escClose);
  }

  function sync() {
    var want = theme() === 'mxt' && onProblem();
    if (want && !mounted) mount();
    else if (!want && mounted) unmount();
  }
  setInterval(sync, 1500);
  window.addEventListener('popstate', function () { setTimeout(sync, 300); });
  var op = history.pushState; history.pushState = function () { op.apply(this, arguments); setTimeout(sync, 300); };
  sync();
})();
