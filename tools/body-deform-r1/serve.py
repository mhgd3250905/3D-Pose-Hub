"""Serve the read-only 3D review and its pinned Three.js dependencies on localhost."""
import argparse
import mimetypes
import hashlib
import subprocess
from functools import cache
from io import BytesIO
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from pathlib import Path
from urllib.parse import unquote, urlsplit

HERE=Path(__file__).resolve().parent
mimetypes.add_type("text/javascript", ".mjs")
@cache
def af_track():
    ref = "1d689bdc08c0a25b7baa1d9f4e918485f5351269:tools/v5/breaking/release/breaking-airflare-r9f.json"
    data = subprocess.check_output(["git","show",ref],cwd=HERE,stderr=subprocess.DEVNULL)
    if hashlib.sha256(data).hexdigest() != "5cdead11b0a3d8614b885350292c6cef121994399c758a322e6bdebd785c1351":
        raise ValueError("AF track checksum mismatch")
    return data

class ReviewHandler(SimpleHTTPRequestHandler):
    def send_head(self):
        if urlsplit(self.path).path != "/round3/af-r9f.json":
            return super().send_head()
        try:
            data = af_track()
        except (OSError, ValueError, subprocess.SubprocessError):
            self.send_error(503, "Pinned AF r9f Git object unavailable")
            return None
        self.send_response(200)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        return BytesIO(data)

    def translate_path(self, path):
        clean=unquote(urlsplit(path).path).strip("/")
        deps="node_modules/three/"
        if clean.startswith(deps):
            base=HERE.parents[1]/"node_modules"/"three"
            clean=clean[len(deps):]
        else:
            base=HERE
            clean=clean or "index.html"
        target=(base/clean).resolve()
        if target.is_relative_to(base.resolve()) and target.is_file():
            return str(target)
        return str(HERE/".missing-review-resource")
if __name__=="__main__":
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--port",default=8943,type=int)
    args=parser.parse_args()
    server=ThreadingHTTPServer(("127.0.0.1",args.port),ReviewHandler)
    print(f"http://127.0.0.1:{server.server_port}/",flush=True)
    server.serve_forever()
