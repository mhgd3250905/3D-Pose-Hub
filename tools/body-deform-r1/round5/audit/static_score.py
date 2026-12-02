"""Score real GPU-corrected compact pants on the two immutable pose suites."""
import argparse
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import shutil
import sys

import numpy as np

from browser import R1,save,sha
sys.path.insert(0,str(R1/"round3/audit"))
from run import fingerprint,measure
from report import (af_drift,check_metrics,positions,read,sample_keys,samples,write_csv,write_failures)


def main():
    ap=argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--suite",choices=("original","holdout"),required=True)
    for name in ("raw","r4","bare","approved","approved-cache","work","out"):
        ap.add_argument("--"+name,type=Path,required=True)
    a=ap.parse_args()
    motion=R1/("motion-samples.json" if a.suite=="original" else "round3/holdout-samples.json")
    keys=list(sample_keys(motion,a.suite))
    gpu=read(a.raw/"capture.json");orig=read(a.r4/"manifest.json")
    if (gpu["compared"]!=len(keys) or gpu["matrixPeak"]["main"]!=0
            or gpu["changedDuringCapture"] or list(samples(orig["samples"]))!=keys or
            [(s["action"],s["frame"]) for s in gpu["frames"]]!=keys):
        raise ValueError("Static poses, bone matrices or capture fingerprints do not match.")
    pants=[m for m in orig["meshes"] if m["material"]=="pants"]
    if len(pants)!=1 or pants[0]["size"]!=39501:raise ValueError("Unexpected pants topology.")
    ix=slice(pants[0]["offset"],pants[0]["offset"]+pants[0]["size"])
    stitched=a.work/"geometry";stitched.mkdir(exist_ok=True,parents=True)
    a.out.mkdir(exist_ok=True,parents=True)
    for name in ("rest.f32","joints.u16","weights.f32","faces.i32"):
        shutil.copyfile(a.r4/name,stitched/name)
    for sample,pos in zip(orig["samples"],gpu["joints"],strict=True):
        if set(pos)!=set(orig["bones"]):raise ValueError("Incomplete posed joint transforms.")
        sample["joints"]=pos
    save(stitched/"manifest.json",orig)
    precision=[]
    for i,key in enumerate(keys):
        base=positions(a.r4,f"{i}.f32")
        ctl=positions(a.raw/"control",f"{i}.f32");actual=positions(a.raw/"compact",f"{i}.f32")
        if any(x.shape!=(135136,3) or not np.isfinite(x).all() for x in (ctl,actual)):
            raise ValueError(f"Nonfinite or incomplete shader output: {key}")
        # Toon applies a static nose/philtrum smooth to the first skin primitive.
        # Regional scores use the frozen unstyled GLB. Transfer only points whose
        # A and R4 browser outputs are identical and whose only drivers are the head/neck.
        face=np.any(ctl!=base,axis=1)
        if face.any():
            joints=np.fromfile(stitched/"joints.u16","<u2").reshape(-1,4)[face]
            weights=np.fromfile(stitched/"weights.f32","<f4").reshape(-1,4)[face]
            if (np.flatnonzero(face).max()>=orig["meshes"][0]["size"] or not np.array_equal(actual[face],ctl[face])
                    or np.any(~np.isin(joints,[orig["bones"].index(n) for n in ("head","neck")]) & (weights>0))):
                raise ValueError(f"Unexplained mismatch between R4 browser and authoritative R4 dump at {key}")
            actual[face]=base[face]
            ctl[face]=base[face]
        control_diff=float(1000*np.linalg.norm(ctl.astype(float)-base,axis=1).max())
        changed=np.any(actual!=ctl,axis=1)
        distance=1000*np.linalg.norm(actual.astype(float)-ctl,axis=1)
        precision.append(dict(action=key[0],frame=key[1],comparedVertices=len(ctl),changedVertices=int(changed.sum()),
                              headPointsFromUnstyledReference=int(face.sum()),changedPantsVertices=int(changed[ix].sum()),pantsMaxMm=float(distance[ix].max()),
                              controlMaxMm=control_diff,maxMm=float(distance.max())))
        actual.tofile(stitched/f"{i}.f32")
    metrics=a.work/"metrics";metrics.mkdir(exist_ok=True)
    basis={k:sha(R1/k) for k in ("geometry.py","measure.py")}
    target=(stitched,fingerprint(stitched));bare=(a.bare,fingerprint(a.bare))
    jobs=[("compact-common",target,bare),("compact-native",target,None)]
    with ThreadPoolExecutor(max_workers=2) as pool:
        list(pool.map(lambda job:measure(job,metrics,basis),jobs))
    previous=read(R1/f"round4/evidence/palm-{a.suite}/summary.json")
    all_rows=[];all_worst=[];failures=[];topologies={}
    for topo in ("common","native"):
        ref=a.approved_cache/("approved-"+topo)/"metrics.json"
        if sha(ref)!=previous["topologies"][topo]["metricsSha256"]["approved"]:
            raise ValueError("Approved joint metrics differ from the fourth-round frozen reference.")
        rows,worst,bad,stats=check_metrics(ref,metrics/("compact-"+topo)/"metrics.json",dict.fromkeys(keys).keys(),topo)
        all_rows.extend(rows);all_worst.extend(worst);failures.extend(bad);topologies[topo]=stats
    af=af_drift(a.approved,stitched,a.suite)
    write_csv(a.out/"joint-frames.csv",all_rows);write_csv(a.out/"hotspots.csv",all_worst)
    write_failures(a.out/"failures.csv",failures);write_csv(a.out/"af-crotch.csv",af)
    write_csv(a.out/"pants-differences.csv",precision)
    bone_rows=[dict(action=key[0],frame=key[1],**mat) for key,mat in zip(keys,gpu["matrices"],strict=True)]
    write_csv(a.out/"bone-matrices.csv",bone_rows)
    procedures={**basis,**{k:sha(R1/k) for k in ("r2/audit/compare.py","round3/audit/report.py","round5/audit/static_score.py")}}
    result=dict(suite=a.suite,poses=len(keys),variant="compact",sourceSha256=gpu["sourceSha256"],
                captureSha256=sha(a.raw/"capture.json"),algorithmSha256=procedures,topologies=topologies,
                spotChecks=precision,af=af,matrixPeak=gpu["matrixPeak"],failedRegionalAndPairRows=len(failures),
                passed=not failures and all(s["passed"] for s in af) and gpu["matrixPeak"]["main"]==0)
    save(a.out/"summary.json",result)
    print(a.suite,len(keys),"failed checks:",len(failures),"passed:",result["passed"],flush=True)


if __name__=="__main__":
    main()
