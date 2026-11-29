"""Run the AF vertex shader comparison locally and archive the per-frame maximum error."""
import argparse
import hashlib
import json
from pathlib import Path
import sys
from threading import Thread
from http.server import ThreadingHTTPServer

from playwright.sync_api import sync_playwright

R1=Path(__file__).resolve().parents[2]
sys.path.insert(0,str(R1))
from serve import ReviewHandler


class QuietHandler(ReviewHandler):
    def log_message(self,*args):
        pass


def fingerprints(args):
    paths=["round3/r3/assets/coach-v4-candidate-r3.glb","round3/r3/assets/coach-v4-candidate-r3.rules.json",
           "round3/r3/runtime.mjs","round3/r3/assets/toon-r5-outline.bin","reference/crotchfix.js",
           "reference/crotchfix-v31.js","reference/toon-r5.js","round3/playback.mjs","rig.mjs",
           "model/hair-v3r5.glb","round4/audit/vertex-check.mjs"]
    if args.variant=="palm":
        paths.append("round4/palm/runtime.mjs")
    if not (args.self or args.control):
        paths.extend([args.manifest,"round4/bake/runtime.mjs"])
        manifest_path=R1/args.manifest
        data=json.loads(manifest_path.read_bytes())
        if "chunks" in data:
            paths.extend(("round4/stream.mjs","round4/bake/block-runtime.mjs","round4/bake/block-codec.mjs",
                          "round4/bake/block-worker.mjs"))
        blocks=data["chunks"] if "chunks" in data else data["fields"].values()
        for item in [*blocks,data["helperFile"]]:
            path=manifest_path.parent/item["file"]
            if hashlib.sha256(path.read_bytes()).hexdigest()!=item["sha256"]:
                raise ValueError("Baked sidecar digest mismatch: "+str(path))
            paths.append(path.relative_to(R1).as_posix())
    return {name:hashlib.sha256((R1/name).read_bytes()).hexdigest() for name in paths}


def main():
    p=argparse.ArgumentParser(description=__doc__)
    controls=p.add_mutually_exclusive_group()
    controls.add_argument("--self",action="store_true",help="Compare two independently loaded unbaked actors.")
    controls.add_argument("--control",action="store_true",help="Independent unbaked actors with a known 1 mm camera shift.")
    p.add_argument("--count",type=int,default=661)
    p.add_argument("--out",type=Path,required=True)
    p.add_argument("--manifest",default="round4/bake/assets/af-r9f-r3.json")
    p.add_argument("--variant",choices=("r3","palm"),default="r3")
    p.add_argument("--outlier-mm",type=float,help="Collect frame, draw category, vertex and distance above this threshold.")
    args=p.parse_args()
    captured_sources=fingerprints(args)
    streamed="round4/stream.mjs" in captured_sources
    with ThreadingHTTPServer(("127.0.0.1",0),QuietHandler) as server:
        Thread(target=server.serve_forever,daemon=True).start()
        base=f"http://127.0.0.1:{server.server_port}/"
        with sync_playwright() as pw:
            browser=pw.chromium.launch(channel="chrome",headless=True)
            page=browser.new_page()
            page.on("console",lambda msg: print(msg.text,flush=True) if msg.type in ("error","info") else None)
            page.goto(base+"round4/audit/gpu-check.html?hair=spiky")
            result=page.evaluate("""async options => {
                const verifier=await import(new URL('round4/audit/vertex-check.mjs',document.baseURI));
                return verifier.verify(options);
            }""",dict(mode="control" if args.control else "self" if args.self else "baked",
                     variant=args.variant,manifest=base+args.manifest,streamed=streamed,count=args.count,outlierMm=args.outlier_mm))
            result["browser"]=browser.version
            browser.close()
        server.shutdown()
    if fingerprints(args)!=captured_sources:
        raise ValueError("Source files changed during the GPU measurement.")
    result["sourceSha256"]=captured_sources
    result["afTrackSha256"]="5cdead11b0a3d8614b885350292c6cef121994399c758a322e6bdebd785c1351"
    args.out.parent.mkdir(parents=True,exist_ok=True)
    args.out.write_text(json.dumps(result,indent=2)+"\n",encoding="utf-8")
    print(result["framesCompared"],result["drawsPerActorPerFrame"],result["verticesPerActorPerFrame"],result["maximum"])
    if args.control:
        if any(abs(v["maxMm"]-1.)>.01 for v in result["byCategory"].values()):
            raise SystemExit("Known 1 mm shift was not recovered for every category.")
    elif result["maximum"]["maxMm"]>.1 or any(v["translationMm"]>.1 for v in result["boneMax"].values()):
        raise SystemExit("Exceeded 0.1 mm.")


if __name__=="__main__":
    main()
