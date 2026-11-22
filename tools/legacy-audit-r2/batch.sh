#!/bin/bash
# legacy-audit-r2 全库串行批处理（单实例锁；工具在 hub/tools/legacy-audit-r2，全部持久路径）：batch.sh <list.tsv: id\trecipe\tcf>
W=/workspace/work/legacy-audit-r2
exec 9>$W/batch.lock; flock -n 9 || { echo "already running"; exit 1; }
cd $W/hub
export LD_LIBRARY_PATH=/workspace/work/chromelibs/usr/lib/aarch64-linux-gnu
echo $$ > $W/batch.pid; rm -f $W/batch.done
while IFS=$'\t' read -r id recipe cf; do
  [ -z "$id" ] && continue
  [ -s $W/dumps/$id.json ] && continue
  curl -s -o /dev/null http://127.0.0.1:8857/src/viewer.js || { (setsid nohup node node_modules/vite/bin/vite.js --host 127.0.0.1 --port 8857 --strictPort >> $W/logs/vite.log 2>&1 &); sleep 8; }
  timeout 600 node tools/legacy-audit-r2/audit.mjs --recipe $recipe --cf-compare --out $W/dumps/$id.json --stride 15 > $W/dumps/$id.log 2>&1 || echo "FAIL $id $?" >> $W/dumps/_fail.txt
  echo "$(date +%H:%M:%S) $id" >> $W/batch.progress
done < $1
echo done > $W/batch.done
