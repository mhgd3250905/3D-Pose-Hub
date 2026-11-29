"""Measure exported, identically posed meshes; geometry.py describes metric definitions."""
import argparse
import json
from pathlib import Path
import numpy as np
from scipy.spatial.transform import Rotation
from geometry import MeshAudit, triangle_normals, write_heatmap

JOINTS = {
    "hip": ("Thigh", .145), "shoulder": ("UpperArm", .125),
    "elbow": ("Forearm", .085), "knee": ("Shin", .105), "wrist": ("Hand", .058),
}
def vec(joints, name):
    return np.array(joints[name]["p"])

def regions(rest, joints):
    masks = {}
    for side, sign in (("left", 1), ("right", -1)):
        for joint, (bone, radius) in JOINTS.items():
            within = np.linalg.norm(rest-vec(joints, side+bone), axis=1) <= radius
            masks[side+"_"+joint] = np.flatnonzero(within & (rest[:,0]*sign >= -.01))
        a,b = vec(joints, side+"Forearm"),vec(joints, side+"Hand")
        masks[side+"_forearm"] = np.flatnonzero(np.linalg.norm(rest-(.4*a+.6*b),axis=1)<.06)
    masks["spine"] = np.flatnonzero((abs(rest[:,1]-vec(joints,"spineLower")[1])<.095)&(abs(rest[:,0])<.18))
    return masks

def axes(joints):
    result = {}
    for side in ("left","right"):
        axis=vec(joints,side+"Hand")-vec(joints,side+"Forearm")
        for region in ("wrist","forearm"):
            result[side+"_"+region] = axis
    return result

def transport_normals(rest, faces, skin_indices, skin_weights, rest_joints, posed_joints, names):
    # Rotate the *geometric* rest normal by each vertex's weighted bone rotations.
    # A 180° rigidly rotated triangle must never be counted as a local flip.
    mats=np.array([(Rotation.from_quat(posed_joints[n]["q"]) *
                    Rotation.from_quat(rest_joints[n]["q"]).inv()).as_matrix() for n in names])
    blend=np.einsum("nk,nkij->nij",skin_weights,mats[skin_indices])
    normals=np.cross(rest[faces[:,1]]-rest[faces[:,0]],rest[faces[:,2]]-rest[faces[:,0]])
    return np.einsum("nij,nj->ni",blend[faces].mean(axis=1),normals)

def material_mask(meta, rest, name):
    mask = np.zeros(len(rest), bool)
    for mesh in meta["meshes"]:
        if mesh["material"] == name:
            mask[mesh["offset"]:mesh["offset"]+mesh["size"]] = True
    return mask


def sampling_regions(rest, meta):
    ref = meta["rest"]
    masks = regions(rest,ref)
    center = .5*(vec(ref,"leftThigh")+vec(ref,"rightThigh"))
    masks["crotch"] = np.flatnonzero(material_mask(meta,rest,"pants") &
                         (abs(rest[:,0]-center[0])<.08) &
                         (rest[:,1]>center[1]-.14) & (rest[:,1]<center[1]+.04))
    return masks


def crotch_rows(rest, pants, bind_joints):
    # Identify material points on the central crotch and the bilateral flanks
    # of the same sagittal arc in the bind pose. Keep the indices fixed.
    center = (vec(bind_joints, "leftThigh") + vec(bind_joints, "rightThigh")) / 2
    d = rest-center
    angle = np.degrees(np.arctan2(d[:,2], -d[:,1]))
    groups = []
    for deg in range(-85, 90, 10):
        band = pants & (d[:,1]<0) & (abs(angle-deg)<5) & (np.hypot(d[:,1],d[:,2])<.17)
        indices = [np.flatnonzero(band & (abs(d[:,0]-x)<w))
                   for x,w in [(-.060,.010),(0,.009),(.060,.010)]]
        if min(map(len,indices)) < 3:
            continue
        phi = np.radians(deg)
        radial = np.array([0,-np.cos(phi),np.sin(phi)])
        groups.append((indices,radial))
    return groups


def crotch_chord(points, groups, pelvis_rotation):
    values = []
    for indices, radial in groups:
        axis = pelvis_rotation.apply(radial)
        left, mid, right = [np.median(points[ids] @ axis) for ids in indices]
        values.append(1000*(.5*(left+right) - mid))
    return np.asarray(values)


def contact_reference(rest, faces, meta):
    skin = material_mask(meta,rest,"skin")
    shoe = material_mask(meta,rest,"shoe")
    ns = triangle_normals(rest,faces)
    out = {}
    for side,sign in (("left",1),("right",-1)):
        hand = vec(meta["rest"],side+"Hand")
        d = rest-hand
        palm = skin & (sign*d[:,0]>.012) & (sign*d[:,0]<.115) & (abs(d[:,2])<.07) & (abs(d[:,1])<.06)
        pad = faces[palm[faces].all(axis=1) & (ns[:,1]<-.65*np.linalg.norm(ns,axis=1))]
        sole = shoe & (sign*rest[:,0]>0)
        if not (palm.any() and sole.any() and len(pad)):
            raise ValueError("Missing palm/sole material geometry")
        out[side] = (palm, sole, pad)
    return out


def contact_metrics(points, references):
    out = {}
    for side,(palm,sole,pad) in references.items():
        n = triangle_normals(points,pad).sum(axis=0)
        length = np.linalg.norm(n)
        angle = float(np.degrees(np.arccos(np.clip(-n[1]/length,-1,1)))) if length>1e-10 else None
        out[side] = dict(palmMinYmm=float(1000*points[palm,1].min()),
                         soleMinYmm=float(1000*points[sole,1].min()),
                         palmFacingDegFromFloor=angle)
    return out


def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("dump",type=Path)
    parser.add_argument("out",type=Path)
    parser.add_argument("--reference-topology",type=Path,
                        help="Evaluate the retained original vertices on reference triangles")
    parser.add_argument("--skip-images",action="store_true")
    args=parser.parse_args()
    d=args.dump
    meta=json.loads((d/"manifest.json").read_text())
    def array(name,typ,width):
        return np.fromfile(d/name,dtype=typ).reshape(-1,width)
    rest=array("rest.f32","<f4",3)
    faces=array("faces.i32","<i4",3)
    ids=array("joints.u16","<u2",4)
    weights=array("weights.f32","<f4",4)
    vertex_map = None
    if args.reference_topology:
        original = args.reference_topology
        old_meta = json.loads((original/"manifest.json").read_text())
        mapping = []
        for old,new in zip(old_meta["meshes"],meta["meshes"],strict=True):
            if old["material"] != new["material"] or old["size"] > new["size"]:
                raise ValueError("Incompatible material primitive layout")
            mapping.extend(range(new["offset"],new["offset"]+old["size"]))
        vertex_map = np.array(mapping)
        original_rest = np.fromfile(original/"rest.f32","<f4").reshape(-1,3)
        if np.max(np.linalg.norm(rest[vertex_map]-original_rest,axis=1))>2e-6:
            raise ValueError("Original material vertices are not retained in bind space")
        rest = original_rest
        faces = np.fromfile(original/"faces.i32","<i4").reshape(-1,3)
        meta["meshes"] = old_meta["meshes"]
        ids,weights = ids[vertex_map],weights[vertex_map]
    ref=meta["rest"]
    masks=sampling_regions(rest,meta)
    rows_of_cloth = crotch_rows(rest,material_mask(meta,rest,"pants"),ref)
    bind_chord = crotch_chord(rest,rows_of_cloth,Rotation.identity())
    contacts = contact_reference(rest,faces,meta)
    audit=MeshAudit(rest,faces,masks)
    results=[]
    args.out.mkdir(exist_ok=True,parents=True)
    for i,sample in enumerate(meta["samples"]):
        posed=array(str(i)+".f32","<f4",3)
        if vertex_map is not None:
            posed = posed[vertex_map]
        frame=sample["joints"]
        sections={k:(v,axes(frame)[k]) for k,v in axes(ref).items()}
        normal=transport_normals(rest,faces,ids,weights,ref,frame,meta["bones"])
        rows,heat=audit.measure(posed,reference_normals=normal,sections=sections)
        action=sample["actionId"]
        if not args.skip_images and ((action=="breaking-airflare" and sample["frame"] in (122,178,348,368,426))
            or action in ("h-db-press","h-kneeling-pushup","h-squat","flare-arm8legs")):
            write_heatmap(args.out/f"{action}-{sample['frame']}.jpg",posed,faces,heat,
                          title=f"{meta['variant']}  |  {action} f{sample['frame']}",axes=(0,1),depth_axis=2)
        pelvis_rotation = Rotation.from_quat(frame["pelvis"]["q"])*Rotation.from_quat(ref["pelvis"]["q"]).inv()
        chord = crotch_chord(posed,rows_of_cloth,pelvis_rotation)
        crotch = dict(rows=len(chord), excessDipP90mm=float(np.percentile(chord-bind_chord,90)),
                      excessBumpP90mm=float(np.percentile(bind_chord-chord,90)))
        results.append({"actionId":action,"frame":sample["frame"],"regions":rows,
                        "crotch":crotch,"floor":contact_metrics(posed,contacts),"layers":sample["layers"]})
        print(f"{meta['variant']} {i+1}/{len(meta['samples'])}",flush=True)
    def number(v):
        if isinstance(v,np.generic): return v.item()
        raise TypeError(str(type(v)))
    (args.out/"metrics.json").write_text(json.dumps(results,default=number,allow_nan=False,separators=(",",":")))
if __name__=="__main__":
    main()
