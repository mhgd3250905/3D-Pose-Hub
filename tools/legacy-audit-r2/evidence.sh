#!/bin/bash
# evidence.sh: serial key-frame renders -> evidence/<id>/ (flock with batch.lock so never parallel with batch)
W=/workspace/work/legacy-audit-r2
exec 9>$W/batch.lock; flock -n 9 || { echo "busy"; exit 1; }
cd $W/hub; export LD_LIBRARY_PATH=/workspace/work/chromelibs/usr/lib/aarch64-linux-gnu
rm -f $W/evidence.done
while IFS='|' read -r id frames views; do
  [ -z "$id" ] && continue
  [ -f $W/evidence/$id/.ok ] && continue
  rec=$(grep -P "^$id\t" $W/data/batch-r2b.tsv | head -1 | cut -f2)
  [ -z "$rec" ] && rec=$(grep -P "^$id\t" $W/data/batch-rerun2.tsv | cut -f2)
  curl -s -o /dev/null http://127.0.0.1:8857/src/viewer.js || { (setsid nohup node node_modules/vite/bin/vite.js --host 127.0.0.1 --port 8857 --strictPort >> $W/logs/vite.log 2>&1 &); sleep 8; }
  mkdir -p $W/evidence/$id
  timeout 600 node tools/legacy-audit-r2/audit.mjs --recipe $rec --frames $frames --render $frames --png-dir $W/evidence/$id --views "$views" --size 640 --out $W/evidence/$id/m.json > $W/evidence/$id/run.log 2>&1 && touch $W/evidence/$id/.ok
  echo "$(date +%T) $id $?" >> $W/evidence.progress
done < $1
touch $W/evidence.done
