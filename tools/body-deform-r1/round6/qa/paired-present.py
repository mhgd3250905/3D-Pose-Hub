"""Score four counterbalanced pairs on the phone without a browser debugging socket."""
import argparse
import hashlib
import json
import math
from http.server import ThreadingHTTPServer
from io import BytesIO
from pathlib import Path
from queue import Queue
import re
import subprocess
import sys
from threading import Event, Thread
import time
from urllib.parse import urlsplit

from perfetto.trace_processor import TraceProcessor

BASE = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(BASE))
sys.path.insert(0, str(BASE / "round4" / "phone"))
from present import capture, summarize
from serve import ReviewHandler

ORDERS = [("compact", "r6"), ("r6", "compact"), ("r6", "compact"), ("compact", "r6")]
MEASURED_MODES = [m for pair in ORDERS for m in pair]


def quantile(values, fraction):
    return sorted(values)[math.ceil(len(values)*fraction)-1]


def intervals_ns(trace, layer):
    with TraceProcessor(trace=str(trace)) as tp:
        query = """
        WITH surface AS (
            SELECT DISTINCT display_frame_token FROM actual_frame_timeline_slice
            WHERE layer_name='%s' AND dur>0 AND present_type!='Dropped Frame'
        )
        SELECT DISTINCT d.ts+d.dur AS ns FROM actual_frame_timeline_slice d
        JOIN surface USING(display_frame_token)
        WHERE d.surface_frame_token IS NULL AND d.dur>0 AND d.present_type!='Dropped Frame'
        ORDER BY ns
        """ % layer.replace("'", "''")
        timestamps = [row.ns for row in tp.query(query)]
    return [b-a for a,b in zip(timestamps,timestamps[1:])]


def url(step,modes):
    return "/af-player.html?model="+modes[step]+"&qaStep="+str(step)


def handler(events,modes):
    class PhoneHandler(ReviewHandler):
        def log_message(self, *args):
            pass

        def send_head(self):
            if urlsplit(self.path).path == "/af-player.html":
                data = (BASE/"af-player.html").read_bytes().replace(b"</body>", b'<script type="module" src="/round6/qa/phone-run.mjs"></script></body>')
                self.send_response(200)
                self.send_header("Content-Type", "text/html;charset=utf-8")
                self.send_header("Cache-Control", "no-store")
                self.send_header("Content-Length", str(len(data)))
                self.end_headers()
                return BytesIO(data)
            return super().send_head()

        def do_POST(self):
            if self.path not in ("/_r6/segment", "/_r6/error"):
                self.send_error(404)
                return
            size = int(self.headers.get("Content-Length", 0))
            if not 0 < size < 20000:
                self.send_error(413)
                return
            packet = json.loads(self.rfile.read(size))
            release = Event()
            events.put((packet, release))
            if "error" not in packet and not release.wait(timeout=150):
                self.send_error(503)
                return
            step = packet["step"]+1
            data = json.dumps({"url": url(step,modes) if 0 <= step < len(modes) else None}).encode()
            self.send_response(200)
            self.send_header("Content-Type","application/json")
            self.send_header("Content-Length",str(len(data)))
            self.end_headers()
            self.wfile.write(data)
    return PhoneHandler


def verify(packet, step, mode):
    if packet.get("error"):
        raise RuntimeError(packet["error"])
    assert packet["step"] == step and packet["mode"] == mode
    assert packet["width"] == packet["height"] == 640 and packet["visible"] == "visible"
    assert (packet["frames"],packet["fps"]) == (661,120)
    if mode == "r6":
        assert {Path(k).name for k in packet["assets"]} >= {"candidate-r6.mjs","candidate-r6.surface.zst"}
        for uri,row in packet["assets"].items():
            file = (BASE/uri.lstrip("/")).resolve()
            assert file.is_relative_to(BASE/"round6")
            data = file.read_bytes()
            assert len(data) == row["bytes"] and hashlib.sha256(data).hexdigest() == row["sha256"]


def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument("--serial", required=True)
    p.add_argument("--device-port", type=int, default=18966)
    p.add_argument("--conditioning-seconds", type=int, choices=range(0,91), default=0,
                   metavar="0..90", help="Unscored playback per model before the four measured pairs")
    p.add_argument("--scratch", required=True, type=Path)
    p.add_argument("--out", required=True, type=Path)
    a=p.parse_args()
    adb=["adb","-s",a.serial]
    def shell(*parts):
        return subprocess.check_output(adb+["shell",*parts],encoding="utf-8",errors="replace")
    def thermal():
        m=re.search(r"Thermal Status:\s*(\d+)",shell("dumpsys","thermalservice"))
        return int(m[1]) if m else None
    mapping="tcp:"+str(a.device_port)
    if any(mapping in line.split() for line in subprocess.check_output(adb+["reverse","--list"],text=True).splitlines()):
        raise RuntimeError("Selected device port is already in use")
    a.scratch.mkdir(parents=True,exist_ok=False)
    version=re.search(r"versionName=(\S+)",shell("dumpsys","package","com.android.chrome"))
    report={"device":shell("getprop","ro.product.marketname").strip(),"soc":shell("getprop","ro.soc.model").strip(),
            "android":shell("getprop","ro.build.version.release").strip(),"chrome":version[1],"orders":ORDERS,
            "method":"Chrome SurfaceView displayed buffers, pooled nearest-rank P95 in nanoseconds",
            "conditioningSecondsPerModel":a.conditioning_seconds,"warmupSeconds":6,"captureSeconds":12.5,"runs":[]}
    values={"compact":[],"r6":[]}
    events=Queue()
    conditioning=["compact","r6"] if a.conditioning_seconds else []
    modes=conditioning+MEASURED_MODES
    with ThreadingHTTPServer(("127.0.0.1",0),handler(events,modes)) as server:
        Thread(target=server.serve_forever,daemon=True).start()
        subprocess.run(adb+["reverse",mapping,"tcp:"+str(server.server_port)],check=True)
        try:
            # The launch URL has no shell metacharacters. The first step redirects locally.
            launch="http://127.0.0.1:"+str(a.device_port)+"/round6/qa/phone-start.html"
            subprocess.run(adb+["shell","am","start","-a","android.intent.action.VIEW","-d",launch,"-p","com.android.chrome"],check=True)
            for i,mode in enumerate(modes):
                packet,release=events.get(timeout=170)
                try:
                    verify(packet,i,mode)
                    if mode=="r6":
                        identity={k:packet[k] for k in ("assets","width","height","gpu")}
                        if "candidate" in report and report["candidate"]!=identity:
                            raise ValueError("Phone loaded different candidate bytes or renderer between trials")
                        report["candidate"]=identity
                    if i<len(conditioning):
                        print("Conditioning",mode,a.conditioning_seconds,flush=True)
                        time.sleep(a.conditioning_seconds)
                        continue
                    case=(i-len(conditioning))//2+1
                    folder=a.scratch/str(case)
                    folder.mkdir(exist_ok=True)
                    temp=thermal()
                    time.sleep(6)
                    trace=folder/(mode+".pftrace")
                    capture(a.serial,trace)
                finally:
                    release.set()
                stats=summarize(trace)
                durations=intervals_ns(trace,stats["layer"])
                assert len(durations)==stats["n"] and quantile(durations,.95)==round(stats["p95"]*1e6)
                values[mode].extend(durations)
                report["runs"].append({"pair":case,"model":mode,"thermalStatus":temp,**stats,
                                       "traceSha256":hashlib.sha256(trace.read_bytes()).hexdigest()})
                (a.scratch/"runs.json").write_text(json.dumps(report,indent=2)+"\n",encoding="utf8")
                print(case,mode,stats["n"],stats["p95"],flush=True)
        finally:
            server.shutdown()
            subprocess.run(adb+["reverse","--remove",mapping],check=True)
    report["pooled"]={k:{"displayIntervals":len(v),"p50Ns":quantile(v,.5),"p95Ns":quantile(v,.95),
                         "over33ms":sum(t>33_000_000 for t in v)} for k,v in values.items()}
    report["pass"]=report["pooled"]["r6"]["p95Ns"]<=report["pooled"]["compact"]["p95Ns"]
    a.out.parent.mkdir(parents=True,exist_ok=True)
    a.out.write_text(json.dumps(report,indent=2)+"\n",encoding="utf8",newline="\n")
    print(json.dumps(report["pooled"]),report["pass"],flush=True)


if __name__=="__main__":
    main()

