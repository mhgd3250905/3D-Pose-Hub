"""Recount each published gate from the complete tables and verify live source fingerprints."""
import csv
from pathlib import Path
import sys

from browser import R1
from compact_check import sources
sys.path.insert(0,str(R1/"round3/audit"))
from report import TARGETS,WRIST_LIMITS,read,sample_keys


def table(path):
    with path.open(encoding="utf-8",newline="") as stream:
        return list(csv.DictReader(stream))


def main():
    folder=R1/"round5/evidence"
    active=sources()
    af=read(folder/"compact-af.json")
    assert af["sourceSha256"]==active and not af["changedDuringCapture"]
    assert af["compared"]==661 and af["verticesPerActorPerFrame"]==279948 and af["drawsPerActorPerFrame"]==22
    assert af["matrixPeak"]["main"]==0 and len(af["frames"])==len(af["matrices"])==661
    assert max(r["maxMm"] for r in af["frames"])==af["maximum"]["maxMm"] and af["maximum"]["maxMm"]<=.1
    failed=0
    for suite,motion in (("original","motion-samples.json"),("holdout","round3/holdout-samples.json")):
        keys=sample_keys(R1/motion,suite);n=len(keys);d=folder/("compact-"+suite)
        summary=read(d/"summary.json")
        assert summary["sourceSha256"]==active
        assert summary["poses"]==n and summary["matrixPeak"]["main"]==0
        assert len(table(d/"bone-matrices.csv"))==n
        expected=set()
        for topo in ("common","native"):
            rows=[r for r in table(d/"joint-frames.csv") if r["topology"]==topo]
            assert {(r["action"],int(r["frame"])) for r in rows}==set(keys)
            stats=summary["topologies"][topo]
            region=pairs=bad_region=bad_pairs=0
            for r in rows:
                joint=r["joint"]
                if joint in TARGETS:
                    tests=[(k,"<=",float(r["approved_"+k])) for k in
                           ("volumeLossPct","newIntersectingFacePct","flippedPct","intersectingPairs","newIntersectingPairs")]
                elif joint in ("left_wrist","right_wrist"):
                    tests=WRIST_LIMITS
                else:
                    continue
                for key,op,limit in tests:
                    raw=key.endswith("Pairs")
                    pairs+=raw;region+=not raw
                    value=float(r["candidate_"+key])
                    if (op=="<=" and value>limit) or (op==">=" and value<limit):
                        expected.add((topo,r["action"],r["frame"],joint,key))
                        bad_pairs+=raw;bad_region+=not raw
            assert region==36*n and pairs==20*n
            assert stats["regional"]==dict(passed=region-bad_region,total=region)
            assert sum(x["passed"] for x in stats["nonWristPairs"].values())==pairs-bad_pairs
        observed={(r["topology"],r["action"],r["frame"],r["joint"],r["metric"]) for r in table(d/"failures.csv")}
        assert expected==observed and len(expected)==summary["failedRegionalAndPairRows"]
        assert len(summary["af"])==(5 if suite=="original" else 16)
        assert all(r["passed"] and r["p95mm"]<=5 for r in summary["af"])
        assert summary["passed"]==(not expected)
        failed+=len(expected)
        print(f"{suite}: {n} poses, {2*56*n} regional and pair checks, {len(expected)} failures")
    print("AF 661 maximum",af["maximum"]["maxMm"],"mm")
    if failed:raise SystemExit(1)


if __name__=="__main__":
    main()
