"""Check presented Chrome SurfaceView buffers using Android's built-in FrameTimeline."""
import argparse
import json
import math
from pathlib import Path
import subprocess
import tempfile
import time
import uuid
from urllib.request import urlopen
from perfetto.trace_processor import TraceProcessor
from measure import Tab


def capture(serial, path):
    remote = "/data/misc/perfetto-traces/posehub-" + uuid.uuid4().hex + ".pftrace"
    adb = ["adb","-s",serial]
    config = ('buffers { size_kb: 8192 fill_policy: RING_BUFFER }\n'
              'data_sources { config { name: "android.surfaceflinger.frametimeline" } }\n'
              'duration_ms: 12500\n')
    subprocess.run(adb+["shell","perfetto","--txt","-c","-","-o",remote],
                   input=config.encode(),stdout=subprocess.DEVNULL,check=True,timeout=35)
    try:
        subprocess.run(adb+["pull",remote,str(path)],capture_output=True,check=True)
    finally:
        subprocess.run(adb+["shell","rm",remote],check=True)


def summarize(trace):
    with TraceProcessor(trace=str(trace)) as tp:
        layers=list(tp.query("""
          SELECT layer_name, count(*) AS n FROM actual_frame_timeline_slice
          WHERE layer_name GLOB '*SurfaceView*com.android.chrome*' OR
                layer_name GLOB '*com.android.chrome/ChromeChildSurface*'
          GROUP BY layer_name ORDER BY n DESC
        """))
        if not layers:
            raise RuntimeError("Chrome SurfaceView is missing from the trace")
        name=layers[0].layer_name.replace("'","''")
        query=f"""
          WITH surface AS (
            SELECT DISTINCT display_frame_token FROM actual_frame_timeline_slice
            WHERE layer_name='{name}' AND dur>0 AND present_type!='Dropped Frame'
          )
          SELECT DISTINCT d.ts+d.dur AS ns FROM actual_frame_timeline_slice d
          JOIN surface USING(display_frame_token)
          WHERE d.surface_frame_token IS NULL AND d.dur>0 AND d.present_type!='Dropped Frame'
          ORDER BY ns
        """
        end=[r.ns for r in tp.query(query)]
        if len(end)<60:
            raise RuntimeError(f"Only {len(end)} Chrome buffers linked to displayed frames: {layers[0].layer_name}")
        if end[-1]-end[0]<11_500_000_000:
            raise RuntimeError("Chrome did not present throughout the capture window")
        ms=sorted((b-a)/1e6 for a,b in zip(end,end[1:]))
        pct=lambda q: ms[math.ceil(len(ms)*q)-1]
        return {"n":len(ms),"p50":pct(.5),"p95":pct(.95),"max":max(ms),
                "over33Ms":sum(x>33 for x in ms),"over33_333Ms":sum(x>33.333333 for x in ms),
                "elapsedSeconds":(end[-1]-end[0])/1e9,
                "observedFps":len(ms)*1e9/(end[-1]-end[0]),"layer":layers[0].layer_name}


def main():
    ap=argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--serial",required=True)
    ap.add_argument("--cdp-port",required=True,type=int)
    ap.add_argument("--page",required=True)
    ap.add_argument("--modes",required=True,nargs="+")
    ap.add_argument("--out",required=True,type=Path)
    ap.add_argument("--trace-dir",type=Path)
    args=ap.parse_args()
    with urlopen(f"http://127.0.0.1:{args.cdp_port}/json/list",timeout=10) as response:
        targets=[t for t in json.load(response) if t.get("url","").split("?")[0]==args.page]
    if len(targets)!=1:
        raise RuntimeError("Open one preview tab")
    tab=Tab(targets[0]["webSocketDebuggerUrl"])
    report={}
    with tempfile.TemporaryDirectory() as temp:
        folder=args.trace_dir or Path(temp)
        folder.mkdir(parents=True,exist_ok=True)
        for mode in args.modes:
            tab.call("Page.navigate",url=args.page+"?model="+mode)
            for _ in range(240):
                time.sleep(.5)
                if tab.evaluate("Boolean(window.afReview && document.querySelector('#variant').value==="+json.dumps(mode)+")"):
                    break
            else:
                raise RuntimeError("Preview load timed out")
            tab.evaluate("""(async()=>{
              window.qaScreenLock=await navigator.wakeLock.request('screen');
              document.querySelector('#loop').checked=true; document.querySelector('#play').click();
              return true;
            })()""")
            time.sleep(6)
            path=folder/(mode+".pftrace")
            try:
                capture(args.serial,path)
            finally:
                tab.evaluate("afReview.pause();window.qaScreenLock.release().then(()=>true)")
            report[mode]=summarize(path)
            args.out.parent.mkdir(parents=True,exist_ok=True)
            args.out.write_text(json.dumps(report,indent=2)+"\n",encoding="utf8",newline="\n")
            print(mode,report[mode],flush=True)
    tab.ws.close()


if __name__=="__main__":
    main()
