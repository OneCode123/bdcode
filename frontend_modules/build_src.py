# -*- coding: utf-8 -*-
# Build live15 = newdist.zip (pristine base)
#   + OJ bundle: same modules as live14 except user_approval.js (admin-only, moved to admin bundle)
#   + Admin bundle: user_approval.js + admin_menu.js + adm_announce.js appended to admin base.
# Reads /root/oj/newdist.zip, outputs to /root/oj/live15work.
import zipfile, os, shutil

STAGING = "/root/oj/acstyle_staging"
OUT = "/root/oj/live15work"

MODULES = ["announce_admin.js", "theme.js", "problem_list.js", "announce_notes.js", "coin_badge.js",
           "coin_pos.js", "contest_cards.js", "code_rain.js", "tag_order.js", "problem_relief.js",
           "dragon_note.js", "home_relief.js", "pl_relief.js", "status_relief.js",
           "rank_feedback.js", "rank_search.js"]
# Admin-page modules (only effective on /admin/ pages, must live in the admin bundle):
# user_approval.js = 单个生成用户 + 待通过注册学员审批卡；admin_menu.js = 普通管理员侧边栏壳；
# adm_announce.js = 普通管理员公告管理视图
ADMIN_MODULES = ["user_approval.js", "admin_menu.js", "adm_announce.js"]

OJ_BASE = "oj.e987d7098a34d82f90df.js"
OJ_NEW = "oj.e987d7098a34d82f90df.live15.js"
AD_BASE = "admin.9b2cb5127e37688aebe0.js"
AD_NEW = "admin.9b2cb5127e37688aebe0.live15.js"

if os.path.exists(OUT):
    shutil.rmtree(OUT)
os.makedirs(OUT)
zipfile.ZipFile("/root/oj/newdist.zip").extractall(OUT)
DIST = os.path.join(OUT, "dist")
JS = os.path.join(DIST, "static", "js")

srcs = []
for name in MODULES:
    t = open(os.path.join(STAGING, name), encoding="utf-8").read()
    assert t.strip(), "empty module: " + name
    srcs.append(t)
base = open(os.path.join(JS, OJ_BASE), encoding="utf-8", errors="surrogateescape").read()
new = base.rstrip("\n") + "\n" + "\n".join(srcs)
assert new.count("window.__rankSearchInit = 1") == 1, "rank_search module count error"
assert new.count("it.appendChild(makeButton(name, 0))") == 1, "rank_feedback dropdown button missing"
assert new.count("e.stopPropagation();\n      var t = e.target;") == 1, "rank_search drop mousedown fix missing"
assert new.count("acCbCoinGrad") == 2, "coin_badge neumorphic badge missing or duplicated"
assert new.count('id = "ac-coin-badge"') == 1, "coin badge builder count error"
assert new.count("function findCoin() {\n    return document.getElementById('ac-coin-badge');\n  }") == 1, "coin_pos findCoin mismatch"
assert new.count("金币：AC 新题 +5 · 查看错误样例 -10") == 1, "coin badge tooltip +5 missing or duplicated"
assert "AC 新题 +10" not in new, "stale +10 tooltip still present"
assert "__OJ_USER_APPROVAL_LOADED__" not in new, "admin-only user_approval module must not be in oj bundle"
open(os.path.join(JS, OJ_NEW), "w", encoding="utf-8", errors="surrogateescape").write(new)

ip = os.path.join(DIST, "index.html")
h = open(ip, encoding="utf-8").read()
assert h.count(OJ_BASE) == 1, "oj ref count=%d" % h.count(OJ_BASE)
h = h.replace(OJ_BASE, OJ_NEW).replace("__STATIC_CDN_HOST__/", "")
open(ip, "w", encoding="utf-8").write(h)

ad_srcs = []
for name in ADMIN_MODULES:
    t = open(os.path.join(STAGING, name), encoding="utf-8").read()
    assert t.strip(), "empty admin module: " + name
    ad_srcs.append(t)
abase = open(os.path.join(JS, AD_BASE), encoding="utf-8", errors="surrogateescape").read()
for marker in ("__OJ_USER_APPROVAL_LOADED__", "__OJ_ADMIN_MENU_LOADED__", "__OJ_ADM_ANN_LOADED__",
               'id="oja-g-u"', "/api/admin/user/single/", "window.__ojAnnRender"):
    assert abase.count(marker) == 0, "admin base already contains %s" % marker
anew = abase.rstrip("\n") + "\n" + "\n".join(ad_srcs)
assert anew.count("window.__OJ_USER_APPROVAL_LOADED__ = true;") == 1, "user_approval admin module count error"
assert anew.count("window.__OJ_ADMIN_MENU_LOADED__ = true;") == 1, "admin_menu module count error"
assert anew.count("window.__OJ_ADM_ANN_LOADED__ = true;") == 1, "adm_announce module count error"
assert anew.count('id="oja-g-u"') == 1, "single-user create form missing or duplicated"
assert anew.count("/api/admin/user/single/") == 1, "single-user create api call count error"
assert anew.count("window.__ojaGen = function") == 1, "single-user create handler count error"
assert anew.count("window.__ojAnnRender = function") == 1, "announce renderer count error"
assert anew.count("/api/admin/user/approval/") == 2, "approval api call count error"
open(os.path.join(JS, AD_NEW), "w", encoding="utf-8", errors="surrogateescape").write(anew)

ap = os.path.join(DIST, "admin", "index.html")
a = open(ap, encoding="utf-8").read()
assert a.count(AD_BASE) == 1, "admin ref count=%d" % a.count(AD_BASE)
a = a.replace(AD_BASE, AD_NEW).replace("__STATIC_CDN_HOST__/", "")
open(ap, "w", encoding="utf-8").write(a)

print("OK live15 oj bytes=%d modules=%d admin bytes=%d admin_modules=%d" %
      (len(new), len(srcs), len(anew), len(ad_srcs)))
print("OUT=" + OUT)
