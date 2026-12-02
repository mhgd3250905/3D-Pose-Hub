"""Score the fixed 42 poses with the original R1 topology, regions and thresholds.

Baseline mode reads the checked-in R1 checkpoints. A full run also reads
R2 metrics produced by the original measure.py and registered mesh snapshots.
"""
import argparse
import csv
import hashlib
import json
import sys
from pathlib import Path

import numpy as np

R1 = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(R1))
from measure import sampling_regions
from geometry import triangle_normals

AF = (122, 178, 348, 368, 426)
SIDES = ("left", "right")
TARGETS = ("spine", "crotch") + tuple(
    f"{side}_{part}" for side in SIDES for part in ("hip", "shoulder", "elbow", "knee"))
MEASURES = ("volumeLossPct", "newIntersectingFacePct", "flippedPct", "edgeP99",
            "sectionAreaMinRatio", "intersectingPairs", "newIntersectingPairs", "flippedFaces")
PRESERVE = MEASURES[:3]
WRIST_LIMITS = (("edgeP99", "<=", 2.0), ("volumeLossPct", "<=", 5.0),
                ("sectionAreaMinRatio", ">=", .90))


def read(path):
    return json.loads(path.read_text(encoding="utf-8"))


def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def samples(records):
    result = {(s["actionId"], s["frame"]): s for s in records}
    if len(result) != len(records):
        raise ValueError("Duplicate pose identity")
    return result


def write_csv(path, records):
    with path.open("w", newline="", encoding="utf-8") as stream:
        writer = csv.DictWriter(stream, fieldnames=list(records[0]))
        writer.writeheader()
        writer.writerows(records)


def key_name(key):
    return f"{key[0]} f{key[1]}"


def read_metrics(path, expected):
    records = samples(read(path))
    if records.keys() != expected:
        raise ValueError(f"Different pose coverage in {path}")
    return records


def emit_tables(modes, keys):
    rows, checks = [], []
    baseline = modes["approved"]
    for key in keys:
        for joint, base in baseline[key]["regions"].items():
            row = dict(action=key[0], frame=key[1], joint=joint)
            for name, data in modes.items():
                region = data[key]["regions"][joint]
                if region["triangleCount"] != base["triangleCount"]:
                    raise ValueError(f"Triangle correspondence lost for {joint} / {name}")
                if region["volumeMethod"] != base["volumeMethod"]:
                    raise ValueError(f"Volume estimator changed for {joint} / {name}")
                for metric in MEASURES:
                    row[name + "_" + metric] = region[metric]
            rows.append(row)
            if joint in TARGETS:
                limits = [(metric, "<=", base[metric]) for metric in PRESERVE]
            elif joint.endswith("_wrist"):
                limits = WRIST_LIMITS
            else:
                limits = []
            for metric, operator, limit in limits:
                check = dict(action=key[0], frame=key[1], joint=joint, metric=metric,
                             operator=operator, limit=limit)
                for name, data in modes.items():
                    val = data[key]["regions"][joint][metric]
                    if val is None or not np.isfinite(val):
                        raise ValueError(f"Missing required {joint}/{metric} in {name} {key_name(key)}")
                    # Use the full measured value; display round-off grants no allowance.
                    check[name] = val
                    check[name + "_pass"] = val <= limit if operator == "<=" else val >= limit
                checks.append(check)
    return rows, checks


def pair_diagnostics(modes):
    failures=[]
    tested=0
    for key,ref in modes["approved"].items():
        for joint in TARGETS:
            before=ref["regions"][joint]
            after=modes["r2"][key]["regions"][joint]
            for metric in ("intersectingPairs","newIntersectingPairs"):
                tested+=1
                if after[metric]>before[metric]:
                    failures.append(dict(action=key[0],frame=key[1],joint=joint,metric=metric,
                                         approved=before[metric],r2=after[metric],
                                         approvedAffectedFacePct=before["newIntersectingFacePct"],
                                         r2AffectedFacePct=after["newIntersectingFacePct"]))
    measures={}
    for metric in ("intersectingPairs","newIntersectingPairs"):
        measured=len(modes["approved"])*len(TARGETS)
        worse=sum(item["metric"]==metric for item in failures)
        measures[metric]=dict(checked=measured,nonIncreasing=measured-worse,increases=worse)
    return dict(checked=tested,nonIncreasing=tested-len(failures),byMetric=measures,increases=failures)


def joint_extremes(modes):
    rows = []
    source = next(iter(modes["approved"].values()))
    for joint in source["regions"]:
        for metric in MEASURES:
            row = dict(joint=joint,metric=metric)
            selector = min if metric=="sectionAreaMinRatio" else max
            for name,d in modes.items():
                valid = {key:s["regions"][joint][metric] for key,s in d.items()
                         if s["regions"][joint][metric] is not None}
                if not valid:
                    break
                key=selector(valid,key=valid.get)
                row[name+"_worst"]=valid[key]
                row[name+"_pose"]=key_name(key)
            else:
                rows.append(row)
    return rows


def summarize(modes, checks):
    summary = {}
    for name,data in modes.items():
        fails = [r for r in checks if not r[name + "_pass"]]
        groups = {}
        for region in ("left_wrist","right_wrist"):
            group = {}
            for metric,operator,limit in WRIST_LIMITS:
                selector = max if operator == "<=" else min
                k = selector(data,key=lambda k:data[k]["regions"][region][metric])
                value = data[k]["regions"][region][metric]
                group[metric] = dict(value=value,action=k[0],frame=k[1],limit=limit)
            groups[region] = group
        hip = data["s-pigeon",114]["regions"]["right_hip"]
        failures = {}
        for r in fails:
            failures[r["joint"]] = failures.get(r["joint"],0)+1
        summary[name] = dict(regionalGatePass=len(checks)-len(fails),regionalGateTotal=len(checks),
                             regressionOrThresholdFailuresByJoint=failures,
                             wristExtremes=groups,pigeonRightHipNewIntersectingFacePct=hip["newIntersectingFacePct"])
    return summary


def af_shape(layers, candidate):
    a, b = [read(d/"manifest.json") for d in (layers,candidate)]
    rest_a, rest_b = [np.fromfile(d/"rest.f32","<f4").reshape(-1,3) for d in (layers,candidate)]
    ids = []
    for old,new in zip(a["meshes"],b["meshes"],strict=True):
        if old["material"] != new["material"] or old["size"] > new["size"]:
            raise ValueError("Incompatible candidate primitives")
        ids.extend(range(new["offset"],new["offset"]+old["size"]))
    ids = np.array(ids)
    if np.max(np.linalg.norm(rest_a-rest_b[ids],axis=1))>2e-6:
        raise ValueError("Missing matching original vertices")
    roi = sampling_regions(rest_a,a)["crotch"]
    faces = np.fromfile(layers/"faces.i32","<i4").reshape(-1,3)
    with (R1/"evidence/surface-drift.csv").open(encoding="utf-8") as stream:
        r1_drift = {int(r["frame"]):r for r in csv.DictReader(stream)
                    if r["source"]=="candidate" and r["action"]=="breaking-airflare"
                    and r["joint"]=="crotch" and int(r["frame"]) in AF}
    records = []
    for i,(s,t) in enumerate(zip(a["samples"],b["samples"],strict=True)):
        key = s["actionId"],s["frame"]
        if key != (t["actionId"],t["frame"]):
            raise ValueError("Sample order mismatch")
        if key[0]!="breaking-airflare" or key[1] not in AF:
            continue
        x = np.fromfile(layers/f"{i}.f32","<f4").reshape(-1,3)
        y = np.fromfile(candidate/f"{i}.f32","<f4").reshape(-1,3)[ids]
        delta = (y[roi].astype(np.float64)-x[roi])*1000
        size = np.linalg.norm(delta,axis=1)
        fn = triangle_normals(x,faces)
        vn = np.zeros(x.shape,float)
        for j in range(3):
            np.add.at(vn,faces[:,j],fn)
        n = vn[roi]
        norm = np.linalg.norm(n,axis=1)
        valid = norm > 1e-12
        offset = (delta[valid]*n[valid]).sum(axis=1)/norm[valid]
        p95 = float(np.percentile(size,95))
        records.append(dict(frame=key[1],vertexCount=len(roi),approvedP95mm=0,
                            r1P95mm=float(r1_drift[key[1]]['p95DistanceMm']),r2P95mm=p95,passesP95=p95<=5.,
                            maxMm=float(size.max()),signedP05mm=float(np.percentile(offset,5)),
                            signedP95mm=float(np.percentile(offset,95))))
    if len(records)!=len(AF):
        raise ValueError("Missing AF review frames")
    return records


def matrix_gate(path, motion, keys, model, exported):
    doc = read(path)
    if doc.get("sources")!=exported:
        raise ValueError("Matrix source fingerprints differ from the geometry export")
    if doc["format"]!="body-deform-main-bone-matrices@1" or doc.get("referenceMode")!="layers":
        raise ValueError("Expected independent dual-layer reference skeleton matrices")
    if digest(motion)!=doc["inputsSha256"] or digest(R1/"model/coach-v3r3.glb")!=doc["referenceSha256"]:
        raise ValueError("Matrix evidence has different input or reference model")
    if model and digest(model)!=doc["modelSha256"]:
        raise ValueError("R2 GLB does not match exported matrices")
    with (R1/"model/coach-v3r3.glb").open("rb") as stream:
        stream.seek(12)
        length=int.from_bytes(stream.read(4),"little")
        if stream.read(4)!=b"JSON":
            raise ValueError("Reference GLB missing JSON chunk")
        gltf=json.loads(stream.read(length))
    expected_bones={gltf["nodes"][i]["name"] for i in gltf["skins"][0]["joints"]}
    if len(doc["bones"])!=22 or set(doc["bones"])!=expected_bones:
        raise ValueError("Wrong main joint set")
    frames = samples(doc["frames"])
    if frames.keys()!=keys:
        raise ValueError("Missing matrix samples")
    rows = []
    for key,frame in [(("rest",-1),doc["rest"]), *frames.items()]:
        ref = np.asarray(frame["v3r3"],np.float64)
        next_pose = np.asarray(frame["r2"],np.float64)
        if ref.shape!=(22,16) or next_pose.shape!=ref.shape or not (
                np.isfinite(ref).all() and np.isfinite(next_pose).all()):
            raise ValueError("A complete finite 4×4 world matrix is required for every joint")
        delta=np.max(np.abs(ref-next_pose),axis=1)
        rows.extend(dict(action=key[0],frame=key[1],joint=joint,maxAbsoluteDifference=float(d),
                         identical=bool(d==0)) for joint,d in zip(doc["bones"],delta,strict=True))
    maximum=max(r["maxAbsoluteDifference"] for r in rows)
    if maximum!=doc["peakAbsoluteDifference"]:
        raise ValueError("Independent comparison disagrees with matrix receipt")
    return rows, dict(matricesCompared=len(rows),elementsCompared=16*len(rows),maxAbsoluteDifference=maximum,
                      identical=maximum==0,modelSha256=doc["modelSha256"],sourceEvidenceSha256=digest(path))


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("out",type=Path)
    p.add_argument("--metrics",type=Path,help="R2 metrics on the original topology")
    p.add_argument("--approved-dump",type=Path)
    p.add_argument("--r2-dump",type=Path)
    p.add_argument("--model",type=Path,help="Check model hash against the exported bone receipt")
    args = p.parse_args()
    if bool(args.metrics)!=bool(args.approved_dump) or bool(args.metrics)!=bool(args.r2_dump):
        p.error("Supply R2 metrics and both dumps together, or omit all three for baseline mode")
    args.out.mkdir(parents=True,exist_ok=True)
    motion = R1/"motion-samples.json"
    keys = samples(read(motion)["samples"]).keys()
    if len(keys) != 42:
        raise ValueError("Expected the pinned 42 pose suite")
    paths = dict(approved=R1/"evidence/layers/metrics.json",r1=R1/"evidence/candidate-common/metrics.json")
    if args.metrics:
        paths["r2"] = args.metrics
    modes = {name:read_metrics(path,keys) for name,path in paths.items()}
    table, checks = emit_tables(modes,keys)
    stats = summarize(modes,checks)
    r1_compatibility = read(R1/"assets/coach-v4-candidate.compatibility.json")
    r1_main = {field:r1_compatibility[field] for field in
               ("candidateSha256","mainBones","samples","maxMainMatrixDelta")}
    result = dict(r1MainBones=r1_main,format="posehub.body-deform-r2-audit/1",samples=len(keys),
                  geometrySha256=digest(R1/"geometry.py"),measureSha256=digest(R1/"measure.py"),
                  motionSha256=digest(motion),metricsSha256={k:digest(v) for k,v in paths.items()},modes=stats)
    write_csv(args.out/"joint-frames.csv",table)
    write_csv(args.out/"joint-worst.csv",joint_extremes(modes))
    write_csv(args.out/"gates.csv",checks)
    if args.metrics:
        af = af_shape(args.approved_dump,args.r2_dump)
        write_csv(args.out/"af-crotch.csv",af)
        result["r2AfShape"] = af
        exported = read(args.r2_dump/"manifest.json")["sources"]
        if args.model:
            live = {"modelSha256":args.model,
                    "inputsSha256":motion,
                    "rulesSha256":args.model.with_suffix(".rules.json"),
                    "runtimeSha256":args.model.parent.parent/"runtime.mjs",
                    "r7Sha256":R1/"reference/crotchfix.js",
                    "v31Sha256":R1/"reference/crotchfix-v31.js"}
            for field,source in live.items():
                if digest(source)!=exported[field]:
                    raise ValueError(f"Changed source since geometry export: {field}")
        result["r2ExportSources"] = exported
        matrices, result["r2MainBones"] = matrix_gate(
            args.r2_dump/"main-bone-matrices.json",motion,keys,args.model,exported)
        write_csv(args.out/"bone-matrices.csv",matrices)
        result["allGeometryGatesPass"] = all(r["r2_pass"] for r in checks) and all(r["passesP95"] for r in af) and result["r2MainBones"]["identical"]
        result["rawPairCounts"] = pair_diagnostics(modes)
        result["allGeometryAndRawCountChecksPass"] = result["allGeometryGatesPass"] and not result["rawPairCounts"]["increases"]
    (args.out/"summary.json").write_text(json.dumps(result,indent=2)+"\n",encoding="utf-8")


if __name__ == "__main__":
    main()
