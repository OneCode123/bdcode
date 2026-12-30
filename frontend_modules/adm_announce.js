/* ===== 普通管理员·公告管理壳内视图（仿超管布局，仅自己的公告）v2 ===== */
(function () {
  if (window.__OJ_ADM_ANN_LOADED__) return;
  window.__OJ_ADM_ANN_LOADED__ = true;

  var ST = [
    ".oaa-card{background:#fff;border-radius:6px;box-shadow:0 1px 4px rgba(0,0,0,.08);padding:0 0 16px;font-size:14px;color:#333}",
    ".oaa-head{padding:16px 20px;display:flex;align-items:center;gap:12px}",
    ".oaa-title{font-size:17px;font-weight:600}",
    ".oaa-tip{font-size:12px;color:#909399}",
    ".oaa-right{margin-left:auto;display:flex;gap:10px;align-items:center}",
    ".oaa-kw{border:1px solid #dcdfe6;border-radius:4px;padding:7px 10px;font-size:13px;outline:none;width:180px}",
    ".oaa-btn{border:none;border-radius:4px;padding:8px 16px;font-size:13px;cursor:pointer;background:#409eff;color:#fff}",
    ".oaa-btn:hover{opacity:.85}",
    ".oaa-tbl{width:100%;border-collapse:collapse;font-size:13px}",
    ".oaa-tbl th{color:#909399;font-weight:500;text-align:left;padding:11px 14px;border-top:1px solid #ebeef5;border-bottom:1px solid #ebeef5;background:#fafafa}",
    ".oaa-tbl td{padding:11px 14px;border-bottom:1px solid #ebeef5}",
    ".oaa-tbl tr:nth-child(even){background:#f5f7fa}",
    ".oaa-op{border:1px solid #dcdfe6;background:#fff;border-radius:4px;padding:4px 9px;cursor:pointer;font-size:13px;margin-right:6px}",
    ".oaa-op:hover{border-color:#409eff;color:#409eff}",
    ".oaa-op.del:hover{border-color:#f56c6c;color:#f56c6c}",
    ".oaa-sw{position:relative;display:inline-block;width:40px;height:20px;cursor:pointer}",
    ".oaa-sw input{opacity:0;width:0;height:0}",
    ".oaa-sl{position:absolute;inset:0;background:#dcdfe6;border-radius:20px;transition:.2s}",
    ".oaa-sl:before{content:\"\";position:absolute;width:14px;height:14px;left:3px;top:3px;background:#fff;border-radius:50%;transition:.2s}",
    ".oaa-sw input:checked+.oaa-sl{background:#409eff}",
    ".oaa-sw input:checked+.oaa-sl:before{transform:translateX(20px)}",
    ".oaa-empty{color:#bbb;text-align:center;padding:30px 0;font-size:13px}",
    ".oaa-mask{position:fixed;inset:0;background:rgba(0,0,0,.35);display:none;align-items:flex-start;justify-content:center;z-index:3000}",
    ".oaa-mask.show{display:flex}",
    ".oaa-dlg{background:#fff;border-radius:8px;width:680px;max-width:92vw;margin-top:6vh;padding:18px 22px}",
    ".oaa-dlg h4{margin:0 0 14px;font-size:15px}",
    ".oaa-f{margin-bottom:12px;display:flex;align-items:center;gap:10px}",
    ".oaa-f label{font-size:13px;color:#606266;width:64px;flex:none}",
    ".oaa-f input[type=text]{flex:1;border:1px solid #dcdfe6;border-radius:4px;padding:7px 10px;font-size:13px;outline:none}",
    ".oaa-f textarea{flex:1;border:1px solid #dcdfe6;border-radius:4px;padding:8px 10px;font-size:13px;outline:none;min-height:180px;resize:vertical;font-family:inherit}",
    ".oaa-f input:focus,.oaa-f textarea:focus{border-color:#409eff}",
    ".oaa-tb{display:flex;gap:6px;align-items:center;margin-bottom:6px;flex-wrap:wrap}",
    ".oaa-tb button{border:1px solid #dcdfe6;background:#fff;border-radius:4px;padding:4px 10px;font-size:12px;cursor:pointer;color:#606266}",
    ".oaa-tb button:hover{border-color:#409eff;color:#409eff}",
    ".oaa-edit{flex:1;border:1px solid #dcdfe6;border-radius:4px;padding:10px 12px;font-size:13px;outline:none;min-height:200px;max-height:46vh;overflow:auto;background:#fff}",
    ".oaa-edit:focus{border-color:#409eff}",
    ".oaa-edit img{max-width:100%}",
    ".oaa-edit:empty:before{content:attr(data-ph);color:#bbb}",
    ".oaa-dops{display:flex;justify-content:flex-end;gap:10px;margin-top:14px}",
    ".oaa-btn.ghost{background:#fff;color:#606266;border:1px solid #dcdfe6}",
    ".oaa-toast{position:fixed;top:16px;left:50%;transform:translateX(-50%);background:#333;color:#fff;padding:8px 20px;border-radius:6px;font-size:13px;z-index:3100;opacity:0;transition:.25s;pointer-events:none}",
    ".oaa-toast.show{opacity:1}"
  ].join("");

  function style() {
    if (document.getElementById("oaa-style")) return;
    var s = document.createElement("style");
    s.id = "oaa-style";
    s.textContent = ST;
    document.head.appendChild(s);
  }
  function csrf() {
    var m = document.cookie.match(/(?:^|;\s*)csrftoken=([^;]+)/);
    return m ? decodeURIComponent(m[1]) : "";
  }
  function api(u, o) {
    o = o || {};
    o.credentials = "same-origin";
    var h = { Accept: "application/json", "X-CSRFToken": csrf() };
    if (o.body) h["Content-Type"] = "application/json";
    o.headers = Object.assign(h, o.headers || {});
    return fetch(u, o).then(function (r) { return r.text().then(function (t) { var j = {}; try { j = JSON.parse(t); } catch (e) {} return j; }); });
  }
  function esc(s) {
    return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;")
      .replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  var toastEl, toastH;
  function toast(s) {
    if (!toastEl) {
      toastEl = document.createElement("div");
      toastEl.className = "oaa-toast";
      document.body.appendChild(toastEl);
    }
    toastEl.textContent = s;
    toastEl.classList.add("show");
    clearTimeout(toastH);
    toastH = setTimeout(function () { toastEl.classList.remove("show"); }, 1800);
  }
  function fmt(t) {
    return t ? String(t).replace("T", " ").slice(0, 19) : "-";
  }
  function plainToHtml(s) {
    return esc(s).replace(/\n/g, "<br />");
  }
  function htmlToPlain(s) {
    return String(s || "").replace(/<br\s*\/?>/gi, "\n").replace(/<\/p>/gi, "\n").replace(/<[^>]+>/g, "")
      .replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&").replace(/&quot;/g, "\"");
  }

  var rows = [];

  function load() {
    return api("/api/admin/announcement/own/?limit=200&paging=true").then(function (j) {
      rows = (j && j.data && j.data.results) || [];
      paint();
    });
  }

  function author(a) {
    var c = a.created_by;
    return typeof c === "string" ? c : (c && c.username) || "-";
  }

  function paint() {
    var box = document.getElementById("oaa-list");
    if (!box) return;
    var kw = (document.getElementById("oaa-kw") || {}).value || "";
    kw = kw.trim().toLowerCase();
    var list = kw ? rows.filter(function (a) { return (a.title || "").toLowerCase().indexOf(kw) >= 0; }) : rows;
    if (!list.length) {
      box.innerHTML = '<div class="oaa-empty">' + (kw ? "没有匹配的公告" : "还没有发布过公告，点右上角「新建公告」") + "</div>";
      return;
    }
    var h = '<table class="oaa-tbl"><tr><th>ID</th><th>Title</th><th>CreateTime</th><th>LastUpdateTime</th><th>Author</th><th>Visible</th><th>Option</th></tr>';
    list.forEach(function (a) {
      h += "<tr><td>" + a.id + "</td><td><b>" + esc(a.title) + "</b></td><td>" + fmt(a.create_time) +
        "</td><td>" + fmt(a.last_update_time) + "</td><td>" + esc(author(a)) + "</td>" +
        '<td><label class="oaa-sw"><input type="checkbox" ' + (a.visible ? "checked" : "") +
        ' onchange="__oaaToggle(' + a.id + ',this.checked)"><span class="oaa-sl"></span></label></td>' +
        '<td><button class="oaa-op" onclick="__oaaEdit(' + a.id + ')">✎</button>' +
        '<button class="oaa-op del" onclick="__oaaDel(' + a.id + ')">🗑</button></td></tr>';
    });
    box.innerHTML = h + "</table>";
  }

  function save(a) {
    return api("/api/admin/announcement/own/", { method: "PUT", body: JSON.stringify(a) })
      .then(function (j) {
        if (j && j.error === null) return true;
        toast((j && j.error) || "保存失败");
        return false;
      });
  }

  window.__oaaToggle = function (id, vis) {
    var a = rows.filter(function (x) { return x.id === id; })[0];
    if (!a) return;
    save({ id: id, title: a.title, content: a.content, visible: vis }).then(function (ok) {
      if (ok) { toast(vis ? "已设为可见" : "已隐藏（主页不再展示）"); load(); }
    });
  };

  window.__oaaDel = function (id) {
    if (!confirm("确定删除公告 #" + id + "？删除后主页立即消失。")) return;
    api("/api/admin/announcement/own/?id=" + id, { method: "DELETE" }).then(function (j) {
      if (j && j.error === null) { toast("已删除公告 " + id); load(); }
      else toast((j && j.error) || "删除失败");
    });
  };

  function sanitizeHtml(h) {
    var d = document.createElement("div");
    d.innerHTML = String(h || "");
    [].slice.call(d.querySelectorAll("script,style,iframe,object,embed,form,link,meta")).forEach(function (n) { n.remove(); });
    [].slice.call(d.querySelectorAll("*")).forEach(function (n) {
      [].slice.call(n.attributes).forEach(function (at) {
        var v = (at.value || "").replace(/\s/g, "").toLowerCase();
        if (/^on/i.test(at.name) || ((at.name === "href" || at.name === "src") && v.indexOf("javascript:") === 0)) n.removeAttribute(at.name);
        if (at.name === "style") {
          var sv = v.replace(/expression\(|url\s*\(\s*['"]?javascript/g);
          n.setAttribute("style", sv);
        }
      });
    });
    return d.innerHTML;
  }

  function uploadFile(input, kind) {
    var f = input.files && input.files[0];
    if (!f) return;
    if (kind === "image" && f.size > 5 * 1024 * 1024) { toast("图片请控制在 5MB 以内"); return; }
    if (kind === "file" && f.size > 20 * 1024 * 1024) { toast("文档请控制在 20MB 以内"); return; }
    var fd = new FormData();
    fd.append(kind === "image" ? "image" : "file", f);
    toast("上传中…");
    fetch(kind === "image" ? "/api/admin/upload_image/" : "/api/admin/upload_file/", {
      method: "POST", credentials: "same-origin", body: fd
    }).then(function (r) { return r.json(); }).then(function (j) {
      var ed = document.getElementById("oaa-d-edit");
      if (!ed) return;
      ed.focus();
      if (j && j.success) {
        if (kind === "image") {
          document.execCommand("insertHTML", false, '<img src="' + j.file_path + '" alt="' + esc(f.name) + '">');
        } else {
          document.execCommand("insertHTML", false, '<a href="' + j.file_path + '" download target="_blank">📎 ' + esc(j.file_name || f.name) + "</a>");
        }
        toast("已插入");
      } else toast((j && j.msg) || "上传失败");
    }).catch(function () { toast("上传失败，请重试"); });
  }

  window.__oaaCmd = function (cmd) {
    document.getElementById("oaa-d-edit").focus();
    document.execCommand(cmd, false, null);
  };
  window.__oaaColor = function (el) {
    document.getElementById("oaa-d-edit").focus();
    document.execCommand("foreColor", false, el.value);
  };
  window.__oaaUp = function (kind, el) { uploadFile(el, kind); el.value = ""; };

  function dialog(title, a) {
    closeDialog();
    var m = document.createElement("div");
    m.id = "oaa-dlg-mask";
    m.className = "oaa-mask show";
    m.innerHTML = '<div class="oaa-dlg"><h4>' + title + "</h4>" +
      '<div class="oaa-f"><label>标题</label><input type="text" id="oaa-d-title" maxlength="64" value="' + esc(a ? a.title : "") + '"></div>' +
      '<div class="oaa-f"><label>可见</label><label class="oaa-sw"><input type="checkbox" id="oaa-d-vis" ' +
      (a && !a.visible ? "" : "checked") + '><span class="oaa-sl"></span></label><span style="font-size:12px;color:#909399">开启后显示在网站主页公告栏</span></div>' +
      '<div class="oaa-f" style="align-items:stretch;flex-direction:column">' +
      '<div class="oaa-tb">' +
      '<button type="button" onclick="__oaaCmd(\'bold\')"><b>B</b></button>' +
      '<button type="button" onclick="__oaaCmd(\'italic\')"><i>I</i></button>' +
      '<button type="button" onclick="__oaaCmd(\'insertUnorderedList\')">• 列表</button>' +
      '<label style="font-size:12px;color:#909399">颜色</label><input type="color" value="#f56c6c" style="width:28px;height:24px;border:none;padding:0;cursor:pointer" onchange="__oaaColor(this)">' +
      '<button type="button" onclick="document.getElementById(\'oaa-f-img\').click()">🖼 上传图片</button>' +
      '<button type="button" onclick="document.getElementById(\'oaa-f-file\').click()">📎 上传文档</button>' +
      '<input type="file" id="oaa-f-img" accept=".jpg,.jpeg,.png,.gif,.bmp" style="display:none" onchange="__oaaUp(\'image\',this)">' +
      '<input type="file" id="oaa-f-file" style="display:none" onchange="__oaaUp(\'file\',this)">' +
      "</div>" +
      '<div class="oaa-edit" id="oaa-d-edit" contenteditable="true" data-ph="公告正文：可输入文字、加粗/颜色，插入图片和文档附件">' +
      (a ? sanitizeHtml(a.content) : "") + "</div></div>" +
      '<div class="oaa-dops"><button class="oaa-btn ghost" onclick="__oaaCancel()">取消</button>' +
      '<button class="oaa-btn" onclick="__oaaSave(' + (a ? a.id : 0) + ")\">确 定</button></div></div>";
    document.body.appendChild(m);
    m.addEventListener("click", function (e) { if (e.target === m) closeDialog(); });
  }
  function closeDialog() {
    var m = document.getElementById("oaa-dlg-mask");
    if (m) m.remove();
  }
  window.__oaaCancel = closeDialog;
  window.__oaaSave = function (id) {
    var t = document.getElementById("oaa-d-title").value.trim();
    var ed = document.getElementById("oaa-d-edit");
    var html = sanitizeHtml(ed.innerHTML).replace(/(<br\s*\/?>|<div><br\s*\/?><\/div>)+$/i, "").trim();
    var v = document.getElementById("oaa-d-vis").checked;
    if (!t) { toast("请填写标题"); return; }
    if (!html || html === "<br>") { toast("请填写内容"); return; }
    var body = { title: t, content: html, visible: v };
    var p = id ? (body.id = id, save(body))
      : api("/api/admin/announcement/own/", { method: "POST", body: JSON.stringify(body) }).then(function (j) {
          if (j && j.error === null) return true;
          toast((j && j.error) || "发布失败");
          return false;
        });
    p.then(function (ok) {
      if (!ok) return;
      closeDialog();
      toast(id ? "已保存修改" : "公告已发布，网站主页即可看到");
      load();
    });
  };
  window.__oaaEdit = function (id) {
    var a = rows.filter(function (x) { return x.id === id; })[0];
    if (a) dialog("编辑公告 #" + id, a);
  };
  window.__oaaNew = function () { dialog("新建公告", null); };
  window.__oaaKw = function () { paint(); };

  window.__ojAnnRender = function (container) {
    style();
    container.innerHTML =
      '<div class="oaa-card">' +
      '<div class="oaa-head"><span class="oaa-title">公告</span>' +
      '<span class="oaa-tip">仅管理自己发布的公告 · 发布的公告会显示在网站主页公告栏</span>' +
      '<span class="oaa-right"><input class="oaa-kw" id="oaa-kw" placeholder="Keywords" oninput="__oaaKw()">' +
      '<button class="oaa-btn" onclick="__oaaNew()">＋ 新建公告</button></span></div>' +
      '<div id="oaa-list"></div>' +
      "</div>";
    load();
  };
})();
