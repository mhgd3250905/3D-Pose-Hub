#!/usr/bin/env python3
"""build_r2_v28.py / verify_r2_v28.py 的沙箱自测（不联网、不上传）。风格照抄 tools/flare-warmup-r2/publish/test_publish.py。

    python3 tools/needle-revert-r2-v28/test_publish.py [--keep <dir>]

  1. 构建 ok：293 个动作，除 h-kneeling-thread-needle 外 292 个与 r2-v27 逐字节相同（dump 字节）、顺序不变；
     穿针 = r2-v24 条目（只差 repairReason，且 repairReason 写明开哥 17:27 / vfix3 / r2-v24 / r2-v28）；穿针成片 = r2-v24 三个对象；
     latestOverrides 只改穿针一键（= r2-v24 的值，键顺序不变）；voiceCommon / semantic drills 不变；
     plan.json 只有 pack/r2-v28/ 下 4 个目录文件（不含任何媒体 / 语音 / channels）；没写 channels/；pointer-preview 只换 5 个键；
     mediaDistribution 只改 version / note / mediaBytes，mediaBytes 差 = r2-v24 三个成片 − r2-v27 三个成片；
     同一 --published-at 两次构建字节相同（可复现）；
  2. verify local 4/4 通过；改目录一个未改动作 / 穿针条目 → verify local 拦下；
  3. 反例：工作区基线文件有未提交改动 → 构建拒绝；
  4. verify 的 stable 判定：r2-v25 原字节通过、按 dev 同款切到 r2-v26 通过、别的包 / 别的 sha 不通过。
最后一行打印 JSON {"passed": n, "total": m, "failed": [...]}；全部通过退出码 0。
"""
import argparse, json, os, shutil, subprocess, sys, tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
PY = sys.executable
NEEDLE = "h-kneeling-thread-needle"
AT = "2026-11-26T18:00:00+08:00"


def run(*a):
    p = subprocess.run([PY, *a], cwd=ROOT, capture_output=True, text=True)
    last = (p.stdout.strip().splitlines() or [""])[-1]
    try: j = json.loads(last)
    except Exception: j = {"raw": last, "stderr": p.stderr[-500:]}
    return p.returncode, j


def dump(o): return (json.dumps(o, ensure_ascii=False, indent=1) + "\n").encode()


def main():
    ap = argparse.ArgumentParser(); ap.add_argument("--keep"); a = ap.parse_args()
    d = a.keep or tempfile.mkdtemp(prefix="needle-r2-v28-")
    if a.keep and os.path.exists(d): shutil.rmtree(d)
    commit = subprocess.check_output(["git", "rev-parse", "HEAD"], cwd=ROOT, text=True).strip()
    B, V = os.path.join(HERE, "build_r2_v28.py"), os.path.join(HERE, "verify_r2_v28.py")
    res, failed = [], []

    def check(name, ok, info=None):
        res.append(name)
        if not ok: failed.append({"test": name, "info": info})

    rc, j = run(B, "--out", f"{d}/pack", "--source-commit", commit, "--published-at", AT)
    check("build ok (293, 292 untouched, 4 upload files, 0 media)", rc == 0 and j.get("ok") and j.get("actions") == 293 and j.get("untouched") == 292
          and j.get("uploadFiles") == 4 and j.get("mediaFiles") == 0 and j.get("voiceFiles") == 0, j)
    if rc == 0:
        cat = json.load(open(f"{d}/pack/catalog.json", encoding="utf-8"))
        base = json.load(open(os.path.join(HERE, "base-r2-v27", "catalog.json"), encoding="utf-8"))
        old = json.load(open(os.path.join(HERE, "base-r2-v24", "catalog.json"), encoding="utf-8"))
        o24 = next(x for x in old["actions"] if x["id"] == NEEDLE)
        o27 = next(x for x in base["actions"] if x["id"] == NEEDLE)
        check("action order unchanged", [x["id"] for x in cat["actions"]] == [x["id"] for x in base["actions"]])
        check("292 actions byte-identical to r2-v27", all(dump(x) == dump(y) for x, y in zip(cat["actions"], base["actions"]) if y["id"] != NEEDLE)
              and sum(1 for y in base["actions"] if y["id"] != NEEDLE) == 292)
        n = next(x for x in cat["actions"] if x["id"] == NEEDLE)
        diff = sorted(k for k in set(n) | set(o24) if n.get(k) != o24.get(k))
        check("needle = r2-v24 entry except repairReason", diff == ["repairReason"] and list(n) == list(o24), diff)
        rr = n["repairReason"]
        check("repairReason names 17:27 / vfix3 / r2-v24 / r2-v28", all(s in rr for s in ("2026-11-26 17:27", "vfix3", "r2-v24", "r2-gc1-hp2", "r2-v28")), rr)
        check("needle media = r2-v24 objects", n["files"]["video"]["sha256"].startswith("a6c259c64966") and
              all(f["path"].startswith(f"media/{NEEDLE}/r2-v24/") for f in n["files"].values()) and n["mediaRevision"] == "r2-v24"
              and n["sourceRevision"] == "h-kneeling-thread-needle-r2-gc1-hp2" and n["recipe"]["path"].startswith("catalog/production/remaining219-r1/"))
        check("needle voice / voiceGuide / dose unchanged vs r2-v27", all(n[k] == o27[k] for k in ("voice", "voiceGuide", "defaultDose", "doseRange", "cues", "nameZh", "poseHubText")))
        lo, blo = cat["latestOverrides"], base["latestOverrides"]
        check("latestOverrides: only needle changed, = r2-v24 value, order kept", list(lo) == list(blo) and lo[NEEDLE] == old["latestOverrides"][NEEDLE]
              and all(lo[k] == v for k, v in blo.items() if k != NEEDLE), lo.get(NEEDLE))
        check("voiceCommon unchanged", cat["voiceCommon"] == base["voiceCommon"])
        sem = json.load(open(f"{d}/pack/catalog/catalog.json", encoding="utf-8"))
        sb = json.load(open(os.path.join(HERE, "base-r2-v27", "catalog", "catalog.json"), encoding="utf-8"))
        check("semantic drills unchanged; source pack r2-v28", sem["drills"] == sb["drills"] and sem["source"]["pack"] == "r2-v28" and sem["source"]["previousPack"] == "r2-v27")
        check("top: pack / previousPack / id", cat["pack"] == "r2-v28" and cat["previousPack"] == "r2-v27" and cat["id"] == "app-pack-r2-v28" and cat["sourceCommit"] == commit)
        md, bmd = cat["mediaDistribution"], base["mediaDistribution"]
        delta = sum(f["bytes"] for f in o24["files"].values()) - sum(f["bytes"] for f in o27["files"].values())
        check("mediaDistribution only version/note/mediaBytes; bytes delta", {k for k in set(md) | set(bmd) if md.get(k) != bmd.get(k)} == {"version", "note", "mediaBytes"}
              and md["mediaBytes"] - bmd["mediaBytes"] == delta and md["mediaFiles"] == bmd["mediaFiles"], delta)
        sb_bytes = open(f"{d}/pack/catalog/catalog.json", "rb").read()
        import hashlib
        check("semanticCatalog sha/bytes match file", cat["semanticCatalog"]["sha256"] == hashlib.sha256(sb_bytes).hexdigest() and cat["semanticCatalog"]["bytes"] == len(sb_bytes))
        plan = json.load(open(f"{d}/pack/plan.json", encoding="utf-8"))
        check("plan = 4 catalog files under pack/r2-v28/ only", sorted(e["objectKey"] for e in plan) ==
              sorted(f"pack/r2-v28/{x}" for x in ("catalog.json", "catalog/catalog.json", "report.json", "media-receipts.json"))
              and all(e["kind"] == "catalog" for e in plan), [e["objectKey"] for e in plan])
        check("plan has no media / voice / channels", not any(("/media/" in e["objectKey"]) or ("/voice/" in e["objectKey"]) or e["objectKey"].startswith("pack/channels/") for e in plan))
        check("media-receipts.json = []", json.load(open(f"{d}/pack/media-receipts.json")) == [])
        check("no channels dir written", not os.path.exists(f"{d}/pack/channels"))
        ptr = json.load(open(f"{d}/pack/pointer-preview.json", encoding="utf-8"))
        dev0 = json.load(open(os.path.join(HERE, "base-r2-v27", "dev-pointer.json"), encoding="utf-8"))
        swap = ("pack", "catalog", "catalog_sha256", "catalog_bytes", "published_at")
        check("pointer-preview = dev pointer with 5 keys swapped", {k: v for k, v in ptr.items() if k not in swap} == {k: v for k, v in dev0.items() if k not in swap}
              and ptr["pack"] == "r2-v28" and ptr["catalog"] == "https://media.uuugk.win/pack/r2-v28/catalog.json"
              and ptr["catalog_sha256"] == j["catalog"]["sha256"])
        rc2, j2 = run(B, "--out", f"{d}/pack2", "--source-commit", commit, "--published-at", AT)
        check("reproducible bytes with same --published-at", rc2 == 0 and j2.get("catalog") == j.get("catalog") and
              open(f"{d}/pack/catalog.json", "rb").read() == open(f"{d}/pack2/catalog.json", "rb").read(), [j.get("catalog"), j2.get("catalog")])
        rc, jv = run(V, "local", f"{d}/pack/catalog.json", "--plan", f"{d}/pack/plan.json")
        check("verify local 4/4", rc == 0 and jv.get("checked") == 4 and jv.get("okCount") == 4, jv)
        for label, mut in (("untouched action changed", lambda c: c["actions"][0].__setitem__("nameZh", c["actions"][0]["nameZh"] + "x")),
                           ("needle media back to r2-v25", lambda c: [x for x in c["actions"] if x["id"] == NEEDLE][0].__setitem__("files", o27["files"]))):
            bad = json.loads(json.dumps(cat)); mut(bad)
            os.makedirs(f"{d}/bad", exist_ok=True); shutil.copy(f"{d}/pack/plan.json", f"{d}/bad/plan.json")
            json.dump(bad, open(f"{d}/bad/catalog.json", "w", encoding="utf-8"), ensure_ascii=False)
            rc, jv = run(V, "local", f"{d}/bad/catalog.json", "--plan", f"{d}/bad/plan.json")
            check(f"verify local catches {label}", rc != 0 and jv.get("problemCount", 0) >= 1, jv)
    # 反例：基线文件工作区有未提交改动 → 构建拒绝
    bp = os.path.join(HERE, "base-r2-v24", "catalog", "catalog.json"); b0 = open(bp, "rb").read()
    try:
        open(bp, "wb").write(b0.replace(b'"version"', b'"versioN"', 1))
        rc, j = run(B, "--out", f"{d}/neg1", "--source-commit", commit, "--published-at", AT)
        check("build refuses uncommitted base change", rc != 0, j)
    finally:
        open(bp, "wb").write(b0)
    # stable 判定
    sys.path.insert(0, HERE)
    import verify_r2_v28 as VV, gitbytes
    dev = gitbytes.blob(os.path.join(HERE, "base-r2-v27", "dev-pointer.json")).decode("utf-8")
    st = gitbytes.blob(os.path.join(HERE, "base-r2-v27", "stable-pointer.json")).decode("utf-8")
    check("stable r2-v25 original bytes ok", VV.stable_ok(st, dev)[0])
    sw = json.loads(dev); sw["published_at"] = "2026-11-27T09:00:00+08:00"
    check("stable switched to r2-v26 like dev ok", VV.stable_ok(json.dumps(sw, indent=2) + "\n", dev)[0])
    bad = dict(sw); bad["catalog_sha256"] = "0" * 64
    check("stable r2-v26 with other sha refused", not VV.stable_ok(json.dumps(bad), dev)[0])
    bad2 = dict(sw); bad2["pack"] = "r2-v28"
    check("stable r2-v28 refused", not VV.stable_ok(json.dumps(bad2), dev)[0])
    if not a.keep: shutil.rmtree(d, ignore_errors=True)
    print(json.dumps({"passed": len(res) - len(failed), "total": len(res), "failed": failed}, ensure_ascii=False))
    sys.exit(1 if failed else 0)


if __name__ == "__main__": main()
