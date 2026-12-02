"""Compare the tabletop right wrist and proximal palm against the approved posed surface."""
import argparse
from pathlib import Path

import numpy as np

from palm_check import digest, positions, read, samples, write_json
from measure import material_mask, sampling_regions


def main():
    p=argparse.ArgumentParser(description=__doc__)
    for name in ("approved","r3","palm","out"):
        p.add_argument("--"+name,type=Path,required=True)
    args=p.parse_args()
    key=("h-tabletop",42)
    meta=read(args.approved/"manifest.json")
    rest=positions(args.approved,"rest.f32")
    wrist=sampling_regions(rest,meta)["right_wrist"]
    hand=np.array(meta["rest"]["rightHand"]["p"])
    axis=hand-np.array(meta["rest"]["rightForearm"]["p"])
    along=(rest[wrist]-hand)@(axis/np.linalg.norm(axis))
    heel=wrist[material_mask(meta,rest,"skin")[wrist] & (along>=0) & (along<=.035)]
    if (len(wrist),len(heel))!=(1132,309):
        raise ValueError("Frozen wrist or 35 mm palm-heel region changed.")
    data={}
    sources={}
    for name in ("approved","r3","palm"):
        path=getattr(args,name)
        manifest=read(path/"manifest.json")
        if manifest["meshes"]!=meta["meshes"] or digest(path/"faces.i32")!=digest(args.approved/"faces.i32"):
            raise ValueError("Material topology does not match.")
        index=list(samples(manifest["samples"])).index(key)
        raw=path/f"{index}.f32"
        data[name]=positions(path,raw.name).astype(float)
        sources[name]=dict(poseSha256=digest(raw),sources=manifest.get("sources"))
    result=dict(action=key[0],frame=key[1],relativeTo="approved dual-layer geometry",units="millimetres",
                skeletonConvention="gltf world Y up",source=sources,regions={})
    for region,ids in (("rightWrist",wrist),("rightPalmHeel",heel)):
        values={}
        for name in ("r3","palm"):
            distances=np.linalg.norm(data[name][ids]-data["approved"][ids],axis=1)*1000
            values[name]=dict(p50=float(np.percentile(distances,50)),p95=float(np.percentile(distances,95)),
                              maximum=float(distances.max()),worstVertex=int(ids[np.argmax(distances)]))
        better=all(values["palm"][k]<=values["r3"][k] for k in ("p95","maximum"))
        result["regions"][region]=dict(vertices=len(ids),**values,p95AndMaximumNonIncreasing=better)
    result["passed"]=all(s["p95AndMaximumNonIncreasing"] for s in result["regions"].values())
    args.out.parent.mkdir(parents=True,exist_ok=True)
    write_json(args.out,result)
    print(result["regions"])
    if not result["passed"]:
        raise SystemExit("Tabletop wrist or heel distance regressed.")


if __name__=="__main__":
    main()
