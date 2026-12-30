/* ===== 首页轻浮雕皮肤：仅 / 生效，纯 CSS，公告便签保留淡彩 + 浮雕质感 ===== */
(function () {
  if (window.__OJ_HOME_RELIEF_LOADED__) return;
  window.__OJ_HOME_RELIEF_LOADED__ = true;
  var CLS = "oj-relief-home";
  var R = "7px 7px 14px #c8cfdd,-7px -7px 14px #fff";

  var css = [
    "body." + CLS + "{background:#eef1f7!important}",
    "body." + CLS + " .content{background:transparent}",
    /* 导航条 → 悬浮浮雕胶囊条（全站生效） */
    "#header{left:26px!important;right:26px!important;width:auto!important;margin:11px 0 0!important;padding:2px 14px!important;background:#e8ecf3!important;border-radius:14px!important;box-shadow:" + R + "!important;height:auto!important}",
    "#header .ivu-menu-item{height:48px!important;line-height:48px!important;display:inline-flex!important;align-items:center}",
    "#header .ivu-menu-submenu{height:48px!important;line-height:48px!important;display:inline-flex!important;align-items:center}",
    "#header .ivu-menu-submenu-title{height:48px!important;line-height:48px!important;display:flex!important;align-items:center}",
    "#header .ivu-menu-horizontal{height:48px!important}",
    "#header .logo{line-height:48px!important}",
    "#header .oj-menu{background:transparent!important}",
    "#header .ivu-menu-light,#header .ivu-menu-light.ivu-menu-horizontal{background:transparent!important}",
    "#header .ivu-menu-horizontal.ivu-menu-light:after{display:none}",
    "#header .ivu-menu-item{color:#303645!important;font-weight:700}",
    "#header .ivu-menu-item:hover,#header .ivu-menu-item-active{color:#2d8cf0!important}",
    /* 公告主卡 */
    "body." + CLS + " .ivu-card.announcement,body." + CLS + " .announcement .ivu-card{background:#dde4f0!important;border:none!important;border-radius:22px!important;box-shadow:8px 8px 16px #c3ccdd,-8px -8px 16px #fff!important}",
    "body." + CLS + " .announcement .ivu-card-head{border-bottom:1px dashed #d4dbe8!important}",
    "body." + CLS + " .announcement .ivu-card-head .ivu-btn,body." + CLS + " .announcement .panel-extra .ivu-btn{background:#e8ecf3!important;border:none!important;border-radius:14px!important;color:#5a6b82!important;font-weight:800!important;box-shadow:3px 3px 6px #d7deea,-3px -3px 6px #fff!important}",
    "body." + CLS + " .announcement .ivu-card-head .ivu-btn:hover,body." + CLS + " .announcement .panel-extra .ivu-btn:hover{color:#2d8cf0!important}",
    /* 便签：保留淡彩，去歪斜，双向柔影 */
    "body." + CLS + " .oj-ann-note{border-radius:18px!important;transform:none!important;box-shadow:6px 6px 12px rgba(105,122,155,.38),-6px -6px 12px #fff!important;transition:transform .15s,box-shadow .15s}",
    "body." + CLS + " .oj-ann-note:nth-child(odd),body." + CLS + " .oj-ann-note:nth-child(even){transform:none!important}",
    "body." + CLS + " .oj-ann-note:hover{transform:translateY(-4px)!important;box-shadow:9px 9px 18px rgba(120,135,160,.34),-9px -9px 18px #fff!important;z-index:2}",
    "body." + CLS + " .oj-ann-note::before{border-color:#9fb0c8!important}",
    "body." + CLS + " .oj-ann-note .x{color:#b6c2d6!important}",
    "body." + CLS + " .oj-ann-note .x:hover{color:#c62828!important}",
    "body." + CLS + " .oj-ann-note .mv span{background:rgba(255,255,255,.66)!important;border:none!important;border-radius:8px!important;box-shadow:2px 2px 4px rgba(120,135,160,.35),-2px -2px 4px #fff!important}",
    "body." + CLS + " .oj-ann-note .mv span:hover{color:#2d8cf0!important}",
    /* 分页器 */
    "body." + CLS + " .oj-ann-pager b{background:#e8ecf3!important;border:none!important;border-radius:9px!important;box-shadow:3px 3px 6px #c8cfdd,-3px -3px 6px #fff!important;color:#5a6b82!important;font-weight:700!important}",
    "body." + CLS + " .oj-ann-pager b.cur{box-shadow:inset 3px 3px 6px #c8cfdd,inset -3px -3px 6px #fff!important;color:#2d8cf0!important;background:#e8ecf3!important}",
    /* 已隐藏条 */
    "body." + CLS + " .oj-ann-hiddenbar b{background:#e8ecf3!important;border:none!important;border-radius:99px!important;padding:6px 14px!important;box-shadow:inset 3px 3px 6px #c8cfdd,inset -3px -3px 6px #fff!important;color:#5a6b82!important}",
    "body." + CLS + " .oj-ann-hn{background:#e8ecf3!important;border:none!important;border-radius:12px!important;box-shadow:4px 4px 8px #c8cfdd,-4px -4px 8px #fff!important;color:#5a6b82!important}",
    "body." + CLS + " .oj-ann-hn button{background:#e8ecf3!important;border:none!important;border-radius:99px!important;color:#1c5fae!important;font-weight:800!important;box-shadow:3px 3px 6px #d7deea,-3px -3px 6px #fff!important}",
    "body." + CLS + " .oj-ann-hn button:hover{color:#2d8cf0!important}"
  ].join("\n");

  var st = document.createElement("style");
  st.id = "oj-home-relief-style";
  st.textContent = css;
  document.head.appendChild(st);

  function isHome() { return location.pathname === "/" || location.pathname === ""; }
  function sync() {
    var on = isHome();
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
