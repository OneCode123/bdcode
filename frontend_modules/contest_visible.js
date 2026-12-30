/* ===== 前台「练习&比赛」超管 visible 开关（仅超级管理员可见可用） ===== */
(function () {
  if (window.__OJ_CONTEST_VISIBLE_LOADED__) return;
  window.__OJ_CONTEST_VISIBLE_LOADED__ = true;

  var isSuper = null;
  var rows = [];          // 与页面渲染顺序一致的比赛数据 [{id,title,visible}]
  var pending = false;
  var busy = {};          // id -> 正在提交，防重复点击

  function csrfToken() {
    var m = document.cookie.match(/(?:^|;\s*)csrftoken=([^;]+)/);
    return m ? decodeURIComponent(m[1]) : '';
  }

  function api(url, opt) {
    opt = opt || {};
    opt.credentials = 'same-origin';
    var h = { 'Accept': 'application/json', 'X-CSRFToken': csrfToken() };
    if (opt.body) h['Content-Type'] = 'application/json';
    opt.headers = Object.assign(h, opt.headers || {});
    return fetch(url, opt).then(function (r) {
      return r.text().then(function (t) {
        var j = {};
        try { j = JSON.parse(t); } catch (e) {}
        return { status: r.status, json: j };
      });
    });
  }

  // 复用「仅超管」接口判定身份：普通管理员/学员拿不到 error===null
  function checkSuper() {
    if (isSuper !== null) return Promise.resolve(isSuper);
    return api('/api/admin/announcement/?limit=1').then(function (res) {
      isSuper = !!(res.json && res.json.error === null);
      return isSuper;
    }).catch(function () { isSuper = false; return false; });
  }

  function norm(s) { return (s || '').replace(/\s+/g, ' ').trim(); }

  // 拦截页面自身的 /api/contests/ 响应，行与 id 一一对应，无需猜分页参数
  var LIST_RE = /\/api\/contests\/?(\?|$)/;
  var XO = XMLHttpRequest.prototype.open;
  var XS = XMLHttpRequest.prototype.send;
  XMLHttpRequest.prototype.open = function (method, url) {
    try { this.__ojcv = LIST_RE.test(String(url || '')); } catch (e) {}
    return XO.apply(this, arguments);
  };
  XMLHttpRequest.prototype.send = function () {
    var x = this;
    if (x.__ojcv) {
      x.addEventListener('load', function () {
        try {
          var j = JSON.parse(x.responseText);
          var d = (j && j.data) || {};
          if (d.results) {
            rows = collect(d.results);
            fetched = true;
            schedule();
          }
        } catch (e) {}
      });
    }
    return XS.apply(this, arguments);
  };

  function collect(rs) {
    return rs.map(function (r) {
      return { id: r.id, title: norm(r.title), visible: r.visible !== false };
    });
  }

  // 兜底：万一没抓到页面自身的列表请求，按 URL 分页参数自己取一次
  var fetched = false;
  function selfFetch() {
    if (fetched) return Promise.resolve();
    var q = new URLSearchParams(location.search);
    var limit = parseInt(q.get('limit'), 10) || 10;
    var page = parseInt(q.get('page'), 10) || 1;
    var u = '/api/contests?offset=' + Math.max(0, (page - 1) * limit) + '&limit=' + limit;
    ['keyword', 'rule_type', 'status'].forEach(function (k) {
      if (q.get(k)) u += '&' + k + '=' + encodeURIComponent(q.get(k));
    });
    return api(u).then(function (res) {
      var d = (res.json && res.json.data) || {};
      if (d.results) {
        rows = collect(d.results);
        fetched = true;
      }
    }).catch(function () {});
  }

  function matchRow(title, idx) {
    if (rows[idx] && rows[idx].title === title) return rows[idx];
    for (var i = 0; i < rows.length; i++) {
      if (rows[i].title === title) return rows[i];
    }
    return null;
  }

  function injectStyle() {
    if (document.getElementById('ojcv-style')) return;
    var st = document.createElement('style');
    st.id = 'ojcv-style';
    st.textContent =
      '#app .ojcv-badge{display:inline-block!important;vertical-align:middle!important;' +
      'margin-left:6px!important;padding:0 7px!important;border-radius:3px!important;' +
      'font-size:12px!important;line-height:18px!important;font-weight:400!important;' +
      'cursor:pointer!important;border:1px solid #19be6b!important;color:#19be6b!important;' +
      'background:#fff!important;user-select:none!important}' +
      '#app .ojcv-badge:hover{background:#19be6b!important;color:#fff!important}' +
      '#app .ojcv-badge.ojcv-off{border-color:#c5c8ce!important;color:#808695!important}' +
      '#app .ojcv-badge.ojcv-off:hover{background:#808695!important;color:#fff!important}' +
      '#app .ojcv-badge.ojcv-busy{opacity:.5!important;cursor:default!important}' +
      '#app .ojcv-dim .contest-main{opacity:.5!important}' +
      '#app .ojcv-dim .contest-main .title a{pointer-events:none!important}';
    document.head.appendChild(st);
  }

  function setVisible(id, val) {
    for (var i = 0; i < rows.length; i++) {
      if (rows[i].id === id) { rows[i].visible = val; return; }
    }
  }

  function toggle(rowEl, item) {
    if (busy[item.id]) return;
    var to = !item.visible;
    var tip = to
      ? '隐藏「' + item.title + '」？\n学员和普通管理员将在前台看不到该比赛，访问详情页会提示不存在。'
      : '恢复显示「' + item.title + '」？';
    if (!window.confirm(tip)) return;
    busy[item.id] = 1;
    paint(rowEl, item, true);
    api('/api/admin/contest/visible/', {
      method: 'POST',
      body: JSON.stringify({ id: item.id, visible: to })
    }).then(function (res) {
      delete busy[item.id];
      if (res.json && res.json.error === null) {
        setVisible(item.id, to);
        apply();
      } else {
        var msg = (res.json && (res.json.error || res.json.data)) || ('HTTP ' + res.status);
        window.alert('操作失败：' + msg);
        apply();
      }
    }).catch(function (e) {
      delete busy[item.id];
      window.alert('操作失败：' + e);
      apply();
    });
  }

  function paint(rowEl, item, loading) {
    var cell = rowEl.querySelector('.ivu-col-span-4');
    if (!cell) return;
    rowEl.__ojcvItem = item;
    var badge = cell.querySelector('.ojcv-badge');
    if (!badge) {
      badge = document.createElement('span');
      badge.className = 'ojcv-badge';
      cell.appendChild(badge);
      badge.addEventListener('click', function (ev) {
        ev.preventDefault();
        ev.stopPropagation();
        var it = rowEl.__ojcvItem;
        if (it) toggle(rowEl, it);
      });
    }
    var off = item.visible === false;
    badge.textContent = loading ? '...' : (off ? 'hidden' : 'visible');
    badge.className = 'ojcv-badge' + (off ? ' ojcv-off' : '') + (loading ? ' ojcv-busy' : '');
    badge.title = off ? '已隐藏，点击恢复显示' : '显示中，点击隐藏（学员不可见）';
    rowEl.className = rowEl.className.replace(/\s*ojcv-dim/g, '') + (off ? ' ojcv-dim' : '');
  }

  function apply() {
    if (!isListPage()) return;
    var list = [].slice.call(document.querySelectorAll('.contest-main'))
      .map(function (m) { return m.parentElement; })
      .filter(function (r) { return r && r.querySelector('.ivu-col-span-4'); });
    for (var i = 0; i < list.length; i++) {
      var rowEl = list[i];
      var title = norm((rowEl.querySelector('.contest-main .title') || {}).textContent);
      if (!title) continue;
      var item = matchRow(title, i);
      if (!item) { continue; }
      paint(rowEl, item, !!busy[item.id]);
    }
  }

  function isListPage() { return /^\/contest\/?$/.test(location.pathname); }

  function run() {
    if (!isListPage()) return;
    checkSuper().then(function (ok) {
      if (!ok) return;
      injectStyle();
      if (rows.length) { apply(); return; }
      selfFetch().then(apply);
    }).catch(function () {});
  }

  function schedule() {
    if (pending) return;
    pending = true;
    setTimeout(function () { pending = false; run(); }, 250);
  }

  function boot() {
    run();
    try {
      new MutationObserver(schedule).observe(document.body, { childList: true, subtree: true });
    } catch (e) {}
    setInterval(schedule, 3000);
    window.addEventListener('hashchange', schedule);
    window.addEventListener('popstate', schedule);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
