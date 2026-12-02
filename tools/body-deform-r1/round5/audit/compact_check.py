"""Compare compact A to the R4 palm reference on the active browser/GL implementation."""
import argparse
from pathlib import Path
import json

from browser import R1,browser,save,sha


def sources():
    paths=[R1/name for name in ("rig.mjs","variants.mjs","round3/playback.mjs","round3/r3/runtime.mjs",
           "round4/palm/runtime.mjs","round3/r3/assets/coach-v4-candidate-r3.glb",
           "round3/r3/assets/coach-v4-candidate-r3.rules.json","round3/r3/assets/toon-r5-outline.bin",
           "model/hair-v3r5.glb","r2/toon-outline.mjs","reference/toon-r5.js","reference/crotchfix.js","reference/crotchfix-v31.js",
           "round4/audit/vertex-check.mjs","round5/audit/compact-check.mjs","round5/compact.mjs",
           "round5/compact-track.mjs","round5/af-r9f.json","motion-samples.json","round3/holdout-samples.json")]
    paths.extend(R1/"round5"/name for name in (
        "r7/runtime.mjs","r7/solver.wasm","r7/topology.json","r7/topology.bin",
        "v31/runtime.mjs","v31/history.mjs","v31/shader.mjs","v31/precision.mjs"))
    manifest=R1/"round5/af-r9f.json"
    aux=(manifest.parent/json.loads(manifest.read_bytes())["file"]["path"]).resolve()
    paths.append(aux)
    return {path.relative_to(R1).as_posix():sha(path) for path in paths}


def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument("--suite",choices=("af","original","holdout"),required=True)
    p.add_argument("--count",type=int)
    p.add_argument("--start",type=int,default=0)
    p.add_argument("--raw",type=Path)
    p.add_argument("--out",type=Path,required=True)
    args=p.parse_args()
    if args.suite!="af" and not args.raw:p.error("--raw is required for static mesh captures")
    before=sources()
    with browser(capture_dir=args.raw,max_frames={"af":661,"original":42,"holdout":96}[args.suite]) as (page,_,version):
        result=page.evaluate("""async args=>{
            const {check}=await import(new URL('round5/audit/compact-check.mjs',document.baseURI));
            return check(args);
        }""",dict(suite=args.suite,count=args.count,seed=args.start))
    after=sources()
    result.update(browser=version,sourceSha256=before,
                  changedDuringCapture=[k for k in set(before)|set(after) if before.get(k)!=after.get(k)])
    save(args.out,result)
    print(args.suite,result["compared"],result["maximum"],result["matrixPeak"],"changed during capture",result["changedDuringCapture"])
    if result["changedDuringCapture"]:
        raise SystemExit("The implementation changed during the capture; repeat before accepting it.")


if __name__=="__main__":
    main()
