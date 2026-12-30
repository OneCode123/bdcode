/* ===== 状态页轻浮雕皮肤（196：基准+实色徽章）：仅 /status 生效，纯 CSS 零功能改动 ===== */
(function () {
  if (window.__OJ_STATUS_RELIEF_LOADED__) return;
  window.__OJ_STATUS_RELIEF_LOADED__ = true;
  var CLS = "oj-st-relief";
  var R = "7px 7px 14px #c8cfdd,-7px -7px 14px #fff";
  var RS = "3px 3px 6px #d7deea,-3px -3px 6px #fff";
  var G = "inset 3px 3px 6px #c8cfdd,inset -3px -3px 6px #fff";

  var css = [
    "body." + CLS + "{background:#eef1f7!important}",
    "body." + CLS + " .content{background:transparent}",
    /* 主卡 */
    "body." + CLS + " .ivu-card{background:#e8ecf3!important;border:none!important;border-radius:22px!important;box-shadow:" + R + "!important}",
    "body." + CLS + " .ivu-card-head{border-bottom:1px dashed #d4dbe8!important}",
    /* 工具栏 */
    "body." + CLS + " .panel-extra .ivu-dropdown-rel{background:#e8ecf3;border-radius:16px;height:48px;padding:0 18px;display:flex;align-items:center;gap:6px;line-height:1;box-shadow:" + RS + ";font-weight:700;color:#5a6b82;font-size:13.5px}",
    "body." + CLS + " .ivu-switch{background:#e8ecf3;border:none;box-shadow:" + G + "}",
    "body." + CLS + " .ivu-switch:after{background:#b6c2d6;box-shadow:none}",
    "body." + CLS + " .ivu-switch-checked{background:#e8ecf3!important;box-shadow:" + G + "!important}",
    "body." + CLS + " .ivu-switch-checked:after{background:#2d8cf0;box-shadow:0 2px 5px rgba(45,140,240,.5)}",
    "body." + CLS + " .ivu-input-wrapper .ivu-input,body." + CLS + " .ivu-input-wrapper input{background:#e8ecf3!important;border:none!important;border-radius:12px!important;box-shadow:inset 3px 3px 6px #cdd4e2,inset -3px -3px 6px #fff!important;color:#1c5fae!important;height:48px}",
    "body." + CLS + " .panel-extra .ivu-btn{background:linear-gradient(180deg,#4da3ff,#2d8cf0)!important;border:none!important;border-radius:16px!important;height:48px!important;padding:0 18px!important;font-weight:800!important;color:#fff!important;box-shadow:4px 4px 9px #c8cfdd,-4px -4px 9px #fff!important}",
    "body." + CLS + " .panel-extra .ivu-btn span,body." + CLS + " .panel-extra .ivu-btn i{color:#fff!important}",
    /* 表格 */
    "body." + CLS + " .ivu-table-wrapper{border:none!important;background:transparent!important}",
    "body." + CLS + " .ivu-table{background:transparent!important}",
    "body." + CLS + " .ivu-table::before,body." + CLS + " .ivu-table::after{display:none!important}",
    "body." + CLS + " .ivu-table td{border-bottom:1px solid #dde3ee!important;background:#e8ecf3!important;color:#4a5a70!important}",
    "body." + CLS + " .ivu-table td span,body." + CLS + " .ivu-table td b{color:#4a5a70!important}",
    "body." + CLS + " .ivu-table th{border:none!important;background:#e2e7f0!important;box-shadow:inset 2px 2px 5px #c8cfdd,inset -2px -2px 5px #fff}",
    "body." + CLS + " .ivu-table-header .ivu-table-cell{color:#8a94a6!important;font-weight:700;font-size:12.5px}",
    "body." + CLS + " .ivu-table .ivu-table-row:hover td,body." + CLS + " .ivu-table .ivu-table-row-hover td{background:#edf1f8!important}",
    "body." + CLS + " .ivu-table-striped .ivu-table-row:nth-child(2n) td{background:#e6ebf4!important}",
    "body." + CLS + " .ivu-table-striped .ivu-table-row:nth-child(2n):hover td{background:#edf1f8!important}",
    "body." + CLS + " .ivu-table-fixed-shadow{background:none!important;box-shadow:none!important}",
    "body." + CLS + " .ivu-table-fixed,body." + CLS + " .ivu-table-fixed-body{background:transparent!important}",
    "body." + CLS + " .ivu-table a{color:#303645!important;font-weight:700}",
    "body." + CLS + " .ivu-table a:hover{color:#2d8cf0!important}",
    /* 196 实色徽章：保留实心+同色投影 */
    "body." + CLS + " .ivu-table .ivu-tag{border:none!important;border-radius:99px!important;padding:4px 13px!important;line-height:1.5}",
    "body." + CLS + " .ivu-table .ivu-tag-green{background:#19be6b!important;box-shadow:0 2px 6px rgba(25,190,107,.4)!important}",
    "body." + CLS + " .ivu-table .ivu-tag-yellow,body." + CLS + " .ivu-table .ivu-tag-orange{background:#f0960a!important;box-shadow:0 2px 6px rgba(240,150,10,.4)!important}",
    "body." + CLS + " .ivu-table .ivu-tag-blue{background:#2d8cf0!important;box-shadow:0 2px 6px rgba(45,140,240,.4)!important}",
    "body." + CLS + " .ivu-table .ivu-tag span{color:#fff!important;font-weight:800}",
    /* 行内操作按钮=浮雕胶囊 */
    "body." + CLS + " .ivu-table .ivu-btn{background:#e8ecf3!important;border:none!important;border-radius:10px!important;color:#1c5fae!important;font-weight:800!important;box-shadow:" + RS + "!important}",
    "body." + CLS + " .ivu-table .ivu-btn:hover{color:#2d8cf0!important}",
    /* 分页 */
    "body." + CLS + " .ivu-page-item{background:#e8ecf3!important;border:none!important;border-radius:11px!important;box-shadow:4px 4px 8px #c8cfdd,-4px -4px 8px #fff!important;min-width:36px;height:36px;line-height:36px}",
    "body." + CLS + " .ivu-page-item a{color:#5a6b82!important;font-weight:700}",
    "body." + CLS + " .ivu-page-item:hover a{color:#2d8cf0!important}",
    "body." + CLS + " .ivu-page-item-active{box-shadow:" + G + "!important}",
    "body." + CLS + " .ivu-page-item-active a{color:#2d8cf0!important}",
    "body." + CLS + " .ivu-page-prev,body." + CLS + " .ivu-page-next{background:#e8ecf3!important;border:none!important;border-radius:11px!important;box-shadow:4px 4px 8px #c8cfdd,-4px -4px 8px #fff!important;height:36px;line-height:36px}",
    /* 下拉菜单 */
    "body." + CLS + " .ivu-select-dropdown,body." + CLS + " .ivu-dropdown-menu{background:#e8ecf3!important;border:none!important;border-radius:14px!important;box-shadow:8px 8px 18px #c8cfdd,-8px -8px 18px #fff,0 0 0 1px rgba(200,207,221,.4)!important;overflow:hidden}",
    "body." + CLS + " .ivu-dropdown-menu li{color:#5a6b82!important;font-weight:700}",
    "body." + CLS + " .ivu-dropdown-menu li:hover{background:#edf1f8!important;color:#2d8cf0!important}"
  ].join("\n");

  var st = document.createElement("style");
  st.id = "oj-status-relief-style";
  st.textContent = css;
  document.head.appendChild(st);

  function isStatus() { return /^\/status(\/|\?|#|$)/.test(location.pathname + location.search) || location.pathname === "/status"; }
  function sync() {
    var on = /^\/status/.test(location.pathname);
    if (on !== document.body.classList.contains(CLS)) document.body.classList.toggle(CLS, on);
  }
  var timer = null;
  function schedule() { clearTimeout(timer); timer = setTimeout(sync, 60); }
  new MutationObserver(schedule).observe(document.body, { childList: true });
  window.addEventListener("popstate", schedule);
  var op = history.pushState; history.pushState = function () { op.apply(this, arguments); schedule(); };
  setInterval(sync, 800);
  sync();
})();
