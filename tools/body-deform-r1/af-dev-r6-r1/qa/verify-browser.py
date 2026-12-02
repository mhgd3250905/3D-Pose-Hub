"""Compare a relocated final ZIP against frozen R6 and R5 using the same isolated Chrome host."""
import argparse
from contextlib import contextmanager
from hashlib import sha256
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
import json
import mimetypes
from pathlib import Path, PurePosixPath
import re
import shutil
import threading
from urllib.parse import unquote, urlsplit
from zipfile import ZipFile

from playwright.sync_api import sync_playwright

QA = Path(__file__).resolve().parent
BODY = QA.parents[1]
PREFIX = "/relocated/host/articles/af/"
R5_MANIFEST = "dba7590aeea9ad112f3c899d28f54e655328a7fc946d39fa1f758dafbba9e9cf"
REFERENCE = {
    "runtime/candidate-r6.mjs": "4cf1382906748abf2c2d69560ea587988b4977be091bfbf9fd25ae0d48174306",
    "runtime/surface-shader.mjs": "87148e41db5a46d8d425230e6536c208bd377bcfff5abedfc6d0700e0c3aa167",
    "model/surface-layout.mjs": "610513cb1b47e8b0f31e1c589f93461cdf4e86aa85dbe144ceaf262723eceb42",
    "model/candidate-r6.surface.zst": "935e9708892fbf8c4d95328cf41d9a31333649102b009cce9bc235a47f8abdce",
}


def digest(b):
    return sha256(b).hexdigest()


def save(path, obj):
    path.write_text(json.dumps(obj, indent=2, allow_nan=False)+"\n", encoding="utf-8", newline="\n")


def read(path):
    return json.loads(path.read_bytes())


def check(ok, message):
    if not ok:
        raise ValueError(str(message))


def members(root):
    manifest = read(root/"manifest.json")
    items = {x["path"]: x for x in manifest["files"]}
    check(len(items) == len(manifest["files"]), "Duplicate payload")
    for name, entry in items.items():
        b = (root/name).read_bytes()
        check(len(b) == entry["bytes"] and digest(b) == entry["sha256"], name)
    return items


def prepare(mode, folder, archive):
    pkg, peer = folder/"only-package", folder/"host-peer-three"
    check(not folder.exists(), f"Use a fresh output folder: {folder}")
    folder.mkdir(parents=True)
    pkg.mkdir()
    three = BODY.parents[1]/"node_modules/three"
    check(read(three/"package.json")["version"] == "0.170.0", "Peer Three version")
    # The test server can access this separate peer, its QA script and the extracted package only.
    for rel in ["build", "examples/jsm", "package.json", "LICENSE"]:
        src, dst = three/rel, peer/rel
        dst.parent.mkdir(parents=True, exist_ok=True)
        if src.is_dir():
            shutil.copytree(src, dst)
        else:
            shutil.copy2(src, dst)
    if mode == "zip":
        with ZipFile(archive) as z:
            names = z.namelist()
            check(len(names) == len(set(n.casefold() for n in names)), "Duplicate archive paths")
            for name in names:
                p = PurePosixPath(name)
                check(re.fullmatch(r"[\w./-]+",name) and not p.is_absolute() and ".." not in p.parts
                      and not z.getinfo(name).is_dir(), name)
                dest = pkg/name
                dest.parent.mkdir(parents=True, exist_ok=True)
                dest.write_bytes(z.read(name))
        files = members(pkg)
        check(set(names) == set(files) | {"manifest.json", "SHA256SUMS"}, "Unlisted or missing ZIP member")
        sums = {p: h for h, p in (line.split("  ",1) for line in (pkg/"SHA256SUMS").read_text().splitlines())}
        check(set(sums) == set(names)-{"SHA256SUMS"} and all(digest((pkg/p).read_bytes()) == h for p,h in sums.items()),
              "Invalid SHA256SUMS")
        desc = read(pkg/"af-r6-deformation.json")
        def walk(obj):
            if isinstance(obj,dict):
                if {"path", "bytes", "sha256"} <= obj.keys():
                    check(obj["path"] in files and all(files[obj["path"]][k] == obj[k] for k in ("bytes","sha256")),obj)
                for v in obj.values():
                    walk(v)
            elif isinstance(obj,list):
                for v in obj:
                    walk(v)
        walk(desc)
        for key in ("surface","layout","shader","installer","decoder"):
            check(desc["appearance"][key]["path"] in files, key)
        archive_id = {"sha256":digest(archive.read_bytes()),"bytes":archive.stat().st_size,
                      "members":len(names),"manifestSha256":digest((pkg/"manifest.json").read_bytes())}
    else:
        base = BODY/"af-dev-r5-r1"
        check(digest((base/"manifest.json").read_bytes()) == R5_MANIFEST, "Unrecognized frozen R5")
        for rel in [*members(base), "manifest.json","SHA256SUMS"]:
            (pkg/rel).parent.mkdir(parents=True, exist_ok=True)
            shutil.copyfile(base/rel, pkg/rel)
        if mode == "frozen-r6":
            for rel,h in REFERENCE.items():
                source = (BODY/"round6"/rel).read_bytes()
                check(digest(source)==h, rel)
                target = folder/"reference"/rel
                target.parent.mkdir(parents=True, exist_ok=True)
                target.write_bytes(source)
        archive_id = None
    shutil.copyfile(QA/"browser.mjs",folder/"browser.mjs")
    return archive_id


@contextmanager
def host(folder, mode):
    served, denied = {}, []
    mappings = {PREFIX:folder/"only-package","/peer/":folder/"host-peer-three"}
    if mode == "frozen-r6":
        mappings["/reference/"] = folder/"reference"
    importmap = {"imports":{"three":"/peer/build/three.module.js","three/addons/":"/peer/examples/jsm/"}}
    html = ('<!doctype html><link rel="icon" href="data:,"><script type="importmap">'+json.dumps(importmap)+'</script>').encode()
    class Handler(BaseHTTPRequestHandler):
        def log_message(self,*args):
            pass
        def do_GET(self):
            path = unquote(urlsplit(self.path).path)
            try:
                if path == "/":
                    body, content = html, "text/html"
                elif path == "/__qa/browser.mjs":
                    body, content = (folder/"browser.mjs").read_bytes(), "text/javascript"
                else:
                    prefix = next(k for k in mappings if path.startswith(k))
                    root = mappings[prefix]
                    file = (root/path[len(prefix):]).resolve()
                    check(file.is_relative_to(root.resolve()),path)
                    body = file.read_bytes()
                    content = "text/javascript" if file.suffix in [".js",".mjs"] else mimetypes.guess_type(path)[0]
                h = digest(body)
                check(served.setdefault(path,h)==h,path)
            except (ValueError, OSError, StopIteration):
                denied.append(path)
                self.send_error(404)
                return
            self.send_response(200)
            self.send_header("Content-Type",content or "application/octet-stream")
            self.send_header("Content-Length",str(len(body)))
            self.end_headers()
            self.wfile.write(body)
        def do_POST(self):
            path = urlsplit(self.path).path
            if path == "/__qa/matrices":
                name = "matrices.f64"
            elif re.fullmatch(r"/__qa/pixels/[a-z0-9-]+", path):
                name = path.rsplit("/",1)[1]+".rgba"
            else:
                self.send_error(404)
                return
            length = int(self.headers["Content-Length"])
            if not 0 < length < 12_000_000:
                self.send_error(413)
                return
            data = self.rfile.read(length)
            check(len(data)==length,name)
            (folder/name).write_bytes(data)
            self.send_response(204)
            self.end_headers()
    server = ThreadingHTTPServer(("127.0.0.1",0),Handler)
    threading.Thread(target=server.serve_forever,daemon=True).start()
    try:
        yield f"http://127.0.0.1:{server.server_port}", served, denied
    finally:
        server.shutdown()
        server.server_close()


def capture(work,mode,archive,trace=False):
    folder = work/mode
    if trace:
        shutil.copyfile(QA/"browser.mjs",folder/"browser.mjs")
        archive_id = None
    else:
        archive_id = prepare(mode,folder,archive)
    with host(folder,mode) as (origin,served,denied), sync_playwright() as pw:
        chrome = pw.chromium.launch(channel="chrome",headless=True)
        context = chrome.new_context(service_workers="block")
        errors,foreign = [],[]
        def intercept(route):
            url=route.request.url
            if url.startswith((origin+"/","data:","blob:")):
                route.continue_()
            else:
                foreign.append(url)
                route.abort()
        context.route("**/*",intercept)
        page = context.new_page()
        page.on("pageerror",lambda msg:errors.append(str(msg)))
        page.goto(origin)
        action = "trace" if trace else "run"
        report = page.evaluate("async arg=>(await import('/__qa/browser.mjs'))[arg[0]](arg[1])",[action,mode])
        chrome.close()
    check(not errors and not denied and not foreign,[errors,denied,foreign])
    if trace:
        save(folder/"pixel-trace.json",report)
        return
    report.update(browser=chrome.version,archive=archive_id,network=served,denied=denied,foreign=foreign,errors=errors)
    save(folder/"capture.json", report)
    print(mode,len(report["rows"]),"draws verified",report["gpu"],flush=True)


def compare(work, output, repeat):
    import numpy as np
    modes = ("zip","frozen-r6","frozen-r5")
    a,b,c = [read(work/m/"capture.json") for m in modes]
    for key in ("three","browser","gpu","camera","projection","names","primary"):
        check(a[key]==b[key]==c[key],key)
    check(a["autoPixelHash"]==b["autoPixelHash"],"Auto-install after a direct loop-247 seek differs from frozen R6")
    names = a["names"]
    primary = np.array([n in a["primary"] for n in names])
    mat = [np.fromfile(work/m/"matrices.f64",dtype="<f8").reshape(926,86,16) for m in modes]
    check(all(np.isfinite(v).all() for v in mat),"Non-finite skeleton")
    check(np.array_equal(mat[0],mat[1]) and np.array_equal(mat[0],mat[2]),"Skeleton matrices differ")
    check(0 < np.ptp(mat[0][:,primary], axis=0).max() and 0 < np.ptp(mat[0][:,~primary],axis=0).max(),"Static skeleton")
    differences = []
    exceptions = []
    distinct_r5 = 0
    for left,ref,old in zip(a["rows"],b["rows"],c["rows"],strict=True):
        key=left["id"]
        check(left["id"]==ref["id"]==old["id"],key)
        check(all(left[k]==ref[k] for k in ("id","f","draws","triangles")),key)
        if left["pixelSha256"]!=ref["pixelSha256"]:
            check(key=="full-44",f"Unexpected R6 difference at {key}")
            rawdir=repeat if repeat else work
            imgs=[np.fromfile(rawdir/m/(key+".rgba"),np.uint8).reshape(640,640,4) for m in modes[:2]]
            check(all(digest(img)==item["pixelSha256"] for img,item in zip(imgs,[left,ref])),key)
            changed=np.argwhere(np.any(imgs[0]!=imgs[1],axis=2))
            check(changed.tolist()==[[219,122]],"Unrecognized full-44 pixel difference")
            rgba=[img[219,122].tolist() for img in imgs]
            check(rgba==[[67,62,78,255],[85,82,96,255]],"Unrecognized full-44 colors")
            exceptions.append(dict(id=key,dimensions=[640,640],x=122,yFromTop=420,differentPixels=1,
                                   packageRGBA=rgba[0],frozenRGBA=rgba[1],maxChannelDelta=20,
                                   packageSha256=left["pixelSha256"],frozenSha256=ref["pixelSha256"],
                                   confirmedByIndependentRecapture=bool(repeat)))
        check(left["triangles"]==523334 and left["draws"]==21 and old["triangles"]==544862 and old["draws"]==22,key)
        distinct_r5 += left["pixelSha256"] != old["pixelSha256"]
        if left["key"]:
            imgs=[np.fromfile(work/m/(key+".rgba"),np.uint8).reshape(640,640,4) for m in modes]
            check(all(digest(img)==item["pixelSha256"] for img,item in zip(imgs,[left,ref,old])),key)
            check(np.unique(imgs[0][::8,::8,:3].reshape(-1,3),axis=0).shape[0]>=8, "No subject at "+key)
            differences.append({"id":key,"frozenR6DifferentPixels":int(np.any(imgs[0]!=imgs[1],axis=2).sum()),
                                "r5DifferentPixels":int(np.any(imgs[0]!=imgs[2],axis=2).sum()),"rgbaSha256":left["pixelSha256"]})
    check(distinct_r5>0 and all(row["r5DifferentPixels"]>0 for row in differences),"No visible R5/R6 difference")
    files=members(work/"zip/only-package")
    actual={k[len(PREFIX):]:v for k,v in a["network"].items() if k.startswith(PREFIX)}
    expected={k for k in files if k.startswith(("assets/","runtime/")) and "license" not in k.lower() and "notice" not in k.lower()
              and Path(k).suffix not in [".md",".txt"]}
    check(not (expected-set(actual)), "Unexercised payloads: "+str(expected-set(actual)))
    check(all(k in files and files[k]["sha256"]==v for k,v in actual.items()),"Network payload digest mismatch")
    traces = {}
    for mode in modes[:2]:
        path=work/mode/"pixel-trace.json"
        if path.is_file():
            rows=read(path)
            traces[mode]=[r for i,r in enumerate(rows) if i==0 or r["pixel"]!=rows[i-1]["pixel"]]
    if len(traces)==2:
        check(traces["zip"][-1]["pixel"]==[67,62,78,255] and traces["frozen-r6"][-1]["pixel"]==[85,82,96,255],
              "Draw-by-draw readback disagrees with final renders")
    save(output,dict(passed=True, referenceCommit="8fe59d66", frozenR5Manifest=R5_MANIFEST,
        frozenR6Inputs=REFERENCE,zip=a["archive"],browser=a["browser"],gpu=a["gpu"],three="0.170.0",
        camera=a["camera"],canvas=[640,640],fullFrames=661,loopFrames=248,renderedSteps=len(a["rows"]),
        pixelIdenticalSteps=len(a["rows"])-len(exceptions),pixelExceptions=exceptions,full44PixelChangesByDraw=traces,
        differentFromR5Frames=distinct_r5,triangles={"r6":523334,"r5":544862},
        actualDrawCalls={"r6":21,"r5":22},primary=22,auxiliary=64,primaryMaxMatrixDelta=0,helperMaxMatrixDelta=0,
        matrixSequenceSha256=digest((work/"zip/matrices.f64").read_bytes()),
        frameSequenceSha256=digest("\n".join(r["id"]+" "+r["pixelSha256"] for r in a["rows"]).encode()),
        keys=differences,rejected=a["invalid"],originalRestored=a["released"],autoInstallLoop247=a["autoPixelHash"],
        materialOnly=a["materialOnly"],
        packageNetworkPayloads=actual,peerModules=sorted(k for k in a["network"] if k.startswith("/peer/")),
        injectedByteReads=a["readBytes"],foreignRequests=a["foreign"],deniedRequests=a["denied"],browserErrors=a["errors"]))
    print("PASS",len(a["rows"]),"framebuffer and matrix samples",len(differences),"keyframe pixel counts",flush=True)


if __name__=="__main__":
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument("--work",type=Path,required=True)
    p.add_argument("--zip",type=Path)
    p.add_argument("--trace",action="store_true",help="Trace the f44 pixel in an already extracted capture fixture")
    p.add_argument("--repeat",type=Path,help="Independent R6 captures containing the raw full-44 framebuffer")
    p.add_argument("--mode",choices=("zip","frozen-r6","frozen-r5","compare","all"),default="all")
    p.add_argument("--out",type=Path,default=QA/"browser-evidence.json")
    args=p.parse_args()
    for mode in ("frozen-r6","frozen-r5","zip"):
        if args.mode in (mode,"all"):
            capture(args.work,mode,args.zip,args.trace)
    if args.mode in ("compare","all"):
        compare(args.work,args.out,args.repeat)
