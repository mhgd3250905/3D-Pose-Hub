#!/bin/bash
# run1.sh <id> <recipe> <out.json> [extra args...]  — one audit, serial, persistent paths
cd /workspace/work/legacy-audit-r2/hub
export LD_LIBRARY_PATH=/workspace/work/chromelibs/usr/lib/aarch64-linux-gnu
id=$1; rec=$2; out=$3; shift 3
timeout 900 node tools/legacy-audit-r2/audit.mjs --recipe $rec --out $out "$@" > ${out%.json}.log 2>&1; echo "exit $?" >> ${out%.json}.log
