/* ===== 喷火龙宠物：首页公告卡 + 导航条飞行宠物（数据源 /api/dragon/） ===== */
(function () {
  if (window.__OJ_DRAGON_LOADED__) return;
  window.__OJ_DRAGON_LOADED__ = true;

  var GIF = "/public/upload/charizard_pet.gif";
  var NAMES = ["未获得", "幼龙", "少年龙", "青年龙", "壮年龙", "MAX龙"];
  var ST = [
    /* —— 266 轻浮雕·仪表数字 皮肤（仅样式，逻辑/文案不变） —— */
    ".ojdn-note{position:relative;width:210px;min-height:110px;border-radius:22px;padding:16px 14px 12px;",
    "background:linear-gradient(180deg,#fbfcfe,#f2f5fa);",
    "box-shadow:0 6px 16px rgba(60,80,120,.16),inset 0 1px 0 #fff;transform:none!important;transition:.18s}",
    ".ojdn-note:hover{transform:translateY(-4px)!important;box-shadow:0 10px 22px rgba(60,80,120,.2),inset 0 1px 0 #fff}",
    ".ojdn-note:before{content:'';position:absolute;top:-10px;left:16px;width:16px;height:26px;",
    "border:2.5px solid #a9b6c9;border-bottom:none;border-radius:8px 8px 0 0;background:transparent}",
    ".ojdn-h{display:flex;align-items:center;gap:8px;margin-bottom:10px}",
    ".ojdn-note .ojdn-t:not(.z):not(.z):not(.z):not(.z){font-size:14px;font-weight:700;color:#33415c!important}",
    ".ojdn-note .ojdn-lv:not(.z):not(.z):not(.z):not(.z){margin-left:auto;font-size:11px;font-weight:600;color:#fff!important;border-radius:14px;padding:3px 11px;",
    "background:linear-gradient(180deg,#ffa94d,#f08c1a);box-shadow:0 3px 7px rgba(240,140,26,.4),inset 0 1px 0 rgba(255,255,255,.5)}",
    ".ojdn-pet{height:74px;display:flex;align-items:center;justify-content:center;font-size:40px;margin:2px 0 10px;",
    "border-radius:16px;background:#e9edf4;box-shadow:inset 2px 2px 6px rgba(60,80,120,.2),inset -2px -2px 6px #fff}",
    ".ojdn-pet img{height:60px;filter:contrast(1.2) saturate(1.4) drop-shadow(0 3px 5px rgba(60,80,120,.25));animation:ojdnH 2.4s ease-in-out infinite}",
    "@keyframes ojdnH{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}",
    ".ojdn-note .ojdn-k{display:flex;justify-content:space-between;align-items:center;padding:7px 11px;font-size:12.5px;color:#5a6b85!important;",
    "border-radius:12px;background:#eef1f7;box-shadow:inset 1.5px 1.5px 4px rgba(60,80,120,.18),inset -1.5px -1.5px 4px #fff;margin-bottom:8px;border-bottom:none}",
    ".ojdn-note .ojdn-k b{color:#f08c1a!important;font-size:15px;font-weight:700;font-variant-numeric:tabular-nums}",
    ".ojdn-bar{height:10px;border-radius:6px;background:#e7ebf2;margin:4px 0 2px;overflow:hidden;",
    "box-shadow:inset 2px 2px 4px rgba(60,80,120,.25),inset -1px -1px 2px #fff}",
    ".ojdn-bar i{display:block;height:100%;border-radius:6px;background:linear-gradient(90deg,#ffc078,#f08c1a);",
    "box-shadow:0 0 6px rgba(240,140,26,.5);transition:width .5s}",
    ".ojdn-note .ojdn-cap{font-size:11px;color:#93a1b5!important}",
    ".ojdn-note .ojdn-warn{margin-top:7px;background:#fdeeee;color:#c0392b!important;border-radius:10px;padding:6px 10px;font-size:11.5px;",
    "box-shadow:inset 1.5px 1.5px 4px rgba(192,57,43,.14)}",
    ".ojdn-note .ojdn-rules{margin-top:10px;padding-top:0;font-size:11.5px;color:#5a6b85!important;border-top:none}",
    ".ojdn-note .ojdn-rules summary{cursor:pointer;font-weight:600;color:#5a6b85!important;outline:none;font-size:12px;list-style:none;",
    "padding:7px 12px;border-radius:12px;background:#eef1f7;",
    "box-shadow:inset 1.5px 1.5px 4px rgba(60,80,120,.18),inset -1.5px -1.5px 4px #fff}",
    ".ojdn-rules summary::-webkit-details-marker{display:none}",
    ".ojdn-rules[open] summary{background:linear-gradient(180deg,#fdfefe,#eef2f8);box-shadow:0 3px 7px rgba(60,80,120,.15),inset 0 1px 0 #fff}",
    ".ojdn-rules table{width:100%;border-collapse:collapse;font-size:11px;margin-top:8px}",
    ".ojdn-note .ojdn-rules th{background:#e7ebf2;box-shadow:inset 1px 1px 3px rgba(60,80,120,.15);padding:5px 7px;text-align:left;border-radius:6px;color:#5a6b85!important}",
    ".ojdn-note .ojdn-rules td{padding:5px 7px;border-bottom:1px solid #e4e9f1;color:#5a6b85!important}",
    ".ojdn-note .ojdn-rules tr.cur td{color:#f08c1a!important;font-weight:700}",
    ".ojdn-note .ojdn-rules tr.cur td b,.ojdn-note .ojdn-rules tr.cur td span{color:#f08c1a!important}",
    ".ojdn-petnav{position:fixed;z-index:1200;top:24px;left:-150px;height:var(--ph,56px);cursor:pointer;pointer-events:auto}",
    ".ojdn-petnav img{height:100%;width:auto;transform:scaleX(-1);filter:contrast(1.3) saturate(1.7) drop-shadow(0 0 6px rgba(255,145,0,.85))}",
    ".ojdn-petnav.ojdn-jump{animation:ojdnJ .5s}",
    "@keyframes ojdnJ{30%{margin-top:-16px}60%{margin-top:2px}}",
    ".ojdn-himg{height:20px;vertical-align:middle;filter:contrast(1.2) saturate(1.4)}",
    ".ojdn-cfg{display:none!important}",
    ".ojdn-pick{cursor:pointer;user-select:none}",
    ".ojdn-pop{position:absolute;right:12px;top:42px;z-index:30;padding:7px;display:none;",
    "background:#eef1f7;border-radius:14px;box-shadow:inset 2px 2px 5px rgba(60,80,120,.25),inset -2px -2px 5px #fff,0 8px 18px rgba(60,80,120,.2)}",
    ".ojdn-note .ojdn-pop span:not(.z):not(.z):not(.z):not(.z){display:block;padding:6px 16px;font-size:12.5px;color:#5a6b85!important;border-radius:9px;cursor:pointer;white-space:nowrap}",
    ".ojdn-note .ojdn-pop span:hover{background:linear-gradient(180deg,#fdfefe,#e9edf4);box-shadow:0 2px 5px rgba(60,80,120,.15);color:#f08c1a!important}"
  ].join("");

  var data = null, lastFetch = 0, noteEl = null;

  function css() {
    if (document.getElementById("ojdn-style")) return;
    var s = document.createElement("style");
    s.id = "ojdn-style";
    s.textContent = ST;
    document.head.appendChild(s);
  }

  function fetchStatus() {
    if (Date.now() - lastFetch < 55000 && data) { paint(); return; }
    lastFetch = Date.now();
    fetch("/api/dragon/", { credentials: "same-origin", headers: { Accept: "application/json" } })
      .then(function (r) { return r.json(); })
      .then(function (j) {
        if (j && j.error === null) { data = j.data; paint(); }
      }).catch(function () {});
  }

  function noteHTML(d) {
    var badge = isAdmin === true
      ? '<span class="ojdn-lv ojdn-pick" onclick="ojdnPick(event)">' + d.stage_name + " ▾</span>"
      : '<span class="ojdn-lv">' + d.stage_name + "</span>";
    var h = '<div class="ojdn-h"><img class="ojdn-himg" src="' + GIF + '" alt="">' + '<span class="ojdn-t">我的喷火龙</span>' + badge;
    if (isAdmin === true) {
      h += '<div class="ojdn-pop" id="ojdn-pop">' + ["无龙", "幼龙", "少年龙", "青年龙", "壮年龙", "MAX龙"].map(function (n, i) {
        return "<span onclick=\"setDragonStage(" + i + ')\">' + n + "</span>";
      }).join("") + "</div>";
    }
    h += "</div>";
    h += '<div class="ojdn-pet">' + (d.alive ? '<img src="' + GIF + '" alt="">' : (d.streak > 0 ? "🥚" : "💤")) + '</div>';
    h += '<div class="ojdn-k"><span>连续打卡' + (d.today_checked ? " ✓" : "") + '</span><b>' + d.streak + ' 天</b></div>';
    h += '<div class="ojdn-k"><span>距下次变大</span><b>' + (d.stage >= 5 ? "已是 MAX 👑" : "再 " + d.days_to_next + " 天 → " + d.next_stage) + '</b></div>';
    if (d.coins_per_ac > 0)
      h += '<div class="ojdn-k"><span>今日吐币 / 上限</span><b>' + d.coins_today + ' / ' + d.coins_cap + '</b></div>';
    var goal = d.stage >= 5 ? 90 : [7, 14, 30, 60, 90][d.stage];
    var prev = d.stage > 0 ? [7, 14, 30, 60, 90][d.stage - 1] : 0;
    var pct = Math.max(0, Math.min(100, Math.round((d.streak - prev) / Math.max(1, goal - prev) * 100)));
    h += '<div class="ojdn-bar"><i style="width:' + pct + '%"></i></div>';
    h += '<div class="ojdn-cap">' + (d.alive ? "当前阶段进度 " : "孵化进度 ") + Math.min(d.streak, goal) + ' / ' + goal + '</div>';
    if (d.alive && d.starve_in !== null && d.starve_in <= 3)
      h += '<div class="ojdn-warn">⚠️ 已 ' + (6 - d.starve_in) + ' 天没练新题，再 ' + d.starve_in + ' 天喷火龙会饿死！</div>';
    h += '<details class="ojdn-rules"><summary>🔥 规则：获得 / 变大 / 吐金币</summary><table>' +
      '<tr><th>连续打卡</th><th>形态</th><th>吐币</th></tr>' +
      [[7, "🐣 幼龙", "—"], [14, "🐲 少年龙", "—"], [30, "🔥 青年龙", "+1🪙/次 限5"], [60, "⚡ 壮年龙", "+2🪙/次 限10"], [90, "👑 MAX龙", "+3🪙/次 限15"]]
        .map(function (r) { return '<tr class="' + (r[0] === [7,14,30,60,90][d.stage] && d.alive ? "cur" : "") + '"><td>' + r[0] + ' 天</td><td>' + r[1] + '</td><td>' + r[2] + '</td></tr>'; }).join("") +
      '</table><div style="margin-top:5px">只有<b>题库新题首次 AC</b> 才打卡吐币；题单/比赛不算。断 5 整天饿死，再连续 7 天重新孵化。</div></details>';
    return h;
  }

  window.ojdnPick = function (ev) {
    ev.stopPropagation();
    var p = document.getElementById("ojdn-pop");
    if (p) p.style.display = p.style.display === "block" ? "none" : "block";
  };
  document.addEventListener("click", function (ev) {
    var p = document.getElementById("ojdn-pop");
    if (p && !p.contains(ev.target)) p.style.display = "none";
  });

  var lastKey = "";
  function paint() {
    if (!data) return;
    css();
    var key = [data.stage, data.streak, data.coins_today, data.today_checked, data.starve_in, isAdmin].join("|");
    /* 公告卡：插到便签墙首位；内容未变不重绘（否则 details 展开会被自己合上） */
    var anchor = document.querySelector(".announcement");
    if (anchor && anchor.parentNode) {
      if (!noteEl || !noteEl.isConnected) {
        noteEl = document.createElement("div");
        noteEl.className = "ojdn-note";
        anchor.parentNode.insertBefore(noteEl, anchor);
        lastKey = "";
      }
      if (key !== lastKey) {
        noteEl.innerHTML = noteHTML(data);
        lastKey = key;
      }
    }
    /* 导航宠物 */
    var pet = document.getElementById("ojdn-petnav");
    if (data.alive) {
      if (!pet) {
        pet = document.createElement("div");
        pet.id = "ojdn-petnav";
        pet.className = "ojdn-petnav";
        pet.innerHTML = '<img src="' + GIF + '" alt="我的喷火龙">';
        pet.title = "连续打卡 " + data.streak + " 天 · " + data.stage_name;
        document.body.appendChild(pet);
        startFly();
      } else {
        pet.title = "连续打卡 " + data.streak + " 天 · " + data.stage_name;
      }
      pet.style.setProperty("--ph", data.size_px + "px");
      pet.style.display = "";
    } else if (pet) {
      pet.style.display = "none";
    }
    paintCfg();
  }

  var flyX = -150, flyTimer = null;
  function startFly() {
    if (flyTimer) return;
    flyTimer = setInterval(function () {
      var pet = document.getElementById("ojdn-petnav");
      if (!pet || pet.style.display === "none") return;
      var vw = document.documentElement.clientWidth, pw = pet.offsetWidth || 80;
      flyX += (vw + pw + 260) / (26 * 20); /* ~26s 一圈 */
      if (flyX > vw + 60) flyX = -pw - 60;
      pet.style.left = flyX + "px";
    }, 50);
  }

  var STAGE_NAMES = ["未获得", "幼龙", "少年龙", "青年龙", "壮年龙", "MAX龙"];
  var isAdmin = null, cfgEl = null;

  function csrf() {
    var m = document.cookie.match(/(?:^|;\s*)csrftoken=([^;]+)/);
    return m ? decodeURIComponent(m[1]) : "";
  }

  function checkAdmin(cb) {
    if (isAdmin !== null) return cb(isAdmin);
    fetch("/api/profile/", { credentials: "same-origin", headers: { Accept: "application/json" } })
      .then(function (r) { return r.json(); })
      .then(function (j) {
        var u = j && j.data && j.data.user;
        isAdmin = !!(u && u.admin_type && u.admin_type !== "Regular User");
        cb(isAdmin);
      }).catch(function () { cb(false); });
  }

  function paintCfg() {
    /* 调试面板已下线：形态选择统一走首页卡徽章下拉；顺带清掉历史残留节点 */
    var stale = document.querySelectorAll(".ojdn-cfg");
    for (var i = 0; i < stale.length; i++) stale[i].remove();
    cfgEl = null;
  }

  window.setDragonStage = function (n) {
    fetch("/api/dragon/set/", {
      method: "POST", credentials: "same-origin",
      headers: { "Content-Type": "application/json", "X-CSRFToken": csrf() },
      body: JSON.stringify({ stage: n })
    }).then(function (r) { return r.json(); }).then(function (j) {
      if (j && j.error === null) { data = j.data; paint(); paintCfg(); }
      else if (window.$Message) window.$Message.error((j && j.error) || "设置失败");
    });
  };

  function onDom() {
    if (location.pathname === "/" && document.querySelector(".announcement")) {
      checkAdmin(function () { fetchStatus(); });
    } else if (/^\/profile\/settings/.test(location.pathname)) {
      checkAdmin(function (ok) {
        if (!ok) return;
        paintCfg();
        lastFetch = 0;
        fetchStatus();
      });
    }
  }

  var mo = new MutationObserver(function () {
    if (window.__ojdnThrottle) return;
    window.__ojdnThrottle = true;
    setTimeout(function () { window.__ojdnThrottle = false; onDom(); }, 300);
  });

  function boot() {
    css();
    mo.observe(document.body, { childList: true, subtree: true });
    window.addEventListener("popstate", function () { setTimeout(onDom, 300); });
    onDom();
    setInterval(function () { if (location.pathname === "/") fetchStatus(); }, 60000);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
