#!/usr/bin/env python3
"""Run a release's SDK preflight test over several SDK worktrees with tiers and a timeout parameter.

Replaces the PowerShell `foreach ($ver in $T.Keys) { … flutter test … }` blocks of the publish cards (E / G / H / I).
For each SDK it sets the release env (<PREFIX>_MODE / _CHANNEL / _SDK_LABEL / _VOICE + any --env), the kit env
(PREFLIGHT_TIER / _TIMEOUT_MIN / _SEED / _CONCURRENCY …), runs `flutter test test/<test file>` in
<worktree>/packages/ugk_trainer_runtime, and writes <logs>/<name>-<label>.log in the card's format
(flutter output + "FLUTTER_EXIT <code>" + one `PREFLIGHT_RUN {json}` line). The verdict scripts read these logs as before.

  python tools/publish-speedup/run_preflight.py --step candidate --channel dev --prefix P47 \
      --test p47_preflight_test.dart --kit tools/publish-speedup/preflight_kit.dart --test-src tools/<rel>/p47_preflight_test.dart \
      --sdk 0.8.0=E:\\AII-3D\\3D-Pose-SDK-p47-080 --sdk 1776c55=E:\\AII-3D\\3D-Pose-SDK-p47-1776 … --full-sdk 1776c55 \
      --pack r2-v47 --env P47_PACK_DIR=F:\\… --env P47_BASE_DIR=F:\\… --logs F:\\…\\preflight [--timeout 90] [--full] [--parallel 1]

  --step local|candidate|online   card step (E / G / H·I); log name = local-*, candidate-*, <channel>-* as on the cards
  --full                          every SDK full at this step (the old behaviour)
  --others-online catalog|sample  tier of the non-full SDKs at the online step (default catalog)
  --timeout MIN                   test timeout (PREFLIGHT_TIMEOUT_MIN, default 90); the process is killed at MIN + 15
  --parallel N                    SDKs run at once (default 1; logs are written per SDK either way)
  --dry-run                       print the plan (tier per SDK, env) and exit 0
Exit 0 when every SDK ended FLUTTER_EXIT 0; 1 otherwise (logs are still written). The verdict scripts decide.
"""
from __future__ import annotations

import argparse
from concurrent.futures import ThreadPoolExecutor
import json
import os
from pathlib import Path
import shutil
import subprocess
import sys
import time

sys.path.insert(0, str(Path(__file__).resolve().parent))
import tiers as T  # noqa: E402

DEFAULT_TIMEOUT_MIN = 90
KILL_GRACE_MIN = 15


def parse_kv(items, what):
    out = {}
    for it in items or []:
        if "=" not in it:
            raise ValueError(f"{what} 要写成 名=值：{it}")
        k, v = it.split("=", 1)
        if not k or k in out:
            raise ValueError(f"{what} 名字为空或重复：{it}")
        out[k] = v
    return out


def plan(a):
    sdks = parse_kv(a.sdk, "--sdk")
    if not sdks:
        raise ValueError("至少要一个 --sdk")
    if a.full_sdk not in sdks:
        raise ValueError(f"--full-sdk {a.full_sdk} 不在 --sdk 里")
    if a.step == "online" and not a.channel:
        raise ValueError("online 步要 --channel")
    extra_env = parse_kv(a.env, "--env")
    name = a.step if a.step != "online" else a.channel
    seed = a.seed or T.seed_for(a.pack, a.step, a.channel)
    rows = []
    for label, wt in sdks.items():
        tier = T.plan_for(a.step, label, a.full_sdk, a.full, a.others_online)
        env = dict(extra_env)
        env.update({
            f"{a.prefix}_MODE": a.step,
            f"{a.prefix}_SDK_LABEL": label,
            f"{a.prefix}_VOICE": "all" if tier == "full" else "sample",   # legacy switch, for tests without the kit
            "PREFLIGHT_TIER": tier,
            "PREFLIGHT_TIMEOUT_MIN": str(a.timeout),
            "PREFLIGHT_SEED": seed,
            "PREFLIGHT_PER_ACTION": str(a.per_action),
            "PREFLIGHT_SAMPLE_EXTRA": str(a.extra),
            "PREFLIGHT_CONCURRENCY": str(a.concurrency),
        })
        if a.channel:
            env[f"{a.prefix}_CHANNEL"] = a.channel
        rows.append({"label": label, "worktree": wt, "tier": tier, "env": env,
                     "log": str(Path(a.logs) / f"{name}-{label}.log")})
    return rows


def run_one(row, a, unset):
    pkg = Path(row["worktree"]) / "packages" / "ugk_trainer_runtime"
    test_dir = pkg / "test"
    if not test_dir.is_dir():
        raise ValueError(f"{row['label']}：{test_dir} 不存在")
    for src in (a.test_src, a.kit):
        if src:
            shutil.copyfile(src, test_dir / Path(src).name)
    env = {k: v for k, v in os.environ.items() if k not in unset}
    env.update(row["env"])
    exe = a.flutter.split()
    exe[0] = shutil.which(exe[0]) or exe[0]          # Windows: resolves flutter -> flutter.bat
    cmd = [*exe, "test", f"test/{a.test}"]
    t0 = time.monotonic()
    try:
        p = subprocess.run(cmd, cwd=pkg, env=env, stdout=subprocess.PIPE, stderr=subprocess.STDOUT,
                           timeout=(a.timeout + KILL_GRACE_MIN) * 60)
        text, code = p.stdout.decode("utf-8", errors="replace"), p.returncode
    except subprocess.TimeoutExpired as e:
        text = (e.stdout or b"").decode("utf-8", errors="replace") + f"\n进程超过 {a.timeout + KILL_GRACE_MIN} 分钟被结束"
        code = 124
    secs = round(time.monotonic() - t0, 1)
    meta = {"sdkLabel": row["label"], "tier": row["tier"], "seconds": secs, "timeoutMin": a.timeout,
            "seed": row["env"]["PREFLIGHT_SEED"], "step": a.step, "channel": a.channel}
    Path(row["log"]).parent.mkdir(parents=True, exist_ok=True)
    with open(row["log"], "w", encoding="utf-8", newline="\n") as f:
        f.write(text + f"\nFLUTTER_EXIT {code}\nPREFLIGHT_RUN {json.dumps(meta, ensure_ascii=False)}\n")
    return {**meta, "exit": code, "log": row["log"]}


def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--step", required=True, choices=T.STEPS)
    ap.add_argument("--channel")
    ap.add_argument("--prefix", required=True, help="release env prefix, e.g. P46")
    ap.add_argument("--test", required=True, help="test file name inside test/, e.g. p46_preflight_test.dart")
    ap.add_argument("--test-src", help="copy this test file into each worktree first")
    ap.add_argument("--kit", help="copy preflight_kit.dart into each worktree first")
    ap.add_argument("--sdk", action="append", help="label=worktree (repeat, in card order)")
    ap.add_argument("--full-sdk", required=True, help="label of the SDK that does the full check (e.g. 1776c55)")
    ap.add_argument("--pack", required=True, help="pack version, e.g. r2-v46 (part of the sample seed)")
    ap.add_argument("--env", action="append", help="extra env NAME=value for the test (repeat)")
    ap.add_argument("--unset", action="append", default=[], help="env names to remove for the test (repeat)")
    ap.add_argument("--logs", required=True)
    ap.add_argument("--timeout", type=int, default=int(os.environ.get("PREFLIGHT_TIMEOUT_MIN", DEFAULT_TIMEOUT_MIN)))
    ap.add_argument("--full", action="store_true")
    ap.add_argument("--others-online", default="catalog", choices=T.TIERS)
    ap.add_argument("--seed")
    ap.add_argument("--per-action", type=int, default=T.DEFAULT_PER_ACTION)
    ap.add_argument("--extra", type=int, default=T.DEFAULT_EXTRA)
    ap.add_argument("--concurrency", type=int, default=8)
    ap.add_argument("--parallel", type=int, default=1)
    ap.add_argument("--flutter", default="flutter")
    ap.add_argument("--dry-run", action="store_true")
    a = ap.parse_args(argv)
    try:
        if not 1 <= a.timeout <= 24 * 60:
            raise ValueError("--timeout 只能 1–1440 分钟")
        if not 1 <= a.parallel <= 8 or not 1 <= a.concurrency <= 64:
            raise ValueError("--parallel 1–8，--concurrency 1–64")
        rows = plan(a)
        if a.dry_run:
            print(json.dumps({"ok": True, "dryRun": True, "plan": [{k: r[k] for k in ("label", "tier", "log")} for r in rows],
                              "seed": rows[0]["env"]["PREFLIGHT_SEED"], "timeoutMin": a.timeout}, ensure_ascii=False))
            return 0
        if a.parallel == 1:
            res = [run_one(r, a, set(a.unset)) for r in rows]
        else:
            with ThreadPoolExecutor(max_workers=a.parallel) as ex:
                res = list(ex.map(lambda r: run_one(r, a, set(a.unset)), rows))
        ok = all(r["exit"] == 0 for r in res)
        print(json.dumps({"ok": ok, "step": a.step, "channel": a.channel, "timeoutMin": a.timeout,
                          "runs": [{k: r[k] for k in ("sdkLabel", "tier", "exit", "seconds")} for r in res],
                          "logs": [r["log"] for r in res]}, ensure_ascii=False))
        return 0 if ok else 1
    except (ValueError, OSError) as e:
        print(json.dumps({"ok": False, "error": f"{type(e).__name__}: {e}"}, ensure_ascii=False))
        return 1


if __name__ == "__main__":
    sys.exit(main())
