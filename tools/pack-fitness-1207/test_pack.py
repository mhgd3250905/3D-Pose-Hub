#!/usr/bin/env python3
"""End-to-end self-test of the fitness-1207 r2-v45 tools with fake render dirs, a fake public origin and a fake R2 client.

  python tools/pack-fitness-1207/test_pack.py [--work <tmp dir>] [--keep]
No network, no F: drive, no real R2. Last line: {"passed": n, "total": n, "failed": [...]}; exit 0 only when all pass.
Fixtures: 248 fake V5 packages (real 720px VP9-alpha loop of 3 frames + real 1080 transparent PNGs; other listed files are
small stand-ins with correct bytes / SHA in package.json): 21 in R1 (h-pistol-box-squat under R1/pistol-r3), 21 in R2,
h-prone-bench-head-lift in YAO, the rest in two "older runs" named by an inventory text file.
"""
from __future__ import annotations

import argparse
from hashlib import md5, sha256
import json
import os
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
import common as C  # noqa: E402

RESULTS = []


def check(name, cond, detail=""):
    RESULTS.append((name, bool(cond), detail))
    print(("PASS " if cond else "FAIL ") + name + ("" if cond else f"  {detail}"), flush=True)


def run(args, env=None):
    e = {**os.environ, "P45_TEST": "1", "P45_TEST_PRESET": "ultrafast", "PYTHONUTF8": "1", **(env or {})}
    p = subprocess.run([sys.executable, *args], capture_output=True, text=True, encoding="utf-8", env=e, cwd=C.ROOT)
    last = (p.stdout.strip().splitlines() or ["{}"])[-1]
    try:
        js = json.loads(last)
    except json.JSONDecodeError:
        js = {"raw": last, "stderr": p.stderr[-800:]}
    return p.returncode, js, p


def ref(root, path, **extra):
    data = path.read_bytes()
    return {"path": path.relative_to(root).as_posix(), "sha256": sha256(data).hexdigest(), "bytes": len(data), **extra}


def make_media(work):
    """One real 3-frame 720 VP9-alpha loop and one real 1080 RGBA PNG, shared by every fake package."""
    import numpy as np
    from PIL import Image
    src = work / "_src"
    src.mkdir(parents=True, exist_ok=True)
    frames = []
    for i in range(3):
        a = np.zeros((720, 720, 4), np.uint8)
        a[200 + 10 * i:520, 260:460, :3] = (200, 120, 60)
        a[200 + 10 * i:520, 260:460, 3] = 255
        a[190 + 10 * i:200 + 10 * i, 260:460, 3] = 128
        frames.append(a.tobytes())
    webm = src / "loop.alpha.720.webm"
    p = subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgba", "-s", "720x720", "-r", "30", "-i", "pipe:0",
                        "-c:v", "libvpx-vp9", "-pix_fmt", "yuva420p", "-b:v", "0", "-crf", "30", "-deadline", "realtime",
                        "-cpu-used", "8", "-threads", "1", str(webm)], input=b"".join(frames), capture_output=True)
    assert p.returncode == 0, p.stderr
    big = np.zeros((1080, 1080, 4), np.uint8)
    big[300:800, 400:700] = (200, 120, 60, 255)
    png = src / "cover.transparent.1080.png"
    Image.fromarray(big, "RGBA").save(png)
    return webm, png


def make_package(root, aid, webm, png, recipe):
    pkg = root / "packages" / aid
    s = pkg / "v5-toon"
    (s / "dark").mkdir(parents=True, exist_ok=True)
    (s / "light").mkdir(parents=True, exist_ok=True)
    shutil.copyfile(webm, s / "loop.alpha.720.webm")
    shutil.copyfile(png, s / "cover.transparent.1080.png")
    shutil.copyfile(png, s / "first-frame.transparent.1080.png")
    (pkg / "framing.json").write_text(json.dumps({"crop": [0, 0, 1080, 1080]}))
    themes = {}
    for t in ("dark", "light"):
        d = s / t
        names = {"video": "loop.720.mp4", "cover": "cover.720.jpg", "thumbnail": "thumbnail.240.jpg", "start": "start.720.png",
                 "peak": "peak.720.png", "end": "end.720.png", "peakHighlightOff": "peak.highlight-off.720.png"}
        th = {}
        for k, n in names.items():
            (d / n).write_bytes(f"{aid}/{t}/{n}".encode())
            th[k] = ref(root, d / n)
        themes[t] = th
    pj = {"format": "pose-hub-action-package-v3@1", "actionId": aid, "profile": {"id": "v5", "sha256": "x"},
          "recipe": recipe, "fps": 30, "durationSeconds": 0.1, "loopFrames": 3, "framesUsed": 3,
          "framing": ref(root, pkg / "framing.json"), "keyframes": {"start": 0, "peak": 1, "end": 2}, "flags": {"sampledOnly": False},
          "skins": {"v5-toon": {"label": "V5", "status": "ok", "themes": themes,
                                "transparentLoop": ref(root, s / "loop.alpha.720.webm", frames=3, fps=30),
                                "transparentCover": ref(root, s / "cover.transparent.1080.png", frame=1),
                                "transparentFirstFrame": ref(root, s / "first-frame.transparent.1080.png", frame=0)}}}
    (pkg / "package.json").write_text(json.dumps(pj, ensure_ascii=False, indent=2))
    return pkg


def recipe_of(aid):
    hits = sorted((C.ROOT / "catalog/production").glob(f"*/recipes/{aid}.json"))
    if aid == "h-pistol-box-squat":
        hits = [C.ROOT / "catalog/production/fix-r1/recipes/h-pistol-box-squat.json"]
    p = hits[0]
    return {"path": p.relative_to(C.ROOT).as_posix(), "sha256": sha256(p.read_bytes()).hexdigest()}


def fixtures(work):
    ids = C.new_action_ids()
    webm, png = make_media(work)
    r1, r2, yao = work / "runs/r1", work / "runs/r2", work / "runs/yao"
    old_a, old_b = work / "runs/old-a", work / "runs/old-b"
    special = {"h-pistol-box-squat", "h-prone-bench-head-lift"}
    rest = [i for i in ids if i not in special]
    first, second, others = rest[:20], rest[20:41], rest[41:]
    for aid in first:
        make_package(r1, aid, webm, png, recipe_of(aid))
    make_package(r1 / "pistol-r3", "h-pistol-box-squat", webm, png, recipe_of("h-pistol-box-squat"))
    for aid in second:
        make_package(r2, aid, webm, png, recipe_of(aid))
    make_package(yao, "h-prone-bench-head-lift", webm, png, recipe_of("h-prone-bench-head-lift"))
    lines = ["# inventory (fake)  id  path"]
    for n, aid in enumerate(others):
        root = old_a if n % 2 else old_b
        pkg = make_package(root, aid, webm, png, recipe_of(aid))
        target = pkg / "v5-toon" / "dark" if n % 3 == 0 else pkg
        lines.append(f"{aid}\tok\t{target}")
    # stale copy of an R1 id in an old run (must NOT be picked: R1 has priority)
    make_package(old_a, first[0], webm, png, recipe_of(first[0]))
    (old_a / "packages" / first[0] / "v5-toon" / "light" / "loop.720.mp4").write_bytes(b"stale")
    lines.append(f"{first[0]}\tstale\t{old_a / 'packages' / first[0]}")
    inv = work / "runs/inventory.txt"
    inv.write_text("\n".join(lines) + "\n", encoding="utf-8")
    return ids, {"r1": r1, "r2": r2, "yao": yao, "inv": inv, "first": first, "others": others}


FAKE_TRANSPORT = r'''
import json, hashlib, os
from pathlib import Path
BUCKET = "posehub-media"
ROOT = Path(os.environ["P45_ORIGIN"])
LOG = Path(os.environ["P45_FAKE_R2_LOG"])
class R2:
    def request(self, method, key, data=None, headers=None, retry_missing=False):
        with open(LOG, "a") as f: f.write(json.dumps({"m": method, "k": key, "h": headers}) + "\n")
        p = ROOT / key
        etag = ('W/"' + hashlib.md5(p.read_bytes()).hexdigest() + '"') if p.is_file() else None
        if method == "GET":
            return (200, p.read_bytes(), {"ETag": etag}) if p.is_file() else (404, b"", {})
        if method == "PUT":
            fail = os.environ.get("P45_FAKE_FAIL_PUT")
            if fail and key.endswith(fail):
                os.environ.pop("P45_FAKE_FAIL_PUT")
                return (503, b"busy", {})
            h = headers or {}
            if h.get("If-None-Match") == "*" and p.is_file(): return (412, b"exists", {})
            if "If-Match" in h and h["If-Match"] != etag: return (412, b"etag", {})
            p.parent.mkdir(parents=True, exist_ok=True); p.write_bytes(data)
            Path(str(p) + ".ctype").write_text(h.get("Content-Type", ""))
            return (200, json.dumps({"success": True}).encode(), {})
        raise RuntimeError("method " + method)
'''


def fake_log(path, ch, mode, cat, sdk, ok=True):
    r = {"mode": mode, "channel": ch, "sdk": sdk, "localPack": C.PREV, "outcome": "updated", "pack": C.PACK,
         "catalogSha256": cat, "actions": C.TOTAL, "parsedActions": C.TOTAL, "baseParsedActions": C.BASE_ACTIONS,
         "newActions": C.NEW_COUNT, "untouchedFieldDiff": 0, "newMediaFiles": 744, "newMediaFilesOk": 744 if ok else 743,
         "badMediaFiles": 0 if ok else 1, "typedMismatch": 0, "aiCatalogProblems": 0, "problems": [] if ok else ["x 字节 / SHA 不对"]}
    path.write_text(("00:01 +1: All tests passed!\n" if ok else "Some tests failed.\n") + "P45_PREFLIGHT " + json.dumps(r, ensure_ascii=False)
                    + f"\n\nFLUTTER_EXIT {0 if ok else 1}\n", encoding="utf-8")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--work")
    ap.add_argument("--keep", action="store_true")
    a = ap.parse_args()
    work = Path(a.work or tempfile.mkdtemp(prefix="p45-test-"))
    work.mkdir(parents=True, exist_ok=True)
    tools = "tools/pack-fitness-1207/"
    B, V, P = tools + "build_pack.py", tools + "verify_pack.py", tools + "publish_pack.py"
    ids, fx = fixtures(work)
    check("fixtures: 248 new ids from git", len(ids) == 248, len(ids))
    roots = ["--r1", str(fx["r1"]), "--r2", str(fx["r2"]), "--yao", str(fx["yao"]), "--inventory", str(fx["inv"])]

    # 1 scan, complete
    code, js, _ = run([B, "scan", *roots, "--report", str(work / "scan.json")])
    check("scan complete: exit 0, 248 resolved", code == 0 and js.get("resolved") == 248 and js.get("missing") == 0, js)
    rep = json.loads((work / "scan.json").read_text()) if (work / "scan.json").exists() else {}
    src = rep.get("sources", {})
    check("scan priority: pistol from R1/pistol-r3", "pistol-r3" in src.get("h-pistol-box-squat", {}).get("package", ""), src.get("h-pistol-box-squat"))
    check("scan priority: yao id from YAO", "/runs/yao" in src.get("h-prone-bench-head-lift", {}).get("root", ""))
    check("scan priority: R1 beats stale inventory copy", src.get(fx["first"][0], {}).get("from") == "R1", src.get(fx["first"][0]))
    check("scan byFrom = R1 20 + pistol 1 / R2 21 / YAO 1 / inventory 205",
          js.get("byFrom") == {"R1": 21, "R2": 21, "YAO": 1, "inventory": 205}, js.get("byFrom"))

    # 2 missing one theme file of one action -> exit 1, lists it, nothing else
    victim = fx["others"][5]
    vroot = None
    for r in (work / "runs/old-a", work / "runs/old-b"):
        if (r / "packages" / victim).is_dir():
            vroot = r
    lf = vroot / "packages" / victim / "v5-toon" / "light" / "loop.720.mp4"
    keep = lf.read_bytes()
    lf.unlink()
    code, js, _ = run([B, "scan", *roots, "--report", str(work / "scan-missing.json")])
    check("scan missing light mp4: exit 1, lists exactly that id", code == 1 and js.get("missingIds") == [victim], js)
    code, js, _ = run([B, "build", *roots, "--out", str(work / "pack-missing"), "--source-commit", C.SOURCE_COMMIT])
    check("build with one missing: exit 1, writes nothing", code == 1 and not (work / "pack-missing").exists(), js)
    lf.write_bytes(keep)
    # corrupted bytes -> exit 1
    cf = vroot / "packages" / victim / "v5-toon" / "dark" / "cover.720.jpg"
    keep2 = cf.read_bytes()
    cf.write_bytes(keep2[:-1] + b"X")
    code, js, _ = run([B, "scan", *roots])
    check("scan SHA mismatch: exit 1", code == 1 and js.get("missingIds") == [victim], js)
    cf.write_bytes(keep2)
    # whole package gone -> exit 1
    shutil.move(str(vroot / "packages" / victim), str(work / "_moved"))
    code, js, _ = run([B, "scan", *roots])
    check("scan package gone: exit 1", code == 1 and js.get("missingIds") == [victim], js)
    # App four-piece only -> exit 4 (layout mismatch)
    appdir = vroot / "packages" / victim
    appdir.mkdir(parents=True)
    for suf in C.KINDS.values():
        (appdir / f"{victim}.{suf}").write_bytes(b"x")
    code, js, _ = run([B, "scan", *roots])
    check("scan App-only layout: exit 4", code == 4 and js.get("mismatchIds") == [victim], js)
    shutil.rmtree(appdir)
    shutil.move(str(work / "_moved"), str(vroot / "packages" / victim))

    # 3 build
    pack = work / "pack"
    code, js, _ = run([B, "build", *roots, "--check-only", "--source-commit", C.SOURCE_COMMIT])
    check("build --check-only: exit 0, 588 actions, writes nothing", code == 0 and js.get("actions") == 588 and js.get("checkOnly") is True, js)
    code, js, proc = run([B, "build", *roots, "--out", str(pack), "--source-commit", C.SOURCE_COMMIT,
                          "--published-at", "2026-12-07T16:00:00+08:00", "--threads", "1"])
    check("build: exit 0, 588 actions, 744 media, 748 upload objects",
          code == 0 and js.get("actions") == 588 and js.get("mediaObjects") == 744 and js.get("uploadObjects") == 748, js if code else "")
    cat1 = js.get("catalog")
    code, js, _ = run([B, "build", *roots, "--out", str(pack), "--source-commit", C.SOURCE_COMMIT, "--threads", "1"])
    check("build re-run: identical catalog (idempotent)", code == 0 and js.get("catalog") == cat1, js)
    catalog = json.loads((pack / "catalog.json").read_text(encoding="utf-8")) if (pack / "catalog.json").exists() else {"actions": []}
    base = json.loads((C.BASE / "catalog.json").read_text(encoding="utf-8"))
    check("catalog: first 340 records byte-equal to r2-v44", catalog["actions"][:340] == base["actions"])
    new = catalog["actions"][340:]
    check("catalog: 248 new, sorted, pending-voice, media under r2-v45",
          [x["id"] for x in new] == sorted(ids) and all(x["voice"]["status"] == "pending-voice" for x in new)
          and all(x["files"]["video"]["path"] == f"media/{x['id']}/r2-v45/{x['id']}.rgb-alpha.mp4" for x in new))
    check("catalog: coverFrame from package peak, frames from package", all(x["rhythm"]["coverFrame"] == 1 and x["rhythm"]["frames"] == 3 for x in new))
    check("catalog: qa notes for the 2 accepted warnings",
          all("note" in x["qa"]["metrics"] for x in new if x["id"] in ("h-lunge-to-half-split-flow", "t-supported-db-wrist-lever-low")))
    check("catalog: pendingVoiceIds has the 248", catalog.get("mediaDistribution", {}).get("pendingVoiceIds", [])[-248:] == sorted(ids))
    chans = sorted(p.name for p in (pack / "channels").iterdir()) if (pack / "channels").exists() else []
    check("channels: only dev + beta candidates (no stable)", chans == ["beta.candidate.json", "dev.candidate.json"], chans)
    dev_c = json.loads((pack / "channels/dev.candidate.json").read_bytes()) if chans else {}
    dev_b = json.loads(C.live_before("dev"))
    check("dev candidate = live dev with 5 keys changed", list(dev_c) == list(dev_b) and
          {k for k in dev_b if dev_b[k] != dev_c.get(k)} <= set(C.POINTER_KEYS) and dev_c.get("plans") == dev_b["plans"])
    code, js, _ = run([V, "local", str(pack)])
    check("verify local: exit 0, 748 checked", code == 0 and js.get("checked") == 748, js)
    from PIL import Image
    v = pack / "media" / ids[0] / "r2-v45" / f"{ids[0]}.cover.alpha.webp"
    with Image.open(v) as im:
        check("export: cover 640 RGBA webp", im.size == (640, 640) and im.mode == "RGBA")
    pr = subprocess.run(["ffprobe", "-v", "error", "-count_frames", "-show_entries", "stream=width,height,pix_fmt,nb_read_frames",
                         "-of", "json", str(pack / "media" / ids[0] / "r2-v45" / f"{ids[0]}.rgb-alpha.mp4")], capture_output=True, text=True)
    s0 = json.loads(pr.stdout)["streams"][0]
    check("export: video 720x1440 yuv420p 3 frames", (s0["width"], s0["height"], s0["pix_fmt"], s0["nb_read_frames"]) == (720, 1440, "yuv420p", "3"), s0)
    # tampered media -> verify local fails
    mf = pack / "media" / ids[1] / "r2-v45" / f"{ids[1]}.thumbnail.alpha.webp"
    keep3 = mf.read_bytes()
    mf.write_bytes(keep3 + b"x")
    code, js, _ = run([V, "local", str(pack)])
    check("verify local catches a changed media file: exit 1", code == 1, js)
    mf.write_bytes(keep3)

    # 4 fake online
    origin = work / "origin"
    for ch in ("dev", "beta", "stable"):
        f = origin / f"pack/channels/{ch}.json"
        f.parent.mkdir(parents=True, exist_ok=True)
        f.write_bytes(C.live_before(ch))
    (origin / "pack/channels/af-plans").mkdir(parents=True, exist_ok=True)
    (origin / "pack/channels/af-plans/dev.json").write_bytes(C.live_before("af-plans/dev"))
    (origin / f"pack/{C.PREV}").mkdir(parents=True, exist_ok=True)
    shutil.copyfile(C.BASE / "catalog.json", origin / f"pack/{C.PREV}/catalog.json")
    tr = work / "fake_r2.py"
    tr.write_text(FAKE_TRANSPORT)
    env = {"P45_ORIGIN": str(origin), "P45_FAKE_R2_LOG": str(work / "r2.log")}
    W = work / "w"
    code, js, _ = run([V, "snapshot", str(W / "channels-before.json")], env)
    check("snapshot: exit 0, dev/beta/stable r2-v44, af-dev r2-v40, r2-v45/46 404", code == 0
          and js.get("packs") == {"dev": "r2-v44", "beta": "r2-v44", "stable": "r2-v44", "af-plans/dev": "r2-v40"}
          and js.get("gap") == {"r2-v45": 404, "r2-v46": 404}, js)
    code, js, _ = run([V, "absent", str(pack)], env)
    check("absent: 748 keys 404", code == 0 and js.get("absent") == 748, js)
    code, js, _ = run([P, "prepare", "--package", str(pack), "--out", str(W / "ptr")], env)
    check("prepare refused before upload: exit 1", code == 1, js)
    # a conflicting object already on R2 -> upload stops, no overwrite
    plan = json.loads((pack / "plan.json").read_text())
    ck = origin / plan[7]["objectKey"]
    ck.parent.mkdir(parents=True, exist_ok=True)
    ck.write_bytes(b"different")
    code, js, _ = run([P, "upload", "--package", str(pack), "--transport", str(tr), "--gap", "0", "--max-bytes-per-sec", "0"], env)
    check("upload stops on existing different object: exit 1, not overwritten", code == 1 and ck.read_bytes() == b"different", js)
    ck.unlink()
    code, js, _ = run([P, "upload", "--package", str(pack), "--transport", str(tr), "--gap", "0", "--max-bytes-per-sec", "0"],
                      {**env, "P45_FAKE_FAIL_PUT": plan[20]["objectKey"]})
    check("upload resumes, retries a 503 PUT, 748 total", code == 0 and js.get("total") == 748 and js.get("uploadedTotal") == 748, js)
    log = [json.loads(x) for x in (work / "r2.log").read_text().splitlines()]
    check("fake R2 saw only GET/PUT, PUTs all If-None-Match:*, catalog.json last PUT",
          {x["m"] for x in log} <= {"GET", "PUT"} and all(x["h"].get("If-None-Match") == "*" for x in log if x["m"] == "PUT")
          and [x["k"] for x in log if x["m"] == "PUT"][-1] == f"pack/{C.PACK}/catalog.json")
    code, js, _ = run([P, "upload", "--package", str(pack), "--transport", str(tr), "--gap", "0"], env)
    check("upload re-run: nothing new", code == 0 and js.get("uploadedNow") == 0, js)
    code, js, _ = run([P, "readback", "--package", str(pack)], env)
    check("readback: 748 public objects", code == 0 and js.get("publicObjects") == 748, js)
    code, js, _ = run([V, "online", str(pack)], env)
    check("verify online: 748 ok", code == 0 and js.get("passed") == 748, js)
    cat_sha = json.loads((pack / "report.json").read_text())["catalog"]["sha256"]
    lp = work / "logs"
    lp.mkdir(exist_ok=True)
    for sdk in ("0.8.0", "1.0.3"):
        fake_log(lp / f"local-{sdk}.log", "dev", "local", cat_sha, sdk)
    code, js, _ = run([P, "local-preflight", "--package", str(pack), "--log", str(lp / "local-0.8.0.log"), str(lp / "local-1.0.3.log")])
    check("local-preflight parser: pass", code == 0, js)
    fake_log(lp / "local-bad.log", "dev", "local", cat_sha, "1.0.3", ok=False)
    code, js, _ = run([P, "local-preflight", "--package", str(pack), "--log", str(lp / "local-bad.log")])
    check("local-preflight parser: failing log -> exit 1", code == 1, js)

    V2 = W / "ptr"
    code, js, _ = run([P, "prepare", "--package", str(pack), "--out", str(V2)], env)
    check("prepare: exit 0, rollback files = live bytes", code == 0 and (V2 / "rollback/beta.json").read_bytes() == C.live_before("beta")
          and (V2 / "rollback/dev.json").read_bytes() == C.live_before("dev"), js)
    code, js, _ = run([P, "prepare", "--package", str(pack), "--out", str(V2)], env)
    check("prepare twice refused: exit 2", code == 2, js)
    code, js, _ = run([P, "apply", "beta", "--out", str(V2), "--transport", str(tr)], env)
    check("apply beta before dev refused: exit 2", code == 2, js)
    code, js, _ = run([P, "apply", "stable", "--out", str(V2), "--transport", str(tr)], env)
    check("apply stable refused: exit 2", code == 2, js)
    code, js, _ = run([P, "apply", "dev", "--out", str(V2), "--transport", str(tr)], env)
    check("apply dev: exit 0, live dev = new", code == 0 and (origin / "pack/channels/dev.json").read_bytes() == (V2 / "channels/dev.json").read_bytes(), js)
    logs = []
    for sdk in ("0.8.0", "1.0.1", "1.0.2", "1.0.3", "1.0.3-detail", "1.0.4", "1.0.5"):
        f = lp / f"dev-{sdk}.log"
        fake_log(f, "dev", "online", cat_sha, sdk)
        logs.append(str(f))
    code, js, _ = run([P, "verdict", "dev", "--out", str(V2), "--transport", str(tr), "--log", *logs], env)
    check("verdict dev: pass", code == 0 and js.get("next") == "apply beta", js)
    code, js, _ = run([P, "apply", "beta", "--out", str(V2), "--transport", str(tr)], env)
    check("apply beta: exit 0", code == 0, js)
    code, js, _ = run([P, "apply", "beta", "--out", str(V2), "--transport", str(tr)], env)
    check("apply beta again refused (order): exit 2", code == 2, js)
    blogs = []
    for sdk in ("0.8.0", "1.0.1", "1.0.2", "1.0.3", "1.0.3-detail", "1.0.4", "1.0.5"):
        f = lp / f"beta-{sdk}.log"
        fake_log(f, "beta", "online", cat_sha, sdk, ok=(sdk != "1.0.4"))
        blogs.append(str(f))
    code, js, _ = run([P, "verdict", "beta", "--out", str(V2), "--transport", str(tr), "--log", *blogs], env)
    check("verdict beta with one failing SDK: exit 3, beta rolled back to r2-v44 bytes",
          code == 3 and (origin / "pack/channels/beta.json").read_bytes() == C.live_before("beta"), js)
    check("stable never written", (origin / "pack/channels/stable.json").read_bytes() == C.live_before("stable")
          and not any(x["k"].endswith("stable.json") and x["m"] == "PUT" for x in
                      [json.loads(y) for y in (work / "r2.log").read_text().splitlines()]))
    code, js, _ = run([P, "status", "--out", str(V2)], env)
    check("status after rollback: stop", code == 0 and str(js.get("next", "")).startswith("停"), js)
    code, js, _ = run([V, "channels", str(pack), "--before", str(W / "channels-before.json"), "--moved", "dev"], env)
    check("verify channels: dev new, beta/stable/af-dev unchanged", code == 0, js)
    pointer_puts = [x for x in [json.loads(y) for y in (work / "r2.log").read_text().splitlines()] if x["m"] == "PUT" and "channels" in x["k"]]
    check("pointer PUTs all If-Match (dev, beta, beta rollback)", len(pointer_puts) == 3 and all(x["h"].get("If-Match") for x in pointer_puts), pointer_puts)

    failed = [n for n, ok, _ in RESULTS if not ok]
    print(json.dumps({"passed": len(RESULTS) - len(failed), "total": len(RESULTS), "failed": failed}, ensure_ascii=False))
    if not a.keep and not a.work:
        shutil.rmtree(work, ignore_errors=True)
    sys.exit(1 if failed else 0)


if __name__ == "__main__":
    main()
