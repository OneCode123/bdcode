/* ===== 后台侧边栏：普通管理员「用户管理/公告管理」壳内视图 v3 ===== */
(function () {
  if (window.__OJ_ADMIN_MENU_LOADED__) return;
  window.__OJ_ADMIN_MENU_LOADED__ = true;

  var isAdmin = null;
  var lastCheck = 0;
  var openKey = null, contentEl = null, saved = [], reopenTries = 0;
  var MENUS = [
    { id: "oj-admin-appr-menu", text: "用户管理", key: "user" },
    { id: "oj-admin-ann-menu", text: "公告管理", key: "announce" }
  ];

  function check() {
    if (isAdmin === true) return Promise.resolve(true);
    if (Date.now() - lastCheck < 5000) return Promise.resolve(isAdmin);
    lastCheck = Date.now();
    return fetch("/api/profile/", { credentials: "same-origin", headers: { Accept: "application/json" } })
      .then(function (r) { return r.json(); })
      .then(function (j) {
        var u = j && j.data && j.data.user;
        isAdmin = !!(u && u.admin_type === "Admin");
        return isAdmin;
      })
      .catch(function () { isAdmin = false; return false; });
  }

  function findSeed() {
    var items = [].slice.call(document.querySelectorAll("li,div,a"));
    for (var i = 0; i < items.length; i++) {
      var el = items[i];
      var t = (el.textContent || "").trim();
      if ((t === "仪表盘" || t === "Dashboard") && el.getBoundingClientRect().left < 260) return el;
    }
    return null;
  }

  function findSidebar(anchorEl) {
    var el = anchorEl, side = anchorEl;
    while (el.parentElement) {
      el = el.parentElement;
      var r = el.getBoundingClientRect();
      if (r.left < 60 && r.width <= 320) side = el; else break;
    }
    return side;
  }

  function findContent(side) {
    var sr = side.getBoundingClientRect();
    var cands = [].slice.call(document.querySelectorAll("div,main,section")).filter(function (d) {
      var r = d.getBoundingClientRect();
      return r.left >= sr.right - 12 && r.width > 500 && r.height > 260;
    });
    cands.sort(function (a, b) { return (a.offsetWidth * a.offsetHeight) - (b.offsetWidth * b.offsetHeight); });
    return cands[cands.length - 1] || null;
  }

  function renderBody(key) {
    var body = document.getElementById("oj-admin-view-body");
    if (!body) return;
    if (key === "user") {
      body.innerHTML = '<div class="oja-card" id="oja-appr" style="margin-top:0"></div>';
      if (window.__ojaRefresh) window.__ojaRefresh();
    } else if (key === "announce") {
      body.innerHTML = "";
      if (window.__ojAnnRender) window.__ojAnnRender(body);
    }
  }

  function live() {
    var p = document.getElementById("oj-admin-view");
    return !!(openKey && p && p.isConnected);
  }
  function resetState() {
    var old = document.getElementById("oj-admin-view");
    if (old) old.remove();
    saved.forEach(function (c) { if (c.isConnected) c.style.display = ""; });
    saved = []; contentEl = null; openKey = null;
  }

  function openView(key) {
    if (live() && openKey === key) return;
    if (openKey && !live()) resetState();          // 脏状态自愈
    if (live()) { openKey = key; setActive(key); renderBody(key); document.title = (key === "user" ? "用户管理" : "公告管理") + " · 后台"; return; }
    var seed = findSeed();
    if (!seed) return;
    var side = findSidebar(seed);
    contentEl = findContent(side);
    if (!contentEl) return;
    saved = [].slice.call(contentEl.children);
    saved.forEach(function (c) { c.style.display = "none"; });
    var p = document.createElement("div");
    p.id = "oj-admin-view";
    p.style.flex = "1 1 auto";
    p.style.minWidth = "600px";
    p.innerHTML = '<div id="oj-admin-view-body"></div>';
    contentEl.appendChild(p);
    openKey = key;
    reopenTries = 0;
    document.title = (key === "user" ? "用户管理" : "公告管理") + " · 后台";
    setActive(key);
    renderBody(key);
  }

  function closeView() {
    if (!openKey) return;
    var p = document.getElementById("oj-admin-view");
    if (p) p.remove();
    saved.forEach(function (c) { if (c.isConnected) c.style.display = ""; });
    saved = []; contentEl = null; openKey = null;
    setActive(null);
  }

  function setActive(key) {
    MENUS.forEach(function (m) {
      var el = document.getElementById(m.id);
      if (!el) return;
      el.style.background = m.key === key ? "#ecf5ff" : "";
      el.style.color = m.key === key ? "#409eff" : "";
    });
  }

  function guard() {
    if (!openKey) return;
    var p = document.getElementById("oj-admin-view");
    if (!p || !p.isConnected) {
      // 面板被 Vue 重绘摘掉：尝试重开同一视图，连续失败则干净收场
      if (++reopenTries > 3) { resetState(); return; }
      var k = openKey;
      resetState();
      openView(k);
      return;
    }
    if (saved.length && saved.every(function (c) { return c.isConnected && c.style.display !== "none"; })) {
      saved.forEach(function (c) { c.style.display = "none"; });
    }
  }

  window.__ojAdminShell = { open: openView, close: closeView, get current() { return openKey; } };

  function injectMenus() {
    var seed = findSeed();
    if (!seed) return;
    var prev = seed;
    MENUS.forEach(function (m) {
      var el = document.getElementById(m.id);
      if (el && el.offsetParent !== null) { prev = el; return; }
      if (el && el.offsetParent === null) el.remove();
      var item = seed.cloneNode(true);
      item.id = m.id;
      item.classList.remove("is-active", "active");
      var textHolder = null;
      [].slice.call(item.querySelectorAll("span,div,a")).forEach(function (n) {
        var t = (n.textContent || "").trim();
        if (t === "仪表盘" || t === "Dashboard") textHolder = n;
      });
      if (textHolder) textHolder.textContent = m.text;
      else item.textContent = m.text;
      [].slice.call(item.querySelectorAll("ul,.arrow,.ivu-icon,.icon,a")).forEach(function (n) { n.remove(); });
      item.style.cursor = "pointer";
      item.addEventListener("click", function (e) {
        e.preventDefault(); e.stopPropagation();
        openView(m.key);
      });
      prev.parentNode.insertBefore(item, prev.nextSibling);
      prev = item;
    });
  }

  document.addEventListener("click", function (e) {
    if (!openKey) return;
    for (var i = 0; i < MENUS.length; i++) {
      var m = document.getElementById(MENUS[i].id);
      if (m && m.contains(e.target)) return;
    }
    var first = document.getElementById(MENUS[0].id);
    var side = first ? findSidebar(first) : null;
    if (side && side.contains(e.target)) setTimeout(closeView, 50);
  }, true);
  window.addEventListener("popstate", function () { if (openKey) closeView(); });

  function boot() {
    var tries = 0;
    var iv = setInterval(function () {
      check().then(function (ok) {
        if (!ok) return;
        injectMenus();
        if (document.getElementById("oj-admin-appr-menu") || ++tries > 120) {
          setInterval(function () { injectMenus(); guard(); }, 1500);
          clearInterval(iv);
        }
      });
    }, 800);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
