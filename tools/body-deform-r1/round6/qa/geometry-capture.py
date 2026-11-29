"""Capture the actual R6 and R5 actors using the frozen R5 bind-space GPU probe."""
import argparse
from pathlib import Path
import hashlib
import json
import subprocess
import sys
from urllib.parse import urlsplit

QA=Path(__file__).resolve().parent
R1=QA.parents[1]
REPO=R1.parents[1]
sys.path.insert(0,str(R1/"round5/audit"))
from browser import browser,save,sha

FROZEN="cdee0a13d0a9979ae779ed90cd4619441328e6fb"


def identities():
    suffixes={".mjs",".js",".json",".bin",".wasm",".glb",".ktx2",".zst",".png",".webp"}
    files=[p for folder in ("runtime","model","assets") for p in sorted((QA.parent/folder).rglob("*")) if p.suffix in suffixes]
    files+=[QA/"geometry-browser.mjs",QA/"geometry-fixture.py"]
    r5=R1/"af-dev-r5-r1"
    desc=json.loads((r5/"manifest.json").read_bytes())
    for d in desc["files"]:
        path=r5/d["path"]
        if sha(path)!=d["sha256"]:raise ValueError("Frozen R5 package bytes changed: "+str(path))
    paths=[R1/"round5/audit/compact-check.mjs",R1/"round4/audit/vertex-check.mjs",R1/"rig.mjs",
           R1/"motion-samples.json",R1/"round3/holdout-samples.json",r5/"manifest.json"]
    for path in paths:
        gitpath=path.relative_to(REPO).as_posix()
        blob=subprocess.check_output(["git","show",FROZEN+":"+gitpath],cwd=REPO)
        if hashlib.sha256(blob).hexdigest()!=sha(path):raise ValueError("Frozen source changed: "+gitpath)
    return {p.relative_to(R1).as_posix():sha(p) for p in files+paths if p.is_file()}


def capture(suite,work,fixtures,control=False,count=None):
    before=identities()
    captured=work/suite/"raw"
    fetched=set()
    with browser(capture_dir=captured,max_frames={"original":42,"holdout":96}.get(suite,0)) as (page,_,version):
        def observed(response):
            path=urlsplit(response.url).path.lstrip("/")
            if path.startswith(("round6/runtime/","round6/model/","round6/assets/")):
                if response.status!=200:raise ValueError("R6 HTTP failure: "+path)
                fetched.add(path)
        page.on("response",observed)
        def fixture(route):
            name=urlsplit(route.request.url).path.removeprefix("/_geometry/")
            path=(fixtures/name).resolve()
            if path.is_relative_to(fixtures.resolve()) and path.is_file():route.fulfill(path=str(path))
            else:route.abort()
        page.route("**/_geometry/**",fixture)
        old=(R1/"round5/audit/compact-check.mjs").read_text(encoding="utf-8")
        page.route("**/round5/audit/frozen-r5-probe.mjs",lambda route:route.fulfill(content_type="text/javascript",body=
                   old+"\nexport {bindProbe,postSkinned,matrixComparison};"))
        result=page.evaluate("""async args=>{
          const {run}=await import('/round6/qa/geometry-browser.mjs');
          return await run(args);
        }""",dict(suite=suite,control=control,count=count))
    after=identities()
    if not control and not {"round6/runtime/candidate-r6.mjs","round6/model/candidate-r6.surface.zst",
                           "round6/model/surface-layout.mjs"}.issubset(fetched):
        raise ValueError("Capture did not request the complete R6 package")
    # Inventory neighboring metadata before/after, but tie runtime receipts only
    # to resources this browser actually loaded. Other tests log into model/.
    relevant=set(fetched)|{k for k in before if not k.startswith(("round6/runtime/","round6/model/","round6/assets/"))}
    relevant.add("round6/model/build-candidate.mjs")
    if not relevant.issubset(before) or not relevant.issubset(after):raise ValueError("Unrecognized R6 runtime input")
    result.update(browser=version,sourceSha256={k:before[k] for k in sorted(relevant)},actualR6Requests=sorted(fetched),
                  changedDuringCapture=sorted(k for k in relevant if before[k]!=after[k]))
    if suite!="tracks":
        source=fixtures/suite.removesuffix("-surface")
        result["poseFixtureSha256"]={p.name:sha(p) for p in source.iterdir() if p.is_file()}
    pending=captured/"capture.pending.json"
    save(pending,result)
    pending.replace(captured/"capture.json")
    if result["changedDuringCapture"]:raise ValueError(result["changedDuringCapture"])
    print(suite,len(result["frames"]),result["matrixPeak"],flush=True)


if __name__=="__main__":
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument("--work",type=Path,required=True);p.add_argument("--fixtures",type=Path,required=True)
    p.add_argument("--suite",choices=("original","holdout","tracks","original-surface","holdout-surface","all"),default="all")
    p.add_argument("--control",action="store_true");p.add_argument("--count",type=int)
    args=p.parse_args()
    for s in ("original","holdout","tracks","original-surface","holdout-surface"):
        if args.suite in (s,"all"):capture(s,args.work,args.fixtures,args.control,args.count)
