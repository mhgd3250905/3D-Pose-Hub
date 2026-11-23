"""Serve the local preview site (built by build_site.py) on 127.0.0.1, no caching, ES-module-safe MIME types.
python serve.py [--site F:/PoseHub-v3/breaking-r30/preview-site/site] [--port 8890] [--open]   (next free port if taken; --open = open the compare page in the default browser)"""
import argparse, functools, http.server, socket, threading, webbrowser

ap = argparse.ArgumentParser(); ap.add_argument('--site', default='F:/PoseHub-v3/breaking-r30/preview-site/site')
ap.add_argument('--port', type=int, default=8890); ap.add_argument('--open', action='store_true'); A = ap.parse_args()

class H(http.server.SimpleHTTPRequestHandler):
    # Windows' registry can map .js to text/plain, which browsers refuse for ES modules
    extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map, '.js': 'text/javascript', '.mjs': 'text/javascript',
                      '.json': 'application/json', '.glb': 'model/gltf-binary', '.css': 'text/css', '.html': 'text/html; charset=utf-8'}
    def end_headers(self): self.send_header('Cache-Control', 'no-store'); super().end_headers()
    def log_message(self, *a): pass

port = A.port
while True:
    with socket.socket() as s:
        if s.connect_ex(('127.0.0.1', port)) != 0: break
    port += 1
srv = http.server.ThreadingHTTPServer(('127.0.0.1', port), functools.partial(H, directory=A.site))
print(f'serving {A.site}\n  compare: http://127.0.0.1:{port}/compare.html\n  editor:  http://127.0.0.1:{port}/?anim=breaking-2000-r30d&clean=1', flush=True)
if A.open: threading.Timer(0.5, webbrowser.open, [f'http://127.0.0.1:{port}/compare.html']).start()
srv.serve_forever()
