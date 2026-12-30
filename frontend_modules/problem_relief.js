/* ===== 问题页轻浮雕皮肤：仅 /problem 生效，纯 CSS 零功能改动 ===== */
(function () {
  if (window.__OJ_RELIEF_LOADED__) return;
  window.__OJ_RELIEF_LOADED__ = true;
  var CLS = "oj-relief";

  var css = [
    "body." + CLS + "{background:#eef1f7!important}",
    "body." + CLS + " .content{background:transparent}",
    /* 主卡 & 标签侧卡 */
    "body." + CLS + " .ivu-card{background:#e8ecf3!important;border:none!important;border-radius:22px!important;box-shadow:7px 7px 14px #c8cfdd,-7px -7px 14px #fff!important}",
    "body." + CLS + " .ivu-card-head{border-bottom:1px dashed #d4dbe8!important}",
    /* 工具栏控件 */
    "body." + CLS + " .panel-extra .ivu-dropdown-rel{background:#e8ecf3;border-radius:16px;height:48px;padding:0 18px;display:flex;align-items:center;gap:6px;line-height:1;box-shadow:3px 3px 6px #d7deea,-3px -3px 6px #fff;font-weight:700;color:#5a6b82;font-size:13.5px}",
    "body." + CLS + " .ivu-switch{background:#e8ecf3;border:none;box-shadow:inset 3px 3px 6px #c8cfdd,inset -3px -3px 6px #fff}",
    "body." + CLS + " .ivu-switch:after{background:#b6c2d6;box-shadow:none}",
    "body." + CLS + " .ivu-switch-checked{background:#e8ecf3!important;box-shadow:inset 3px 3px 6px #c8cfdd,inset -3px -3px 6px #fff!important}",
    "body." + CLS + " .ivu-switch-checked:after{background:#2d8cf0;box-shadow:0 2px 5px rgba(45,140,240,.5)}",
    /* 搜索组：浮雕托盘 + 凹槽输入（覆盖 tag_order 蓝框款） */
    "body." + CLS + " .ivu-input-wrapper:has(input[placeholder='keyword'],input[placeholder='Keyword'],input.otj-search){background:#e8ecf3!important;border-radius:17px!important;padding:5px!important;box-shadow:6px 6px 12px #c8cfdd,-6px -6px 12px #fff!important;width:auto!important;height:48px!important;display:inline-flex!important;align-items:center;box-sizing:border-box}",
    "body." + CLS + " input.otj-search,body." + CLS + " input[placeholder='keyword'],body." + CLS + " input[placeholder='Keyword']{background:#e8ecf3!important;border:none!important;border-radius:11px!important;box-shadow:inset 3px 3px 6px #cdd4e2,inset -3px -3px 6px #fff!important;color:#1c5fae!important;height:38px!important;padding-right:86px!important}",
    "body." + CLS + " input.otj-search:focus{box-shadow:inset 3px 3px 7px #cdd4e2,inset -3px -3px 7px #fff,inset 0 0 0 2px rgba(45,140,240,.35)!important}",
    "body." + CLS + " .otj-go{border-radius:11px!important;top:5px;bottom:5px;right:5px;height:auto!important}",
    "body." + CLS + " button.otj-reset,body." + CLS + " .ivu-card-extra .ivu-btn-info{background:#e8ecf3!important;border:none!important;color:#5a6b82!important;border-radius:16px!important;height:48px!important;padding:0 18px!important;font-weight:700!important;font-size:13.5px!important;letter-spacing:1px!important;box-shadow:3px 3px 6px #d7deea,-3px -3px 6px #fff!important;display:inline-flex!important;align-items:center;gap:5px}",
    "body." + CLS + " button.otj-reset:hover,body." + CLS + " .ivu-card-extra .ivu-btn-info:hover{color:#2d8cf0!important}",
    /* 表格：布局零改动，仅换质感（保留原行高/分隔线） */
    "body." + CLS + " .ivu-table-wrapper{border:none!important;background:transparent!important}",
    "body." + CLS + " .ivu-table{background:transparent!important}",
    "body." + CLS + " .ivu-table::before,body." + CLS + " .ivu-table::after{display:none!important}",
    "body." + CLS + " .ivu-table td{border-bottom:1px solid #dde3ee!important;background:#e8ecf3!important}",
    "body." + CLS + " .ivu-table th{border:none!important;background:#e8ecf3!important}",
    "body." + CLS + " .ivu-table td::before{background:#dde3ee!important}",
    "body." + CLS + " .ivu-table .ivu-table-row:last-child td{border-bottom:none!important}",
    "body." + CLS + " .ivu-table .ivu-table-row:hover td,body." + CLS + " .ivu-table .ivu-table-row-hover td{background:#edf1f8!important}",
    "body." + CLS + " .ivu-table-header th{box-shadow:inset 2px 2px 5px #d4dbe8,inset -2px -2px 5px #fff}",
    "body." + CLS + " .ivu-table-header .ivu-table-cell{color:#8a94a6!important;font-weight:700;font-size:12.5px}",
    /* 固定列阴影月牙 & 固定层背景 */
    "body." + CLS + " .ivu-table-fixed-shadow{background:none!important;box-shadow:none!important}",
    "body." + CLS + " .ivu-table-fixed{background:transparent!important}",
    "body." + CLS + " .ivu-table-fixed-body{background:transparent!important}",
    /* 难度下拉按钮（不在 panel-extra 内的兜底选择器） */
    "body." + CLS + " .ivu-card-head .ivu-dropdown .ivu-dropdown-rel,body." + CLS + " .ivu-card-head .ivu-btn-text{background:#e8ecf3!important;border-radius:16px!important;height:48px!important;padding:0 18px!important;display:flex!important;align-items:center;gap:6px;line-height:1;box-shadow:3px 3px 6px #d7deea,-3px -3px 6px #fff!important;font-weight:700!important;color:#5a6b82!important;border:none!important;font-size:13.5px}",
    /* 难度徽章=凹槽胶囊 */
    /* 表格内标签列：通用凹槽胶囊（放在彩色规则前，不覆盖难度色字） */
    "body." + CLS + " .ivu-table .ivu-tag{background:#e8ecf3!important;border:none!important;border-radius:99px!important;box-shadow:inset 2px 2px 4px #c8cfdd,inset -2px -2px 4px #fff!important;line-height:1.5}",
    "body." + CLS + " .ivu-table .ivu-tag span{color:#5a6b82!important;font-weight:700}",
    "body." + CLS + " .ivu-table .ivu-tag-green,body." + CLS + " .ivu-table .ivu-tag-orange,body." + CLS + " .ivu-table .ivu-tag-yellow,body." + CLS + " .ivu-table .ivu-tag-red,body." + CLS + " .ivu-table .ivu-tag-blue{background:#e8ecf3!important;border:none!important;border-radius:99px!important;box-shadow:inset 2px 2px 4px #c8cfdd,inset -2px -2px 4px #fff!important;padding:3px 13px!important;line-height:1.5}",
    "body." + CLS + " .ivu-table .ivu-tag-green span{color:#2aa14f!important;font-weight:800}",
    "body." + CLS + " .ivu-table .ivu-tag-orange span,body." + CLS + " .ivu-table .ivu-tag-yellow span{color:#b25000!important;font-weight:800}",
    "body." + CLS + " .ivu-table .ivu-tag-red span{color:#c62828!important;font-weight:800}",
    "body." + CLS + " .ivu-table .ivu-tag-blue span{color:#1c5fae!important;font-weight:800}",
    /* 难度下拉菜单 */
    "body." + CLS + " .ivu-select-dropdown.ivu-dropdown-menu,body." + CLS + " .ivu-select-dropdown{background:#e8ecf3!important;border:none!important;border-radius:14px!important;box-shadow:8px 8px 18px #c8cfdd,-8px -8px 18px #fff,0 0 0 1px rgba(200,207,221,.4)!important;overflow:hidden}",
    "body." + CLS + " .ivu-dropdown-menu li{color:#5a6b82!important;font-weight:700}",
    "body." + CLS + " .ivu-dropdown-menu li:hover{background:#edf1f8!important;color:#2d8cf0!important}",
    "body." + CLS + " .ivu-dropdown-menu li.ivu-dropdown-menu-item-selected,body." + CLS + " .ivu-select-item-selected{background:transparent!important;color:#2d8cf0!important;box-shadow:inset 2px 2px 5px #c8cfdd,inset -2px -2px 5px #fff}",
    /* 条/页选择器（iView Select） */
    "body." + CLS + " .ivu-page-options .ivu-select-selection{background:#e8ecf3!important;border:none!important;border-radius:11px!important;box-shadow:4px 4px 8px #c8cfdd,-4px -4px 8px #fff!important;height:36px}",
    "body." + CLS + " .ivu-page-options .ivu-select-selected-value,body." + CLS + " .ivu-page-options input{color:#5a6b82!important;font-weight:700!important;line-height:36px!important;font-size:12.5px!important}",
    "body." + CLS + " .ivu-page-options .ivu-select-arrow{color:#8a94a6!important}",
    /* 题目链接 */
    "body." + CLS + " .ivu-table a{color:#303645!important;font-weight:700}",
    "body." + CLS + " .ivu-table a:hover{color:#2d8cf0!important}",
    /* 分页 */
    "body." + CLS + " .ivu-page-item{background:#e8ecf3!important;border:none!important;border-radius:11px!important;box-shadow:4px 4px 8px #c8cfdd,-4px -4px 8px #fff!important;min-width:36px;height:36px;line-height:36px}",
    "body." + CLS + " .ivu-page-item a{color:#5a6b82!important;font-weight:700}",
    "body." + CLS + " .ivu-page-item:hover a{color:#2d8cf0!important}",
    "body." + CLS + " .ivu-page-item-active{box-shadow:inset 3px 3px 6px #c8cfdd,inset -3px -3px 6px #fff!important}",
    "body." + CLS + " .ivu-page-item-active a{color:#2d8cf0!important}",
    "body." + CLS + " .ivu-page-prev,body." + CLS + " .ivu-page-next{background:#e8ecf3!important;border:none!important;border-radius:11px!important;box-shadow:4px 4px 8px #c8cfdd,-4px -4px 8px #fff!important;height:36px;line-height:36px}",
    "body." + CLS + " .ivu-page-options-wrap{background:#e8ecf3!important;border:none!important;border-radius:11px!important;box-shadow:4px 4px 8px #c8cfdd,-4px -4px 8px #fff!important}",
    "body." + CLS + " .ivu-page-options-size{color:#5a6b82!important}",
    /* 标签面板 */
    "body." + CLS + " .tag-btn{background:#e8ecf3!important;border:none!important;border-radius:99px!important;box-shadow:4px 4px 8px #c8cfdd,-4px -4px 8px #fff!important;color:#5a6b82!important;font-weight:600;padding:5px 14px!important;height:auto!important;line-height:1.6}",
    "body." + CLS + " .tag-btn:hover{color:#2d8cf0!important}",
    "body." + CLS + " .tag-btn.active,body." + CLS + " .tag-btn.ivu-btn-primary{box-shadow:inset 3px 3px 6px #c8cfdd,inset -3px -3px 6px #fff!important;color:#2d8cf0!important;font-weight:800}",
    "body." + CLS + " .ivu-card .ivu-btn-long,body." + CLS + " .tag-select-btn{background:#e8ecf3!important;border:none!important;border-radius:14px!important;box-shadow:5px 5px 10px #c8cfdd,-5px -5px 10px #fff!important;color:#5a6b82!important;font-weight:800}",
    /* ===== 题目详情页（/problem/:id） ===== */
    "body." + CLS + " .panel-title{font-weight:800;color:#303645}",
    "body." + CLS + " .sample-input,body." + CLS + " .sample-output{background:#e8ecf3!important;border:none!important;border-radius:12px!important;box-shadow:inset 3px 3px 6px #cdd4e2,inset -3px -3px 6px #fff!important;color:#3a4456!important}",
    "body." + CLS + " .CodeMirror{border-radius:12px!important}",
    "body." + CLS + " .ivu-card-shadow>.ivu-card-head{border-bottom:1px dashed #d4dbe8!important}",
    /* 题面图片：①装裱画框（默认） */
    "body." + CLS + " .markdown-body img{background:#fff;border-radius:14px;padding:10px;box-shadow:6px 6px 12px #c8cfdd,-6px -6px 12px #fff;max-width:calc(100% - 20px)}",
    /* ②纯白底黑字图 multiply 融合（JS 角点采样命中才加类） */
    "body." + CLS + " .markdown-body img.oj-blend{mix-blend-mode:multiply;background:transparent;padding:0;box-shadow:none;border-radius:0;max-width:100%}"
  ].join("\n");

  var st = document.createElement("style");
  st.id = "oj-relief-style";
  st.textContent = css;
  document.head.appendChild(st);

  function isProblem() { return /^\/problem(\/|$)/.test(location.pathname); }
  /* 题面内联白底压平：计算样式≈不透明白 → 改透明透出页底 */
  function whiteScan() {
    if (!isProblem()) return;
    var root = document.querySelectorAll(".markdown-body");
    root.forEach(function (mb) {
      mb.querySelectorAll("div,p,section,blockquote,li,td,th,font,span").forEach(function (el) {
        if (el.dataset.ojWht) return;
        el.dataset.ojWht = "1";
        var bg = getComputedStyle(el).backgroundColor;
        var m = /rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/.exec(bg);
        if (!m) return;
        var a = m[4] === undefined ? 1 : Number(m[4]);
        if (a > 0.9 && +m[1] > 250 && +m[2] > 250 && +m[3] > 250) {
          el.style.setProperty("background", "transparent", "important");
          el.style.setProperty("border-color", "transparent", "important");
        }
      });
    });
  }
  /* 角点采样：四角近白 → multiply 融合；跨域/异常 → 保持装裱 */
  function blendScan() {
    if (!isProblem()) return;
    document.querySelectorAll(".markdown-body img").forEach(function (im) {
      if (im.dataset.ojBlend) return;
      im.dataset.ojBlend = "1";
      var go = function () {
        try {
          var w = im.naturalWidth, h = im.naturalHeight;
          if (!w || !h) return;
          var cv = document.createElement("canvas"); cv.width = 8; cv.height = 8;
          var cx = cv.getContext("2d");
          cx.drawImage(im, 0, 0, w, h, 0, 0, 8, 8);
          var white = 0, tot = 0;
          for (var y = 0; y < 8; y += 2) for (var x = 0; x < 8; x += 2) {
            var d = cx.getImageData(x, y, 1, 1).data;
            tot++;
            if (d[0] > 245 && d[1] > 245 && d[2] > 245) white++;
          }
          if (tot && white / tot >= 0.4) im.classList.add("oj-blend");
        } catch (e) { /* 跨域污染：保持装裱框 */ }
      };
      if (im.complete && im.naturalWidth) go();
      else im.addEventListener("load", go);
      im.addEventListener("error", function () { im.dataset.ojBlend = ""; });
    });
  }
  function sync() {
    var on = isProblem();
    if (on !== document.body.classList.contains(CLS)) document.body.classList.toggle(CLS, on);
    if (on) { blendScan(); whiteScan(); }
  }
  var timer = null;
  function schedule() { clearTimeout(timer); timer = setTimeout(sync, 60); }
  new MutationObserver(schedule).observe(document.body, { childList: true });
  window.addEventListener("popstate", schedule);
  var op = history.pushState; history.pushState = function () { op.apply(this, arguments); schedule(); };
  setInterval(sync, 800);
  sync();
})();
