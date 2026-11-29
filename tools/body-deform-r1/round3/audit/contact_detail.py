"""Identify the two triangles of each changing regional contact on the fixed topology."""
import argparse
import csv
import json
from pathlib import Path

import numpy as np

from report import positions, read, samples
from geometry import MeshAudit, triangle_normals
from measure import sampling_regions


def contact_rows(bare, approved, candidate, key, region):
    manifest = read(bare / "manifest.json")
    rest = positions(bare, "rest.f32")
    faces = np.fromfile(bare / "faces.i32", "<i4").reshape(-1, 3)
    masks = sampling_regions(rest, manifest)
    audit = MeshAudit(rest, faces, {region: masks[region]})
    local = np.zeros(len(faces), bool)
    local[audit.regions[region][1]] = True
    joints = np.fromfile(bare / "joints.u16", "<u2").reshape(-1, 4)
    weights = np.fromfile(bare / "weights.f32", "<f4").reshape(-1, 4)
    materials = np.empty(len(rest), dtype=object)
    for mesh in manifest["meshes"]:
        materials[mesh["offset"]:mesh["offset"] + mesh["size"]] = mesh["material"]
    poses, contacts = [], []
    for directory in (approved, candidate):
        meta = read(directory / "manifest.json")
        frame = list(samples(meta["samples"])).index(key)
        if [(m["material"],m["offset"],m["size"]) for m in meta["meshes"]] != [
                (m["material"],m["offset"],m["size"]) for m in manifest["meshes"]]:
            raise ValueError("Contact counterpart diagnostics require the same vertex indices.")
        p = positions(directory, f"{frame}.f32").astype(float)
        poses.append(p)
        hits = audit._intersections(p, triangle_normals(p, faces))
        pair = np.column_stack(np.divmod(hits, len(faces)))
        contacts.append(hits[local[pair].any(axis=1)])
    rows = []
    for kind, a, b in (("appeared",1,0), ("resolved",0,1)):
        for h in np.setdiff1d(contacts[a], contacts[b]):
            f, g = divmod(int(h), len(faces))
            if not local[f]:
                f, g = g, f
            row = dict(change=kind, region=region, action=key[0], frame=key[1],
                       newSinceBind=bool(h not in audit.bind_hits))
            for field, face in (("regional", f), ("other", g)):
                vs = faces[face]
                total = np.bincount(joints[vs].ravel(), weights[vs].ravel(), minlength=len(manifest["bones"]))
                row.update({field+"Face":face, field+"Material":materials[vs[0]],
                            field+"MainBone":manifest["bones"][int(np.argmax(total))],
                            field+"ShiftMaxMm":float(1000*np.linalg.norm(poses[0][vs]-poses[1][vs],axis=1).max())})
            rows.append(row)
    return dict(action=key[0], frame=key[1], region=region,
                approvedPairs=len(contacts[0]), candidatePairs=len(contacts[1]), changedPairCount=len(rows),
                changedPairs=rows)


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    for name in ("bare", "approved", "candidate", "out"):
        p.add_argument("--"+name, type=Path, required=True)
    p.add_argument("--action", required=True)
    p.add_argument("--frame", required=True, type=int)
    p.add_argument("--region", required=True)
    args = p.parse_args()
    result = contact_rows(args.bare, args.approved, args.candidate, (args.action,args.frame), args.region)
    args.out.parent.mkdir(parents=True, exist_ok=True)
    if args.out.suffix.lower() == ".json":
        args.out.write_text(json.dumps(result, indent=2)+"\n", encoding="utf-8")
    else:
        fields = ["change","region","action","frame","newSinceBind"] + [
            side+name for side in ("regional","other") for name in ("Face","Material","MainBone","ShiftMaxMm")]
        with args.out.open("w", newline="", encoding="utf-8") as stream:
            writer = csv.DictWriter(stream, fieldnames=fields)
            writer.writeheader()
            writer.writerows(result["changedPairs"])
    print(f"{result['changedPairCount']} changed triangle pairs")
