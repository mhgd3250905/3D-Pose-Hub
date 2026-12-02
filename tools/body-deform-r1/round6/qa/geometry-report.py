"""Bind the 42+96 R6 vertex captures to the exact R5 geometric score inputs."""
import argparse
import csv
from pathlib import Path
import hashlib
import json
import subprocess
import sys
from tempfile import TemporaryDirectory

import numpy as np

QA=Path(__file__).resolve().parent
R1=QA.parents[1]
REPO=R1.parents[1]
sys.path.insert(0,str(R1/"round5/audit"))
from browser import save,sha


def read(path):
    return json.loads(path.read_bytes())


def frozen(path):
    return subprocess.check_output(["git","show","042107bf:"+path.relative_to(REPO).as_posix()],cwd=REPO)


def measure_positions(path):
    b=path.read_bytes()
    arr=np.frombuffer(b,"<f4").reshape(-1,3)
    if arr.shape!=(135136,3) or not np.isfinite(arr).all():raise ValueError(f"Incomplete or nonfinite geometry in {path}")
    return arr,hashlib.sha256(b).hexdigest()


def changes(left,right):
    if len(left["body"])!=len(right["body"]):raise ValueError("Changed body primitive layout")
    result=[]
    for a,b in zip(left["body"],right["body"],strict=True):
        if a["name"]!=b["name"]:raise ValueError("Different body primitive order")
        attrs={key for key in set(a["attributes"])|set(b["attributes"]) if a["attributes"].get(key)!=b["attributes"].get(key)}
        keys=[k for k in a if k!="attributes" and a[k]!=b[k]]
        result.append(dict(mesh=a["name"],vertices=b["vertices"],triangles=b["triangles"],
                           changedAttributes=sorted(attrs),otherChangedFields=keys))
    return result


def main():
    p=argparse.ArgumentParser(description=__doc__)
    for key in ("work","frozen-raw","gates","out"):
        p.add_argument("--"+key,required=True,type=Path)
    args=p.parse_args()
    args.out.mkdir(exist_ok=True,parents=True)
    frames=[];suites={};sources=None;inventories=None;passed=True
    for suite,n in (("original",42),("holdout",96)):
        raw=args.work/suite/"raw"
        old=args.frozen_raw/suite/"raw"
        data=read(raw/"capture.json");previous=read(old/"capture.json")
        if data["control"] or data["changedDuringCapture"] or len(data["frames"])!=n:raise ValueError("Incomplete R6 input: "+suite)
        if sources is not None and sources!=data["sourceSha256"]:raise ValueError("Different R6 versions between suites")
        sources=data["sourceSha256"];inventories=data["inventories"]
        receipt=json.loads(frozen(R1/f"round5/evidence/compact-{suite}/summary.json"))
        if not receipt["passed"] or receipt["captureSha256"]!=sha(old/"capture.json"):raise ValueError("Different frozen R5 geometry")
        if previous["frames"]!=data["frames"]:raise ValueError("Incorrect pose order")
        if previous["joints"]!=data["joints"]:raise ValueError("Actual R6 posed joints differ from the frozen geometry inputs")
        if any(data["rest"].values()) or any(data["matrixPeak"].values()):raise ValueError("R6 bone transforms changed")
        all_equal=True
        for i,pose in enumerate(data["frames"]):
            file=f"{i}.f32"
            control,control_hash=measure_positions(raw/"control"/file)
            actual,actual_hash=measure_positions(raw/"compact"/file)
            _,old_hash=measure_positions(old/"compact"/file)
            if control_hash!=old_hash:raise ValueError(f"Fresh R5 and original R5 differ in {suite} {pose}")
            delta=1000*np.linalg.norm(actual.astype(float)-control,axis=1)
            all_equal&=actual_hash==control_hash
            frames.append(dict(suite=suite,**pose,points=len(control),changedPoints=int(np.count_nonzero(delta)),
                               maxMm=float(delta.max()),r5FrozenAndFreshSha256=old_hash,r6Sha256=actual_hash))
        attr=changes(inventories["r5"],inventories["r6"])
        topology_equal=not any((set(item["otherChangedFields"])&{"index","boneNames","inverseBinds","vertices","triangles"})
                               or (set(item["changedAttributes"])&{"skinIndex","skinWeight","position"}) for item in attr)
        if not topology_equal:
            raise ValueError(f"{suite}: changed bind mapping requires native R6 topology input")
        independent=read(args.gates/suite/"summary.json")
        if (independent["r6CaptureSha256"]!=sha(raw/"capture.json") or not independent["scoredFromNewR6Positions"]
                or independent["sourceSha256"]!=sources or not independent["passed"]):
            raise ValueError("Missing independent R6 numerical scoring: "+suite)
        surface=read(args.work/(suite+"-surface")/"raw/capture.json")
        if (surface["control"] or surface["sourceSha256"]!=sources or surface["frames"]!=data["frames"]
                or surface["poseFixtureSha256"]!=data["poseFixtureSha256"] or surface["changedDuringCapture"] or len(surface["draws"])!=n):
            raise ValueError("Different or incomplete visible shader surface check")
        detail={}
        for topo,t in independent["topologies"].items():
            region=t["regional"];pairs=t["nonWristPairs"]
            if region!={"passed":36*n,"total":36*n} or any(v!={"passed":10*n,"total":10*n} for v in pairs.values()):
                raise ValueError("Incomplete frozen gate scores")
            detail[topo]=dict(regional=region,rawPairs=pairs,wrists=t["wrists"],metricsSha256=t["metricsSha256"])
        suites[suite]=dict(poses=n,verticesPerPose=135136,allGeometryByteIdentical=all_equal,restAndMappingIdentical=topology_equal,
                           newCaptureSha256=sha(raw/"capture.json"),baselineCaptureSha256=sha(old/"capture.json"),
                           frozenSummarySha256=hashlib.sha256(frozen(R1/f"round5/evidence/compact-{suite}/summary.json")).hexdigest(),
                           matrixPeak=data["matrixPeak"],afCrotchChecks=independent["af"],topologies=detail,passed=True,
                           independentGateSummarySha256=sha(args.gates/suite/"summary.json"),
                           fullTableComparison=independent["tableComparisonToFrozenR5"],
                           inputFilesSha256=data["poseFixtureSha256"],
                           visibleBaseSurfaceMaxMm=max(x["bodyMaxMm"] for x in surface["draws"]),
                           surfaceCaptureSha256=sha(args.work/(suite+"-surface")/"raw/capture.json"))
    tracks=read(args.work/"tracks/raw/capture.json")
    if tracks["control"] or tracks["sourceSha256"]!=sources or tracks["changedDuringCapture"]:raise ValueError("Track capture changed")
    expected=[(key,f) for key,n in (("full",661),("loop",248)) for f in range(n)]
    if [(r["clip"],r["frame"]) for r in tracks["frames"]]!=expected:raise ValueError("Missing track frames")
    generator="round6/model/build-candidate.mjs"
    for k in sources:
        if k!=generator and sha(R1/k)!=sources[k]:raise ValueError("R6 implementation changed after the test: "+k)
    # This offline utility isn't loaded by either actor. Rebuild its complete
    # output independently to verify the current tool reproduces every input byte.
    with TemporaryDirectory(dir=args.work) as tmp:
        subprocess.run(["node",R1/generator,tmp],check=True,cwd=REPO,stdout=subprocess.DEVNULL)
        rebuilt={name:sha(Path(tmp)/name) for name in ("candidate-r6.surface.zst","surface-layout.mjs")}
    if any(digest!=sources["round6/model/"+name] for name,digest in rebuilt.items()):
        raise ValueError("Offline rebuild differs from captured runtime inputs")
    old,new=inventories["r5"],inventories["r6"]
    triangle_rows={k:dict(r5=old[k],r6=new[k],increasePct=100*(new[k]-old[k])/old[k]) for k in
                   ("bodyTriangles","visibleSurfaceTriangles","visibleTriangles")}
    passed&=(all(triangle_rows[k]["increasePct"]<=30 for k in ("bodyTriangles","visibleTriangles"))
             and not any(tracks["matrixPeak"].values()))
    if not passed:raise ValueError("Triangle count or full-track matrix gate failed")
    with (args.out/"frame-geometry.csv").open("w",newline="",encoding="utf-8") as stream:
        writer=csv.DictWriter(stream,fieldnames=frames[0]);writer.writeheader();writer.writerows(frames)
    with (args.out/"track-matrices.csv").open("w",newline="",encoding="utf-8") as stream:
        writer=csv.DictWriter(stream,fieldnames=tracks["frames"][0]);writer.writeheader();writer.writerows(tracks["frames"])
    counts=[item for suite in suites.values() for stats in suite["topologies"].values()
            for item in (stats["regional"],*stats["rawPairs"].values())]
    result=dict(candidateSources={k:s for k,s in sources.items() if k!=generator},
                modelBuilder=dict(captureTimeSha256=sources[generator],rebuildTimeSha256=sha(R1/generator),
                                  independentlyRebuiltFiles=rebuilt),
                geometricReference="042107bfa54c6fc90b6aececbd65ebfa804acbba",
                shippedR5Reference="cdee0a13d0a9979ae779ed90cd4619441328e6fb",
                gateCount=sum(i["total"] for i in counts),failedGates=sum(i["total"]-i["passed"] for i in counts),
                capturedPoints=sum(r["points"] for r in frames),suites=suites,bodyChanges=changes(old,new),
                triangles=triangle_rows,trackVerification=dict(fullFrames=661,loopFrames=248,primaryBones=22,auxiliaryBones=64,
                    inputFilesSha256={p.name:sha(p) for p in (R1/"af-dev-r5-r1/assets").glob("breaking-airflare-*")},
                    matrixPeak=tracks["matrixPeak"],captureSha256=sha(args.work/"tracks/raw/capture.json"),rendered=tracks["draws"]),
                actualR6Requests=tracks["actualR6Requests"],appearance=tracks["appearance"],
                gpu=tracks["gpu"],browser=tracks["browser"],passed=passed)
    save(args.out/"summary.json",result)
    save(args.out/"mesh-inventory.json",inventories)
    print("R6 passed",result["gateCount"],"checks,",result["capturedPoints"],"world-space positions,",triangle_rows["bodyTriangles"])


if __name__=="__main__":
    main()
