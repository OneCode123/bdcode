/* ===== 公告管理（仅超级管理员）：列表「删除此公告」+ 详情页富文本编辑 ===== */
(function () {
  if (window.__OJ_ANN_ADMIN_LOADED__) return;
  window.__OJ_ANN_ADMIN_LOADED__ = true;

  var isSuper = null, map = null, mapAt = 0, MAP_TTL = 10000, lastRefetch = 0;

  function csrfToken() {
    var m = document.cookie.match(/(?:^|;\s*)csrftoken=([^;]+)/);
    return m ? decodeURIComponent(m[1]) : '';
  }

  function api(url, opt) {
    opt = opt || {};
    opt.credentials = 'same-origin';
    var h = { 'Accept': 'application/json', 'X-CSRFToken': csrfToken() };
    if (opt.body && !opt.raw) h['Content-Type'] = 'application/json';
    opt.headers = Object.assign(h, opt.headers || {});
    return fetch(url, opt).then(function (r) {
      return r.text().then(function (t) {
        var j = {};
        try { j = JSON.parse(t); } catch (e) {}
        return { status: r.status, json: j };
      });
    });
  }

  function checkSuper() {
    if (isSuper !== null) return Promise.resolve(isSuper);
    return api('/api/admin/announcement/?limit=1').then(function (res) {
      isSuper = !!(res.json && res.json.error === null);
      return isSuper;
    }).catch(function () { isSuper = false; return false; });
  }

  function invalidate() { map = null; mapAt = 0; }

  function loadMap(force) {
    if (!force && map && (Date.now() - mapAt) < MAP_TTL) return Promise.resolve(map);
    var acc = [], offset = 0, total = null;
    function step() {
      return api('/api/announcement/?limit=250&offset=' + offset).then(function (res) {
        var d = (res.json && res.json.data) || {};
        var rs = d.results || [];
        total = d.total || 0;
        acc = acc.concat(rs);
        offset += 250;
        if (rs.length && acc.length < total && offset < 5000) return step();
        var m = {};
        acc.forEach(function (a) {
          if (!m[a.title]) m[a.title] = [];
          m[a.title].push({ id: a.id, title: a.title, content: a.content || '', visible: a.visible !== false });
        });
        map = m; mapAt = Date.now();
        return m;
      }).catch(function () { return map || {}; });
    }
    return step();
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function findListRows() {
    return [].slice.call(document.querySelectorAll('li')).filter(function (li) {
      return li.querySelector('a.entry') && li.querySelector('.date');
    });
  }

  function clickRefresh() {
    var b = [].slice.call(document.querySelectorAll('button'))
      .filter(function (e) { return (e.innerText || '').trim() === '刷新'; });
    if (b.length) { b[0].click(); return true; }
    return false;
  }

  /* ---------------- 样式 ---------------- */
  function injectStyle() {
    if (document.getElementById('oj-ann-admin-style')) return;
    var st = document.createElement('style');
    st.id = 'oj-ann-admin-style';
    st.textContent =
      '.ojsa-del{margin-left:14px;padding:2px 10px;font-size:12px;line-height:1.6;border:1px solid #ed4014;' +
      'color:#ed4014;background:transparent;border-radius:4px;cursor:pointer;vertical-align:middle;font-weight:700}' +
      '.ojsa-del:hover{background:#ed4014;color:#fff}' +
      '.ojsa-edit{margin-left:12px;padding:4px 14px;font-size:14px;border:1px solid #2d8cf0;color:#fff;' +
      'background:#2d8cf0;border-radius:4px;cursor:pointer;font-weight:700}' +
      '.ojsa-edit:hover{background:#57a3f3;border-color:#57a3f3}' +
      /* 弹窗骨架 */
      '.ojsa-mask{position:fixed;top:0;left:0;right:0;bottom:0;background:rgba(0,0,0,.45);z-index:10002;' +
      'display:flex;align-items:flex-start;justify-content:center;padding:40px 12px;font-weight:400}' +
      '.ojsa-modal{width:1080px;max-width:96vw;max-height:92vh;overflow:auto;background:#fff;border-radius:6px;' +
      'box-shadow:0 12px 48px rgba(0,0,0,.28);padding:26px 30px 22px;color:#1f2733;box-sizing:border-box}' +
      '.ojsa-hd{display:flex;align-items:center;justify-content:space-between;margin-bottom:18px}' +
      '.ojsa-hd h3{margin:0;font-size:20px;font-weight:700;color:#1f2733}' +
      '.ojsa-x{border:none;background:none;font-size:22px;line-height:1;color:#999;cursor:pointer;padding:0 4px}' +
      '.ojsa-x:hover{color:#333}' +
      '.ojsa-lb{display:block;font-size:14px;color:#555;margin:16px 0 8px}' +
      '.ojsa-req{color:#f56c6c;margin-right:4px}' +
      '.ojsa-in{width:100%;box-sizing:border-box;border:1px solid #dcdfe6;border-radius:4px;padding:10px 12px;' +
      'font-size:15px;color:#1f2733;background:#fff;font-weight:400}' +
      '.ojsa-in:focus{border-color:#409eff;outline:none}' +
      /* 工具栏 */
      '.ojsa-tb{border:1px solid #dcdfe6;border-bottom:none;border-radius:4px 4px 0 0;background:#fff;' +
      'padding:8px 10px;display:flex;flex-wrap:wrap;align-items:center;gap:2px}' +
      '.ojsa-tb .sep{width:1px;height:20px;background:#e4e7ed;margin:0 8px}' +
      '.ojsa-tb button{min-width:30px;height:30px;border:none;background:transparent;border-radius:4px;' +
      'cursor:pointer;color:#565656;font-size:15px;line-height:1;padding:0 6px;font-weight:400}' +
      '.ojsa-tb button:hover{background:#f0f2f5;color:#1f2733}' +
      '.ojsa-tb button.on{background:#e8f2ff;color:#2d8cf0}' +
      '.ojsa-tb select{height:28px;border:1px solid #dcdfe6;border-radius:4px;color:#565656;background:#fff;font-size:13px}' +
      /* 编辑区 */
      '.ojsa-ed{border:1px solid #dcdfe6;border-radius:0 0 4px 4px;min-height:380px;max-height:52vh;overflow:auto;' +
      'padding:16px 18px;font-size:15px;line-height:1.8;color:#1f2733;background:#fff;box-sizing:border-box}' +
      '.ojsa-ed:focus{outline:none}' +
      '.ojsa-ed img{max-width:100%}' +
      '.ojsa-ed table{border-collapse:collapse}' +
      '.ojsa-ed table td,.ojsa-ed table th{border:1px solid #dcdfe6;padding:6px 10px}' +
      '.ojsa-ed blockquote{border-left:3px solid #dcdfe6;margin:8px 0;padding:4px 12px;color:#666}' +
      '.ojsa-ed pre{background:#f5f7fa;padding:10px 12px;border-radius:4px;overflow:auto;font-family:Menlo,Consolas,monospace}' +
      'textarea.ojsa-src{width:100%;box-sizing:border-box;min-height:380px;max-height:52vh;border:1px solid #dcdfe6;' +
      'border-radius:0 0 4px 4px;padding:14px 16px;font-family:Menlo,Consolas,monospace;font-size:13px;' +
      'line-height:1.7;color:#1f2733;font-weight:400;resize:vertical}' +
      '.ojsa-foot{display:flex;align-items:center;justify-content:space-between;margin-top:18px}' +
      '.ojsa-sw{display:flex;align-items:center;gap:8px;font-size:14px;color:#555}' +
      '.ojsa-btns button{padding:9px 22px;font-size:14px;border-radius:4px;cursor:pointer;border:1px solid #dcdfe2;' +
      'background:#fff;color:#606266;margin-left:10px;font-weight:400}' +
      '.ojsa-btns button.primary{background:#409eff;border-color:#409eff;color:#fff}' +
      '.ojsa-btns button.primary:hover{background:#66b1ff}' +
      /* 小弹层 */
      '.ojsa-pop{position:absolute;z-index:10003;background:#fff;border:1px solid #dcdfe6;border-radius:6px;' +
      'box-shadow:0 6px 24px rgba(0,0,0,.18);padding:14px;font-size:14px;color:#1f2733}' +
      '.ojsa-pop .r{display:flex;align-items:center;gap:8px;margin:6px 0}' +
      '.ojsa-pop input[type=text]{border:1px solid #dcdfe6;border-radius:4px;padding:6px 8px;width:260px;font-size:14px}' +
      '.ojsa-pop input[type=number]{width:64px;border:1px solid #dcdfe6;border-radius:4px;padding:5px 6px}' +
      '.ojsa-pop .ok{margin-top:8px;padding:6px 16px;border:none;border-radius:4px;background:#409eff;color:#fff;cursor:pointer}' +
      '.ojsa-tip{font-size:12px;color:#909399;margin-top:8px}' +
      /* 富文本区域排版：不再用 !important 硬压字重（会破坏 Chrome 的 bold 状态判定）。
         全局"加黑加粗"规则已在 theme.js 中通过 :not(.ojsa-modal *) 排除弹窗子树。 */
      '.ojsa-ed a{color:#2d8cf0;text-decoration:underline}' +
      '.ojsa-ed a:hover{color:#57a3f3}';
    document.head.appendChild(st);
  }

  /* ---------------- 列表页：删除按钮 ---------------- */
  function enhanceList(m) {
    var miss = false;
    findListRows().forEach(function (li) {
      var titleEl = li.querySelector('.title');
      if (!titleEl || li.querySelector('.ojsa-del')) return;
      var title = (titleEl.innerText || '').replace(/\s+/g, ' ').trim();
      var arr = m[title];
      if (!arr || arr.length !== 1) { miss = true; return; }   // 标题重复或缓存过旧
      var id = arr[0].id;
      var btn = document.createElement('button');
      btn.className = 'ojsa-del';
      btn.type = 'button';
      btn.innerText = '删除此公告';
      btn.setAttribute('data-ann-id', id);
      btn.addEventListener('click', function (ev) {
        ev.preventDefault(); ev.stopPropagation();
        doDelete(id, title);
      });
      titleEl.insertAdjacentElement('afterend', btn);
    });
    return miss;
  }

  function doDelete(id, title) {
    if (!window.confirm('确定删除公告「' + title + '」吗？\n删除后不可恢复。')) return;
    api('/api/admin/announcement/?id=' + encodeURIComponent(id), { method: 'DELETE' }).then(function (res) {
      if (res.json && res.json.error === null) {
        invalidate();
        if (!clickRefresh()) setTimeout(function () { location.reload(); }, 400);
      } else {
        window.alert('删除失败：' + ((res.json && res.json.error) || ('HTTP ' + res.status)));
      }
    }).catch(function (e) { window.alert('删除失败：' + e); });
  }

  /* ---------------- 详情页：编辑按钮 ---------------- */
  function enhanceDetail(m) {
    var card = document.querySelector('.announcement.ivu-card');
    if (!card) return false;
    var extra = card.querySelector('.panel-extra');
    if (!extra || extra.querySelector('.ojsa-edit')) return false;
    var tEl = card.querySelector('.panel-title');
    if (!tEl) return false;
    var title = (tEl.innerText || '').replace(/\s+/g, ' ').trim();
    var arr = m[title];
    if (!arr || arr.length !== 1) return true;   // 缓存可能过旧，需要刷新后重试
    var ann = arr[0];
    var btn = document.createElement('button');
    btn.className = 'ojsa-edit';
    btn.type = 'button';
    btn.innerText = '编辑公告';
    btn.addEventListener('click', function (ev) {
      ev.preventDefault();
      ev.stopPropagation();
      openEditor(ann);
    });
    extra.appendChild(btn);
    return false;
  }

  /* ---------------- 富文本编辑器（对齐后台 Simditor 功能） ---------------- */
  var savedRange = null;

  function saveSel(ed) {
    var s = window.getSelection();
    if (s && s.rangeCount && ed.contains(s.anchorNode)) savedRange = s.getRangeAt(0).cloneRange();
  }
  function restoreSel(ed) {
    ed.focus();
    if (savedRange) {
      var s = window.getSelection();
      s.removeAllRanges();
      s.addRange(savedRange);
    }
  }
  function exec(ed, cmd, val) {
    restoreSel(ed);
    try { document.execCommand(cmd, false, val === undefined ? null : val); } catch (e) {}
    saveSel(ed);
  }

  function pop(anchor, html, onMount) {
    var pop = document.createElement('div');
    pop.className = 'ojsa-pop';
    pop.innerHTML = html;
    document.body.appendChild(pop);
    var r = anchor.getBoundingClientRect();
    pop.style.left = Math.min(r.left, window.innerWidth - 320) + 'px';
    pop.style.top = (r.bottom + window.scrollY + 6) + 'px';
    function close() {
      pop.remove();
      document.removeEventListener('mousedown', out, true);
    }
    function out(e) { if (!pop.contains(e.target) && e.target !== anchor) close(); }
    document.addEventListener('mousedown', out, true);
    if (onMount) onMount(pop, close);
    return close;
  }

  function openEditor(ann) {
    loadMap(true).then(function (m) {
      var cur = (m[ann.title] && m[ann.title][0]) || ann;

      var mask = document.createElement('div');
      mask.className = 'ojsa-mask';
      mask.innerHTML =
        '<div class="ojsa-modal">' +
          '<div class="ojsa-hd"><h3>编辑公告 ' +
          '<span style="font-size:13px;color:#909399;font-weight:400">ID #' + esc(cur.id) + '</span></h3>' +
          '<button class="ojsa-x" type="button" title="关闭">&times;</button></div>' +

          '<label class="ojsa-lb"><span class="ojsa-req">*</span>标题</label>' +
          '<input class="ojsa-in" id="ojsa-title" maxlength="64" value="' + esc(cur.title) + '">' +

          '<label class="ojsa-lb"><span class="ojsa-req">*</span>内容</label>' +
          '<div class="ojsa-tb" id="ojsa-tb"></div>' +
          '<div class="ojsa-ed" id="ojsa-ed" contenteditable="true"></div>' +
          '<textarea class="ojsa-src" id="ojsa-src" style="display:none"></textarea>' +

          '<div class="ojsa-foot">' +
            '<label class="ojsa-sw"><input type="checkbox" id="ojsa-visible" ' + (cur.visible ? 'checked' : '') + '> 是否可见</label>' +
            '<div class="ojsa-btns"><button type="button" id="ojsa-cancel">取消</button>' +
            '<button type="button" class="primary" id="ojsa-save">保存</button></div>' +
          '</div>' +
          '<div class="ojsa-tip" id="ojsa-tip">工具栏与后台「Edit Announcement」一致；M↓ 可切换 HTML 源码直接编辑。</div>' +
        '</div>';
      document.body.appendChild(mask);

      var ed = mask.querySelector('#ojsa-ed');
      var src = mask.querySelector('#ojsa-src');
      var tb = mask.querySelector('#ojsa-tb');
      ed.innerHTML = cur.content || '';

      try { document.execCommand('styleWithCSS', false, false); } catch (e) {}
      try { document.execCommand('enableObjectResizing', false, true); } catch (e) {}

      ed.addEventListener('keyup', function () { saveSel(ed); });
      ed.addEventListener('mouseup', function () { saveSel(ed); });

      /* ---- 工具栏定义（与后台同序） ---- */
      var groups = [
        [
          { sel: true, title: '标题/正文',
            opts: [['p', '正文'], ['h1', 'H1'], ['h2', 'H2'], ['h3', 'H3'], ['h4', 'H4'], ['h5', 'H5'], ['h6', 'H6']],
            on: function (v, ed2) { exec(ed2, 'formatBlock', '<' + v + '>'); } },
          { i: 'B', b: 'bold', title: '加粗', style: 'font-weight:700' },
          { i: 'I', b: 'italic', title: '斜体', style: 'font-style:italic' },
          { i: 'U', b: 'underline', title: '下划线', style: 'text-decoration:underline' },
          { i: 'A', b: '_link', title: '超链接' },
          { i: 'A', b: '_color', title: '文字颜色', style: 'border-bottom:3px solid #f00' }
        ],
        [
          { i: '1.', b: 'insertOrderedList', title: '有序列表' },
          { i: '•', b: 'insertUnorderedList', title: '无序列表' }
        ],
        [
          { i: '❝', b: '_quote', title: '引用' },
          { i: '</>', b: '_code', title: '代码块' },
          { i: '🔗', b: '_link', title: '插入链接' },
          { i: '▦', b: '_table', title: '插入表格' },
          { i: '🖼', b: '_image', title: '插入图片' },
          { i: '⬆', b: '_upload', title: '上传文件' },
          { i: '—', b: 'insertHorizontalRule', title: '分割线' }
        ],
        [
          { i: '⇥', b: 'indent', title: '增加缩进' },
          { i: '⇤', b: 'outdent', title: '减少缩进' }
        ],
        [
          { i: '⯇', b: 'justifyLeft', title: '左对齐' },
          { i: '☰', b: 'justifyCenter', title: '居中' },
          { i: '⯈', b: 'justifyRight', title: '右对齐' }
        ],
        [
          { i: '↺', b: 'undo', title: '撤销' },
          { i: '↻', b: 'redo', title: '重做' },
          { i: '⌫', b: 'removeFormat', title: '清除格式' }
        ],
        [
          { i: 'M↓', b: '_source', title: 'HTML 源码', id: 'ojsa-srcbtn' }
        ]
      ];

      var sourceMode = false;

      groups.forEach(function (g, gi) {
        if (gi) { var sp = document.createElement('span'); sp.className = 'sep'; tb.appendChild(sp); }
        g.forEach(function (b) {
          if (b.sel) {
            var s = document.createElement('select');
            s.title = b.title;
            s.innerHTML = b.opts.map(function (o) { return '<option value="' + o[0] + '">' + o[1] + '</option>'; }).join('');
            s.addEventListener('change', function () { syncFromEd(); b.on(s.value, ed); s.selectedIndex = 0; });
            tb.appendChild(s);
            return;
          }
          var btn = document.createElement('button');
          btn.type = 'button';
          btn.title = b.title;
          btn.innerHTML = b.i;
          if (b.style) btn.setAttribute('style', b.style);
          if (b.id) btn.id = b.id;
          btn.addEventListener('mousedown', function (e) { e.preventDefault(); saveSel(ed); });
          btn.addEventListener('click', function (e) { e.preventDefault(); onBtn(b, btn); });
          tb.appendChild(btn);
        });
      });

      function syncFromEd() { if (!sourceMode) return; ed.innerHTML = src.value; }

      function onBtn(b, btn) {
        if (!sourceMode) saveSel(ed);
        if (b.b && b.b.charAt(0) !== '_') { exec(ed, b.b); return; }
        switch (b.b) {
          case '_link':
            pop(btn, '<div>插入超链接</div><div class="r"><input type="text" id="lp-u" placeholder="http:// 或 /public/upload/xxx.pdf"></div>' +
                     '<div class="r"><input type="text" id="lp-t" placeholder="链接文字（留空则用地址）"></div>' +
                     '<button class="ok" id="lp-ok">确定</button>',
              function (p, close) {
                p.querySelector('#lp-ok').onclick = function () {
                  var u = p.querySelector('#lp-u').value.trim(), t = p.querySelector('#lp-t').value.trim() || u;
                  if (!u) return;
                  syncFromEd();
                  exec(ed, 'insertHTML', '<a target="_blank" href="' + u.replace(/"/g, '&quot;') + '">' + t + '</a>');
                  close();
                };
              });
            break;
          case '_color':
            pop(btn, '<div>文字颜色</div><div class="r"><input type="color" id="cp-c" value="#e6a23c" style="width:52px;height:32px"></div>' +
                     '<button class="ok" id="cp-ok">应用</button>',
              function (p, close) {
                p.querySelector('#cp-ok').onclick = function () {
                  syncFromEd();
                  exec(ed, 'foreColor', p.querySelector('#cp-c').value);
                  close();
                };
              });
            break;
          case '_quote': syncFromEd(); exec(ed, 'formatBlock', '<blockquote>'); break;
          case '_code':
            var selTxt = (window.getSelection() || {}).toString ? String(window.getSelection()) : '';
            syncFromEd();
            exec(ed, 'insertHTML', '<pre>' + (selTxt ? selTxt.replace(/&/g, '&amp;').replace(/</g, '&lt;') : 'code here') + '</pre>');
            break;
          case '_table':
            pop(btn, '<div>插入表格</div><div class="r">行 <input type="number" id="tb-r" value="3" min="1" max="20"></div>' +
                     '<div class="r">列 <input type="number" id="tb-c" value="3" min="1" max="12"></div>' +
                     '<button class="ok" id="tb-ok">插入</button>',
              function (p, close) {
                p.querySelector('#tb-ok').onclick = function () {
                  var r = Math.max(1, +p.querySelector('#tb-r').value || 1);
                  var c = Math.max(1, +p.querySelector('#tb-c').value || 1);
                  var h = '<table>';
                  for (var i = 0; i < r; i++) {
                    h += '<tr>';
                    for (var j = 0; j < c; j++) h += i === 0 ? '<th>标题</th>' : '<td>&nbsp;</td>';
                    h += '</tr>';
                  }
                  syncFromEd();
                  exec(ed, 'insertHTML', h + '</table><p><br></p>');
                  close();
                };
              });
            break;
          case '_image':
            pop(btn, '<div>插入图片</div><div class="r"><input type="text" id="im-u" placeholder="图片地址 /public/upload/xxx.png"></div>' +
                     '<div class="r"><input type="file" id="im-f" accept="image/*"></div>' +
                     '<button class="ok" id="im-ok">插入</button><div class="ojsa-tip" id="im-tip"></div>',
              function (p, close) {
                var up = p.querySelector('#im-f'), tip = p.querySelector('#im-tip');
                up.onchange = function () {
                  if (!up.files || !up.files[0]) return;
                  tip.innerText = '上传中…';
                  var fd = new FormData();
                  fd.append('image', up.files[0]);
                  fetch('/api/admin/upload_image/', { method: 'POST', credentials: 'same-origin', body: fd })
                    .then(function (r) { return r.json(); })
                    .then(function (j) {
                      if (j.success) { p.querySelector('#im-u').value = j.file_path; tip.innerText = '上传成功'; }
                      else tip.innerText = '上传失败：' + (j.msg || '');
                    })
                    .catch(function (e) { tip.innerText = '上传失败：' + e; });
                };
                p.querySelector('#im-ok').onclick = function () {
                  var u = p.querySelector('#im-u').value.trim();
                  if (!u) return;
                  syncFromEd();
                  exec(ed, 'insertHTML', '<img src="' + u.replace(/"/g, '&quot;') + '">');
                  close();
                };
              });
            break;
          case '_upload':
            var fi = document.createElement('input');
            fi.type = 'file';
            fi.onchange = function () {
              if (!fi.files || !fi.files[0]) return;
              var f = fi.files[0];
              setTip('正在上传 ' + f.name + ' …');
              var fd = new FormData();
              fd.append('file', f);
              fetch('/api/admin/upload_file/', { method: 'POST', credentials: 'same-origin', body: fd })
                .then(function (r) { return r.json(); })
                .then(function (j) {
                  if (j.success) {
                    syncFromEd();
                    exec(ed, 'insertHTML', '<p><a target="_blank" href="' + j.file_path + '">' + f.name + '</a></p>');
                    setTip('上传成功，已插入链接');
                  } else setTip('上传失败：' + (j.msg || ''));
                })
                .catch(function (e) { setTip('上传失败：' + e); });
            };
            fi.click();
            break;
          case '_source':
            sourceMode = !sourceMode;
            btn.classList.toggle('on', sourceMode);
            if (sourceMode) { src.value = ed.innerHTML; ed.style.display = 'none'; src.style.display = ''; }
            else { ed.innerHTML = src.value; src.style.display = 'none'; ed.style.display = ''; }
            break;
        }
      }

      function setTip(t) { mask.querySelector('#ojsa-tip').innerText = t; }

      mask.querySelector('#ojsa-x') ;
      mask.querySelector('.ojsa-x').onclick = function () { mask.remove(); };
      mask.querySelector('#ojsa-cancel').onclick = function () { mask.remove(); };
      mask.addEventListener('mousedown', function (e) { if (e.target === mask) mask.remove(); });

      mask.querySelector('#ojsa-save').onclick = function () {
        syncFromEd();
        var body = {
          id: cur.id,
          title: mask.querySelector('#ojsa-title').value.trim(),
          content: sourceMode ? src.value : ed.innerHTML,
          visible: mask.querySelector('#ojsa-visible').checked
        };
        if (!body.title) { window.alert('标题不能为空'); return; }
        var sb = mask.querySelector('#ojsa-save');
        sb.disabled = true; sb.innerText = '保存中…';
        api('/api/admin/announcement/', { method: 'PUT', body: JSON.stringify(body) }).then(function (res) {
          sb.disabled = false; sb.innerText = '保存';
          if (res.json && res.json.error === null) {
            invalidate();
            mask.remove();
            if (!clickRefresh()) location.reload();
          } else {
            window.alert('保存失败：' + ((res.json && res.json.error) || ('HTTP ' + res.status)));
          }
        }).catch(function (e) { sb.disabled = false; sb.innerText = '保存'; window.alert('保存失败：' + e); });
      };

      ed.focus();
    });
  }

  /* ---------------- 挂载 ---------------- */
  var pending = false;
  function apply(m, allowRefetch) {
    var miss = false;
    try { if (enhanceList(m)) miss = true; } catch (e) {}
    try { if (enhanceDetail(m)) miss = true; } catch (e) {}
    // 页面上有公告但缓存里查不到 -> 多半是新建/改名后缓存过旧，强制刷新一次（节流 4s）
    if (miss && allowRefetch && (Date.now() - lastRefetch) > 4000) {
      lastRefetch = Date.now();
      invalidate();
      loadMap(true).then(function (m2) {
        try { enhanceList(m2); } catch (e) {}
        try { enhanceDetail(m2); } catch (e) {}
      }).catch(function () {});
    }
  }
  function run() {
    try {
      checkSuper().then(function (ok) {
        if (!ok) return;
        injectStyle();
        loadMap(false).then(function (m) { apply(m, true); }).catch(function () {});
      }).catch(function () {});
    } catch (e) {}
  }
  function schedule() {
    if (pending) return;
    pending = true;
    setTimeout(function () { pending = false; run(); }, 250);
  }
  function boot() {
    try {
      run();
      new MutationObserver(schedule).observe(document.body, { childList: true, subtree: true });
      setInterval(run, 1500);
      setInterval(invalidate, 60000);
    } catch (e) {}
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
