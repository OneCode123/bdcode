/* ===== 练习&比赛列表：软浮雕左色条卡（demo72 风格）+ URL筛选同步 + 4行分页 ===== */
(function () {
  if (window.__OJ_CONTEST_CARDS_LOADED__) return;
  window.__OJ_CONTEST_CARDS_LOADED__ = true;

  /* 预算 4 行 size（本模块在 app 启动前执行，contest 组件 data 会读它作默认 limit） */
  try {
    var _ls = parseInt(localStorage.getItem('ojContestLimit'), 10);
    var _cols = Math.max(1, Math.floor((window.innerWidth - 100 + 18) / (330 + 18)));
    window.__OJ_CL_TARGET__ = _ls >= 4 ? _ls : _cols * 4;
  } catch (e) {}

  var css = [
    /* 卡片容器：网格 */
    '.ivu-card-body ol:has(> li .contest-main){',
    'display:grid!important;grid-template-columns:repeat(auto-fill,minmax(330px,1fr));gap:18px;',
    'list-style:none;padding:6px 2px 10px;margin:0}',
    /* 单卡：软浮雕 */
    '.ivu-card-body ol>li.plc{',
    'background:#e8ecf3;border-radius:16px;padding:16px 18px 16px 26px;position:relative;overflow:hidden;',
    'box-shadow:7px 7px 14px #c8cfdd,-7px -7px 14px #ffffff;',
    'transition:box-shadow .2s,transform .2s;list-style:none}',
    '.ivu-card-body ol>li.plc:hover{transform:translateY(-3px);box-shadow:9px 9px 18px #c8cfdd,-9px -9px 18px #ffffff}',
    /* 左色条 */
    '.ivu-card-body ol>li.plc::before{content:"";position:absolute;left:0;top:0;bottom:0;width:8px;border-radius:16px 0 0 16px}',
    'li.plc.plc-green::before{background:linear-gradient(#43c463,#0d9458)}',
    'li.plc.plc-orange::before{background:linear-gradient(#ffb300,#f57f17)}',
    'li.plc.plc-blue::before{background:linear-gradient(#5cadff,#2d8cf0)}',
    'li.plc.plc-gray::before{background:linear-gradient(#b0bec5,#90a4ae)}',
    /* 内部行改纵向 flex 列（不移动任何节点） */
    'li.plc>.ivu-row-flex{display:flex!important;flex-direction:column!important;align-items:flex-start!important}',
    'li.plc .trophy{display:none}',
    'li.plc .contest-main{width:100%!important;max-width:100%!important;flex:1}',
    /* 标题 */
    'li.plc .title{margin:0 0 6px}',
    'li.plc .title a{font-size:16px;font-weight:700;color:#303645!important;line-height:1.4}',
    'li.plc .title a:hover{color:#2d8cf0!important}',
    'li.plc .title a::before{content:attr(data-emoji) " ";font-weight:400}',
    'li.plc .title [class*=lock],li.plc .title .ivu-icon-key{display:none!important}',
    /* 明细行 */
    'li.plc .detail{display:flex!important;align-items:center;gap:0;margin:0;list-style:none;padding:0}',
    'li.plc .detail>li{float:none;margin:0 0 0 6px;padding:0;font-size:12px;color:#7c8aa5;white-space:nowrap}',
    'li.plc .detail>li:first-child{margin-left:0}',
    'li.plc .detail>li:not(:first-child)::before{content:" · ";color:#b6c0d4}',
    'li.plc .detail i{display:none!important}',
    'li.plc .detail .ivu-btn{background:#e8ecf3!important;border:none!important;box-shadow:inset 2px 2px 4px #c8cfdd,inset -2px -2px 4px #ffffff;',
    'border-radius:99px!important;height:auto;padding:3px 10px;color:#6b7a99!important;font-size:10.5px;line-height:1.5}',
    'li.plc .detail .ivu-btn span{font-size:10.5px}',
    /* 状态胶囊：原右侧列内流式排在卡底（flex 列），两行标题也不会重叠 */
    'li.plc .ivu-row-flex>.ivu-col:has(.ivu-tag){width:auto!important;max-width:100%!important;flex:0 0 auto;margin-top:12px!important;position:static!important}',
    'li.plc .ivu-row-flex>.ivu-col:has(.ivu-tag)>div{width:auto!important;max-width:none!important;flex:0 0 auto}',
    'li.plc .ivu-tag{background:#e8ecf3!important;border:none!important;border-radius:99px!important;',
    'box-shadow:inset 2px 2px 4px #c8cfdd,inset -2px -2px 4px #ffffff;padding:4px 12px!important;margin:0}',
    'li.plc .ivu-tag .ivu-tag-dot-inner{width:7px;height:7px}',
    'li.plc .ivu-tag .ivu-tag-text{color:#5a6b82!important;font-size:12px}',
    /* 口令角标 */
    'li.plc .plc-key{position:absolute;top:14px;right:16px;font-size:14px}',
    'li.plc .detail [class*=lock],li.plc .detail .ivu-icon-key{display:none!important}',
    /* 已结束卡隐藏剩余时间 */
    'li.plc-gray .plc-left{display:none!important}',
    /* 比赛页分页：4 行固定，隐藏失效的条/页选择器 */
    '.plc-pager .ivu-page-options{display:none!important}'
  ].join('\n');
  var style = document.createElement('style');
  style.textContent = css;
  document.head.appendChild(style);

  var EMOJI = [
    [/gesp|考级|真题/i, '📜'],
    [/抽查|模拟赛|模拟/, '🔍'],
    [/作业/, '📝'],
    [/训练|练习|基础/, '🧮'],
    [/CSP|NOIP|csp/i, '⛰️'],
    [/比赛|赛$/, '🏆']
  ];
  function pickEmoji(t) {
    for (var i = 0; i < EMOJI.length; i++) if (EMOJI[i][0].test(t)) return EMOJI[i][1];
    return '🏆';
  }
  function fmtLeft(s) {
    var m = s.match(/(a|an|[\d.]+)\s*(hour|day|month|year|week)s?/i);
    if (!m) return s;
    if (/^an?$/i.test(m[1])) m[1] = '1';
    var n = Math.ceil(parseFloat(m[1])), u = m[2].toLowerCase();
    var zh = { hour: '小时', day: '天', week: '周', month: '个月', year: '年' }[u] || u;
    if (u === 'hour' && n >= 48) { n = Math.ceil(n / 24); zh = '天'; }
    return '剩 ' + n + ' ' + zh;
  }

  function findOl() {
    var lists = document.querySelectorAll('.ivu-card-body ol');
    for (var i = 0; i < lists.length; i++) {
      if (lists[i].querySelector(':scope > li .contest-main')) return lists[i];
    }
    return null;
  }

  function findCL(ol) {
    var cached = window.__OJ_CL;
    /* 缓存必须包含当前列表，否则是 SPA 切换后已销毁的旧实例 */
    if (cached && document.body.contains(cached.$el) && cached.$el.contains(ol)) return cached;
    var el = ol, comp = null;
    while (el && !el.__vue__) el = el.parentElement;
    if (!el) return null;
    var v = el.__vue__;
    var cur = v;
    while (cur) { if (cur.$options.name === 'contest-list') { comp = cur; break; } cur = cur.$parent; }
    if (!comp) { /* 向下 BFS */
      var q = [v];
      while (q.length && !comp) {
        var c = q.shift();
        if (c.$options.name === 'contest-list') { comp = c; break; }
        q.push.apply(q, c.$children || []);
      }
    }
    window.__OJ_CL = comp;
    return comp;
  }

  /* 只改文本节点，保留 Vue 拥有的 <i> 元素，避免 patch 断裂 */
  function setText(li, s) {
    for (var n = li.firstChild; n; n = n.nextSibling) {
      if (n.nodeType === 3 && n.textContent.trim()) { n.textContent = ' ' + s; return true; }
    }
    return false;
  }

  function decorate() {
    var ol = findOl();
    if (!ol) return null;
    var lis = ol.querySelectorAll(':scope > li');
    for (var j = 0; j < lis.length; j++) {
      var li = lis[j];
      var main = li.querySelector('.contest-main');
      if (!main) continue;
      var a = li.querySelector('.title a');
      var title = a ? a.textContent.trim() : '';
      var statusEl = li.querySelector('.ivu-tag');
      var status = statusEl ? statusEl.textContent.trim() : '';
      var locked = !!li.querySelector('[class*=lock],[class*=key]');
      if (li.classList.contains('plc') && li.dataset.plc === title + '|' + status) continue;

      li.classList.add('plc');
      li.dataset.plc = title + '|' + status;
      li.classList.remove('plc-green', 'plc-orange', 'plc-blue', 'plc-gray');
      var cls = status.indexOf('已结束') >= 0 ? 'plc-gray'
        : locked ? 'plc-orange'
        : status.indexOf('未开始') >= 0 || status.indexOf('筹备') >= 0 ? 'plc-blue' : 'plc-green';
      li.classList.add(cls);
      if (a) a.setAttribute('data-emoji', pickEmoji(title));
      if (locked && cls !== 'plc-gray' && !li.querySelector('.plc-key')) {
        var key = document.createElement('span');
        key.className = 'plc-key'; key.textContent = '🔑';
        li.appendChild(key);
      } else if (!locked || cls === 'plc-gray') {
        var oldKey = li.querySelector('.plc-key');
        if (oldKey) oldKey.remove();
      }
      var det = li.querySelectorAll('.detail > li');
      for (var k = 0; k < det.length; k++) {
        var t = det[k].textContent.trim();
        if (/^\d{4}-\d{1,2}-\d{1,2}/.test(t)) { det[k].dataset.plcRaw = det[k].dataset.plcRaw || t; setText(det[k], '截止 ' + t); }
        else if (/\b(hour|day|month|year|week)s?\b/i.test(t)) { det[k].dataset.plcRaw = det[k].dataset.plcRaw || t; setText(det[k], fmtLeft(t)); det[k].classList.add('plc-left'); }
      }
    }
    return ol;
  }

  /* 模板 v-for key=title，同名比赛会撞 key 导致 patch 断裂 —— 按 title 去重 */
  function dedup(v) {
    if (!v || !Array.isArray(v.contests)) return;
    var seenT = {}, out = [];
    for (var i = 0; i < v.contests.length; i++) {
      var c = v.contests[i], k = c.title;
      if (seenT[k]) continue;
      seenT[k] = 1; out.push(c);
    }
    if (out.length !== v.contests.length) v.contests = out;
  }

  /* 修 bug：硬带 query 加载时组件不读 URL —— 挂载后补调一次 init() */
  function syncFromUrl(ol) {
    var v = findCL(ol);
    if (!v || !v.query) return v;
    var sp = new URLSearchParams(location.search);
    if (!location.search) return v;
    if (window.__OJ_CL_SIG__ === location.search) return v;
    var qs = sp.get('status') || '', qr = sp.get('rule_type') || '', qk = sp.get('keyword') || '';
    window.__OJ_CL_SIG__ = location.search;
    if (qs !== v.query.status || qr !== v.query.rule_type || qk !== v.query.keyword) {
      v.init();
      return null; /* init 会触发重渲染，下一轮 observer 再继续 */
    }
    return v;
  }

  /* 4 行分页：limit = 4 × 当前列数。
     iView Page 的 sizer 对不在 pageSizeOpts 的值会 emit update:pageSize(undefined)，
     经 .sync 把 limit 打空 → init 回退 10。包装 $emit 吞掉这个非法事件即可。 */
  function applyFourRows(v, ol) {
    if (!v) return;
    var gtc = getComputedStyle(ol).gridTemplateColumns || '';
    var cols = gtc.split(' ').filter(function (s) { return parseFloat(s) > 0; }).length;
    if (!cols) return;
    var target = cols * 4;
    if (v.limit === target) {
      /* 防竞态：若更早发出的 limit=10 请求晚返回把列表打回 2 行，重拉一次 */
      if (v.page === 1 && v.contests && v.contests.length && v.contests.length < target && v.total > v.contests.length
          && Date.now() - (window.__OJ_CL_REFETCH__ || 0) > 3000) {
        window.__OJ_CL_REFETCH__ = Date.now();
        v.getContestList(1);
      }
      return;
    }
    /* 注意：不再用 LASTFORCED 跳过——比赛页 sizer 已隐藏，用户不会手动改 size；
       而前进/后退到无 limit 的 URL 时组件会回退 10，必须重新强制，否则卡 2 行 */
    var card = ol.closest('.ivu-card');
    var scope = (card && card.parentElement) || document;
    var pgEl = scope.querySelector('.ivu-page') || document.querySelector('.ivu-page');
    var pg = pgEl && pgEl.__vue__;
    if (pg && !pg.__OJ_EMIT_FIX__) {
      pg.__OJ_EMIT_FIX__ = true;
      var oe = pg.$emit.bind(pg);
      pg.$emit = function (ev, val) {
        if ((ev === 'update:pageSize' || ev === 'on-page-size-change') && (val === undefined || val === null || val === '')) return;
        return oe(ev, val);
      };
      var os = pg.onSize.bind(pg);
      pg.onSize = function (val) {
        if (val === undefined || val === null || val === '') { /* sizer 非法值回弹：守住 4 行 size */
          if (pg.currentPageSize !== window.__OJ_CL_TARGET__) pg.currentPageSize = window.__OJ_CL_TARGET__;
          return;
        }
        return os(val);
      };
      pgEl.classList.add('plc-pager');
    }
    window.__OJ_CL_TARGET__ = target;
    window.__OJ_CL_LASTFORCED__ = target;
    try { localStorage.setItem('ojContestLimit', String(target)); } catch (e) {}
    v.page = 1;
    v.limit = target;
    if (pg) pg.currentPageSize = target;
    if (typeof v.changeRoute === 'function') v.changeRoute();
    else v.getContestList(1);
  }

  /* 导航拦截：从别的页点「练习&比赛」时先把 limit 注入路由，
     组件 init 首拉即 4 行，消除 2 行闪烁（router-link 走 $router.push） */
  function estTarget() {
    try {
      var ls = parseInt(localStorage.getItem('ojContestLimit'), 10);
      if (ls >= 4) return ls;
    } catch (e) {}
    var cols = Math.max(1, Math.floor((window.innerWidth - 100 + 18) / (330 + 18)));
    return cols * 4;
  }
  function getRouter() {
    if (window.$router) return window.$router;
    var els = document.querySelectorAll('*');
    for (var i = 0; i < els.length; i++) {
      var v = els[i].__vue__;
      if (v && v.$router) { window.$router = v.$router; return v.$router; }
    }
    return null;
  }
  function hookRouter() {
    var R = getRouter();
    if (!R || R.__OJ_LIMIT_HOOK__) return;
    R.__OJ_LIMIT_HOOK__ = true;
    var op = R.push.bind(R);
    R.push = function (loc) {
      try {
        var t = String(window.__OJ_CL_TARGET__ || estTarget());
        if (typeof loc === 'string') {
          if (/^\/contest(\?|$)/.test(loc) && !/[?&]limit=/.test(loc)) {
            loc += (loc.indexOf('?') >= 0 ? '&' : '?') + 'limit=' + t;
          }
        } else if (loc && (loc.path === '/contest' || loc.name === 'contest-list')) {
          var q = loc.query || {};
          if (!q.limit) {
            var nq = {}; for (var k in q) nq[k] = q[k];
            nq.limit = t;
            var nl = {}; for (var k2 in loc) nl[k2] = loc[k2];
            nl.query = nq;
            loc = nl;
          }
        }
      } catch (e) {}
      return op(loc);
    };
  }

  function tryApply() {
    hookRouter();
    if (!/^\/contest/.test(location.pathname)) { window.__OJ_CL__ = null; return; }
    var ol = decorate();
    if (!ol) return;
    var v0 = findCL(ol);
    dedup(v0);
    var v = syncFromUrl(ol);
    applyFourRows(v, ol);
  }

  var timer = null;
  function schedule() { clearTimeout(timer); timer = setTimeout(tryApply, 80); }

  new MutationObserver(function (muts) {
    for (var i = 0; i < muts.length; i++) {
      var t = muts[i].target;
      if (t && t.nodeType === 1 && t.closest && t.closest('.plc')) continue;
      schedule(); return;
    }
  }).observe(document.body, { childList: true, subtree: true });

  var rt = null;
  window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(function () { window.__OJ_CL_LASTFORCED__ = 0; tryApply(); }, 500); });
  window.addEventListener('hashchange', schedule);
  window.addEventListener('popstate', schedule);
  var origPush = history.pushState;
  history.pushState = function () { origPush.apply(this, arguments); schedule(); };
  /* 自愈轮询：观察者漏网时 2 秒内兜底恢复 4 行 */
  setInterval(schedule, 2000);
  schedule();
})();
