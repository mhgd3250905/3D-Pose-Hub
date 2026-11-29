"""Serve the read-only 3D review and its pinned Three.js dependencies on localhost."""
import argparse
import mimetypes
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from pathlib import Path
from urllib.parse import unquote, urlsplit

HERE=Path(__file__).resolve().parent
mimetypes.add_type("text/javascript", ".mjs")
class ReviewHandler(SimpleHTTPRequestHandler):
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
