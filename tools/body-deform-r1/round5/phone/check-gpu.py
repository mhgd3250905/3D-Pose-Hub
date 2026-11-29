"""Run the same vertex checks or isolated WebGL kernels on an existing USB-forwarded Redmi review tab."""
import argparse
import json
from pathlib import Path
import sys
import time
from urllib.request import urlopen

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "round4" / "phone"))
from measure import Tab


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--port", type=int, required=True)
    parser.add_argument("--base", required=True, help="Device URL of the project review server")
    parser.add_argument("--out", type=Path, required=True)
    parser.add_argument("mode", choices=("geometry", "seeks", "probe", "kernel", "sources"))
    parser.add_argument("--query", default="", help="Additional project shader options for the diagnostic page")
    args = parser.parse_args()
    endpoint = f"http://127.0.0.1:{args.port}"
    base = args.base.rstrip("/") + "/"
    with urlopen(endpoint + "/json/list", timeout=10) as response:
        targets = [target for target in json.load(response) if target["url"].startswith(base)]
    if len(targets) != 1:
        raise RuntimeError("Expected exactly one project tab on the device")
    tab = Tab(targets[0]["webSocketDebuggerUrl"])
    tab.ws.settimeout(610)
    try:
        if args.mode == "sources":
            path = "af-player.html?model=compact"
            ready = "Boolean(window.afReview)"
            run = """(async()=>{
              const res=await fetch('round5/footprint.json',{cache:'no-store'});
              if(!res.ok) throw Error('Footprint HTTP '+res.status);
              const catalog=await res.json(),files={};
              for(const spec of [...catalog.sharedRound5,...catalog.optionalFirstInstall]) {
                const path=spec.file.replace(/^tools\\/body-deform-r1\\//,'');
                const response=await fetch(path,{cache:'no-store'});
                if (!response.ok) throw Error(path+' HTTP '+response.status);
                const bytes=await response.arrayBuffer();
                const h=await crypto.subtle.digest('SHA-256',bytes);
                const sha=Array.from(new Uint8Array(h),v=>v.toString(16).padStart(2,'0')).join('');
                if(sha!==spec.sha256 || bytes.byteLength!==spec.bytes) throw Error('Hash mismatch '+path);
                files[path]=sha;
              }
              const stats=afReview.actor.layers[1].stats;
              return {userAgent:navigator.userAgent,files,outlineTargetVertices:stats.outlineTargetVertices,
                morphBytes:stats.morphBytes,track:afReview.player.manifest.file.sha256};
            })()"""
        elif args.mode == "kernel":
            path = "round5/r7/gpu/index.html"
            run = "window.measureR7()"
            ready = "typeof window.measureR7==='function'"
        else:
            path = "round4/audit/gpu-check.html?hair=spiky"
            # Use the real reference shaders and the same sampler as the desktop audit.
            # The review server exposes only tracked files. Resolve private audit exports
            # for this CDP call in memory, with imports anchored to their original module.
            run = r"""(async()=>{
              async function moduleURL(path,edit){
                const url=new URL(path,document.baseURI);
                const res=await fetch(url);
                if (!res.ok) throw Error(url+' HTTP '+res.status);
                let src=await res.text();
                src=src.replace(/from (['"])([^'"]+)\1/g,(_,quote,spec)=>{
                  const abs=spec.startsWith('.')||spec.startsWith('/') ? new URL(spec,url).href : spec;
                  return 'from '+JSON.stringify(abs);
                });
                return URL.createObjectURL(new Blob([edit(src)],{type:'text/javascript'}));
              }
              const sampler=await moduleURL('/round4/audit/vertex-check.mjs',s=>
                s+'\nexport {createCapture,visibleMeshes,compareMesh,recordMax};');
              const mode=MODE;
              const path=mode==='geometry'?'/round5/audit/compact-check.mjs':'/round5/v31/tests/seek.mjs';
              const test=await moduleURL(path,s=>{
                s=s.replace(new URL('/round4/audit/vertex-internals.mjs',document.baseURI).href,sampler);
                if(mode==='probe')
                  s=s.replace(/const schedule=\[.*?\];/,'const schedule=[0,68,69,70,184,185,515,516,517,551,552,553,660];');
                return s;
              });
              try {
                const module=await import(test);
                if(mode==='geometry') return await module.check({suite:'af'});
                const {verifySeek}=module;
                if(mode==='probe') return await verifySeek();
                return {jumps:await verifySeek(),direct:await verifySeek(true)};
              }
              finally {URL.revokeObjectURL(test);URL.revokeObjectURL(sampler);}
            })()""".replace("MODE", json.dumps(args.mode))
            ready = "document.readyState==='complete'"
        page_url=base+path
        if args.query:
            page_url+=("&" if "?" in page_url else "?")+args.query
        tab.call("Page.navigate", url=page_url)
        for _ in range(180):
            time.sleep(.5)
            if tab.evaluate(ready):
                break
        else:
            raise RuntimeError("GPU review page failed to load")
        tab.evaluate("navigator.wakeLock.request('screen').then(v=>{window.qaWake=v;return true})")
        tab.evaluate("window.qaResult=null;window.qaError=null;" + run +
                     ".then(r=>window.qaResult=r,e=>window.qaError=String(e.stack||e));true")
        deadline = time.monotonic() + 600
        while time.monotonic() < deadline:
            state = tab.evaluate("({done:!!window.qaResult,error:window.qaError,visible:!document.hidden})")
            if state["error"] or not state["visible"]:
                raise RuntimeError(state)
            if state["done"]:
                break
            time.sleep(1)
        else:
            raise RuntimeError("GPU audit timed out")
        data = tab.evaluate("window.qaResult")
        if args.mode == "geometry" and data["compared"] != 661:
            raise ValueError("Incomplete on-device geometry run")
        if args.mode == "probe" and len(data["frames"]) != 13:
            raise ValueError("Incomplete on-device outline probe")
        if args.mode == "seeks" and sum(len(data[key]["frames"]) for key in ("jumps","direct")) != 19:
            raise ValueError("Incomplete on-device seek test")
        args.out.write_text(json.dumps(data, indent=2, allow_nan=False) + "\n", encoding="utf8", newline="\n")
        print(len(data["files"]) if args.mode == "sources" else
              data["maximum"] if args.mode in ("geometry","probe") else
              {k:v["maximum"] for k,v in data.items()} if args.mode == "seeks"
              else {k:v["worst"] for k,v in data["summary"].items()})
    finally:
        tab.evaluate("window.qaWake?.release().then(()=>true)")
        tab.call("Page.navigate", url=base+"af-player.html")
        tab.ws.close()


if __name__ == "__main__":
    main()
