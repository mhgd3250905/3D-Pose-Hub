#!/bin/bash
# usage: CLIP=AF4 [F0= F1=] run.sh  -> stage A (A0+A1) then stage B x2 (45 iters, then 30 with anchor)
set -e
cd /workspace/work/af-r8/fit
export PYTHONPATH=/workspace/work/pylib:.
export R3='{"r3":{"flex":50,"ext":28,"lat":28,"tw":30,"tot":55,"neck":58},"hip":{"ext":30,"flex":145,"abd":64,"swing":132,"w":45}}'
W=/workspace/work/af-r8/w/${CLIP}_${F0}_${F1}
mkdir -p $W
python3 run_a.py $W/A.pkl > $W/log.txt 2>&1
python3 stageB.py $W/A.pkl $W/B1.pkl 45 >> $W/log.txt 2>&1
python3 stageB.py $W/B1.pkl $W/B2.pkl 30 anchor >> $W/log.txt 2>&1
echo DONE >> $W/log.txt
