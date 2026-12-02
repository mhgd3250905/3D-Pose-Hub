"""Build matched-frame CSVs, risk rankings and comparison sheets from measure.py output."""
import argparse
import csv
import json
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFont

VARIANTS = ("bare","layers","candidate")
# Rank direction: high (+1) or low (-1) is the risk extremum.
METRICS = {
    "volumeLossPct":1,"volumeRatio":1,"edgeP01":-1,"edgeP99":1,
    "edgeMin":-1,"edgeMax":1,"flippedPct":1,"intersectingPairs":1,
    "newIntersectingPairs":1,"newIntersectingFacePct":1,
    "sectionAreaMinRatio":-1,"axialProjectedSectionMinRatio":-1,
}


def load_rows(path):
    samples = json.loads((path / "metrics.json").read_text(encoding="utf-8"))
    table = {(s["actionId"],s["frame"]):s for s in samples}
    if len(samples) != len(table) or not samples:
        raise ValueError(f"Duplicate or empty sampled poses in {path}")
    return table


def write_csv(path, values):
    if not values:
        raise ValueError(f"No records for {path}")
    with path.open("w",encoding="utf-8",newline="") as f:
        writer=csv.DictWriter(f,fieldnames=list(values[0]))
        writer.writeheader()
        writer.writerows(values)


def rounded(x):
    return "" if x is None else round(float(x),6)


def comparison(root, data, variants, name):
    aggregate, ranked = [], []
    keyset = data["bare"].keys()
    for v in variants:
        if data[v].keys() != keyset:
            raise ValueError(f"Unequal pose coverage in {v}")
    regions = list(next(iter(data["bare"].values()))["regions"])
    for joint in regions:
        for metric,direction in METRICS.items():
            values={}
            for v in variants:
                values[v]={key:s["regions"][joint][metric] for key,s in data[v].items()
                           if s["regions"][joint][metric] is not None}
            if any(values[v].keys()!=values["bare"].keys() for v in variants):
                raise ValueError(f"Inconsistent coverage for {joint} {metric}")
            if not values["bare"]:
                continue
            row={"joint":joint,"metric":metric,"comparedPoses":len(values["bare"]),
                 "riskDirection":"max" if direction>0 else "min"}
            for v,group in values.items():
                ordered=sorted(group,key=lambda k:direction*group[k],reverse=True)
                top=ordered[0]
                row[v+"_median"]=rounded(np.median(list(group.values())))
                row[v+"_extreme"]=rounded(group[top])
                row[v+"_extremePose"]=f"{top[0]} f{top[1]}"
                for rank,k in enumerate(ordered[:5],1):
                    ranked.append(dict(joint=joint,metric=metric,variant=v,rank=rank,
                                       action=k[0],frame=k[1],value=rounded(group[k])))
            aggregate.append(row)
    write_csv(root/f"joint-comparison{name}.csv",aggregate)
    write_csv(root/f"hotspots{name}.csv",ranked)


def contact_comparison(root,data,motion):
    rows = []
    shortlist = set()
    for s in motion["samples"]:
        reasons=s["reasons"]
        if any("AF requested" in r or "Flare reference" in r or "fitness comparison" in r for r in reasons):
            shortlist.add((s["actionId"],s["frame"]))
        if not ((s["actionId"],s["frame"]) in shortlist or any("supportedWrist" in r for r in reasons)):
            continue
        for v in VARIANTS:
            frame=data[v][s["actionId"],s["frame"]]
            crotch=frame["regions"]["crotch"]
            row=dict(action=s["actionId"],frame=s["frame"],variant=v,reason="; ".join(reasons),
                     crotchVolumeRatio=crotch["volumeRatio"],crotchEdgeP99=crotch["edgeP99"],
                     crotchFlippedPct=crotch["flippedPct"],crotchNewIntersectingFacePct=crotch["newIntersectingFacePct"],
                     **frame["crotch"])
            for side,values in frame["floor"].items():
                row.update({side+k[0].upper()+k[1:]:rounded(val) for k,val in values.items()})
            rows.append(row)
    write_csv(root/"acceptance-frames.csv",rows)
    return shortlist


def make_sheets(root, groups):
    w,h,gutter=312,310,135
    font = ImageFont.load_default(size=15)
    small = ImageFont.load_default(size=13)
    for name,keys in groups.items():
        if not keys:
            continue
        canvas=Image.new("RGB",(gutter+3*w,len(keys)*h+68),"#151b23")
        draw=ImageDraw.Draw(canvas)
        for j,(action,frame) in enumerate(keys):
            for line,label in enumerate(action.split("-")):
                draw.text((10,j*h+82+line*19),label,font=font,fill="white")
            draw.text((10,j*h+175),f"frame {frame}",font=font,fill="#f6ba57")
        for col,v in enumerate(VARIANTS):
            draw.text((gutter+col*w+12,6),v.upper(),font=font,fill="white")
            for j,(action,frame) in enumerate(keys):
                with Image.open(root/v/f"{action}-{frame}.jpg") as im:
                    tile=im.crop((0,30,im.width,im.height-40))
                    canvas.paste(tile.resize((w,h),Image.Resampling.LANCZOS),(gutter+col*w,j*h+33))
        draw.text((12,len(keys)*h+45),"Gray-blue: bind edge length. Red: edge >2x or <0.5x, inverted face, or new self-intersection.",font=small,fill="white")
        canvas.save(root/f"heatmap-{name}.jpg",quality=90)


def floor_table(root, dumps, motion):
    from measure import material_mask, vec
    rows=[]
    reasons={(s["actionId"],s["frame"]):s["reasons"] for s in motion["samples"]}
    for variant,dump in zip(VARIANTS,dumps,strict=True):
        meta=json.loads((dump/"manifest.json").read_text(encoding="utf-8"))
        rest=np.fromfile(dump/"rest.f32","<f4").reshape(-1,3)
        skin=material_mask(meta,rest,"skin")
        shoe=material_mask(meta,rest,"shoe")
        mask={}
        for side,sign in (("left",1),("right",-1)):
            mask[side,"hand"]=skin & (sign*(rest[:,0]-vec(meta["rest"],side+"Hand")[0])>=-.012)
            mask[side,"shoe"]=shoe & (sign*rest[:,0]>0)
        if not all(v.any() for v in mask.values()):
            raise ValueError("Hand or shoe mask empty")
        for index,s in enumerate(meta["samples"]):
            posed=np.fromfile(dump/f"{index}.f32","<f4").reshape(-1,3)
            for (side,anatomy),m in mask.items():
                heights=1000*posed[m,1]
                rows.append(dict(variant=variant,action=s["actionId"],frame=s["frame"],side=side,
                            anatomy=anatomy,minYmm=rounded(heights.min()),
                            belowMinus1mmVertexPct=rounded(100*np.mean(heights < -1)),
                            selectedAsSupportExtreme=any(side+".supportedWristExtension" in r
                                                         for r in reasons[s["actionId"],s["frame"]])))
    write_csv(root/"floor-contact.csv",rows)


def surface_drift_table(root, dumps):
    """Compare matched material points on the same original bind vertices."""
    from geometry import triangle_normals
    from measure import sampling_regions
    bare, layers, candidate = dumps
    def read(dump):
        return json.loads((dump/"manifest.json").read_text(encoding="utf-8"))
    ref, lay, cand = map(read,dumps)
    rest = np.fromfile(bare/"rest.f32","<f4").reshape(-1,3)
    rest_candidate = np.fromfile(candidate/"rest.f32","<f4").reshape(-1,3)
    faces = np.fromfile(bare/"faces.i32","<i4").reshape(-1,3)
    idx = []
    for a,b in zip(ref["meshes"],cand["meshes"],strict=True):
        if a["material"]!=b["material"] or b["size"]<a["size"]:
            raise ValueError("Cannot match original material vertices")
        idx.extend(range(b["offset"],b["offset"]+a["size"]))
    idx = np.array(idx)
    if np.max(np.linalg.norm(rest-rest_candidate[idx],axis=1)) > 2e-6:
        raise ValueError("Original surface vertices differ at rest")
    masks=sampling_regions(rest,ref)
    rows=[]
    for index,s in enumerate(ref["samples"]):
        for m in [lay,cand]:
            other=m["samples"][index]
            if (s["actionId"],s["frame"])!=(other["actionId"],other["frame"]):
                raise ValueError("Frame order differs between variants")
        def pose(dump):
            return np.fromfile(dump/f"{index}.f32","<f4").reshape(-1,3)
        approved=pose(layers)
        fn=triangle_normals(approved,faces)
        vn=np.zeros((len(rest),3),dtype=float)
        for i in range(3):
            np.add.at(vn,faces[:,i],fn)
        norm=np.linalg.norm(vn,axis=1)
        ok=norm>1e-12
        vn[ok] /= norm[ok,None]
        for label,points in (("bare",pose(bare)),("candidate",pose(candidate)[idx])):
            delta=(points-approved)*1000
            size=np.linalg.norm(delta,axis=1)
            normal_offset=np.einsum("ij,ij->i",delta,vn)
            for name,ids in masks.items():
                offsets=normal_offset[ids[ok[ids]]]
                rows.append(dict(action=s["actionId"],frame=s["frame"],source=label,
                           reference="layers",joint=name,samples=len(ids),
                           medianDistanceMm=rounded(np.median(size[ids])),
                           p95DistanceMm=rounded(np.percentile(size[ids],95)),
                           maxDistanceMm=rounded(np.max(size[ids])),
                           signedNormalP05mm=rounded(np.percentile(offsets,5)),
                           signedNormalP95mm=rounded(np.percentile(offsets,95))))
    write_csv(root/"surface-drift.csv",rows)


def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument("evidence",type=Path)
    p.add_argument("--samples",type=Path,default=Path(__file__).with_name("motion-samples.json"))
    p.add_argument("--original-vertices",type=Path,
                   help="candidate measured using the retained original vertices and V3 triangles")
    p.add_argument("--floor-dumps",type=Path,nargs=3,metavar=("BARE","LAYERS","CANDIDATE"),
                   help="Include whole-hand and shoe-plane diagnostics")
    args=p.parse_args()
    root=args.evidence
    data={v:load_rows(root/v) for v in VARIANTS}
    comparison(root,data,VARIANTS,"")
    if args.original_vertices:
        data["candidateCommon"]=load_rows(args.original_vertices)
        comparison(root,data,("bare","layers","candidateCommon"),"-common")
    motion=json.loads(args.samples.read_text(encoding="utf-8"))
    if {(s["actionId"],s["frame"]) for s in motion["samples"]}!=set(data["bare"]):
        raise ValueError("Motion sample set differs from measurement manifests")
    selected = contact_comparison(root,data,motion)
    if args.floor_dumps:
        floor_table(root,args.floor_dumps,motion)
        surface_drift_table(root,args.floor_dumps)
    ordered = [key for key in data["bare"] if key in selected]
    make_sheets(root,{"AF":[k for k in ordered if k[0]=="breaking-airflare"],
                      "Flare":[k for k in ordered if k[0]=="flare-arm8legs"],
                      "fitness":[k for k in ordered if k[0].startswith("h-")]})


if __name__=="__main__":
    main()
