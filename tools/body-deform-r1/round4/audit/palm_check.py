"""Run the unchanged round-three gates on a separately fingerprinted palm candidate."""
import argparse
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile
import numpy as np

R1=Path(__file__).resolve().parents[2]
sys.path.insert(0,str(R1/"round3/audit"))
from run import fingerprint, measure, write_json
from report import digest, make_report, positions, read, sample_keys, samples, write_csv
from verify import verify


def changed_surface(prior, candidate, keys, output):
    r3,palm=[read(d/"manifest.json") for d in (prior,candidate)]
    if (list(samples(r3["samples"]))!=list(keys) or list(samples(palm["samples"]))!=list(keys) or
            r3["meshes"]!=palm["meshes"] or digest(prior/"faces.i32")!=digest(candidate/"faces.i32")):
        raise ValueError("R3 and palm exports require identical material points and frame order.")
    rows=[]
    for i,(action,frame) in enumerate(keys):
        a,b=[positions(d,f"{i}.f32") for d in (prior,candidate)]
        changed=np.flatnonzero(np.any(a!=b,axis=1))
        max_mm=0.; vertex=""; material=""
        if len(changed):
            distances=1000*np.linalg.norm(a[changed].astype(float)-b[changed],axis=1)
            j=int(np.argmax(distances)); max_mm=float(distances[j]); vertex=int(changed[j])
            material=next(m["material"] for m in r3["meshes"] if m["offset"]<=vertex<m["offset"]+m["size"])
        rows.append(dict(action=action,frame=frame,vertices=len(a),changedVertices=len(changed),
                         maxMm=max_mm,worstVertex=vertex,worstMaterial=material))
    output.parent.mkdir(exist_ok=True,parents=True)
    write_csv(output,rows)


def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument("--suite",choices=("original","holdout"),required=True)
    for name in ("work","bare","layers","approved-cache","model","rules","runtime","out"):
        p.add_argument("--"+name,type=Path,required=True)
    p.add_argument("--r3-dump",type=Path,help="Compare original material point positions against frozen R3.")
    args=p.parse_args()
    args.variant="palm"
    args.samples=R1/("motion-samples.json" if args.suite=="original" else "round3/holdout-samples.json")
    keys=sample_keys(args.samples,args.suite)
    args.work.mkdir(exist_ok=True,parents=True)
    args.metrics=args.work/"metrics"
    args.metrics.mkdir(exist_ok=True)
    bare=(args.bare,fingerprint(args.bare))
    layers=(args.layers,fingerprint(args.layers))
    for folder,_ in (bare,layers):
        if list(samples(read(folder/"manifest.json")["samples"]))!=list(keys):
            raise ValueError("The approved dump and locked clip have different frame order.")
    previous=read(R1/f"round3/evidence/{args.suite}-r3/summary.json")
    base_driver=R1/"round3/r3/runtime.mjs"
    for name,path in (("modelSha256",args.model),("rulesSha256",args.rules),("runtimeSha256",base_driver)):
        if digest(path)!=previous["source"][name]:
            raise ValueError("The palm driver must use the frozen R3 body, rules and base runtime.")
    basis={name:digest(R1/name) for name in ("geometry.py","measure.py")}
    for topo in ("common","native"):
        source=args.approved_cache/("approved-"+topo)
        receipt=read(source/"receipt.json")
        path=source/"metrics.json"
        sha=digest(path)
        if (sha!=previous["topologies"][topo]["metricsSha256"]["approved"] or
                receipt!=dict(dumpSha256=layers[1],algorithm=basis,
                              referenceSha256=bare[1] if topo=="common" else None,metricsSha256=sha)):
            raise ValueError(f"The archived {topo} approved metrics are from a different reference.")
        dest=args.metrics/("approved-"+topo)
        if dest.exists():
            if digest(dest/"metrics.json")!=sha:
                raise ValueError("Existing approved metrics differ. Choose a fresh work directory.")
        else:
            shutil.copytree(source,dest)
    args.candidate_dump=args.work/"palm"
    expected={key:digest(path) for key,path in (
        ("modelSha256",args.model),("rulesSha256",args.rules),("runtimeSha256",args.runtime),
        ("inputsSha256",args.samples),("r7Sha256",R1/"reference/crotchfix.js"),("v31Sha256",R1/"reference/crotchfix-v31.js"))}
    if not args.candidate_dump.exists():
        with tempfile.TemporaryDirectory(dir=args.work) as temp:
            dump=Path(temp)/"export"
            subprocess.run(["node",R1/"round3/audit/export.mjs","r3",args.samples,dump,
                            args.model,args.rules,args.runtime],check=True)
            if read(dump/"manifest.json")["sources"]!=expected:
                raise ValueError("Export source fingerprints changed.")
            sig=fingerprint(dump)
            write_json(dump/"round4-receipt.json",dict(sources=expected,dumpSha256=sig))
            dump.rename(args.candidate_dump)
    candidate=(args.candidate_dump,fingerprint(args.candidate_dump))
    if read(args.candidate_dump/"round4-receipt.json")!=dict(sources=expected,dumpSha256=candidate[1]):
        raise ValueError("Found a different candidate export. Choose a fresh work directory.")
    jobs=[("palm-common",candidate,bare),("palm-native",candidate,None)]
    with ThreadPoolExecutor(max_workers=2) as pool:
        list(pool.map(lambda job:measure(job,args.metrics,basis),jobs))
    result=make_report(args)
    result["baseR3RuntimeSha256"]=digest(base_driver)
    write_json(args.out/"summary.json",result)
    if args.r3_dump:
        changed_surface(args.r3_dump,args.candidate_dump,keys,args.out/"r3-surface-change.csv")
    verify(args.out)
    if not result["passed"]:
        raise SystemExit("See failed positions in "+str(args.out/"failures.csv"))


if __name__=="__main__":
    main()
