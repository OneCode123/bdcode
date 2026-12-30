/* ===== 问题页标签知识点：超管拖拽自定义顺序（全局生效） ===== */
(function () {
  if (window.__OJ_TAGORDER_LOADED__) return;
  window.__OJ_TAGORDER_LOADED__ = true;

  var st = document.createElement('style');
  st.textContent = [
    '.otj-btn[draggable="true"]{cursor:move!important}',
    '.otj-btn.otj-drag{opacity:.35}',
    '.otj-btn.otj-before{box-shadow:-4px 0 0 #2d8cf0!important}',
    '.otj-btn.otj-after{box-shadow:4px 0 0 #2d8cf0!important}',
    '.otj-hint{width:100%;font-size:11.5px;color:#2d8cf0;background:#f0f7ff;border:1px dashed #9ac8f5;border-radius:6px;padding:4px 8px;margin-bottom:6px;text-align:center}',
    '.otj-toast{position:fixed;top:76px;left:50%;transform:translateX(-50%);background:#19be6b;color:#fff;font-size:13px;padding:8px 20px;border-radius:8px;z-index:10002;box-shadow:0 4px 14px rgba(0,0,0,.2)}',
    /* 问题页搜索框强化（位置不变，仅视觉；类名由 JS 打标） */
    /* ===== 工具栏美化：纯 CSS 结构选择器，样式注入即生效（不等 JS 打标，杜绝旧样式闪现） ===== */
    'input[placeholder="keyword"],input[placeholder="Keyword"],input.otj-search{width:300px!important;border:2px solid #2d8cf0!important;font-size:15px!important;font-weight:700!important;color:#1c5fae!important;background:#f5faff!important;box-shadow:0 0 0 3px rgba(45,140,240,.12),0 2px 10px rgba(45,140,240,.18)!important;transition:.2s;height:40px!important}',
    'input[placeholder="keyword"]:focus,input[placeholder="Keyword"]:focus,input.otj-search:focus{background:#fff!important;box-shadow:0 0 0 4px rgba(45,140,240,.26),0 4px 16px rgba(45,140,240,.28)!important}',
    'input[placeholder="keyword"]::placeholder,input[placeholder="Keyword"]::placeholder,input.otj-search::placeholder{color:#7eb3e8!important;font-weight:700!important}',
    'input[placeholder="keyword"],input[placeholder="Keyword"],input.otj-search{border-radius:10px 0 0 10px!important;padding-right:88px!important}',
    /* 搜索按钮与输入框贴合一体化：盖住右缘边框，等高无缝，右侧圆角随框 */
    '.ivu-input-wrapper:has(input[placeholder="keyword"]) i.ivu-icon-search,.ivu-input-wrapper:has(input[placeholder="Keyword"]) i.ivu-icon-search,.ivu-input-wrapper:has(input.otj-search) i.ivu-icon-search,.ivu-input-wrapper:has(input.otj-search) .ivu-input-icon{display:none!important}',
    '.ivu-input-wrapper:has(input.otj-search),.ivu-input-wrapper:has(input[placeholder="keyword"]),.ivu-input-wrapper:has(input[placeholder="Keyword"]){width:300px!important}',
    '.otj-go{position:absolute;right:-2px;top:-2px;bottom:-2px;height:auto;transform:none;background:linear-gradient(135deg,#2d8cf0,#57a3ff);color:#fff;border:none;border-radius:0 10px 10px 0;font-size:13.5px;font-weight:700;padding:0 20px;letter-spacing:4px;text-indent:4px;cursor:pointer;box-shadow:0 2px 8px rgba(45,140,240,.28);z-index:2;transition:.15s;font-family:inherit}',
    '.otj-go:hover{filter:brightness(1.08);box-shadow:0 3px 12px rgba(45,140,240,.4)}',
    '.otj-go:active{filter:brightness(.96)}',
    /* 重置=同色系描边款：与搜索组等高同圆角，首帧生效 */
    '.ivu-card-extra:has(input[placeholder="keyword"]) .ivu-btn-info,.ivu-card-extra:has(input[placeholder="Keyword"]) .ivu-btn-info,.ivu-card-extra:has(input.otj-search) .ivu-btn-info,button.otj-reset{background:#fff!important;border:2px solid #2d8cf0!important;color:#2d8cf0!important;border-radius:10px!important;font-weight:700!important;letter-spacing:2px;height:40px!important;padding:0 18px!important;box-shadow:0 0 0 3px rgba(45,140,240,.12),0 2px 10px rgba(45,140,240,.18)!important;transition:.15s;line-height:1!important}',
    '.ivu-card-extra:has(input[placeholder="keyword"]) .ivu-btn-info i,.ivu-card-extra:has(input.otj-search) .ivu-btn-info i,button.otj-reset i{margin-right:5px!important;font-size:15px!important}',
    '.ivu-card-extra:has(input[placeholder="keyword"]) .ivu-btn-info:hover,.ivu-card-extra:has(input.otj-search) .ivu-btn-info:hover,button.otj-reset:hover{background:#f0f7ff!important;color:#1c5fae!important;box-shadow:0 2px 12px rgba(45,140,240,.3)!important}',
    '.ivu-card-extra:has(input[placeholder="keyword"]) .ivu-btn-info:active,.ivu-card-extra:has(input.otj-search) .ivu-btn-info:active,button.otj-reset:active{background:#e3efff!important}'
  ].join('\n');
  document.head.appendChild(st);

  var isSA = null, tagIdByName = {}, dragEl = null, suppressClick = false;

  function csrf() { var m = document.cookie.match(/(?:^|; )csrftoken=([^;]+)/); return m ? m[1] : ''; }
  function toast(s) { var t = document.createElement('div'); t.className = 'otj-toast'; t.textContent = s; document.body.appendChild(t); setTimeout(function () { t.remove(); }, 1800); }

  function checkSA(cb) {
    if (isSA !== null) { cb(isSA); return; }
    fetch('/api/profile/', { credentials: 'same-origin' }).then(function (r) { return r.json(); }).then(function (j) {
      var d = j.data || {};
      isSA = ((d.user && d.user.admin_type) || d.admin_type) === 'Super Admin'; cb(isSA);
    }).catch(function () { cb(false); });
  }
  function loadTags(cb) {
    fetch('/api/problem/tags', { credentials: 'same-origin' }).then(function (r) { return r.json(); }).then(function (j) {
      tagIdByName = {}; (j.data || []).forEach(function (t) { tagIdByName[t.name] = t.id; }); cb();
    }).catch(function () { cb(); });
  }

  function findBox() {
    var b = document.querySelector('button.tag-btn');
    return b ? b.parentElement : null;
  }

  function apply() {
    if (location.pathname !== '/problem') return;
    /* 搜索框强化 + 占位文案更直白（所有人） */
    [].slice.call(document.querySelectorAll('input[placeholder="keyword"],input[placeholder="Keyword"],input.otj-search')).forEach(function (el) {
      el.classList.add('otj-search');
      var w = el.closest('.ivu-input-wrapper');
      if (w) {
        w.classList.add('otj-search-wrap');
        var icon = w.querySelector('i.ivu-icon-search') || w.querySelector('.ivu-input-icon');
        if (icon) {
          icon.style.setProperty('display', 'none', 'important');
          if (!w.querySelector('.otj-go')) {
            var b = document.createElement('button');
            b.className = 'otj-go'; b.type = 'button'; b.textContent = '搜索';
            b.onclick = function (e) { e.preventDefault(); e.stopPropagation(); icon.click(); };
            w.appendChild(b);
          }
        }
      }
      if (el.placeholder !== '🔍 搜索题号 / 题目名') el.placeholder = '🔍 搜索题号 / 题目名';
    });
    /* 重置按钮描边化 */
    [].slice.call(document.querySelectorAll('button')).forEach(function (b) {
      if (b.textContent.indexOf('重置') >= 0 && b.closest('.ivu-card')) b.classList.add('otj-reset');
    });
    if (document.getElementById('oj-cr')) return; /* 代码雨接管中 */
    var box = findBox(); if (!box) return;
    checkSA(function (sa) {
      if (!sa) return;
      if (!box.querySelector('.otj-hint')) {
        var h = document.createElement('div'); h.className = 'otj-hint';
        h.textContent = '⠿ 按住标签拖动排序，松手自动保存（仅超管可见）';
        box.insertBefore(h, box.firstChild);
      }
      [].slice.call(box.querySelectorAll('button.tag-btn')).forEach(function (b) {
        if (b.dataset.otj) return;
        b.dataset.otj = '1'; b.draggable = true; b.classList.add('otj-btn');
        b.addEventListener('dragstart', function (e) {
          dragEl = b; b.classList.add('otj-drag');
          e.dataTransfer.effectAllowed = 'move';
          try { e.dataTransfer.setData('text/plain', b.textContent.trim()); } catch (x) {}
        });
        b.addEventListener('dragend', function () {
          b.classList.remove('otj-drag'); clearMarks(); dragEl = null;
          suppressClick = true; setTimeout(function () { suppressClick = false; }, 150);
        });
        b.addEventListener('click', function (e) { if (suppressClick) { e.stopImmediatePropagation(); e.preventDefault(); } }, true);
        b.addEventListener('dragover', function (e) {
          e.preventDefault(); if (!dragEl || dragEl === b) return;
          var r = b.getBoundingClientRect();
          var after = (e.clientX - r.left) > r.width / 2;
          clearMarks(); b.classList.add(after ? 'otj-after' : 'otj-before');
        });
        b.addEventListener('drop', function (e) {
          e.preventDefault(); e.stopPropagation();
          if (!dragEl || dragEl === b) return;
          var after = b.classList.contains('otj-after');
          var names = [].slice.call(box.querySelectorAll('button.tag-btn')).map(function (x) { return x.textContent.trim(); });
          var dragged = dragEl.textContent.trim();
          names = names.filter(function (n) { return n !== dragged; });
          var ti = names.indexOf(b.textContent.trim());
          if (ti < 0) ti = names.length;
          names.splice(after ? ti + 1 : ti, 0, dragged);
          var ids = names.map(function (n) { return tagIdByName[n]; }).filter(function (x) { return typeof x === 'number'; });
          if (ids.length !== names.length) { loadTags(function () { save(ids, names); }); } else { save(ids, names); }
        });
      });
      if (!boxBound) { boxBound = true; box.addEventListener('dragover', function (e) { e.preventDefault(); }); } /* 容器允许落点，只绑一次 */
    });
  }

  function clearMarks() {
    [].slice.call(document.querySelectorAll('.otj-before,.otj-after')).forEach(function (x) { x.classList.remove('otj-before', 'otj-after'); });
  }
  function save(ids) {
    fetch('/api/problem/tags/order', {
      method: 'PUT', credentials: 'same-origin',
      headers: { 'X-CSRFToken': csrf(), 'Content-Type': 'application/json' },
      body: JSON.stringify({ ids: ids })
    }).then(function (r) { return r.json(); }).then(function (j) {
      if (j.error) { toast('保存失败：' + (j.data || j.error)); return; }
      toast('标签顺序已保存');
      setTimeout(function () { location.reload(); }, 700);
    }).catch(function () { toast('保存失败（网络）'); });
  }

  var timer = null, lastRun = 0, boxBound = false;
  function schedule() {
    clearTimeout(timer);
    var wait = Math.max(0, 1200 - (Date.now() - lastRun)); /* 变更风暴下也保证 ≤1.2s 必执行 */
    timer = setTimeout(function () { lastRun = Date.now(); apply(); }, wait);
  }
  new MutationObserver(function (muts) {
    for (var i = 0; i < muts.length; i++) {
      var t = muts[i].target;
      if (t && t.nodeType === 1 && t.closest && t.closest('.otj-hint')) continue;
      schedule(); return;
    }
  }).observe(document.body, { childList: true, subtree: true });
  setInterval(schedule, 2500); /* 安全网 */
  window.addEventListener('popstate', schedule);
  var op = history.pushState; history.pushState = function () { op.apply(this, arguments); schedule(); };
  loadTags(function () { schedule(); });
})();
