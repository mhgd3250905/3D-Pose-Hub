#!/bin/bash
# [legacy-fix-r2 b2] run-probe.sh <outdir> <frames> <recipe.json>... : probe2.mjs (V5 + crotchfix r2) then measure.py for each recipe,
# one browser at a time; keeps <outdir>/<id>.m.json (measures), deletes the big mesh dump. Call it inside /workspace/bin/heavy.
# env: APP_URL (Vite on this worktree), LD_LIBRARY_PATH (chromium libs), PYTHONPATH (numpy + scipy), TARGETS (optional measure --targets)
set -u; OUT=$1; FR=$2; shift 2; mkdir -p "$OUT"
R=$(cd "$(dirname "$0")/../../.." && pwd); cd "$R"
for rc in "$@"; do
  id=$(python3 -c "import json,sys;print(json.load(open(sys.argv[1]))['id'])" "$rc"); tag=${TAG:-}
  d="$OUT/$id$tag.dump.json"
  timeout 900 node tools/legacy-fix-r2/b2/probe2.mjs --recipe "$rc" --out "$d" --frames "$FR" --crotchfix r2 > "$OUT/$id$tag.probe.log" 2>&1 || { echo "FAIL probe $id"; tail -3 "$OUT/$id$tag.probe.log"; continue; }
  python3 tools/legacy-fix-r2/b2/measure.py "$d" ${TARGETS:+--targets $TARGETS} > "$OUT/$id$tag.m.json" 2> "$OUT/$id$tag.m.err" && { [ -n "${KEEP:-}" ] || rm -f "$d"; } || echo "FAIL measure $id"
  echo "ok $id$tag"
done
