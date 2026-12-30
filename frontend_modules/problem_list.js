/* ===== 前台「题单」SPA 内嵌视图（不整页跳转，与练习&比赛同交互） ===== */
(function () {
  if (window.__OJ_PROBLEM_LIST_NAV_LOADED__) return;
  window.__OJ_PROBLEM_LIST_NAV_LOADED__ = true;

  var VIEW_ID = 'oj-pl-view';
  var active = false;

  /* ---------- 基础工具 ---------- */
  function csrf() {
    var m = document.cookie.match(/(?:^|;\s*)csrftoken=([^;]+)/);
    return m ? decodeURIComponent(m[1]) : '';
  }
  function api(url, opt) {
    opt = opt || {};
    opt.credentials = 'same-origin';
    var h = { 'Accept': 'application/json', 'X-CSRFToken': csrf() };
    if (opt.body) h['Content-Type'] = 'application/json';
    opt.headers = Object.assign(h, opt.headers || {});
    return fetch(url, opt).then(function (r) {
      return r.text().then(function (t) {
        var j = {}; try { j = JSON.parse(t); } catch (e) {}
        return { status: r.status, json: j };
      });
    });
  }
  function esc(s) { var d = document.createElement('div'); d.textContent = s == null ? '' : String(s); return d.innerHTML; }

  /* ---------- 样式（一次注入，跟随站点浅色系） ---------- */
  var css = document.createElement('style');
  css.textContent = [
    '#oj-pl-view{margin:80px 0 0;padding:0 2.2%;min-height:calc(100vh - 80px);position:relative;z-index:1}',
    '#oj-pl-view *{box-sizing:border-box;margin:0;padding:0;font-family:inherit}',
    '#oj-pl-view a{color:#2d8cf0;text-decoration:none}',
    '#oj-pl-view .pl-tip{color:rgba(80,95,120,.75);font-size:13px;margin:2px 0 18px}',
    '#oj-pl-view .pl-title{font-size:20px;font-weight:700;color:#303645;margin-bottom:4px;display:flex;align-items:center;gap:12px}',
    '#oj-pl-view .pl-title .pl-adminlink{font-size:13px;font-weight:400}',
    '#oj-pl-view .pl-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(320px,1fr));gap:16px}',
    '#oj-pl-view .pl-card{background:rgba(255,255,255,.82);border:1px solid rgba(255,255,255,.6);border-radius:12px;padding:18px;cursor:pointer;transition:transform .15s,box-shadow .15s;position:relative;backdrop-filter:blur(4px)}',
    '#oj-pl-view .pl-card:hover{transform:translateY(-3px);box-shadow:0 8px 22px rgba(30,60,100,.16)}',
    '#oj-pl-view .pl-no{display:inline-block;background:#eaf3ff;color:#2d8cf0;font-size:12px;border-radius:4px;padding:2px 8px;margin-bottom:10px}',
    '#oj-pl-view .pl-name{font-size:16px;font-weight:600;color:#303645;margin-bottom:12px;word-break:break-all;max-width:calc(100% - 80px)}',
    '#oj-pl-view .pl-meta{font-size:12px;color:#8a94a6;display:flex;align-items:center;gap:14px}',
    '#oj-pl-view .pl-like{cursor:pointer;user-select:none}',
    '#oj-pl-view .pl-like.on{color:#f56c6c}',
    '#oj-pl-view .pl-ring{position:absolute;right:16px;top:50%;transform:translateY(-50%)}',
    '#oj-pl-view .pl-ring svg{transform:rotate(-90deg)}',
    '#oj-pl-view .pl-ring .bg{stroke:#e3e9f2}',
    '#oj-pl-view .pl-ring .fg{stroke:#2d8cf0;stroke-linecap:round;transition:stroke-dashoffset .4s}',
    '#oj-pl-view .pl-ring.done .fg{stroke:#19be6b}',
    '#oj-pl-view .pl-ring .txt{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:13px;font-weight:600;color:#4a5a70}',
    '#oj-pl-view .pl-head{background:rgba(255,255,255,.85);border-radius:12px;padding:22px;box-shadow:0 1px 4px rgba(30,60,100,.08);display:flex;gap:20px;align-items:center;margin-bottom:16px}',
    '#oj-pl-view .pl-head .info{flex:1}',
    '#oj-pl-view .pl-head .name{font-size:20px;font-weight:700;color:#303645;margin-bottom:8px}',
    '#oj-pl-view .pl-head .desc{font-size:13px;color:#667;white-space:pre-wrap;margin-bottom:10px}',
    '#oj-pl-view table.pl-table{width:100%;border-collapse:collapse;background:rgba(255,255,255,.85);border-radius:12px;overflow:hidden;box-shadow:0 1px 4px rgba(30,60,100,.08)}',
    '#oj-pl-view table.pl-table th,#oj-pl-view table.pl-table td{padding:11px 14px;font-size:14px;text-align:left;border-bottom:1px solid #f0f3f7;color:#3a4456}',
    '#oj-pl-view table.pl-table th{background:#f8fafd;color:#667;font-weight:600;font-size:13px}',
    '#oj-pl-view .st-ac{color:#19be6b;font-weight:600}',
    '#oj-pl-view .st-no{color:#f0a020}',
    '#oj-pl-view .st-none{color:#b0b8c4}',
    '#oj-pl-view .pl-tag{display:inline-block;font-size:11px;border-radius:3px;padding:1px 7px;margin-right:5px;background:#eef2f7;color:#5a6b82}',
    '#oj-pl-view .pl-msg{text-align:center;padding:60px 0;color:#8a94a6;font-size:15px}',
    '#oj-pl-view .pl-back{font-size:14px;margin-bottom:14px;display:inline-block;cursor:pointer;color:#2d8cf0}',
    '#oj-pl-view .pl-btn{display:inline-block;border:none;border-radius:6px;padding:8px 18px;font-size:14px;cursor:pointer;background:#2d8cf0;color:#fff}',
    '#oj-pl-view .pl-award{position:fixed;inset:0;background:rgba(10,20,40,.55);display:flex;align-items:center;justify-content:center;z-index:1000}',
    '#oj-pl-view .pl-award .box{background:#fff;border-radius:16px;padding:34px 44px;text-align:center;animation:plpop .35s ease}',
    '#oj-pl-view .pl-award .big{font-size:44px;margin-bottom:8px}',
    '#oj-pl-view .pl-award h3{font-size:20px;margin-bottom:6px;color:#19be6b}',
    '#oj-pl-view .pl-award p{color:#667;font-size:14px;margin-bottom:18px}',
    '@keyframes plpop{from{transform:scale(.6);opacity:0}to{transform:scale(1);opacity:1}}',
    '@media (max-width:640px){#oj-pl-view .pl-grid{grid-template-columns:1fr}#oj-pl-view .pl-ring{position:static;transform:none;margin-top:8px}}',
    'body.oj-pl-on .ivu-menu-horizontal .ivu-menu-item-active:not(#oj-pl-nav){border-bottom-color:transparent;color:#495060!important}',
    '#oj-pl-view .pl-card.m{padding:20px 22px;background:linear-gradient(#fff,#fbfcff);border:1px solid #e8e3d0}',
    '#oj-pl-view .pl-card.m:hover{box-shadow:0 10px 24px rgba(180,150,60,.2)}',
    '#oj-pl-view .pl-card.m.done{border-color:#e8c86a;box-shadow:0 0 0 2px #f6e3a8 inset}',
    '#oj-pl-view .m-head{display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:2px}',
    '#oj-pl-view .m-frac{font-weight:800;color:#8a6d3b;font-size:15px;flex-shrink:0}',
    '#oj-pl-view .pl-card.m.done .m-frac{color:#19be6b}',
    '#oj-pl-view .m-grid{display:flex;flex-wrap:wrap;gap:10px;margin-top:14px}',
    '#oj-pl-view .m-stamp{width:50px;height:58px;background:#f7fafd;border:1.5px dashed #c8d4e4;border-radius:2px;display:flex;align-items:center;justify-content:center;font-size:11px;color:#a8b2c2;position:relative;cursor:pointer}',
    '#oj-pl-view .m-stamp.on{background:#eefaf2;border:none;color:#19be6b;font-weight:800;font-size:15px;box-shadow:0 2px 8px rgba(25,190,107,.18)}',
    '#oj-pl-view .m-stamp.on::before{content:"";position:absolute;inset:2px;border:2px dotted rgba(25,190,107,.45);border-radius:2px}',
    '#oj-pl-view .m-stamp .post{position:absolute;top:3px;right:3px;font-size:8.5px;color:rgba(245,108,108,.85);border:1px solid rgba(245,108,108,.6);border-radius:99px;padding:1px 5px;transform:rotate(10deg);white-space:nowrap}',
    '#oj-pl-view .m-stamp.now{border-color:#2d8cf0;color:#2d8cf0;background:#eaf3ff;animation:plmp 1.4s infinite}',
    '#oj-pl-view .m-stamp.on.now{background:#eefaf2;border:none;color:#19be6b}',
    '@keyframes plmp{50%{box-shadow:0 0 0 4px rgba(45,140,240,.15)}}',
    '#oj-pl-view .m-foot{display:flex;justify-content:space-between;font-size:12px;color:#8a6d3b;margin-top:14px}',
    '#oj-pl-solve{position:fixed;top:60px;left:14px;right:14px;bottom:14px;background:#fff;z-index:100;border-radius:12px;overflow:hidden;box-shadow:0 8px 30px rgba(20,40,80,.22)}',
    '#oj-pl-solve .frame{width:100%;height:100%;background:#fff;overflow:hidden;position:relative}',
    '#oj-pl-solve iframe{width:100%;height:100%;border:0;display:block}',
    '#oj-pl-solve .close{position:absolute;top:10px;right:14px;z-index:5;background:#2d8cf0;color:#fff;border:none;border-radius:6px;padding:6px 16px;font-size:14px;cursor:pointer}',
    '#oj-pl-solve .hint{position:absolute;top:14px;left:16px;z-index:5;font-size:13px;color:#8a94a6;background:rgba(255,255,255,.85);border-radius:6px;padding:4px 10px}'
  ].join('\n');
  document.head.appendChild(css);

  /* ---------- 进度环 ---------- */
  function ring(total, done, size) {
    size = size || 64;
    var r = (size - 8) / 2, c = 2 * Math.PI * r, frac = total ? done / total : 0;
    var cls = (total && done === total) ? 'pl-ring done' : 'pl-ring';
    return '<div class="' + cls + '" style="position:absolute;right:16px;top:50%;transform:translateY(-50%);width:' + size + 'px;height:' + size + 'px">'
      + '<svg width="' + size + '" height="' + size + '"><circle class="bg" cx="' + size / 2 + '" cy="' + size / 2 + '" r="' + r + '" fill="none" stroke-width="6"/>'
      + '<circle class="fg" cx="' + size / 2 + '" cy="' + size / 2 + '" r="' + r + '" fill="none" stroke-width="6" stroke-dasharray="' + c + '" stroke-dashoffset="' + (c * (1 - frac)) + '"/></svg>'
      + '<div class="txt">' + done + '/' + total + '</div></div>';
  }
  function ringStatic(total, done, size) {
    return ring(total, done, size).replace('position:absolute;right:16px;top:50%;transform:translateY(-50%);', '');
  }

  /* ---------- 容器 ---------- */
  function ensureContainer() {
    var v = document.getElementById(VIEW_ID);
    if (v) return v;
    v = document.createElement('div');
    v.id = VIEW_ID;
    var ca = document.querySelector('.content-app');
    if (!ca || !ca.parentNode) return null;
    ca.parentNode.insertBefore(v, ca.nextSibling);
    return v;
  }

  function showView() {
    var ca = document.querySelector('.content-app');
    var v = ensureContainer();
    if (!v || !ca) return false;
    ca.style.display = 'none';
    v.style.display = '';
    document.body.classList.add('oj-pl-on');
    active = true;
    return true;
  }
  function hideView() {
    var ca = document.querySelector('.content-app');
    var v = document.getElementById(VIEW_ID);
    if (ca) ca.style.display = '';
    if (v) v.style.display = 'none';
    document.body.classList.remove('oj-pl-on');
    active = false;
  }

  /* ---------- 广场 ---------- */
  var wantTitle = '题单';
  function renderPlaza() {
    if (!showView()) { location.href = '/problem-list.html'; return; }
    var v = document.getElementById(VIEW_ID);
    v.innerHTML = '<div class="pl-msg">题单加载中…</div>';
    wantTitle = '题单';
    document.title = 'bdcode建码信奥 | 题单';
    api('/api/problem_lists/?limit=100').then(function (res) {
      if (!active) return;
      if (res.json.error === 'login-required' || res.json.error === 'permission-denied') {
        v.innerHTML = '<div class="pl-msg">请先 <a href="/">登录</a> 后查看题单 🙂</div>';
        return;
      }
      var d = res.json.data || {};
      var items = d.items || [];
      var html = '<div class="pl-title">题单广场 <span class="pl-adminlink" id="pl-adminlink" style="display:none"><a href="/problem-list-admin.html" target="_blank" rel="noopener">管理题单 →</a></span></div>'
        + '<div class="pl-tip">每 AC 一题点亮一枚邮票，集齐全套即通关！</div>';
      if (!items.length) {
        v.innerHTML = html + '<div class="pl-msg">还没有题单，敬请期待～</div>';
        maybeShowAdminLink();
        return;
      }
      html += '<div class="pl-grid">';
      items.forEach(function (it) {
        var cleared = it.problem_count > 0 && it.my_ac_count === it.problem_count;
        html += '<div class="pl-card m' + (cleared ? ' done' : '') + '" data-pl="' + it.id + '">'
          + '<div class="m-head"><div class="pl-name" style="margin-bottom:0">' + esc(it.title) + '</div>'
          + '<span class="m-frac">' + it.my_ac_count + '/' + it.problem_count + (cleared ? ' 🏆' : '') + '</span></div>'
          + '<div class="pl-meta"><span>👤 ' + esc(it.author) + '</span>'
          + '<span class="pl-like' + (it.liked_by_me ? ' on' : '') + '" data-like="' + it.id + '">❤ ' + it.like_count + '</span></div>'
          + '<div class="m-grid">' + stampsHTML(it.stamps, it.id) + '</div>'
          + '<div class="m-foot">' + (cleared
            ? '<span>🏆 全套集齐 · 金册收藏</span><span>已 +50🪙</span>'
            : '<span>再集 ' + (it.problem_count - it.my_ac_count) + ' 枚邮票</span><span>通关 +50🪙</span>') + '</div>'
          + '</div>';
      });
      html += '</div>';
      v.innerHTML = html;
      v.querySelectorAll('[data-pl]').forEach(function (c) {
        c.addEventListener('click', function (e) {
          if (e.target.closest('.pl-like') || e.target.closest('.m-stamp')) return;
          goDetail(Number(c.getAttribute('data-pl')));
        });
      });
      bindStamps(v);
      bindLikes(v);
      maybeShowAdminLink();
    });
  }

  function fmtDate(iso) {
    if (!iso) return '';
    var d = new Date(iso);
    if (isNaN(d.getTime())) return '';
    return d.getFullYear() + '.' + (d.getMonth() + 1) + '.' + d.getDate();
  }
  function stampsHTML(stamps, listId) {
    var lastId = '';
    try { lastId = localStorage.getItem('pl_last_' + listId) || ''; } catch (e) {}
    var anchorId = '';
    if (lastId && (stamps || []).some(function (s) { return String(s._id) === lastId; })) anchorId = lastId;
    var seenNow = false;
    return (stamps || []).map(function (s, i) {
      var anchor = anchorId ? String(s._id) === anchorId : (!s.done && !seenNow && (seenNow = true));
      if (s.done) return '<div class="m-stamp on' + (anchor ? ' now' : '') + '" data-stamp="' + s._id + '" data-list="' + listId + '" title="' + (anchor ? '最近做到这题' : '已通过') + '">✓<span class="post">' + fmtDate(s.ac_time) + '</span></div>';
      return '<div class="m-stamp' + (anchor ? ' now' : '') + '" data-stamp="' + s._id + '" data-list="' + listId + '" title="' + (anchor ? '当前题' : '未通过') + '">' + (anchor ? '?' : (i + 1)) + '</div>';
    }).join('');
  }
  function bindStamps(scope) {
    scope.querySelectorAll('.m-stamp').forEach(function (st) {
      st.addEventListener('click', function (ev) {
        ev.stopPropagation();
        openSolve(st.getAttribute('data-stamp'), Number(st.getAttribute('data-list')));
      });
    });
  }

  function bindLikes(scope) {
    scope.querySelectorAll('[data-like]').forEach(function (el) {
      el.addEventListener('click', function (ev) {
        ev.stopPropagation();
        api('/api/problem_list/like', { method: 'POST', body: JSON.stringify({ id: Number(el.getAttribute('data-like')) }) })
          .then(function (res) {
            if (res.json.error === null) {
              el.classList.toggle('on', res.json.data.liked);
              el.textContent = '❤ ' + res.json.data.like_count;
            }
          });
      });
    });
  }

  function maybeShowAdminLink() {
    api('/api/profile/').then(function (res) {
      var u = res.json.data && res.json.data.user;
      if (!u || u.admin_type === 'Regular User') return;
      api('/api/admin/problem_list/?limit=1').then(function (r2) {
        if (r2.json.error === null) {
          var a = document.getElementById('pl-adminlink');
          if (a) a.style.display = '';
        }
      });
    });
  }

  /* ---------- 详情 ---------- */
  function goDetail(id) {
    history.pushState({ ojpl: id }, '', '/problem-list/' + id);
    lastPath = location.pathname;
    renderDetail(id);
    window.scrollTo(0, 0);
  }
  function goPlaza() {
    history.pushState({ ojpl: 0 }, '', '/problem-list');
    lastPath = location.pathname;
    renderPlaza();
    window.scrollTo(0, 0);
  }

  function statusText(st, ac) {
    if (ac) return '<span class="st-ac">✓ 已通过</span>';
    if (st && st !== 0) return '<span class="st-no">未通过</span>';
    return '<span class="st-none">未尝试</span>';
  }

  function renderDetail(id) {
    if (!showView()) { location.href = '/problem-list.html#detail/' + id; return; }
    var v = document.getElementById(VIEW_ID);
    v.innerHTML = '<div class="pl-msg">题单加载中…</div>';
    api('/api/problem_list/?id=' + id).then(function (res) {
      if (!active) return;
      if (res.json.error) {
        v.innerHTML = '<div class="pl-back" id="pl-back">← 返回题单广场</div><div class="pl-msg">' + esc(res.json.data || '题单不存在') + '</div>';
        bindBack(v);
        return;
      }
      var d = res.json.data;
      wantTitle = d.title;
      document.title = 'bdcode建码信奥 | ' + d.title;
      var html = '<div class="pl-back" id="pl-back">← 返回题单广场</div>';
      html += '<div class="pl-head"><div class="info">'
        + '<div class="name">' + esc(d.title) + '</div>'
        + (d.description ? '<div class="desc">' + esc(d.description) + '</div>' : '')
        + '<div class="pl-meta">👤 ' + esc(d.author)
        + ' · <span class="pl-like' + (d.liked_by_me ? ' on' : '') + '" data-like="' + d.id + '">❤ ' + d.like_count + '</span></div></div>'
        + '<div class="m-frac" style="font-size:22px">' + d.my_ac_count + '/' + d.problem_count + (d.cleared ? ' 🏆' : '') + '</div></div>';
      html += '<div class="pl-card m' + (d.cleared ? ' done' : '') + '" style="cursor:default;margin-bottom:16px">'
        + '<div class="m-grid">' + stampsHTML(d.stamps, d.id) + '</div>'
        + '<div class="m-foot">' + (d.cleared
          ? '<span>🏆 全套集齐 · 金册收藏</span><span>已 +50🪙</span>'
          : '<span>再集 ' + (d.problem_count - d.my_ac_count) + ' 枚邮票</span><span>通关 +50🪙</span>') + '</div></div>';
      html += '<table class="pl-table"><thead><tr><th style="width:52px">序号</th><th>题目</th><th style="width:180px">标签</th><th style="width:110px">我的状态</th></tr></thead><tbody>';
      d.problems.forEach(function (p, i) {
        html += '<tr><td>' + (i + 1) + '</td><td><a href="javascript:void(0)" data-solve="' + p._id + '">' + esc(p.title) + '</a></td>'
          + '<td>' + (p.tags || []).map(function (t) { return '<span class="pl-tag">' + esc(t) + '</span>'; }).join('') + '</td>'
          + '<td>' + statusText(p.my_status, p.is_ac) + '</td></tr>';
      });
      html += '</tbody></table>';
      v.innerHTML = html;
      bindBack(v);
      bindLikes(v);
      bindStamps(v);
      v.querySelectorAll('[data-solve]').forEach(function (a) {
        a.addEventListener('click', function () { openSolve(a.getAttribute('data-solve'), id); });
      });
      if (__plRestore) {
        var y0 = __plRestore; __plRestore = 0;
        setTimeout(function () {
          var cur = v.querySelector('.m-stamp.now');
          if (cur && cur.scrollIntoView) cur.scrollIntoView({ block: 'center' });
          else window.scrollTo(0, y0);
        }, 80);
      }
      if (d.just_awarded) showAward(v, d.title);
    });
  }

  /* ---------- 题单内做题：弹层内嵌完整题目页，不跳出题单 ---------- */
  function openSolve(problemId, listId) {
    try { localStorage.setItem('pl_last_' + listId, String(problemId)); } catch (e) {}
    if (document.getElementById('oj-pl-solve')) closeSolve(false);
    var box = document.createElement('div');
    box.id = 'oj-pl-solve';
    box.innerHTML = '<div class="frame">'
      + '<div class="hint">题单内做题 · 仅题单内的提交计入进度与提交信息</div>'
      + '<button class="close" id="oj-pl-solve-close">关闭</button>'
      + '<iframe src="/problem/' + encodeURIComponent(problemId) + '"></iframe></div>';
    document.body.appendChild(box);
    box.querySelector('#oj-pl-solve-close').addEventListener('click', function () { closeSolve(true); });
    box.addEventListener('click', function (e) { if (e.target === box) closeSolve(true); });
    var frame = box.querySelector('iframe');
    /* 按 iframe 当前路由维护标题区按钮：题面页=关闭（收起弹层），其他页=返回（回题面页） */
    function syncChrome() {
      try {
        var d = frame.contentDocument;
        if (!d || !d.body) return;
        var path = '';
        try { path = frame.contentWindow.location.pathname; } catch (e0) {}
        var isProblem = /^\/problem\//.test(path);
        var menu2 = d.querySelector('.ivu-menu');
        var hd2 = menu2 && menu2.closest('body>div>div');
        if (hd2 && !hd2.querySelector('.content-app')) hd2.style.display = 'none';
        var ca2 = d.querySelector('.content-app');
        if (ca2) ca2.style.marginTop = '12px';
        var mode = isProblem ? 'close' : 'back';
        var old = d.getElementById('oj-pl-solve-close');
        if (old && old.getAttribute('data-mode') === mode) return;
        var pt2 = d.querySelector('.panel-title');
        if (!pt2) return;
        if (old) old.remove();
        var tn2 = pt2.querySelector(':scope > div, :scope > h1, :scope > span') || pt2;
        var nb = document.createElement('button');
        nb.className = 'close';
        nb.id = 'oj-pl-solve-close';
        nb.setAttribute('data-mode', mode);
        nb.textContent = isProblem ? '关闭' : '返回';
        nb.style.cssText = 'display:inline-flex;align-items:center;vertical-align:middle;margin-left:14px;padding:4px 16px;font-size:13px;font-weight:700;color:#fff;background:linear-gradient(180deg,#4da3ff,#2d8cf0);border:none;border-radius:12px;cursor:pointer;box-shadow:2px 2px 5px rgba(150,160,185,.45)';
        nb.addEventListener('click', function () {
          if (mode === 'close') { closeSolve(true); return; }
          try { frame.contentWindow.location.href = '/problem/' + encodeURIComponent(problemId); } catch (e1) {}
        });
        tn2.appendChild(nb);
        var hint = box.querySelector('.hint');
        if (hint && isProblem) {
          hint.style.cssText = 'display:inline-flex;align-items:center;vertical-align:middle;margin-left:10px;padding:3px 12px;font-size:12px;font-weight:600;color:#5a6b82;background:#e8ecf3;border-radius:99px;box-shadow:inset 2px 2px 4px #c8cfdd,inset -2px -2px 4px #fff;position:static;top:auto;left:auto';
          tn2.appendChild(hint);
        }
      } catch (e) {}
    }
    frame.addEventListener('load', function () {
      try {
        var doc = frame.contentDocument;
        // 隐藏内层站点头部，让题目页看起来就是题单里的内容
        var menu = doc.querySelector('.ivu-menu');
        var header = menu && menu.closest('body>div>div');
        if (header && !header.querySelector('.content-app')) header.style.display = 'none';
        var ca = doc.querySelector('.content-app');
        if (ca) ca.style.marginTop = '12px';
        var ph = box.querySelector('#oj-pl-solve-close');
        if (ph) ph.remove();
        syncChrome();
        // 给题单弹层内的请求打上题单来源标记：
        // 交题带 problem_list_id；提交信息列表按题单过滤
        var win = frame.contentWindow;
        if (win && win.XMLHttpRequest && !win.__ojPlPatched) {
          win.__ojPlPatched = true;
          var XO = win.XMLHttpRequest.prototype.open;
          var XS = win.XMLHttpRequest.prototype.send;
          win.XMLHttpRequest.prototype.open = function (method, url) {
            try {
              this.__plm = method; this.__plu = String(url || '');
              if (/^\/api\/submissions\/?\?/.test(this.__plu) && this.__plu.indexOf('problem_list_id') < 0) {
                arguments[1] = this.__plu + '&problem_list_id=' + listId;
              }
            } catch (e) {}
            return XO.apply(this, arguments);
          };
          win.XMLHttpRequest.prototype.send = function (body) {
            try {
              if (this.__plm === 'POST' && /^\/api\/submission\/?$/.test(this.__plu || '') && typeof body === 'string') {
                var o = JSON.parse(body);
                o.problem_list_id = listId;
                body = JSON.stringify(o);
              }
            } catch (e) {}
            return XS.call(this, body);
          };
        }
        /* 守卫：iframe 内 SPA 换路由会销毁标题区按钮；同时监听外层路由，
           点导航（如题单/首页）离开当前页时自动收起弹层 */
        if (!box.__plGuard) {
          var startPath = location.pathname;
          box.__plGuard = setInterval(function () {
            if (!document.getElementById("oj-pl-solve")) { clearInterval(box.__plGuard); box.__plGuard = null; return; }
            if (location.pathname !== startPath) { closeSolve(false); return; }
            syncChrome();
          }, 500);
        }
      } catch (e) {}
    });
  }
  var __plRestore = 0;
  function closeSolve(refresh) {
    var box = document.getElementById('oj-pl-solve');
    if (box) box.remove();
    if (refresh) {
      var m = location.pathname.match(/^\/problem-list\/(\d+)/);
      if (m) {
        __plRestore = window.scrollY || document.documentElement.scrollTop || 0;
        renderDetail(Number(m[1]));
      }
    }
  }

  function bindBack(v) {
    var b = v.querySelector('#pl-back');
    if (b) b.addEventListener('click', goPlaza);
  }

  function showAward(v, title) {
    var mask = document.createElement('div');
    mask.className = 'pl-award';
    mask.innerHTML = '<div class="box"><div class="big">🎉</div><h3>题单通关！</h3><p>恭喜完成《' + esc(title) + '》<br>金币 +50 已到账</p><button class="pl-btn" id="pl-award-ok">太棒了</button></div>';
    v.appendChild(mask);
    mask.querySelector('#pl-award-ok').addEventListener('click', function () { mask.remove(); });
    try { if (window.__acCyberShow) window.__acCyberShow({ title: '题单通关', sub: '金币 +50' }); } catch (e) {}
  }

  /* ---------- 导航入口 ---------- */
  function findAnchor() {
    var lis = document.querySelectorAll('.ivu-menu-item');
    for (var i = 0; i < lis.length; i++) {
      if ((lis[i].textContent || '').replace(/\s+/g, '') === '练习&比赛') return lis[i];
    }
    return null;
  }
  function ensureNav() {
    var nav = document.getElementById('oj-pl-nav');
    if (!nav) {
      var anchor = findAnchor();
      if (!anchor || !anchor.parentNode) return;
      nav = document.createElement('li');
      nav.id = 'oj-pl-nav';
      nav.className = 'ivu-menu-item';
      nav.style.cursor = 'pointer';
      nav.textContent = '题单';
      nav.addEventListener('click', function () { goPlaza(); });
      anchor.parentNode.insertBefore(nav, anchor.nextSibling);
    }
    var on = /^\/problem-list/.test(location.pathname);
    nav.className = 'ivu-menu-item' + (on ? ' ivu-menu-item-active' : '');
    document.body.classList.toggle('oj-pl-on', on);
    if (on) {
      var want = 'bdcode建码信奥 | ' + wantTitle;
      if (document.title !== want) document.title = want;
    }
    // 题单是伪路由，Vue 菜单不知道离开原页面了，旧项的 active/selected 类会残留
    // （表现为其它标签一直发蓝）。进入题单时主动清掉，Vue 下次路由变化会自行重设。
    if (on) {
      var lis = document.querySelectorAll('#header .ivu-menu-item');
      for (var li = 0; li < lis.length; li++) {
        var it = lis[li];
        if (it.id === 'oj-pl-nav') continue;
        it.classList.remove('ivu-menu-item-active');
        it.classList.remove('ivu-menu-item-selected');
      }
    }
  }

  /* ---------- URL 同步（router push/back 时自动收起题单视图） ---------- */
  function syncFromLocation() {
    var m = location.pathname.match(/^\/problem-list(?:\/(\d+))?\/?$/);
    if (m) {
      if (m[1]) renderDetail(Number(m[1])); else renderPlaza();
    } else if (active) {
      hideView();
    }
  }

  window.addEventListener('popstate', syncFromLocation);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeSolve(false); });

  ensureNav();
  setInterval(ensureNav, 1000);
  // 兜底：SPA router pushState 不触发 popstate，用轻量轮询比对 URL
  var lastPath = location.pathname;
  setInterval(function () {
    if (location.pathname !== lastPath) {
      lastPath = location.pathname;
      syncFromLocation();
    }
  }, 300);

  // 直接访问 /problem-list 时（router 不认识该路径）渲染题单
  if (/^\/problem-list/.test(location.pathname)) syncFromLocation();
})();
