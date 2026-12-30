/* ===== 题单轻浮雕皮肤（180 上下分区）：仅 /problem-list 生效，零操作/逻辑改动 ===== */
(function () {
  if (window.__OJ_PL_RELIEF_LOADED__) return;
  window.__OJ_PL_RELIEF_LOADED__ = true;
  var CLS = "oj-pl-relief";
  var R = "7px 7px 14px #c8cfdd,-7px -7px 14px #fff";
  var G = "inset 3px 3px 6px #c8cfdd,inset -3px -3px 6px #fff";

  var css = [
    "body." + CLS + "{background:#eef1f7!important}",
    /* 卡片=上下分区 */
    "body." + CLS + " .pl-card.m{padding:0!important;border:none!important;border-radius:20px!important;background:#e8ecf3!important;box-shadow:" + R + "!important;overflow:hidden}",
    "body." + CLS + " .pl-card.m.done{box-shadow:" + R + ",inset 0 0 0 2px #f6e3a8!important}",
    "body." + CLS + " .ojz1{padding:18px 22px 6px!important;background:#e3e8f1!important;box-shadow:inset 0 -2px 4px rgba(200,207,221,.55)!important}",
    "body." + CLS + " .ojz2{padding:6px 22px 18px!important}",
    /* 详情头/表 */
    "body." + CLS + " .pl-head{background:#e8ecf3!important;border-radius:20px!important;box-shadow:" + R + "!important}",
    "body." + CLS + " table.pl-table{background:#e8ecf3!important;border-radius:18px!important;box-shadow:" + R + "!important;border-collapse:separate;border-spacing:0}",
    "body." + CLS + " table.pl-table th{background:#e2e7f0!important;color:#8a94a6!important;box-shadow:" + G + "}",
    "body." + CLS + " table.pl-table td{background:#e8ecf3!important;border-bottom:1px solid #dde3ee!important}",
    "body." + CLS + " table.pl-table tr:hover td{background:#edf1f8!important}",
    "body." + CLS + " .pl-tag{background:#e8ecf3!important;border-radius:99px!important;box-shadow:" + G + "!important;color:#5a6b82!important;font-weight:700;padding:3px 11px!important}",
    /* 邮票 */
    "body." + CLS + " .m-stamp{background:#e8ecf3!important;border:none!important;border-radius:10px!important;box-shadow:" + G + "!important}",
    "body." + CLS + " .m-stamp::before{border:2px dotted rgba(140,155,180,.5)!important;border-radius:7px!important}",
    "body." + CLS + " .m-stamp.on{background:#e8ecf3!important;box-shadow:4px 4px 8px #c8cfdd,-4px -4px 8px #fff!important;color:#19be6b!important;font-weight:800;font-size:15px}",
    "body." + CLS + " .m-stamp.on::before{border-color:rgba(25,190,107,.45)!important}",
    "body." + CLS + " .m-stamp.on{animation:none!important}",
    "body." + CLS + " .m-stamp.now{background:#e8ecf3!important;box-shadow:" + G + ",0 0 0 2px rgba(45,140,240,.45)!important;color:#2d8cf0!important;animation:ojplnow 1.4s infinite!important}",
    "body." + CLS + " .m-stamp .post{background:#e8ecf3!important}",
    "@keyframes ojplnow{50%{box-shadow:" + G + ",0 0 0 5px rgba(45,140,240,.15)}}",
    /* 弹层：做题 & 通关 */
    "body." + CLS + " #oj-pl-solve{background:#e8ecf3!important;border-radius:22px!important;box-shadow:10px 10px 22px rgba(20,40,80,.3),-8px -8px 18px #fff!important}",
    "body." + CLS + " #oj-pl-solve .frame{background:#e8ecf3!important}",
    "body." + CLS + " #oj-pl-solve .close{background:linear-gradient(180deg,#4da3ff,#2d8cf0)!important;border-radius:12px!important}",
    "body." + CLS + " #oj-pl-solve .hint{background:#e8ecf3!important;border-radius:99px!important;box-shadow:" + G + "!important}",
    "body." + CLS + " .pl-award .box{background:#e8ecf3!important;border-radius:24px!important;box-shadow:" + R + "!important}",
    "body." + CLS + " .pl-btn{background:linear-gradient(180deg,#4da3ff,#2d8cf0)!important;border-radius:12px!important;box-shadow:4px 4px 9px #c8cfdd,-4px -4px 9px #fff!important}"
  ].join("\n");
  var st = document.createElement("style");
  st.id = "oj-pl-relief-style";
  st.textContent = css;
  document.head.appendChild(st);

  /* 把卡片内部元素分成上下两区（纯视觉搬移，事件监听随节点保留） */
  function wrapZones() {
    if (!document.body.classList.contains(CLS)) return;
    var cards = document.querySelectorAll("#oj-pl-view .pl-card.m:not([data-ojz])");
    cards.forEach(function (c) {
      var z1 = document.createElement("div"); z1.className = "ojz1";
      var z2 = document.createElement("div"); z2.className = "ojz2";
      var moved = false;
      Array.prototype.slice.call(c.childNodes).forEach(function (n) {
        if (n.nodeType !== 1) return;
        var cls = " " + (n.className || "") + " ";
        if (/m-head|meta/.test(cls)) { z1.appendChild(n); moved = true; }
        else if (/m-grid|m-foot/.test(cls)) { z2.appendChild(n); moved = true; }
      });
      if (moved) { c.appendChild(z1); c.appendChild(z2); }
      c.setAttribute("data-ojz", "1");
    });
  }

  function isPL() { return /^\/problem-list/.test(location.pathname); }
  function sync() {
    var on = isPL();
    if (on !== document.body.classList.contains(CLS)) document.body.classList.toggle(CLS, on);
    if (on) wrapZones();
  }
  var timer = null;
  function schedule() { clearTimeout(timer); timer = setTimeout(sync, 80); }
  var mo = new MutationObserver(schedule);
  function bindMO() {
    var v = document.getElementById("oj-pl-view");
    if (v && mo._bound !== v) { if (mo._bound) mo.disconnect(); mo.observe(v, { childList: true, subtree: true }); mo._bound = v; }
  }
  setInterval(function () { bindMO(); sync(); }, 800);
  window.addEventListener("popstate", schedule);
  var op = history.pushState; history.pushState = function () { op.apply(this, arguments); schedule(); };
  sync(); bindMO();
})();
