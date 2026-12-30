#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""usage: build_flagPL.py <OLD_FLAG> <NEW_FLAG>
Tail = announce_admin.js + theme.js + problem_list.js. Injects problem-list pages.
dist.zip keeps __STATIC_CDN_HOST__ placeholder (entrypoint replaces at container start).
Backs up dist.zip; restores on failure."""
import os, shutil, sys, time, zipfile

if len(sys.argv) != 3:
    raise SystemExit("usage: build_flagPL.py <old_flag> <new_flag>")
OLD_FLAG, NEW_FLAG = sys.argv[1], sys.argv[2]
HASH = "538b80c5d17227ef7fe2"
OJ_OLD = "oj.%s.%s.js" % (HASH, OLD_FLAG)
OJ_NEW = "oj.%s.%s.js" % (HASH, NEW_FLAG)

REPO = "/root/bdcode"
ZIP = os.path.join(REPO, "dist.zip")
STAGING = "/root/oj/acstyle_staging"
MODULES = ["announce_admin.js", "theme.js", "problem_list.js", "announce_notes.js", "coin_pos.js", "contest_cards.js", "code_rain.js", "tag_order.js", "problem_relief.js","user_approval.js","dragon_note.js","home_relief.js","pl_relief.js","status_relief.js"]
PAGES = ["problem-list.html", "problem-list-admin.html"]
WD = os.path.join(STAGING, "distwork_%s_%s" % (NEW_FLAG, time.strftime("%H%M%S")))
BK = os.path.join(STAGING, "_bak_%s_%s" % (NEW_FLAG, time.strftime("%Y%m%d%H%M%S")))


def head(path):
    with open(path, encoding="utf-8") as f:
        return f.readline().rstrip("\n")


def restore():
    b = os.path.join(BK, "dist.zip")
    if os.path.exists(b):
        shutil.copy2(b, ZIP)
        print("[RESTORED]", BK)


try:
    os.makedirs(BK, exist_ok=True)
    shutil.copy2(ZIP, os.path.join(BK, "dist.zip"))

    srcs = []
    for name in MODULES:
        p = os.path.join(STAGING, name)
        text = open(p, encoding="utf-8").read()
        if not text.strip():
            raise SystemExit("module empty: " + name)
        srcs.append((head(p), text))

    os.makedirs(WD)
    zipfile.ZipFile(ZIP).extractall(WD)
    DIST = os.path.join(WD, "dist")
    JS = os.path.join(DIST, "static", "js")
    src = os.path.join(JS, OJ_OLD)
    if not os.path.exists(src):
        raise SystemExit("OJ_OLD missing in zip: " + OJ_OLD)
    oj = open(src, encoding="utf-8", errors="surrogateescape").read()

    pos = [oj.find(mark) for mark, _ in srcs]
    pos = [p for p in pos if p >= 0]
    if not pos:
        raise SystemExit("no module marker found")
    idx = min(pos)

    new = oj[:idx].rstrip("\n") + "\n" + "\n".join(t for _, t in srcs)
    open(os.path.join(JS, OJ_NEW), "w", encoding="utf-8",
         errors="surrogateescape").write(new)
    print("[bundle] %d -> %d cut@%d" % (len(oj), len(new), idx))

    for name in PAGES:
        p = os.path.join(STAGING, name)
        if not os.path.exists(p):
            raise SystemExit("page missing: " + name)
        shutil.copy2(p, os.path.join(DIST, name))
        print("[page]", name)

    ip = os.path.join(DIST, "index.html")
    h = open(ip, encoding="utf-8").read()
    if h.count(OJ_OLD) != 1:
        raise SystemExit("index ref count=%d" % h.count(OJ_OLD))
    open(ip, "w", encoding="utf-8").write(h.replace(OJ_OLD, OJ_NEW))
    print("[index] %s -> %s (placeholder kept)" % (OJ_OLD, OJ_NEW))

    tmp = ZIP + ".new"
    with zipfile.ZipFile(tmp, "w", zipfile.ZIP_DEFLATED) as z:
        for root, dirs, files in os.walk(DIST):
            for name in files:
                full = os.path.join(root, name)
                z.write(full, "dist/" + os.path.relpath(full, DIST))
    shutil.move(tmp, ZIP)
    shutil.copy2(os.path.join(JS, OJ_NEW), "/root/" + OJ_NEW)
    print("[backup] " + BK)
    print("=== BUILD_%s OK ===" % NEW_FLAG.upper())
except SystemExit as e:
    print("[FAIL]", e)
    restore()
    sys.exit(1)
except Exception as e:
    import traceback
    traceback.print_exc()
    print("[FAIL-EXC]", e)
    restore()
    sys.exit(1)
