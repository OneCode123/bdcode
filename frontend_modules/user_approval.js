/* ===== 用户管理·待通过注册学员审批卡（161版，插在生成用户下方） ===== */
(function () {
  if (window.__OJ_USER_APPROVAL_LOADED__) return;
  window.__OJ_USER_APPROVAL_LOADED__ = true;

  var STYLE = [
    ".oja-card{background:#fff;border-radius:6px;margin-top:20px;padding:0 0 16px;box-shadow:0 1px 4px rgba(0,0,0,.08);font-size:14px;color:#333}",
    ".oja-head{padding:14px 20px;border-bottom:1px solid #ebeef5;display:flex;align-items:center;gap:10px}",
    ".oja-title{font-size:16px;font-weight:600}",
    ".oja-badge{background:#f56c6c;color:#fff;border-radius:10px;padding:1px 9px;font-size:12px}",
    ".oja-tools{margin-left:auto;display:flex;gap:8px;align-items:center}",
    ".oja-btn{border:none;border-radius:4px;padding:6px 14px;font-size:12px;cursor:pointer;background:#409eff;color:#fff}",
    ".oja-btn:hover{opacity:.85}",
    ".oja-btn.oja-ok{background:#22c06e}",
    ".oja-btn.oja-no{background:#fff;color:#f56c6c;border:1px solid #f56c6c}",
    ".oja-btn.oja-ghost{background:#fff;color:#606266;border:1px solid #dcdfe6}",
    ".oja-btn:disabled{opacity:.5;cursor:not-allowed}",
    ".oja-tbl{width:100%;border-collapse:collapse;font-size:13px}",
    ".oja-tbl th{background:#fafafa;color:#909399;font-weight:400;text-align:left;padding:9px 12px;border-bottom:1px solid #ebeef5}",
    ".oja-tbl td{padding:9px 12px;border-bottom:1px solid #ebeef5}",
    ".oja-st{font-size:12px;padding:2px 10px;border-radius:10px;white-space:nowrap}",
    ".oja-st.p{background:#fdf6ec;color:#e6a23c}",
    ".oja-st.n{background:#fef0f0;color:#f56c6c}",
    ".oja-empty{color:#bbb;text-align:center;padding:26px 0;font-size:13px}",
    ".oja-mask{position:fixed;inset:0;background:rgba(0,0,0,.35);display:none;align-items:center;justify-content:center;z-index:3000}",
    ".oja-mask.oja-show{display:flex}",
    ".oja-rbox{background:#fff;border-radius:8px;padding:20px;width:380px}",
    ".oja-rbox h4{margin:0 0 12px;font-size:15px}",
    ".oja-rbox textarea{width:100%;height:70px;resize:none;border:1px solid #dcdfe6;border-radius:4px;padding:8px;font-size:13px;outline:none;box-sizing:border-box}",
    ".oja-rops{display:flex;gap:10px;justify-content:flex-end;margin-top:12px}",
    ".oja-toast{position:fixed;top:16px;left:50%;transform:translateX(-50%);background:#333;color:#fff;padding:8px 20px;border-radius:6px;font-size:13px;z-index:3100;opacity:0;transition:.25s;pointer-events:none}",
    ".oja-toast.oja-show{opacity:1}",
    ".oja-gen{padding:14px 20px;border-bottom:1px solid #ebeef5}",
    ".oja-gen-title{font-size:15px;font-weight:600;margin-bottom:10px}",
    ".oja-gen-row{display:flex;gap:10px;align-items:center;flex-wrap:wrap}",
    ".oja-gen label{font-size:12px;color:#909399}",
    ".oja-gen input{border:1px solid #dcdfe6;border-radius:4px;padding:7px 10px;font-size:13px;outline:none;width:160px}",
    ".oja-gen input:focus{border-color:#409EFF}",
    ".oja-gen-tip{color:#bbb;font-size:12px;margin-left:4px}"
  ].join("");

  function csrfToken() {
    var m = document.cookie.match(/(?:^|;\s*)csrftoken=([^;]+)/);
    return m ? decodeURIComponent(m[1]) : "";
  }
  function api(url, opt) {
    opt = opt || {};
    opt.credentials = "same-origin";
    var h = { Accept: "application/json", "X-CSRFToken": csrfToken() };
    if (opt.body) h["Content-Type"] = "application/json";
    opt.headers = Object.assign(h, opt.headers || {});
    return fetch(url, opt).then(function (r) {
      return r.text().then(function (t) {
        var j = {};
        try { j = JSON.parse(t); } catch (e) {}
        return { status: r.status, json: j };
      });
    });
  }
  function esc(s) {
    return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;")
      .replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  var toastEl, toastH;
  function toast(s) {
    if (!toastEl) {
      toastEl = document.createElement("div");
      toastEl.className = "oja-toast";
      document.body.appendChild(toastEl);
    }
    toastEl.textContent = s;
    toastEl.classList.add("oja-show");
    clearTimeout(toastH);
    toastH = setTimeout(function () { toastEl.classList.remove("oja-show"); }, 1800);
  }

  var rows = [], loaded = false, denied = false, pendingCb = null;

  function load() {
    return api("/api/admin/user/approval/").then(function (res) {
      if (res.json && res.json.error === null && Array.isArray(res.json.data)) {
        rows = res.json.data; loaded = true; denied = false;
      } else {
        denied = true;
      }
      render();
    }).catch(function () { denied = true; render(); });
  }

  function post(ids, action, note) {
    return api("/api/admin/user/approval/", {
      method: "POST",
      body: JSON.stringify({ user_ids: ids, action: action, note: note || "" })
    }).then(function (res) {
      if (res.json && res.json.error === null) {
        toast(action === "approve" ? "已通过 " + ids.length + " 人，学员可正常登录"
          : action === "reject" ? "已拒绝 " + ids.length + " 人（拒绝后无法登录）"
          : "已撤回待审");
        load();
      } else {
        toast((res.json && res.json.error) || "操作失败");
      }
    });
  }

  function askReason(cb) {
    pendingCb = cb;
    var m = document.getElementById("oja-mask");
    m.querySelector("textarea").value = "";
    m.classList.add("oja-show");
  }
  function closeReason() { document.getElementById("oja-mask").classList.remove("oja-show"); }

  function stChip(r) {
    return r.reg_status === "pending"
      ? '<span class="oja-st p">待审核</span>'
      : '<span class="oja-st n">已拒绝' + (r.reg_note ? "：" + esc(r.reg_note.slice(0, 16)) : "") + "</span>";
  }
  function ops(r) {
    if (r.reg_status === "pending") {
      return '<button class="oja-btn oja-ok" onclick="__ojaAct(' + r.id + ",'approve')\">通过</button> " +
        '<button class="oja-btn oja-no" onclick="__ojaAct(' + r.id + ",'reject')\">拒绝</button>";
    }
    return '<button class="oja-btn oja-ghost" onclick="__ojaAct(' + r.id + ",'reset')\">撤回待审</button>";
  }

  function render() {
    var host = document.getElementById("oja-appr");
    if (!host) return;
    if (denied) { host.style.display = "none"; return; }
    host.style.display = "";
    var pend = rows.filter(function (r) { return r.reg_status === "pending"; });
    var h = '<div class="oja-gen"><div class="oja-gen-title">单个生成用户</div>' +
      '<div class="oja-gen-row">' +
      '<label>用户名</label><input id="oja-g-u" placeholder="字母数字下划线 3-20 位">' +
      '<label>真实姓名</label><input id="oja-g-n" placeholder="学生姓名">' +
      '<label>用户密码</label><input id="oja-g-p" type="text" placeholder="6-20 位">' +
      '<button class="oja-btn" onclick="__ojaGen()">生成用户</button>' +
      '<span class="oja-gen-tip">生成即为普通用户，可直接登录，无需审批</span></span></div>';
    h += '<div class="oja-head"><span class="oja-title">待通过的注册学员</span>' +
      '<span class="oja-badge">' + pend.length + "</span>" +
      '<span class="oja-tools">' +
      '<button class="oja-btn oja-ok" onclick="__ojaBulk(\'approve\')">批量通过</button>' +
      '<button class="oja-btn oja-no" onclick="__ojaBulk(\'reject\')">批量拒绝</button>' +
      '<button class="oja-btn oja-ghost" onclick="__ojaRefresh()">⟳ 刷新</button></span></div>';
    if (!rows.length) {
      h += '<div class="oja-empty">🎉 没有待审核的注册申请</div>';
    } else {
      h += '<table class="oja-tbl"><tr><th style="width:34px"><input type="checkbox" onclick="__ojaAll(this)"></th>' +
        "<th>ID</th><th>用户名</th><th>邮箱</th><th>注册时间</th><th>状态</th><th>操作</th></tr>";
      rows.forEach(function (r) {
        h += "<tr><td>" + (r.reg_status === "pending"
          ? '<input type="checkbox" class="oja-ck" value="' + r.id + '">' : "") + "</td>" +
          "<td>" + r.id + "</td><td><b>" + esc(r.username) + "</b></td><td>" + esc(r.email || "-") +
          "</td><td>" + esc(r.create_time || "") + "</td><td>" + stChip(r) + "</td><td>" + ops(r) + "</td></tr>";
      });
      h += "</table>";
    }
    host.innerHTML = h;
  }

  window.__ojaAct = function (id, action) {
    if (action === "reject") {
      askReason(function (note) { post([id], "reject", note); });
    } else {
      post([id], action);
    }
  };
  window.__ojaBulk = function (action) {
    var ids = [].slice.call(document.querySelectorAll(".oja-ck:checked")).map(function (c) { return +c.value; });
    if (!ids.length) { toast("先勾选待审学员"); return; }
    if (action === "reject") {
      askReason(function (note) { post(ids, "reject", note); });
    } else {
      post(ids, action);
    }
  };
  window.__ojaAll = function (m) {
    document.querySelectorAll(".oja-ck").forEach(function (c) { c.checked = m.checked; });
  };
  window.__ojaRefresh = function () { load(); };

  window.__ojaGen = function () {
    var g = function (id) { var e = document.getElementById(id); return e ? e.value.trim() : ""; };
    var username = g("oja-g-u"), real = g("oja-g-n"), pwd = g("oja-g-p");
    if (!username || !real || !pwd) { toast("用户名、真实姓名、密码都要填写"); return; }
    api("/api/admin/user/single/", { method: "POST", body: JSON.stringify({ username: username, real_name: real, password: pwd }) })
      .then(function (res) {
        if (res.json && res.json.error === null) {
          toast("已生成用户 " + username + "（刷新用户列表可见）");
          ["oja-g-u", "oja-g-n", "oja-g-p"].forEach(function (id) { var e = document.getElementById(id); if (e) e.value = ""; });
        } else {
          toast((res.json && res.json.error) || "生成失败");
        }
      }).catch(function () { toast("网络错误"); });
  };

  function ensureStyle() {
    if (document.getElementById("oja-appr-style")) return;
    var s = document.createElement("style");
    s.id = "oja-appr-style";
    s.textContent = STYLE;
    document.head.appendChild(s);
    var m = document.createElement("div");
    m.id = "oja-mask";
    m.className = "oja-mask";
    m.innerHTML = '<div class="oja-rbox"><h4>拒绝原因（学员登录时会看到）</h4>' +
      '<textarea placeholder="例如：非本校学员，请联系老师获取邀请"></textarea>' +
      '<div class="oja-rops"><button class="oja-btn oja-ghost" onclick="void 0" id="oja-rcancel">取消</button>' +
      '<button class="oja-btn" style="background:#f56c6c" id="oja-rok">确认拒绝</button></div></div>';
    document.body.appendChild(m);
    m.addEventListener("click", function (e) { if (e.target === m) closeReason(); });
    m.querySelector("#oja-rcancel").onclick = closeReason;
    m.querySelector("#oja-rok").onclick = function () {
      var v = m.querySelector("textarea").value.trim();
      if (!v) { toast("请填写拒绝原因"); return; }
      closeReason();
      if (pendingCb) pendingCb(v);
    };
  }

  function findAnchor() {
    var want = ["生成用户", "Generate User"];
    // 只看叶子节点，避免对大子树做 textContent（O(n^2) 卡顿源）
    var leaves = [].slice.call(document.querySelectorAll("h1,h2,h3,h4,p,span,div")).filter(function (e) { return !e.children.length; });
    for (var i = 0; i < leaves.length; i++) {
      var el = leaves[i];
      if (want.indexOf(el.textContent.trim()) < 0) continue;
      // 向上走：只要父级文本量仍小（<2000 字符）就认为还在本卡内
      var card = el.parentElement, p = el.parentElement;
      while (p && p.parentElement && (p.textContent || "").length < 2000) {
        card = p; p = p.parentElement;
      }
      if (card && card.parentElement) return card;
    }
    return null;
  }

  function tryInject() {
    var host = document.getElementById("oja-appr");
    if (document.getElementById("oj-admin-view")) { ensureStyle(); return; }
    if (!/\/admin\/user/.test(location.pathname)) {
      if (host) host.style.display = "none";
      return;
    }
    // 已在页面上且可见 → 什么都不做（关键防死循环守卫）
    if (host && host.parentNode && host.style.display !== "none") return;
    ensureStyle();
    var anchor = findAnchor();
    if (!anchor) return;
    if (!host) {
      host = document.createElement("div");
      host.id = "oja-appr";
      host.className = "oja-card";
      load();
    }
    if (host.parentNode) host.style.display = "";
    anchor.parentNode.insertBefore(host, anchor.nextSibling);
  }

  var moPending = false;
  var mo = new MutationObserver(function () {
    if (moPending) return;
    moPending = true;
    setTimeout(function () { moPending = false; tryInject(); }, 250);
  });
  function boot() {
    mo.observe(document.body, { childList: true, subtree: true });
    window.addEventListener("popstate", function () { setTimeout(tryInject, 300); });
    setInterval(function () {
      tryInject();
      if (loaded && /\/admin\/user/.test(location.pathname)) {
        var pend = rows.filter(function (r) { return r.reg_status === "pending"; }).length;
        if (pend && Date.now() - (window.__ojaLastLoad || 0) > 60000) {
          window.__ojaLastLoad = Date.now();
          load();
        }
      }
    }, 2000);
    window.__ojaLastLoad = Date.now();
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else { boot(); }
})();
