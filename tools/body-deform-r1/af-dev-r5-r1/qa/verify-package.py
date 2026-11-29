"""Exercise the relocated delivery in a blank WebGL host and compare to immutable Git sources."""
import argparse
from contextlib import contextmanager
from functools import lru_cache
from http.server import BaseHTTPRequestHandler,ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from urllib.parse import unquote,urlsplit
import hashlib
import json
import mimetypes
import re
import subprocess

import numpy as np
from playwright.sync_api import sync_playwright

QA=Path(__file__).resolve().parent
PKG=QA.parent
REPO=PKG.parents[2]
PREFIX="/relocated/sdk-dev/af-r5/"
FROZEN="042107bf"
FULL="1d689bdc08c0a25b7baa1d9f4e918485f5351269:tools/v5/breaking/release/breaking-airflare-r9f.json"
LOOP="8dc6163f066e731e367713e5991b62a9ee1a8425:tools/airflare-loop/breaking-airflare-r9f-loop.json"
BONES={"pelvis","spineLower","spineUpper","torso","neck","head"}
BONES.update(side+key for side in ("left","right") for key in
             ("Scapula","UpperArm","Forearm","Hand","Thigh","Shin","Patella","Foot"))


def save(path,data):
    path.parent.mkdir(exist_ok=True,parents=True)
    path.write_text(json.dumps(data,indent=2,allow_nan=False)+"\n",encoding="utf-8",newline="\n")


def read(path):
    return json.loads(path.read_bytes())


def digest(blob):
    return hashlib.sha256(blob).hexdigest()


@lru_cache(maxsize=160)
def git_blob(key):
    return subprocess.check_output(["git","show",key],cwd=REPO,stderr=subprocess.DEVNULL)


def confined(root,relative):
    path=(root/relative).resolve()
    if not path.is_relative_to(root.resolve()) or not path.is_file():raise FileNotFoundError(relative)
    return path.read_bytes()


@contextmanager
def host(mode,out):
    requests,denied=[],[]
    served={}
    three=REPO/"node_modules/three"
    if read(three/"package.json")["version"]!="0.170.0":raise ValueError("Expected three@0.170.0")
    imports={"three":"/peer/three/build/three.module.js","three/addons/":"/peer/three/examples/jsm/"}
    if mode=="baseline":
        imports["three/addons/GLTFLoader.js"]="/peer/three/examples/jsm/loaders/GLTFLoader.js"
    html=('<!doctype html><base href="/"><link rel="icon" href="data:,"><script type="importmap">'+
          json.dumps({"imports":imports})+'</script>').encode()
    class Handler(BaseHTTPRequestHandler):
        protocol_version="HTTP/1.1"
        def log_message(self,*args):pass
        def do_GET(self):
            p=unquote(urlsplit(self.path).path)
            try:
                if p=="/":body=html
                elif p.startswith("/peer/three/"):body=confined(three,p.removeprefix("/peer/three/"))
                elif p in ("/__qa/gpu.mjs",f"/__qa/{mode}-player.mjs"):body=confined(QA,p.removeprefix("/__qa/"))
                elif mode=="package" and p.startswith(PREFIX):
                    rel=p.removeprefix(PREFIX)
                    if rel.split("/")[0] not in ("assets","runtime","manifest.json","af-r5-deformation.json"):
                        raise FileNotFoundError(p)
                    body=confined(PKG,rel)
                elif mode=="baseline":
                    if p=="/round3/af-r9f.json":body=git_blob(FULL)
                    elif p=="/__qa/upstream-loop.json":body=git_blob(LOOP)
                    elif ".." not in p.split("/") and re.fullmatch(r"/[\w./-]+",p):
                        body=git_blob(FROZEN+":tools/body-deform-r1/"+p[1:])
                    else:raise FileNotFoundError(p)
                else:raise FileNotFoundError(p)
            except (FileNotFoundError,subprocess.CalledProcessError):
                denied.append(p);self.send_error(404);return
            requests.append(p)
            actual=digest(body)
            if served.setdefault(p,actual)!=actual:denied.append("Changed during capture: "+p)
            kind=mimetypes.guess_type(p)[0] or "application/octet-stream"
            if p.endswith((".js",".mjs")):kind="text/javascript"
            if p=="/":kind="text/html"
            self.send_response(200);self.send_header("Content-Type",kind)
            self.send_header("Content-Length",str(len(body)));self.end_headers();self.wfile.write(body)
        def do_POST(self):
            p=urlsplit(self.path).path
            if p=="/__qa/matrices":name="matrices.f64"
            elif re.fullmatch(r"/__qa/snapshot/[a-z0-9-]+",p):name=p.split("/")[-1]+".f32"
            else:self.send_error(404);return
            length=int(self.headers["Content-Length"])
            if not 0<length<20_000_000:self.send_error(400);return
            data=self.rfile.read(length)
            if len(data)!=length:self.send_error(400);return
            (out/name).write_bytes(data)
            self.send_response(204);self.send_header("Content-Length","0");self.end_headers()
    server=ThreadingHTTPServer(("127.0.0.1",0),Handler)
    Thread(target=server.serve_forever,daemon=True).start()
    try:yield f"http://127.0.0.1:{server.server_port}",requests,denied,served
    finally:server.shutdown();server.server_close()


def run_browser(mode,folder):
    folder.mkdir(parents=True,exist_ok=True)
    with host(mode,folder) as (origin,requests,denied,served),sync_playwright() as pw:
        chrome=pw.chromium.launch(channel="chrome",headless=True)
        context=chrome.new_context(service_workers="block")
        foreign=[];errors=[]
        def intercept(route):
            url=route.request.url
            if url.startswith(origin+"/") or url.startswith(("blob:","data:")):route.continue_()
            else:foreign.append(url);route.abort()
        context.route("**/*",intercept)
        page=context.new_page();page.on("pageerror",lambda err:errors.append(str(err)))
        page.goto(origin+"/?hair=spiky")
        report=page.evaluate("""async mode=>(await import('/__qa/'+mode+'-player.mjs')).run()""",mode)
        report.update(browser=chrome.version,requests=sorted(set(requests)),denied=denied,foreign=foreign,errors=errors,
                      servedSha256={k[len(PREFIX):]:h for k,h in served.items() if k.startswith(PREFIX)})
        chrome.close()
        if denied or foreign or errors:raise ValueError((denied,foreign,errors))
        save(folder/"capture.json",report)
    print(mode,report["frameCount"],"draw checks",len(report["snapshots"]),flush=True)


def compare(work,out):
    a,b=[read(work/k/"capture.json") for k in ("baseline","package")]
    if a["bones"]!=b["names"] or a["projection"]!=b["projection"]:raise ValueError("Wrong rig or camera")
    groups=np.array([n in BONES for n in b["names"]])
    if groups.sum()!=22 or (~groups).sum()!=64:raise ValueError("Unexpected primary/auxiliary skeleton")
    matrices=[np.fromfile(work/k/"matrices.f64","<f8").reshape(-1,86,16) for k in ("baseline","package")]
    if matrices[0].shape!=matrices[1].shape or matrices[0].shape[0]!=926:raise ValueError("Incomplete timeline")
    delta=np.abs(matrices[0]-matrices[1])
    if not np.isfinite(delta).all():raise ValueError("Nonfinite bone matrix")
    rows=[]
    for ref,new in zip(a["snapshots"],b["snapshots"],strict=True):
        name=ref["id"]
        if (name!=new["id"] or ref["draws"]!=new["draws"] or ref["vertices"]!=279948
                or len(ref["draws"])!=22 or ref["triangles"]!=new["triangles"]):
            raise ValueError(f"Wrong draw inventory at {name}")
        x,y=[np.fromfile(work/k/(name+".f32"),"<f4").reshape(-1,4).astype(float) for k in ("baseline","package")]
        if x.shape!=y.shape or x.shape!=(279948,4) or not np.isfinite(x+y).all():
            raise ValueError(f"Invalid GPU vertex output at {name}")
        dv=x-y
        dist=1000*np.linalg.norm(dv[:,[0,1,3]]/np.array([a["projection"][0],a["projection"][5],-1]),axis=1)
        rows.append(dict(id=name,maxMm=float(dist.max()),changedPoints=int(np.sum(dist>0)),
                         vertices=len(x),drawCalls=len(new["draws"]),triangles=new["triangles"],
                         screenColors=new["palette"],referenceShaderSha256=ref["shaderSha256"],packageShaderSha256=new["shaderSha256"]))
    main=float(delta[:,groups].max());helper=float(delta[:,~groups].max())
    peak=max(rows,key=lambda r:r["maxMm"])
    result=dict(referenceGit=subprocess.check_output(["git","rev-parse",FROZEN],cwd=REPO,text=True).strip(),
                browser=b["browser"],gpu=b["gpu"],three=b["version"],framesChecked=len(delta),primaryBones=22,
                auxiliaryBones=64,mainMatrixMax=main,helperMatrixMax=helper,maxMm=peak["maxMm"],worst=peak["id"],
                comparisons=rows,invalid=b["invalid"],released=b["released"],packageRequests=b["requests"],
                injectedReaderAssetPaths=b["readBytes"],servedSha256=b["servedSha256"],
                denied=b["denied"],foreign=b["foreign"],errors=b["errors"],passed=main==0 and helper<2e-6 and peak["maxMm"]<=.1)
    save(out,result)
    print("geometry",result["passed"],main,helper,peak["maxMm"],flush=True)
    if not result["passed"]:raise SystemExit(1)


if __name__=="__main__":
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument("--work",type=Path,required=True)
    p.add_argument("--mode",choices=("baseline","package","compare","all"),default="all")
    p.add_argument("--out",type=Path,default=QA/"browser-evidence.json")
    args=p.parse_args()
    for mode in ("baseline","package"):
        if args.mode in (mode,"all"):run_browser(mode,args.work/mode)
    if args.mode in ("compare","all"):compare(args.work,args.out)
