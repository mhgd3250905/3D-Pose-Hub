"""Local browser harness for WebGL equivalence and mesh capture."""
from contextlib import contextmanager
from http.server import ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from urllib.parse import unquote, urlsplit
import hashlib
import json
import sys

from playwright.sync_api import sync_playwright

R1=Path(__file__).resolve().parents[2]
sys.path.insert(0,str(R1))
from serve import ReviewHandler


def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def save(path,data):
    path.parent.mkdir(parents=True,exist_ok=True)
    path.write_text(json.dumps(data,indent=2,allow_nan=False)+"\n",encoding="utf-8")


@contextmanager
def browser(asset_dir=None, capture_dir=None, max_frames=0):
    class Handler(ReviewHandler):
        protocol_version="HTTP/1.1"
        def log_message(self,*args):
            pass
        def translate_path(self,path):
            parts=urlsplit(path).path
            if asset_dir and parts.startswith("/b-trial/"):
                target=(asset_dir/unquote(parts.removeprefix("/b-trial/"))).resolve()
                if target.is_relative_to(asset_dir.resolve()) and target.is_file():
                    return str(target)
            return super().translate_path(path)
        def do_GET(self):
            if urlsplit(self.path).path!="/round4/audit/vertex-internals.mjs":
                return super().do_GET()
            # Expose the previously verified sampler to this local test only.
            # The archived fourth-round code and its signed receipt stay reproducible.
            body=(R1/"round4/audit/vertex-check.mjs").read_bytes()+(
                b"\nexport {createCapture,visibleMeshes,compareMesh,recordMax};\n")
            self.send_response(200)
            self.send_header("Content-Type","text/javascript")
            self.send_header("Content-Length",str(len(body)))
            self.end_headers();self.wfile.write(body)
        def do_POST(self):
            parts=urlsplit(self.path).path.strip("/").split("/")
            if not capture_dir or len(parts)!=3 or parts[0]!="capture" or parts[1] not in ("compact","control"):
                self.send_error(404);return
            if not parts[2].isdigit() or not 0<=int(parts[2])<max_frames:
                self.send_error(400);return
            length=int(self.headers.get("Content-Length","0"))
            if length!=135136*3*4:
                self.send_error(400);return
            body=self.rfile.read(length)
            if len(body)!=length:
                self.send_error(400);return
            target=capture_dir/parts[1]/(parts[2]+".f32")
            target.parent.mkdir(parents=True,exist_ok=True)
            target.write_bytes(body)
            self.send_response(204);self.send_header("Content-Length","0");self.end_headers()

    with ThreadingHTTPServer(("127.0.0.1",0),Handler) as server:
        Thread(target=server.serve_forever,daemon=True).start()
        base=f"http://127.0.0.1:{server.server_port}/"
        try:
            with sync_playwright() as pw:
                instance=pw.chromium.launch(channel="chrome",headless=True)
                page=instance.new_page()
                if capture_dir:
                    # The receiver writes by immutable frame index, so an interrupted
                    # loopback upload can safely retry the already captured byte array.
                    page.add_init_script("""{
                      const send=window.fetch.bind(window);
                      window.fetch=async (url,options)=>{
                        if (!String(url).startsWith('/capture/')) return send(url,options);
                        for (let attempt=0;attempt<4;attempt++) {
                          try {
                            return await send(url,{...options,signal:AbortSignal.timeout(8000)});
                          } catch (err) {
                            if (attempt===3) throw err;
                          }
                        }
                      };
                    }""")
                page.on("console",lambda msg: print(msg.text,flush=True) if msg.type in ("error","info") else None)
                page.goto(base+"round4/audit/gpu-check.html?hair=spiky")
                yield page,base,instance.version
                instance.close()
        finally:
            server.shutdown()
