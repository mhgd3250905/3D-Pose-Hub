"""Measure an existing Android Chrome preview tab over its USB-forwarded CDP endpoint."""
import argparse
import json
import re
import subprocess
import time
from pathlib import Path
from urllib.request import urlopen
from urllib.parse import urlencode
import websocket


class Tab:
    def __init__(self, url):
        self.ws = websocket.create_connection(url, timeout=150, suppress_origin=True)
        self.events = []
        self.next_id = 0

    def call(self, method, **params):
        self.next_id += 1
        self.ws.send(json.dumps(dict(id=self.next_id, method=method, params=params)))
        while True:
            msg = json.loads(self.ws.recv())
            if msg.get("id") == self.next_id:
                if "error" in msg:
                    raise RuntimeError(msg["error"])
                return msg["result"]
            self.events.append(msg)

    def evaluate(self, expression):
        result = self.call("Runtime.evaluate", expression=expression, returnByValue=True, awaitPromise=True)
        if "exceptionDetails" in result:
            raise RuntimeError(result["exceptionDetails"].get("exception",result["exceptionDetails"]))
        return result["result"].get("value")

    def renderer_pid(self):
        # Resolve only the process that emitted our page's mark. Discard unrelated events.
        mark = "posehub-round4-renderer-" + str(time.monotonic_ns())
        self.call("Tracing.start", categories="-*,blink.user_timing", transferMode="ReportEvents")
        self.evaluate(f"performance.mark('{mark}');true")
        self.call("Tracing.end")
        while not any(e.get("method")=="Tracing.tracingComplete" for e in self.events):
            self.events.append(json.loads(self.ws.recv()))
        matches = {v["pid"] for e in self.events for v in e.get("params",{}).get("value",[])
                   if isinstance(v,dict) and v.get("name")==mark}
        self.events.clear()
        if len(matches)!=1:
            raise RuntimeError("The preview renderer process could not be identified")
        return matches.pop()


def main():
    ap=argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--serial", required=True)
    ap.add_argument("--cdp-port", required=True, type=int)
    ap.add_argument("--page", required=True)
    ap.add_argument("--modes", nargs="+", required=True)
    ap.add_argument("--out", required=True, type=Path)
    args=ap.parse_args()
    base=f"http://127.0.0.1:{args.cdp_port}"
    def get(path):
        with urlopen(base+path,timeout=10) as response:
            return json.load(response)
    def shell(*call):
        return subprocess.check_output(["adb","-s",args.serial,"shell",*map(str,call)],text=True)
    def thermal():
        data=shell("dumpsys","thermalservice")
        match=re.search(r"Thermal Status:\s*(\d+)",data)
        return int(match[1]) if match else None
    def renderer_pss(pid):
        sample=shell("dumpsys","meminfo","--local",pid)
        match=re.search(r"TOTAL PSS:\s*([\d,]+)",sample)
        if not match:
            raise ValueError("Renderer PSS unavailable")
        return int(match[1].replace(",",""))
    report={"device":shell("getprop","ro.product.marketname").strip(),
            "soc":shell("getprop","ro.soc.model").strip(),"android":shell("getprop","ro.build.version.release").strip(),
            "chrome":get("/json/version")["Browser"],"modes":{}}
    targets=[t for t in get("/json/list") if t.get("url","").split("?")[0]==args.page]
    if len(targets)!=1:
        raise RuntimeError("Open one af-player tab at the specified URL")
    browser=Tab(get("/json/version")["webSocketDebuggerUrl"])
    used_pids=set()
    for mode in args.modes:
        # Normal top-level tabs get separate sandboxed renderers on this phone.
        # Reusing a renderer after a large bake can leave its allocator committed.
        test_id=browser.call("Target.createTarget",url="about:blank")["targetId"]
        try:
            target=next(t for t in get("/json/list") if t["id"]==test_id)
            tab=Tab(target["webSocketDebuggerUrl"])
            tab.call("Page.navigate",url=args.page+"?"+urlencode({"model":mode}))
            result=test(mode,tab,thermal,renderer_pss,used_pids)
        finally:
            browser.call("Target.closeTarget",targetId=test_id)
            browser.call("Target.activateTarget",targetId=targets[0]["id"])
        report["modes"][mode]=result
        args.out.parent.mkdir(parents=True,exist_ok=True)
        args.out.write_text(json.dumps(report,indent=2)+"\n",encoding="utf8",newline="\n")
        print(mode,result["frameStartMs"],result["submitMs"],result["rendererPssKiB"],flush=True)
    browser.ws.close()


def test(mode,tab,thermal,renderer_pss,used_pids):
    try:
        for _ in range(240):
            time.sleep(.5)
            if tab.evaluate("Boolean(window.afReview && document.querySelector('#variant').value==="+json.dumps(mode)+")"):
                break
        else:
            raise RuntimeError("Preview load timed out: "+str(tab.evaluate("document.querySelector('#status')?.textContent")))
        before=thermal()
        pid=tab.renderer_pid()
        if pid in used_pids:
            raise RuntimeError("Android reused a test renderer")
        used_pids.add(pid)
        tab.evaluate("navigator.wakeLock.request('screen').then(lock=>{window.qaScreenLock=lock;return true})")
        tab.call("HeapProfiler.collectGarbage")
        idle_pss=renderer_pss(pid)
        result=tab.evaluate("import('./round4/phone/measure.mjs').then(m=>m.measure(window.afReview))")
        result["jsHeap"]=tab.call("Runtime.getHeapUsage")
        result["loadedPssKiB"]=idle_pss
        result["rendererPssKiB"]=renderer_pss(pid)
        tab.call("HeapProfiler.collectGarbage")
        time.sleep(1)
        result["retainedPssKiB"]=renderer_pss(pid)
        result["retainedJsHeap"]=tab.call("Runtime.getHeapUsage")
        tab.evaluate("window.qaScreenLock.release().then(()=>true)")
        result["thermalStatus"]=[before,thermal()]
        result["freshRendererPid"]=pid
        return result
    finally:
        tab.ws.close()


if __name__=="__main__":
    main()
