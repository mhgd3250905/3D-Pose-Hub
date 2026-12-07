#!/usr/bin/env python3
"""Sandbox self-test for the r2-v46 voice pack tools (no network, no F: drive, no R2).

    python tools/voice-fitness-1207/test_voice.py [--work <dir>] [--keep]

* fake r2-v45 package: built by tools/pack-fitness-1207/build_pack.catalog_build() from main 96263447 with placeholder
  media descriptors (the r2-v45 structure exactly; media bytes are not part of r2-v46);
* fake "online": P46_ORIGIN directory with the four live pointers (dev = r2-v45 candidate, beta / stable / af-plans/dev =
  tools/pack-fitness-1207/live-before) and pack/r2-v45/catalog.json; fake R2 client module (BUCKET posehub-media);
* the real voice root of this branch (release/app-pack-r2-v46/voice-fitness-1207, 3488 clips).
Checks: voice_fill --check-only plan; build complete / deterministic rerun; one clip missing -> exit 1 listing it, writes
nothing; a clip with different bytes -> exit 1; a branch text change -> exit 1; dev pointer not r2-v45 -> snapshot 1;
verify local / absent; upload append-only (existing different object -> 1, 503 retried, If-None-Match on every PUT,
catalog.json last, resume); readback / online; prepare rollback files = live bytes; order refusals; dev apply + verdict;
beta apply + failing verdict -> automatic rollback to r2-v44 bytes; stable never written; channels.
Paths are compared as Path objects (Windows-safe).
"""
from __future__ import annotations

import argparse
import json
import os
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
sys.path.insert(0, str(HERE.parents[0] / "pack-fitness-1207"))
import common46 as C  # noqa: E402

RESULTS = []


def check(name, cond, detail=""):
    RESULTS.append((name, bool(cond)))
    print(("PASS " if cond else "FAIL ") + name + ("" if cond else f"  :: {str(detail)[:600]}"), flush=True)


def run(args, env=None):
    e = {**os.environ, "PYTHONUTF8": "1", **(env or {})}
    for k in ("P45_TEST", "P45_ORIGIN", "P45_TEST_PRESET"):
        e.pop(k, None)
    r = subprocess.run([sys.executable, *map(str, args)], capture_output=True, text=True, encoding="utf-8", env=e, cwd=C.ROOT)
    last = (r.stdout.strip().splitlines() or ["{}"])[-1]
    try:
        js = json.loads(last)
    except ValueError:
        js = {"raw": last, "stderr": r.stderr[-800:]}
    return r.returncode, js, r.stdout + r.stderr


def link_or_copy(src, dst):
    try:
        os.link(src, dst)
    except OSError:
        shutil.copy2(src, dst)


def fake_r45(work):
    """r2-v45 as build_pack would write it, with placeholder media descriptors."""
    import build_pack as BP
    import common as P45
    sys.path.insert(0, str(C.ROOT / "tools/app-pack"))
    pulse_specs = {}
    import voice_fill as VF
    ids = P45.new_action_ids()
    sources, objects = {}, {}
    for aid in ids:
        rp = VF.recipe_of(aid)
        recipe = json.loads(rp.read_bytes())
        pulse_specs[aid] = recipe["spec"]
        sources[aid] = {"root": str(work / "runs/r1"), "fps": 30, "frames": 90, "coverFrame": 30, "from": "R1",
                        "packageJson": {"sha256": "1" * 64}, "recipe": {"path": rp.relative_to(C.ROOT).as_posix()}}
        objects[aid] = {k: {"path": f"media/{aid}/r2-v45/{aid}.{s}", "bytes": 1000 + n, "sha256": f"{n + 1:x}" * 64}
                        for n, (k, s) in enumerate(P45.KINDS.items())}
        for k in objects[aid]:
            objects[aid][k]["sha256"] = objects[aid][k]["sha256"][:64]
    stamp = "2026-12-07T18:00:00+08:00"
    catalog, cat_body, sem_body, media, notes, tax = BP.catalog_build(sources, objects, P45.SOURCE_COMMIT, stamp)
    pack = work / "r2-v45"
    (pack / "catalog").mkdir(parents=True)
    (pack / "catalog.json").write_bytes(cat_body)
    (pack / "catalog/catalog.json").write_bytes(sem_body)
    cat = C.rc(cat_body)
    dev = BP.candidate_pointer("dev", cat, stamp)
    return pack, cat, dev


FAKE_TRANSPORT = r'''
import json, os
from pathlib import Path
BUCKET = "posehub-media"
ROOT = Path(os.environ["P46_ORIGIN"])
LOG = Path(os.environ["P46_FAKE_R2_LOG"])
class R2:
    def request(self, method, key, data=None, headers=None, retry_missing=False):
        with open(LOG, "a", encoding="utf-8") as f:
            f.write(json.dumps({"m": method, "k": key, "h": headers or {}}) + "\n")
        p = ROOT / key
        if method == "GET":
            if p.is_file():
                import hashlib
                return 200, p.read_bytes(), {"ETag": 'W/"' + hashlib.md5(p.read_bytes()).hexdigest() + '"'}
            return 404, b"", {}
        if method == "PUT":
            fail = os.environ.get("P46_FAKE_FAIL_PUT")
            if fail and fail == key and not Path(str(LOG) + ".failed").exists():
                Path(str(LOG) + ".failed").write_text("1")
                return 503, b"busy", {}
            if headers.get("If-None-Match") == "*" and p.exists():
                return 412, b"exists", {}
            if headers.get("If-Match"):
                import hashlib
                cur = 'W/"' + hashlib.md5(p.read_bytes()).hexdigest() + '"' if p.exists() else None
                if cur != headers["If-Match"]:
                    return 412, b"etag", {}
            p.parent.mkdir(parents=True, exist_ok=True)
            p.write_bytes(data)
            if key.endswith(".m4a"):
                p.with_name(p.name + ".ctype").write_text(headers.get("Content-Type", ""))
            elif key.endswith(".json"):
                p.with_name(p.name + ".ctype").write_text(headers.get("Content-Type", ""))
            return 200, b"", {}
        return 405, b"", {}
'''


def fake_log(path, ch, mode, cat, label, ok=True, voice_all=True):
    r = {"mode": mode, "channel": ch, "sdk": "1.0.3", "sdkLabel": label, "localPack": C.PREV, "outcome": "updated",
         "pack": C.PACK, "catalogSha256": cat["sha256"], "actions": C.TOTAL, "parsedActions": C.TOTAL,
         "baseParsedActions": C.TOTAL, "newVoiceActions": C.NEW_COUNT, "untouchedFieldDiff": 0, "nonVoiceFieldDiff": 0,
         "newVoiceFiles": C.CLIPS if voice_all else 350, "newVoiceFilesOk": C.CLIPS if voice_all else 350,
         "voiceChecked": "all" if voice_all else "sample", "badVoiceFiles": 0, "pendingVoice": 0, "guideMissingClips": 0,
         "aiCatalogProblems": 0, "bundledNameRegression": 0, "problems": [] if ok else ["x"]}
    if label == "1776c55":
        r["bundledNames"] = {"hitsBefore": 486, "hitsAfter": 486, "newNameClips": 496}
    path.write_text(("00:01 +1: All tests passed!\n" if ok else "Some tests failed.\n") + "P46_PREFLIGHT "
                    + json.dumps(r, ensure_ascii=False) + "\nFLUTTER_EXIT " + ("0" if ok else "1") + "\n", encoding="utf-8")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--work")
    ap.add_argument("--voice-root", default=str(C.VOICE_ROOT))
    a = ap.parse_args()
    work = Path(a.work or tempfile.mkdtemp(prefix="p46-test-"))
    work.mkdir(parents=True, exist_ok=True)
    T = "tools/voice-fitness-1207/"
    B, V, P = T + "build_voice_pack.py", T + "verify_voice.py", T + "publish_voice.py"
    vroot = Path(a.voice_root).resolve()

    code, js, _ = run([T + "voice_fill.py", "--out", work / "vf", "--check-only"])
    check("voice_fill plan: 248 actions, 3488 clips, 7 guides changed, tempo 0",
          code == 0 and js.get("actions") == 248 and js.get("plannedClips") == C.CLIPS
          and sorted(js.get("guideChangedFromMain", [])) == sorted(C.GUIDE_ADDED) and js.get("tempoHits") == 0, js)

    base, base_cat, dev_ptr = fake_r45(work)
    origin = work / "origin"
    for ch, data in (("dev", dev_ptr), ("beta", C.fixed_before("beta")), ("stable", C.fixed_before("stable")),
                     ("af-plans/dev", C.fixed_before("af-plans/dev"))):
        f = origin / C.CHANNEL_KEY.format(ch)
        f.parent.mkdir(parents=True, exist_ok=True)
        f.write_bytes(data)
    (origin / "pack/r2-v45").mkdir(parents=True)
    shutil.copyfile(base / "catalog.json", origin / "pack/r2-v45/catalog.json")
    dev_expected = work / "r45-dev.json"
    dev_expected.write_bytes(dev_ptr)
    tr = work / "fake_r2.py"
    tr.write_text(FAKE_TRANSPORT, encoding="utf-8")
    env = {"P46_ORIGIN": str(origin), "P46_FAKE_R2_LOG": str(work / "r2.log")}
    W = work / "w"

    # snapshot: wrong dev expectation -> 1; right -> 0 and live-before saved
    bad = work / "bad-dev.json"
    bad.write_bytes(C.fixed_before("beta"))
    code, js, _ = run([V, "snapshot", W, "--dev-expected", bad], env)
    check("snapshot: dev not the r2-v45 pointer -> exit 1, nothing saved", code == 1 and not (W / "channels-before.json").exists(), js)
    code, js, _ = run([V, "snapshot", W, "--dev-expected", dev_expected], env)
    check("snapshot: dev r2-v45 / beta r2-v44 / stable r2-v44 / gap 404 -> exit 0",
          code == 0 and js.get("packs") == {"dev": "r2-v45", "beta": "r2-v44", "stable": "r2-v44", "af-plans/dev": "r2-v40"}
          and js.get("gap") == {"r2-v46": 404, "r2-v47": 404}, js)
    check("snapshot saved live-before bytes", (W / "live-before" / "dev.json").read_bytes() == dev_ptr
          and (W / "live-before" / "beta.json").read_bytes() == C.fixed_before("beta"))
    code, js, _ = run([V, "snapshot", W, "--dev-expected", dev_expected, "--check-only"], env)
    check("snapshot rerun: compares only, exit 0", code == 0, js)

    LB = W / "live-before"
    roots = ["--base", base, "--live-before", LB, "--voice-root", vroot]
    code, js, _ = run([B, "build", *roots, "--check-only"])
    check("build --check-only: 588 actions, 3488 clips, 3492 objects",
          code == 0 and js.get("actions") == 588 and js.get("voiceObjects") == C.CLIPS and js.get("uploadObjects") == C.CLIPS + 4, js)

    # missing one clip -> exit 1, lists it, writes nothing
    broken = work / "vroot-missing"
    shutil.copytree(vroot, broken, ignore=shutil.ignore_patterns("voice-cache", "attempts"), copy_function=link_or_copy)
    victim = broken / "packages" / "h-wall-dead-bug" / "voice" / "en" / "g.rem.1.m4a"
    victim.unlink()
    code, js, _ = run([B, "build", "--base", base, "--live-before", LB, "--voice-root", broken, "--out", work / "pack-missing"])
    check("build with one clip missing: exit 1, lists it, no output",
          code == 1 and any(Path(m) == Path("packages/h-wall-dead-bug/voice/en/g.rem.1.m4a") for m in js.get("missing", []))
          and not (work / "pack-missing").exists(), js)
    victim.write_bytes(b"not the audited clip")
    code, js, _ = run([B, "build", "--base", base, "--live-before", LB, "--voice-root", broken, "--check-only"])
    check("build with a clip of different bytes: exit 1", code == 1 and "h-wall-dead-bug" in js.get("error", ""), js)
    shutil.rmtree(broken)

    # base catalog not the live dev pointer -> exit 1
    wrong = work / "r2-v45-wrong"
    shutil.copytree(base, wrong)
    (wrong / "catalog.json").write_bytes((base / "catalog.json").read_bytes() + b" ")
    code, js, _ = run([B, "build", "--base", wrong, "--live-before", LB, "--voice-root", vroot, "--check-only"])
    check("build with an r2-v45 catalog that is not dev's: exit 1", code == 1, js)

    # build for real, then rerun identical
    pack = work / "r2-v46"
    code, js, _ = run([B, "build", *roots, "--out", pack])
    check("build: exit 0, 3488 voice objects, 3492 upload objects", code == 0 and js.get("uploadObjects") == C.CLIPS + 4, js)
    cat = js.get("catalog", {})
    first = (pack / "catalog.json").read_bytes() if (pack / "catalog.json").exists() else b""
    code, js2, _ = run([B, "build", *roots, "--out", pack])
    check("build rerun: identical catalog (no overwrite)", code == 0 and js2.get("catalog") == cat
          and (pack / "catalog.json").read_bytes() == first, js2)
    c46 = json.loads(first)
    c45 = json.loads((base / "catalog.json").read_bytes())
    old_same = c46["actions"][:340] == c45["actions"][:340]
    strip = lambda d: {k: v for k, v in d.items() if k not in ("voice", "voiceGuide")}  # noqa: E731
    new_same = all(strip(x) == strip(y) for x, y in zip(c46["actions"][340:], c45["actions"][340:]))
    check("340 old records byte-identical (all old voice untouched); 248 new differ only in voice / voiceGuide",
          old_same and new_same and c46["voiceCommon"] == c45["voiceCommon"])
    check("semantic catalog bytes unchanged", (pack / "catalog/catalog.json").read_bytes() == (base / "catalog/catalog.json").read_bytes())
    files = [f for x in c46["actions"][340:] for f in x["voice"]["files"]]
    check("every new action ready; 3488 files; paths voice/<id>/r2-v46/<lang>/<clip>.m4a",
          all(x["voice"]["status"] == "ready" and x["voiceGuide"]["status"] == "ready" for x in c46["actions"][340:])
          and len(files) == C.CLIPS and all(f["path"] == C.voice_key(f["path"].split("/")[1], f["language"], f["clipId"]) for f in files)
          and c46["mediaDistribution"]["pendingVoiceIds"] == [], len(files))
    dead = next(x for x in c46["actions"] if x["id"] == "h-wall-dead-bug")
    zh = [f["text"] for f in dead["voice"]["files"] if f["language"] == "zh" and f["clipId"] == "g.rem.1"]
    check("dead-bug uses mhgd's 16:35 wording", zh == ["腰翘起来，脚就抬高点"], zh)
    kit = json.loads((pack / "sdk-voice-names/manifest.json").read_bytes())
    nk = sum(len(v) for v in kit["clips"].values())
    check("SDK name kit: manifest + one file per key", nk > 0 and all(
        (pack / "sdk-voice-names" / l / f"{k}.m4a").is_file() for l in kit["clips"] for k in kit["clips"][l]), nk)
    ptr = {ch: json.loads((pack / "channels" / f"{ch}.candidate.json").read_bytes()) for ch in C.MOVE}
    check("candidates: dev & beta -> r2-v46, no stable", all(p["pack"] == C.PACK and p["catalog_sha256"] == cat["sha256"] for p in ptr.values())
          and not (pack / "channels/stable.candidate.json").exists())

    code, js, _ = run([V, "local", pack])
    check("verify local: 3492 checked", code == 0 and js.get("checked") == C.CLIPS + 4, js)
    code, js, _ = run([V, "absent", pack], env)
    check("verify absent: 3492 absent", code == 0 and js.get("absent") == C.CLIPS + 4, js)

    # upload: refuse to overwrite a different existing object
    plan = json.loads((pack / "plan.json").read_bytes())
    clash = origin / plan[5]["objectKey"]
    clash.parent.mkdir(parents=True, exist_ok=True)
    clash.write_bytes(b"different")
    code, js, _ = run([P, "upload", "--package", pack, "--transport", tr, "--gap", "0", "--max-bytes-per-sec", "0"], env)
    check("upload: existing different object -> exit 1, not overwritten", code == 1 and clash.read_bytes() == b"different", js)
    clash.unlink()
    (pack / "upload.log").unlink(missing_ok=True)
    code, js, _ = run([P, "prepare", "--package", pack, "--out", W], env)
    check("prepare before upload: refused (exit 1)", code == 1, js)
    code, js, _ = run([P, "upload", "--package", pack, "--transport", tr, "--gap", "0", "--max-bytes-per-sec", "0"],
                      {**env, "P46_FAKE_FAIL_PUT": plan[20]["objectKey"]})
    check("upload: 503 retried, uploaded + already-identical (from the refused run) = 3492",
          code == 0 and js.get("total") == C.CLIPS + 4
          and js.get("uploadedTotal", 0) + js.get("existedIdentical", 0) == C.CLIPS + 4, js)
    log = [json.loads(x) for x in (work / "r2.log").read_text(encoding="utf-8").splitlines()]
    puts = [x for x in log if x["m"] == "PUT"]
    check("every object PUT carries If-None-Match: *, catalog.json last",
          all(x["h"].get("If-None-Match") == "*" for x in puts) and puts[-1]["k"] == f"pack/{C.PACK}/catalog.json", puts[-1])
    n = len(puts)
    code, js, _ = run([P, "upload", "--package", pack, "--transport", tr, "--gap", "0"], env)
    log = [json.loads(x) for x in (work / "r2.log").read_text(encoding="utf-8").splitlines()]
    check("upload resume: nothing re-uploaded", code == 0 and len([x for x in log if x["m"] == "PUT"]) == n, js)
    code, js, _ = run([P, "readback", "--package", pack], env)
    check("readback: 3492 public", code == 0 and js.get("publicObjects") == C.CLIPS + 4, js)
    code, js, _ = run([V, "online", pack], env)
    check("verify online: 3492 passed", code == 0 and js.get("passed") == C.CLIPS + 4, js)

    # local preflight parser
    pre = W / "preflight"
    pre.mkdir(parents=True, exist_ok=True)
    logs = []
    for label in C.SDKS:
        f = pre / f"local-{label}.log"
        fake_log(f, "dev", "local", cat, label)
        logs.append(f)
    code, js, _ = run([P, "local-preflight", "--package", pack, "--log", *logs])
    check("local-preflight: 8 fake logs accepted", code == 0 and js.get("logs") == 8, js)
    code, js, _ = run([P, "local-preflight", "--package", pack, "--log", *logs[:7]])
    check("local-preflight: without the 1776c55 log -> exit 1", code == 1, js)

    code, js, _ = run([P, "prepare", "--package", pack, "--out", W], env)
    check("prepare: exit 0, next apply dev", code == 0 and js.get("next") == "apply dev", js)
    check("rollback files = live bytes (dev r2-v45, beta r2-v44)",
          (W / "rollback/dev.json").read_bytes() == dev_ptr and (W / "rollback/beta.json").read_bytes() == C.fixed_before("beta"))
    code, js, _ = run([P, "apply", "beta", "--out", W, "--transport", tr], env)
    check("apply beta before dev: refused (exit 2)", code == 2, js)
    code, js, _ = run([P, "apply", "stable", "--out", W, "--transport", tr], env)
    check("apply stable: refused (exit 2)", code == 2, js)
    code, js, _ = run([P, "apply", "dev", "--out", W, "--transport", tr], env)
    check("apply dev: exit 0", code == 0, js)
    dlogs = []
    for label in C.SDKS:
        f = pre / f"dev-{label}.log"
        fake_log(f, "dev", "online", cat, label, voice_all=label == "1776c55")
        dlogs.append(f)
    code, js, _ = run([P, "verdict", "dev", "--out", W, "--transport", tr, "--log", *dlogs], env)
    check("verdict dev: exit 0, next apply beta", code == 0 and js.get("next") == "apply beta", js)
    code, js, _ = run([P, "apply", "beta", "--out", W, "--transport", tr], env)
    check("apply beta: exit 0 (r2-v44 -> r2-v46 directly)", code == 0
          and json.loads((origin / "pack/channels/beta.json").read_bytes())["pack"] == C.PACK, js)
    blogs = []
    for label in C.SDKS:
        f = pre / f"beta-{label}.log"
        fake_log(f, "beta", "online", cat, label, ok=label != "1.0.4")
        blogs.append(f)
    code, js, _ = run([P, "verdict", "beta", "--out", W, "--transport", tr, "--log", *blogs], env)
    check("verdict beta with a failing SDK log: exit 3, beta rolled back to r2-v44 bytes",
          code == 3 and (origin / "pack/channels/beta.json").read_bytes() == C.fixed_before("beta"), js)
    check("dev stays r2-v46", json.loads((origin / "pack/channels/dev.json").read_bytes())["pack"] == C.PACK)
    log = [json.loads(x) for x in (work / "r2.log").read_text(encoding="utf-8").splitlines()]
    ptr_puts = [x for x in log if x["m"] == "PUT" and x["k"].startswith("pack/channels/")]
    check("stable / af-plans never written; pointer PUTs all If-Match (dev, beta, beta rollback)",
          [x["k"] for x in ptr_puts] == ["pack/channels/dev.json", "pack/channels/beta.json", "pack/channels/beta.json"]
          and all(x["h"].get("If-Match") for x in ptr_puts)
          and (origin / "pack/channels/stable.json").read_bytes() == C.fixed_before("stable"), ptr_puts)
    code, js, _ = run([V, "channels", pack, "--before", W / "channels-before.json", "--moved", "dev"], env)
    check("verify channels: dev new, beta/stable/af-dev unchanged", code == 0, js)
    code, js, _ = run([P, "status", "--out", W], env)
    check("status after rollback: stop", code == 0 and str(js.get("next", "")).startswith("停"), js)

    passed = sum(1 for _, ok in RESULTS if ok)
    print(json.dumps({"passed": passed, "total": len(RESULTS), "failed": [n for n, ok in RESULTS if not ok]}, ensure_ascii=False))
    return 0 if passed == len(RESULTS) else 1


if __name__ == "__main__":
    raise SystemExit(main())
