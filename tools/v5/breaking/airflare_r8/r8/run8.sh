#!/bin/bash
cd /workspace/work/af-r8/r8; export PYTHONPATH=/workspace/work/pylib
python3 build.py > log_build.txt 2>&1 && python3 asm.py > log_asm.txt 2>&1 && python3 x8.py out_x.json out_x.npz > log_x8.txt 2>&1; echo DONE >> log_x8.txt
