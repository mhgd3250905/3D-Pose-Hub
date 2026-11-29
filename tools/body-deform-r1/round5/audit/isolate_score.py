"""Score the implicated regions and the specific contact using one-stage ablations."""
import argparse
from pathlib import Path
import sys

import numpy as np
from browser import R1,save
sys.path.insert(0,str(R1/"round3/audit"))
from report import positions,read,triangle_normals,sampling_regions
from geometry import MeshAudit,patch_volume,hull


def main():
    p=argparse.ArgumentParser(description=__doc__)
    for name in ("bare","full","isolated","out"):
        p.add_argument("--"+name,type=Path,required=True)
    p.add_argument("--suite",choices=("original","holdout"),required=True)
    a=p.parse_args()
    meta=read(a.bare/"manifest.json");rest=positions(a.bare,"rest.f32")
    faces=np.fromfile(a.bare/"faces.i32","<i4").reshape(-1,3)
    regions=sampling_regions(rest,meta)
    names=("crotch","spine","left_hip","right_hip")
    audit=MeshAudit(rest,faces,{k:regions[k] for k in names})
    targets=read(a.full/"raw/capture.json")["frames"]
    action,frame,pair=(("breaking-airflare",178,(116875,155751)) if a.suite=="original"
                       else ("t-9090-back-knee-lift",41,(169027,184688)))
    rows={}
    for mode in ("r4","helper","r7","v31","compact"):
        path=a.full/"raw" if mode in ("r4","compact") else a.isolated/mode/a.suite/"raw"
        capture=read(path/"capture.json")
        if capture["frames"]!=targets:raise ValueError("Wrong frame order")
        d=path/("control" if mode=="r4" else "compact")
        violations=[];max_mm=0;attempt=None
        for i,key in enumerate(targets):
            ref=positions(a.full/"raw/control",f"{i}.f32").astype(float)
            pts=positions(d,f"{i}.f32").astype(float)
            max_mm=max(max_mm,float(1000*np.linalg.norm(pts[54432:93933]-ref[54432:93933],axis=1).max()))
            for k,(ids,fi,_,rings,method,base) in audit.regions.items():
                loss=lambda x:max(0.,100*(1-(patch_volume(x,faces[fi],rings) if method.startswith("boundary") else hull(x[ids]))/base))
                delta=loss(pts)-loss(ref)
                if delta>0:violations.append({**key,"region":k,"deltaPp":delta})
            if (key["action"],key["frame"])==(action,frame):
                contacts=audit._intersections(pts,triangle_normals(pts,faces))
                attempt=bool(pair[0]*len(faces)+pair[1] in contacts)
        rows[mode]=dict(maxPantsPointMm=max_mm,contact=attempt,maxLossPctPointIncrease=max([x["deltaPp"] for x in violations] or [0.]),
                        volumeIncreases=violations,boneMatrixPeak=capture["matrixPeak"],
                        runtimeSha256={p:s for p,s in capture["sourceSha256"].items()
                                       if p.startswith(("round5/v31/","round5/r7/"))})
    save(a.out,dict(suite=a.suite,source="actual isolated stage draw and original common topology",
                    contactProbe=dict(action=action,frame=frame,faces=pair,
                                      pantsVertices=(faces[list(pair)]-54432).tolist()),rows=rows))
    for k,v in rows.items():print(k,v["maxPantsPointMm"],v["contact"],len(v["volumeIncreases"]),v["maxLossPctPointIncrease"])


if __name__=="__main__":
    main()
