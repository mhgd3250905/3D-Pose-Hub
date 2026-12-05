#!/bin/bash
# fitness-r14 (qua): low-res V5 preview mp4 (sandbox) = check.mjs stills of every 3rd frame from the recipe camera (the default still, no extra views), 10 fps (= real time),
# then the loop seam is checked by comparing the first and last rendered frames.  usage: preview-mp4.sh <id> [step]
cd /workspace/work/ph-r14q; export APP_PORT=${APP_PORT:-8871} APP_URL=${APP_URL:-http://127.0.0.1:8871} LD_LIBRARY_PATH=/workspace/work/pw148/libs:$LD_LIBRARY_PATH PLAYWRIGHT_BROWSERS_PATH=/workspace/work/pw148/browsers
id=$1; st=${2:-3}; O=${OUT:-output/fitness-r14-qua}
python3 tools/fitness-r14-qua/gen-recipes.py >/dev/null
N=$(python3 -c "import json;r=json.load(open('$(ls catalog/production/fitness-r14-qua/recipes*/$id.json)'));print(r['id'])" >/dev/null; node -e "import('./$(python3 -c "import json;print(json.load(open('$(ls catalog/production/fitness-r14-qua/recipes*/$id.json)'))['spec'])")').then(m=>console.log(Math.round(m.default.timeline.duration*30)))")
fr=$(python3 -c "print(','.join(str(i) for i in range(0,$N,$st)))")
rm -rf $O/$id-mp4; mkdir -p $O/$id-mp4
/workspace/bin/heavy -- node tools/fitness-r14-qua/check.mjs --recipe $(ls catalog/production/fitness-r14-qua/recipes*/$id.json) --frames $fr --render $fr --size 360 --png-dir $O/$id-mp4 --out $O/$id-mp4.check.json > $O/$id-mp4.log 2>&1
echo "EXIT $?" >> $O/$id-mp4.log
i=$(python3 tools/fitness-r14-qua/flatten.py $O/$id-mp4)
ffmpeg -y -loglevel error -framerate $((30/st)) -i $O/$id-mp4/seq/%04d.png -vf "scale=360:360,format=yuv420p" -c:v libx264 -crf 26 $O/$id-preview.mp4 >> $O/$id-mp4.log 2>&1
echo "MP4 $? frames $i" >> $O/$id-mp4.log
python3 tools/fitness-r14-qua/edge.py $O/$id-mp4/seq >> $O/$id-mp4.log
