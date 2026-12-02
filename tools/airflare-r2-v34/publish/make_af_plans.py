#!/usr/bin/env python3
"""生成 / 核对 AF 计划包 af-plans-r1（hark-mhgd 2026-11-29 16:18：AF dev 的 af-plans 指针 404，把 AirFlare-App 的计划原样发到 Pose-Hub；17:00 来源换成 codex/af-home-hub-r3：热身三档进 plans）。

来源（只读）：https://github.com/mhgd3250905/AirFlare-App 分支 codex/af-home-hub-r3 @ cad2a39ab65eb2737f5904eee3d79ff56f162d96
  app/assets/data/af-local-plans.json（110,630 B，SHA-256 ad8ee0d4adfb4b076d1a610ed5c3810817f0c25921498fbf8c20927645e84061）原字节拷在 af-plans-src/。
  （上一版来源 PR #5 qua/af-content-r2 @42bc4596：94 个计划 + 顶层 pendingWarmupTiers；cad2a39 把 af-warmup-t1 / t3 原样移进 plans、af-warmup 加 tier 2，删掉 pendingWarmupTiers，共 96 个。）
做法照 Flare 计划包（pack/r2-v1/plans/flare-plans-r5/flare-plans.json：schema 1 / app / version / min_catalog_pack / voice_manifest / plans），SDK 解析器
PoseHubPlanPack.fromBytes（ugk_trainer_runtime bc1055e8 = AF App 锁的 SDK）：
  schema 1、app "af-plans"（= AirFlare-App Catalog.planApp；App 拿到的 snapshot.app 必须是它）、version "af-plans-r1"
  （App 的 _AfChannelHttp._isAfDescriptor：指针 plans.version 以 "af-plans-" 开头、url 文件名 = af-plans.json，否则 App 把 plans 当 Flare 的丢掉）、
  min_catalog_pack "r2-v34"（本包里所有 drill / secondaryStretchDrill 都在 r2-v34 且训练说明完整，由 build 核）、
  voice_manifest = 线上 flare-plan-voice-r4（AF App 本地也是用 Flare 的计划口播清单；AF 没有自己的口播清单）；
  plans / note = 源文件原值（逐字段原样，不改不删；源文件已没有 pendingWarmupTiers，包里也不写这个键）；
  另加 source（来源仓库 / 提交 / 路径 / SHA）。
  python3 tools/airflare-r2-v34/publish/make_af_plans.py           # 写 af-plans-r1/af-plans.json
  python3 tools/airflare-r2-v34/publish/make_af_plans.py --check   # 只核：仓库里的 af-plans.json = 重新生成的字节
"""
import hashlib, json, os, sys

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, "af-plans-src", "af-local-plans.json")
OUT = os.path.join(HERE, "af-plans-r1", "af-plans.json")
SRC_SHA, SRC_BYTES = "ad8ee0d4adfb4b076d1a610ed5c3810817f0c25921498fbf8c20927645e84061", 110630
APP, VERSION, MIN_PACK = "af-plans", "af-plans-r1", "r2-v34"
OBJECT_KEY = f"pack/r2-v1/plans/{VERSION}/af-plans.json"
URL = "https://media.uuugk.win/" + OBJECT_KEY
VOICE = {"url": "https://media.uuugk.win/pack/r2-v1/plan-voice/flare-plan-voice-r4/manifest.json", "bytes": 191599,
         "sha256": "4d237b258566e01bb66f5fd86c35bc2191a0898e27c20fc8e42398326d68529e"}
SOURCE = {"repo": "https://github.com/mhgd3250905/AirFlare-App", "branch": "codex/af-home-hub-r3", "commit": "cad2a39ab65eb2737f5904eee3d79ff56f162d96",
          "path": "app/assets/data/af-local-plans.json", "bytes": SRC_BYTES, "sha256": SRC_SHA, "sourceVersion": 1,
          "authority": "hark-mhgd 2026-11-29 16:18 / 17:00（开哥 15:26 把 AF 交 Hark 统筹）"}


def sha(b): return hashlib.sha256(b).hexdigest()


def build():
    b = open(SRC, "rb").read()
    if (sha(b), len(b)) != (SRC_SHA, SRC_BYTES): raise SystemExit(f"af-plans-src/af-local-plans.json 不是 cad2a39 原字节（{len(b)} B {sha(b)[:12]}）")
    s = json.loads(b)
    if set(s) != {"version", "note", "plans"} or s["version"] != 1: raise SystemExit(f"源文件顶层键 {sorted(s)}")
    pack = {"schema": 1, "app": APP, "version": VERSION, "min_catalog_pack": MIN_PACK, "voice_manifest": VOICE, "source": SOURCE,
            "note": s["note"], "plans": s["plans"]}
    return (json.dumps(pack, ensure_ascii=False, indent=1) + "\n").encode(), s


def main():
    out, _ = build()
    if "--check" in sys.argv:
        cur = open(OUT, "rb").read() if os.path.isfile(OUT) else b""
        ok = cur.replace(b"\r\n", b"\n") == out
        print(json.dumps({"ok": ok, "bytes": len(out), "sha256": sha(out)})); sys.exit(0 if ok else 1)
    os.makedirs(os.path.dirname(OUT), exist_ok=True); open(OUT, "wb").write(out)
    print(json.dumps({"ok": True, "objectKey": OBJECT_KEY, "url": URL, "bytes": len(out), "sha256": sha(out)}))


if __name__ == "__main__": main()
