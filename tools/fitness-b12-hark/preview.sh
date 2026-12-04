#!/bin/bash
# usage: run.sh <id> [stride]
# Sandbox: OUT defaults to output/fitness-b12-hark; Linux low-RAM sandboxes wrap the node call in /workspace/bin/heavy (drop it elsewhere).
cd /workspace/work/ph-b12q; export APP_PORT=${APP_PORT:-8853} APP_URL=${APP_URL:-http://127.0.0.1:8853} LD_LIBRARY_PATH=/workspace/work/pw148/libs:$LD_LIBRARY_PATH PLAYWRIGHT_BROWSERS_PATH=/workspace/work/pw148/browsers
id=$1; st=${2:-6}
python3 tools/fitness-b12-hark/gen-recipes.py >/dev/null
plan=$(python3 -c "import json,sys;a=[x for x in json.load(open('tools/fitness-b12-hark/actions.json'))['actions'] if x['id']=='$id'][0];print(','.join(map(str,a['sheetFrames'])));print(a['sheetViews']);print(a.get('meshClip','-'))")
fr=$(echo "$plan" | sed -n 1p); vw=$(echo "$plan" | sed -n 2p); mc=$(echo "$plan" | sed -n 3p)
extra=(); [ "$mc" != "-" ] && extra=(--mesh-clip "$mc")
rm -rf ${OUT:-output/fitness-b12-hark}/$id; mkdir -p ${OUT:-output/fitness-b12-hark}/$id
/workspace/bin/heavy -- node tools/fitness-b12-hark/check.mjs --recipe catalog/production/fitness-b12-hark/recipes/$id.json --stride $st --render $fr --views "$vw" --size 360 --png-dir ${OUT:-output/fitness-b12-hark}/$id "${extra[@]}" --out ${OUT:-output/fitness-b12-hark}/$id.check.json > ${OUT:-output/fitness-b12-hark}/$id.log 2>&1
echo "EXIT $?" >> ${OUT:-output/fitness-b12-hark}/$id.log
python3 tools/fitness-b12-hark/sheet.py $id ${OUT:-output/fitness-b12-hark}/$id ${OUT:-output/fitness-b12-hark}/$id.check.json ${OUT:-output/fitness-b12-hark}/$id-sheet.png --json ${OUT:-output/fitness-b12-hark}/$id.metrics.json >> ${OUT:-output/fitness-b12-hark}/$id.log 2>&1
