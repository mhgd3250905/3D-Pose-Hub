"""Invoke the frozen numerical scorer on a fresh R6 body dump for both topologies."""
import argparse
import csv
import io
import json
import os
from pathlib import Path
import subprocess
import sys

QA=Path(__file__).resolve().parent
R1=QA.parents[1]
sys.path.insert(0,str(R1/"round5/audit"))
from browser import save,sha


def hardlink(source,target):
    if target.exists():
        if sha(source)!=sha(target):raise ValueError("Different input at existing verification path: "+str(target))
    else:os.link(source,target)


def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument("--suite",choices=("original","holdout"),required=True)
    for name in ("work","frozen-raw","archive","out"):
        p.add_argument("--"+name,required=True,type=Path)
    a=p.parse_args()
    suite=a.suite;d=a.work/suite
    raw=d/"raw";scoring=d/"scoring";inputs=scoring/"raw";out=a.out/suite
    for k in ("control","compact"):(inputs/k).mkdir(exist_ok=True,parents=True)
    capture=json.loads((raw/"capture.json").read_bytes())
    if capture["control"] or capture["changedDuringCapture"]:raise ValueError("Expected a stable R6 capture")
    n=42 if suite=="original" else 96
    if n!=len(capture["frames"]):raise ValueError("Partial suite")
    previous=a.frozen_raw/suite/"raw"
    archived=json.loads((R1/f"round5/evidence/compact-{suite}/summary.json").read_bytes())
    if sha(previous/"capture.json")!=archived["captureSha256"]:raise ValueError("R5/R4 reference capture differs")
    # static_score's 'control' expects the original, unquantized R4 browser
    # actor (the same reference used by the approved R5 score). Candidate
    # positions below are all freshly captured from the real R6 actor.
    for i in range(n):
        frame=f"{i}.f32"
        hardlink(previous/"control"/frame,inputs/"control"/frame)
        hardlink(raw/"compact"/frame,inputs/"compact"/frame)
    bridge=dict(capture,compared=n,actualR6CaptureSha256=sha(raw/"capture.json"),
                oldR4ControlCaptureSha256=sha(previous/"capture.json"))
    save(inputs/"capture.json",bridge)
    r3=a.archive/"body-deform-round3";r1=a.archive/"body-deform-r1"
    approved=r1/"verified-layers" if suite=="original" else r3/"holdout/layers"
    bare=r1/"verified-bare" if suite=="original" else r3/"holdout/bare"
    cmd=[sys.executable,R1/"round5/audit/static_score.py","--suite",suite,"--raw",inputs,
         "--r4",a.archive/"body-deform-round4/palm-4bd9d3e2"/suite/"palm","--bare",bare,
         "--approved",approved,"--approved-cache",r3/suite/"metrics",
         "--work",scoring/"measurement","--out",out]
    subprocess.run(cmd,check=True)
    result=json.loads((out/"summary.json").read_bytes())
    comparison={}
    for file in ("joint-frames.csv","hotspots.csv","failures.csv","af-crotch.csv"):
        prior_path=R1/f"round5/evidence/compact-{suite}"/file
        recorded=subprocess.check_output(["git","show","042107bf:"+prior_path.relative_to(R1.parents[1]).as_posix()],
                                         cwd=R1.parents[1])
        old_rows=list(csv.DictReader(io.StringIO(recorded.decode())))
        with (out/file).open(encoding="utf-8",newline="") as f:new_rows=list(csv.DictReader(f))
        fields=list(new_rows[0]) if new_rows else []
        table_delta=sum(a!=b for a,b in zip(old_rows,new_rows))+abs(len(old_rows)-len(new_rows))
        comparison[file]={"r5Rows":len(old_rows),"r6Rows":len(new_rows),"fields":len(fields),"rowsDifferent":table_delta}
    result.update(variant="r6",r6CaptureSha256=sha(raw/"capture.json"),scoredFromNewR6Positions=True,
        regionAndRawPairsPerTopology=56*n,tableComparisonToFrozenR5=comparison,
        measures={k:json.loads((scoring/"measurement/metrics"/("compact-"+k)/"receipt.json").read_bytes()) for k in ("common","native")})
    save(out/"summary.json",result)
    print(suite,"R6 gates",result["passed"],"fresh native/common measurement",comparison,flush=True)
    if not result["passed"]:raise SystemExit(1)


if __name__=="__main__":
    main()
