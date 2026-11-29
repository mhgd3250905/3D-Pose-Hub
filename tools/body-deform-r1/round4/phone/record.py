"""Record ten seconds of the preview already open in foreground Android Chrome."""
import argparse
import hashlib
import json
from pathlib import Path
import subprocess
import tempfile
import time
import uuid
from urllib.request import urlopen
from measure import Tab


def main():
    ap=argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--serial",required=True)
    ap.add_argument("--cdp-port",required=True,type=int)
    ap.add_argument("--page",required=True)
    ap.add_argument("--mode",required=True)
    ap.add_argument("--out",required=True,type=Path)
    ap.add_argument("--receipt",type=Path)
    args=ap.parse_args()
    if args.out.exists():
        raise FileExistsError(args.out)
    with urlopen(f"http://127.0.0.1:{args.cdp_port}/json/list",timeout=10) as response:
        targets=[t for t in json.load(response) if t.get("url","").split("?")[0]==args.page]
    if len(targets)!=1:
        raise RuntimeError("Open one preview tab")
    tab=Tab(targets[0]["webSocketDebuggerUrl"])
    tab.call("Page.navigate",url=args.page+"?model="+args.mode)
    for _ in range(240):
        time.sleep(.5)
        if tab.evaluate("Boolean(window.afReview && document.querySelector('#variant').value==="+json.dumps(args.mode)+")"):
            break
    else:
        raise RuntimeError("Preview failed to load")
    adb=["adb","-s",args.serial]
    def foreground_chrome():
        active=subprocess.check_output(adb+["shell","dumpsys","activity","activities"],text=True)
        return any("topResumedActivity=" in s and "com.android.chrome/" in s for s in active.splitlines())
    if not foreground_chrome():
        raise RuntimeError("Chrome is not the foreground activity")
    remote="/data/local/tmp/posehub-preview-"+uuid.uuid4().hex+".mp4"
    args.out.parent.mkdir(parents=True,exist_ok=True)
    with tempfile.TemporaryDirectory(dir=args.out.parent) as scratch:
        source=Path(scratch)/"screenrecord.mp4"
        try:
            tab.evaluate("""(async()=>{
              if (!document.hasFocus() || document.visibilityState!=='visible') throw Error('Preview is not foreground');
              window.qaScreenLock=await navigator.wakeLock.request('screen');
              document.querySelector('#loop').checked=true; document.querySelector('#play').click();return true;
            })()""")
            with subprocess.Popen(adb+["shell","screenrecord","--size","720x1560","--bit-rate","6000000",
                                   "--time-limit","12",remote]) as recording:
                while recording.poll() is None:
                    time.sleep(.45)
                    if not foreground_chrome():
                        raise RuntimeError("Foreground changed during recording; clip discarded")
                if recording.returncode:
                    raise RuntimeError("Android screenrecord failed")
            subprocess.run(adb+["pull",remote,str(source)],capture_output=True,check=True)
        finally:
            tab.evaluate("afReview.pause(); window.qaScreenLock.release().then(()=>true)")
            subprocess.run(adb+["shell","rm","-f",remote],check=True)
            tab.ws.close()
        subprocess.run(["ffmpeg","-hide_banner","-loglevel","error","-ss","0.4","-i",str(source),
                        "-t","10","-vf","fps=30","-an","-c:v","libx264","-preset","fast","-crf","20",
                        "-pix_fmt","yuv420p","-movflags","+faststart",str(args.out)],check=True)
    probe=json.loads(subprocess.check_output(["ffprobe","-v","error","-show_entries",
                    "format=duration:stream=codec_name,width,height,nb_frames","-of","json",str(args.out)]))
    if abs(float(probe["format"]["duration"])-10)>.001:
        raise RuntimeError("Ten seconds of the requested page were not captured")
    receipt=dict(mode=args.mode,file=args.out.name,bytes=args.out.stat().st_size,
                 sha256=hashlib.sha256(args.out.read_bytes()).hexdigest(),media=probe)
    if args.receipt:
        args.receipt.write_text(json.dumps(receipt,indent=2)+"\n",encoding="utf8",newline="\n")
    print(json.dumps(receipt),flush=True)


if __name__=="__main__":
    main()
