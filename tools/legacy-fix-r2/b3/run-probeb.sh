#!/bin/bash
# [legacy-fix-r2 b3] run-probeb.sh <outdir> <frames> <recipe.json> : probeb --bones-only then bones.py -> <outdir>/<id><TAG>.bones.json (dump deleted).
set -u; OUT=$1; FR=$2; rc=$3; mkdir -p "$OUT"; R=$(cd "$(dirname "$0")/../../.." && pwd); cd "$R"
id=$(python3 -c "import json,sys;print(json.load(open(sys.argv[1]))['id'])" "$rc"); d="$OUT/$id${TAG:-}.bdump.json"
timeout 900 node tools/legacy-fix-r2/b3/probeb.mjs --bones-only --recipe "$rc" --out "$d" --frames "$FR" --crotchfix r2 > "$OUT/$id${TAG:-}.bprobe.log" 2>&1 || { echo "FAIL probeb $id"; exit 1; }
python3 tools/legacy-fix-r2/b3/bones.py "$d" > "$OUT/$id${TAG:-}.bones.json" && rm -f "$d" && echo "ok bones $id${TAG:-}"
