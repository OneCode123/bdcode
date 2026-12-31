# -*- coding: utf-8 -*-
import zipfile, os, shutil, time
STAGING = "/root/oj/acstyle_staging"
WD = "/root/oj/srcwork_" + time.strftime("%H%M%S")
MODULES = ["announce_admin.js","theme.js","problem_list.js","announce_notes.js","coin_badge.js","cyber.js","coin_pos.js","contest_cards.js","code_rain.js","tag_order.js","problem_relief.js","user_approval.js","dragon_note.js","home_relief.js","pl_relief.js","status_relief.js"]
OJ_BASE = "oj.e0d114b808ced819af00.js"
OJ_NEW  = "oj.e0d114b808ced819af00.live8.js"
AD_BASE = "admin.d9f5a4fd17e1fa1de973.js"
AD_NEW  = "admin.494eec8a39341f970de2.live8.js"
os.makedirs(WD)
zipfile.ZipFile("/root/oj/newdist.zip").extractall(WD)
DIST = os.path.join(WD, "dist"); JS = os.path.join(DIST, "static", "js")
srcs = []
for name in MODULES:
    t = open(os.path.join(STAGING, name), encoding="utf-8").read()
    assert t.strip(), name
    srcs.append(t)
base = open(os.path.join(JS, OJ_BASE), encoding="utf-8").read()
open(os.path.join(JS, OJ_NEW), "w", encoding="utf-8").write(base.rstrip("\n") + "\n" + "\n".join(srcs))
ip = os.path.join(DIST, "index.html")
h = open(ip, encoding="utf-8").read()
assert h.count(OJ_BASE) == 1, "oj ref %d" % h.count(OJ_BASE)
open(ip, "w", encoding="utf-8").write(h.replace(OJ_BASE, OJ_NEW).replace("__STATIC_CDN_HOST__/", ""))
tail = open("/tmp/fwtail.js", encoding="utf-8", errors="surrogateescape").read()
ab = open(os.path.join(JS, AD_BASE), encoding="utf-8").read()
open(os.path.join(JS, AD_NEW), "w", encoding="utf-8", errors="surrogateescape").write(ab.rstrip("\n") + "\n" + tail + "\n" + open("/root/oj/acstyle_staging/admin_cyber.js", encoding="utf-8").read())
ap = os.path.join(DIST, "admin", "index.html")
a = open(ap, encoding="utf-8").read()
assert a.count(AD_BASE) == 1, "admin ref %d" % a.count(AD_BASE)
open(ap, "w", encoding="utf-8").write(a.replace(AD_BASE, AD_NEW).replace("__STATIC_CDN_HOST__/", ""))
for name in ["problem-list.html", "problem-list-admin.html", "user-approval-admin.html"]:
    p = os.path.join(STAGING, name)
    if os.path.exists(p): shutil.copy2(p, os.path.join(DIST, name))
open("/root/oj/SRCWORK", "w").write(WD)
print("OK", WD)
