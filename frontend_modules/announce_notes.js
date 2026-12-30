/* ===== 首页公告「回形针便签」接管层（自取数据 · 24/页 · ✕隐藏可恢复 · 超管排序） ===== */
(function () {
  if (window.__OJ_ANNOUNCE_NOTES_LOADED__) return;
  window.__OJ_ANNOUNCE_NOTES_LOADED__ = true;

  // 颜色由服务端按公告永久分配色号，黄金角色环生成——每条必不同，新增也不撞色
  function noteColor(idx) {
    var h = ((idx || 0) * 137.508) % 360;
    return 'hsl(' + h.toFixed(1) + ', 78%, 87%)';
  }
  var PAGE_SIZE = 24;           // 4 行便签
  var page = 0;
  var allList = null;           // 全部可见公告
  var hiddenList = null;        // 已隐藏（超管）
  var isSuper = false;
  var lastFetch = 0;

  var css = document.createElement('style');
  css.textContent = [
    '.oj-ann-notes{display:flex;flex-wrap:wrap;gap:22px;padding:10px 6px 6px}',
    '.oj-ann-note{width:200px;min-height:96px;padding:22px 14px 14px;font-size:14px;font-weight:600;color:#303645;position:relative;cursor:pointer;box-shadow:0 5px 12px rgba(30,60,100,.14);transition:transform .15s,box-shadow .15s;line-height:1.5;word-break:break-all}',
    '.oj-ann-note:nth-child(odd){transform:rotate(-1.2deg)}',
    '.oj-ann-note:nth-child(even){transform:rotate(1deg)}',
    '.oj-ann-note:hover{transform:translateY(-4px) rotate(0deg);box-shadow:0 10px 22px rgba(30,60,100,.2);z-index:2}',
    '.oj-ann-note::before{content:"";position:absolute;top:-13px;left:20px;width:10px;height:34px;border:3px solid #78909c;border-bottom:none;border-radius:99px;transform:rotate(8deg);background:transparent;pointer-events:none}',
    '.oj-ann-note .d{font-size:11px;color:rgba(60,70,90,.55);font-weight:400;margin-top:8px}',
    '.oj-ann-note .x{position:absolute;top:4px;right:7px;color:#c62828;opacity:.35;font-size:13px;cursor:pointer;font-weight:400}',
    '.oj-ann-note .x:hover{opacity:1}',
    '.oj-ann-note .mv{position:absolute;bottom:6px;right:8px;display:flex;gap:4px}',
    '.oj-ann-note .mv span{background:rgba(255,255,255,.7);border:1px solid #d5dbe4;border-radius:4px;font-size:11px;line-height:1;padding:2px 6px;color:#5a6b82;cursor:pointer;font-weight:400}',
    '.oj-ann-note .mv span:hover{border-color:#2d8cf0;color:#2d8cf0}',
    '.oj-ann-pager{display:flex;gap:8px;justify-content:center;padding:14px 0 4px}',
    '.oj-ann-pager b{min-width:26px;height:26px;border-radius:6px;background:#fff;border:1px solid #d5dbe4;color:#5a6b82;display:flex;align-items:center;justify-content:center;font-size:12px;cursor:pointer;font-weight:400}',
    '.oj-ann-pager b.cur{background:#2d8cf0;border-color:#2d8cf0;color:#fff;font-weight:700}',
    '.oj-ann-hiddenbar{display:flex;align-items:center;gap:8px;padding:2px 6px 12px;font-size:12px;color:#8a94a6}',
    '.oj-ann-hiddenbar b{background:#f4f6fa;border:1px dashed #c8d4e4;border-radius:6px;padding:3px 10px;cursor:pointer;color:#5a6b82;font-weight:400}',
    '.oj-ann-hiddenlist{display:flex;flex-wrap:wrap;gap:12px;padding:0 6px 14px}',
    '.oj-ann-hn{background:#f7f8fa;border:1px dashed #d5dbe4;border-radius:8px;padding:8px 12px;font-size:12.5px;color:#5a6b82;display:flex;align-items:center;gap:10px}',
    '.oj-ann-hn button{border:none;border-radius:5px;background:#2d8cf0;color:#fff;font-size:11.5px;padding:4px 10px;cursor:pointer}',
    '.announcement .announcements-container,.announcement .ivu-page,.announcement .no-announcement{position:absolute!important;visibility:hidden!important;height:0;overflow:hidden;pointer-events:none}'
  ].join('\n');
  document.head.appendChild(css);

  function esc(s) {
    var d = document.createElement('div');
    d.textContent = s == null ? '' : String(s);
    return d.innerHTML;
  }
  function csrf() {
    var m = document.cookie.match(/(?:^|;\s*)csrftoken=([^;]+)/);
    return m ? decodeURIComponent(m[1]) : '';
  }
  function api(url, opt) {
    opt = opt || {};
    opt.credentials = 'same-origin';
    opt.cache = 'no-store';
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
  function fmt(d) {
    return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
  }

  function getVM(sec) {
    var v = sec.__vue__;
    var guard = 0;
    while (v && typeof v.goAnnouncement !== 'function' && guard++ < 6) v = v.$parent;
    return (v && typeof v.goAnnouncement === 'function') ? v : null;
  }

  function loadData(cb) {
    var tasks = [api('/api/announcement/?limit=100&_=' + Date.now())];
    tasks.push(isSuper ? api('/api/admin/announcement/?limit=100&_=' + Date.now())
                       : api('/api/admin/announcement/?limit=1').then(function (r) {
                           isSuper = (r.json.error === null);
                           return isSuper ? api('/api/admin/announcement/?limit=100&_=' + Date.now())
                                          : { json: { error: 'x' } };
                         }));
    Promise.all(tasks).then(function (rs) {
      allList = ((rs[0].json.data && rs[0].json.data.results) || []).slice();
      hiddenList = rs[1].json.error === null
        ? ((rs[1].json.data.results) || []).filter(function (a) { return !a.visible; })
        : (hiddenList || []);
      lastFetch = Date.now();
      cb();
    });
  }

  function setHidden(id, hide) {
    api('/api/admin/announcement/?id=' + id).then(function (res) {
      var a = res.json.data;
      if (!a || res.json.error) return;
      api('/api/admin/announcement/', {
        method: 'PUT',
        body: JSON.stringify({ id: a.id, title: a.title, content: a.content, visible: !hide })
      }).then(function (r2) {
        if (r2.json.error === null) loadData(paint);
        else alert(r2.json.data || '操作失败');
      });
    });
  }

  function moveNote(id, d) {
    var ids = allList.map(function (a) { return a.id; });
    var i = ids.indexOf(id), j = i + d;
    if (i < 0 || j < 0 || j >= ids.length) return;
    ids.splice(j, 0, ids.splice(i, 1)[0]);
    api('/api/admin/announcement/order/', { method: 'PUT', body: JSON.stringify({ ids: ids }) })
      .then(function (r2) {
        if (r2.json.error === null) loadData(paint);
        else alert(r2.json.data || '排序保存失败');
      });
  }

  function dropLayer(body) {
    ['.oj-ann-notes', '.oj-ann-pager', '.oj-ann-hiddenbar', '.oj-ann-hiddenlist'].forEach(function (sel) {
      var el = body.querySelector(sel);
      if (el) el.remove();
    });
  }

  var lastSig = '';

  function paint(force) {
    var sec = document.querySelector('.announcement');
    if (!sec || !allList) return;
    var body = sec.querySelector('.ivu-card-body') || sec;

    // 组件切到详情视图（原地切换，无路由）时：撤掉便签层，让详情完整显示
    var ul = sec.querySelector('ul.announcements-container');
    if (!ul || ul.classList.contains('announcement-animate-leave')) {
      dropLayer(body);
      lastSig = '';
      return;
    }

    // 列表态：清掉详情态残留的「编辑公告」按钮（它只应出现在具体便签详情里）
    var stray = sec.querySelector('.panel-extra .ojsa-edit');
    if (stray) stray.remove();

    var sig = page + '|' + allList.map(function (a) { return a.id; }).join(',') + '|' + (isSuper ? 1 : 0) + '|' + ((hiddenList || []).length);
    if (!force && sig === lastSig && body.querySelector('.oj-ann-notes')) return;
    lastSig = sig;

    var box = body.querySelector('.oj-ann-notes');
    if (!box) {
      box = document.createElement('div');
      box.className = 'oj-ann-notes';
      body.insertBefore(box, body.firstChild);
    }
    var pages = Math.max(1, Math.ceil(allList.length / PAGE_SIZE));
    if (page >= pages) page = pages - 1;
    var slice = allList.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);

    var html = '';
    slice.forEach(function (a, i) {
      var dt = '';
      try { dt = fmt(new Date(a.create_time)); } catch (e) {}
      var author = (a.created_by && a.created_by.username) || '';
      html += '<div class="oj-ann-note" data-ann="' + a.id + '" style="background:' + noteColor(a.color) + '">'
        + esc(a.title)
        + '<div class="d">' + esc(author) + (dt ? ' · ' + dt : '') + '</div>'
        + (isSuper ? '<span class="x" title="隐藏该公告（可在下方恢复）">✕</span>'
                     + '<div class="mv"><span data-mv="-1" title="前移">↑</span><span data-mv="1" title="后移">↓</span></div>' : '')
        + '</div>';
    });
    box.innerHTML = html || '<div style="color:#8a94a6;padding:20px">暂无公告</div>';

    box.querySelectorAll('.oj-ann-note').forEach(function (note) {
      var id = Number(note.getAttribute('data-ann'));
      var item = allList.filter(function (a) { return a.id === id; })[0];
      note.addEventListener('click', function (e) {
        if (e.target.classList.contains('x')) {
          if (confirm('隐藏该便签？\n（不会删除，可在公告区下方「已隐藏」中恢复）')) setHidden(id, true);
          return;
        }
        var mv = e.target.getAttribute && e.target.getAttribute('data-mv');
        if (mv) { moveNote(id, Number(mv)); return; }
        var vm = getVM(sec);
        if (vm) { vm.goAnnouncement(item); dropLayer(body); lastSig = ''; }
        else location.href = '/';
      });
    });

    // 自有分页器（超过 24 条才出现）
    var oldPager = body.querySelector('.oj-ann-pager');
    if (oldPager) oldPager.remove();
    if (pages > 1) {
      var pager = document.createElement('div');
      pager.className = 'oj-ann-pager';
      var ph = '';
      for (var p = 0; p < pages; p++) ph += '<b data-p="' + p + '" class="' + (p === page ? 'cur' : '') + '">' + (p + 1) + '</b>';
      pager.innerHTML = ph;
      body.appendChild(pager);
      pager.querySelectorAll('[data-p]').forEach(function (b) {
        b.addEventListener('click', function () { page = Number(b.getAttribute('data-p')); paint(); });
      });
    }

    // 已隐藏恢复条
    var oldBar = body.querySelector('.oj-ann-hiddenbar');
    if (oldBar) oldBar.remove();
    var oldList2 = body.querySelector('.oj-ann-hiddenlist');
    if (oldList2) oldList2.remove();
    if (isSuper && hiddenList && hiddenList.length) {
      var bar = document.createElement('div');
      bar.className = 'oj-ann-hiddenbar';
      bar.innerHTML = '📌 <b>' + hiddenList.length + ' 条已隐藏公告 · 点击展开/收起</b>';
      body.appendChild(bar);
      bar.querySelector('b').addEventListener('click', function () {
        var ex = body.querySelector('.oj-ann-hiddenlist');
        if (ex) { ex.remove(); return; }
        var lst = document.createElement('div');
        lst.className = 'oj-ann-hiddenlist';
        hiddenList.forEach(function (h) {
          var it = document.createElement('div');
          it.className = 'oj-ann-hn';
          it.innerHTML = '<span>' + esc(h.title) + '</span><button>恢复显示</button>';
          it.querySelector('button').addEventListener('click', function () { setHidden(h.id, false); });
          lst.appendChild(it);
        });
        body.appendChild(lst);
      });
    }
  }

  function tick() {
    var sec = document.querySelector('.announcement');
    if (!sec) return;
    var need = !allList || (Date.now() - lastFetch > 20000);
    if (need) { loadData(paint); return; }
    paint();
  }

  tick();
  setInterval(tick, 400);
})();
