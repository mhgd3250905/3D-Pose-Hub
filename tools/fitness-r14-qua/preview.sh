#!/bin/bash
# usage: run.sh <id> [stride]
# Sandbox: OUT defaults to output/fitness-r14-qua; Linux low-RAM sandboxes wrap the node call in /workspace/bin/heavy (drop it elsewhere).
cd /workspace/work/ph-r14q; export APP_PORT=${APP_PORT:-8871} APP_URL=${APP_URL:-http://127.0.0.1:8871} LD_LIBRARY_PATH=/workspace/work/pw148/libs:$LD_LIBRARY_PATH PLAYWRIGHT_BROWSERS_PATH=/workspace/work/pw148/browsers
id=$1; st=${2:-6}
python3 tools/fitness-r14-qua/gen-recipes.py >/dev/null
plan=$(python3 -c "import json,sys;a=[x for x in json.load(open('tools/fitness-r14-qua/actions.json'))['actions'] if x['id']=='$id'][0];print(','.join(map(str,a['sheetFrames'])));print(a['sheetViews']);print(a.get('meshClip','-'))")
fr=$(echo "$plan" | sed -n 1p); vw=$(echo "$plan" | sed -n 2p); mc=$(echo "$plan" | sed -n 3p)
extra=(); [ "$mc" != "-" ] && extra=(--mesh-clip "$mc")
rm -rf ${OUT:-output/fitness-r14-qua}/$id; mkdir -p ${OUT:-output/fitness-r14-qua}/$id
/workspace/bin/heavy -- node tools/fitness-r14-qua/check.mjs --recipe $(ls catalog/production/fitness-r14-qua/recipes*/$id.json) --stride $st --render $fr --views "$vw" --size 360 --png-dir ${OUT:-output/fitness-r14-qua}/$id "${extra[@]}" --out ${OUT:-output/fitness-r14-qua}/$id.check.json > ${OUT:-output/fitness-r14-qua}/$id.log 2>&1
echo "EXIT $?" >> ${OUT:-output/fitness-r14-qua}/$id.log
python3 tools/fitness-r14-qua/sheet.py $id ${OUT:-output/fitness-r14-qua}/$id ${OUT:-output/fitness-r14-qua}/$id.check.json ${OUT:-output/fitness-r14-qua}/$id-sheet.png --json ${OUT:-output/fitness-r14-qua}/$id.metrics.json >> ${OUT:-output/fitness-r14-qua}/$id.log 2>&1
