"""Render the two same-pose V5/R6 shader and AF-pants diagnostic pairs in Chrome."""

import argparse
import base64
import hashlib
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
import json
from pathlib import Path
import subprocess
import threading
from urllib.parse import urlsplit

from PIL import Image, ImageChops
from playwright.sync_api import sync_playwright

HERE = Path(__file__).parent
REPO = HERE.resolve().parents[3]
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('--pack-root', type=Path, required=True)
parser.add_argument('--out', type=Path, required=True, help='New directory for local PNGs and the portable evidence JSON.')
args = parser.parse_args()
PACK = args.pack_root.resolve()
OUT = args.out.resolve()
OUT.mkdir(parents=True)
CASES = [('t-seated-straddle-lifts', 141, 'd5df52f34cf57a68d21c08ec132792ce5c3c1f7f'),
         ('h-wall-straddle', 135, '81e8ce3294187902845136b7794ef5c863c3b821')]
HTML = b'''<!doctype html><link rel="icon" href="data:,"><script type="importmap">{"imports":{
 "three":"/peer/build/three.module.js", "three/addons/GLTFLoader.js":"/peer/examples/jsm/loaders/GLTFLoader.js",
 "three/addons/":"/peer/examples/jsm/"}}</script>'''
legacy = {}
for _,_,rev in CASES:
    legacy[rev] = subprocess.check_output(['git','show',rev+':tools/v5/runtime/toon-r6.js'],cwd=REPO)


class Handler(BaseHTTPRequestHandler):
    def log_message(self,*args): pass

    def do_GET(self):
        route = urlsplit(self.path).path
        try:
            if route == '/':
                data, mime = HTML, 'text/html'
            elif route == '/v5-shader-smoke.mjs':
                data, mime = (HERE/'v5-shader-smoke.mjs').read_bytes(), 'text/javascript'
            elif route.startswith('/legacy/'):
                data, mime = legacy[route.rsplit('/',1)[-1].removesuffix('.mjs')], 'text/javascript'
            else:
                prefix, folder = ('/pack/', PACK) if route.startswith('/pack/') else ('/peer/', REPO/'node_modules/three')
                if not route.startswith(prefix): raise FileNotFoundError(route)
                target = (folder/route.removeprefix(prefix)).resolve()
                if not target.is_relative_to(folder.resolve()): raise FileNotFoundError(route)
                data = target.read_bytes()
                mime = 'text/javascript' if target.suffix in ('.mjs','.js') else 'application/octet-stream'
        except (OSError, KeyError):
            self.send_error(404); return
        self.send_response(200)
        self.send_header('Content-Type', mime)
        self.send_header('Content-Length', str(len(data)))
        self.end_headers()
        self.wfile.write(data)


server = ThreadingHTTPServer(('127.0.0.1',0), Handler)
threading.Thread(target=server.serve_forever,daemon=True).start()
all_results = []
try:
    with sync_playwright() as pw:
        print('launching Chrome',flush=True)
        chrome = pw.chromium.launch(channel='chrome',headless=True)
        for case in CASES:
            print('creating page',case[0],flush=True)
            page = chrome.new_page(viewport={'width':640,'height':640})
            errors = []
            page.on('pageerror', lambda e: errors.append(str(e)))
            page.on('console', lambda message: print(message.type,message.text,flush=True))
            page.on('requestfailed', lambda request: print('request failed',request.url,request.failure,flush=True))
            page.goto(f'http://127.0.0.1:{server.server_port}/', wait_until='domcontentloaded', timeout=20_000)
            print('loaded page', flush=True)
            report = page.evaluate('args => Promise.race([import("/v5-shader-smoke.mjs").then(m => m.run(...args)),new Promise((_,rej)=>setTimeout(()=>rej(Error("timeout")),45000))])', list(case))
            page.close()
            report['browser'] = chrome.version
            report['pinnedV5ToonSha256'] = hashlib.sha256(legacy[case[2]]).hexdigest()
            report['pageErrors'] = errors
            prefix = Path('media') / case[0] / 'r2-v40/r6'
            report['trackFileSha256'] = {name: hashlib.sha256((PACK / prefix / name).read_bytes()).hexdigest()
                                         for name in ('track.source.json', 'track.helper.json', 'track.helper.bin')}
            pairs = []
            for key, value in report['results'].items():
                png = base64.b64decode(value.pop('png'))
                name = f'{case[0]}-f{case[1]}-af-pants-{key}.png'
                (OUT/name).write_bytes(png)
                value['localImage'] = {'file': name, 'sha256': hashlib.sha256(png).hexdigest()}
                with Image.open(OUT/name) as img:
                    pairs.append(img.convert('RGB'))
            diff = ImageChops.difference(*pairs)
            rw = Image.new('RGB', (1280,640))
            for i,a in enumerate(pairs): rw.paste(a,(i*640,0))
            pair = OUT/(f'{case[0]}-f{case[1]}-off-on.png')
            rw.save(pair)
            report['localOffOnPair'] = {'file': pair.name, 'sha256': hashlib.sha256(pair.read_bytes()).hexdigest()}
            raw = diff.tobytes()
            max_deltas = [max(raw[i:i+3]) for i in range(0,len(raw),3)]
            report['changedPixels'] = sum(p>0 for p in max_deltas)
            report['changedPixelsAbove4Channels'] = sum(p>4 for p in max_deltas)
            report['maxChannelDifference'] = max(max_deltas)
            report['differenceBox'] = diff.getbbox()
            all_results.append(report)
            print(case[0], report['sameCamera'], report['sameBones'], report['shaderErrors'], report['changedPixels'],
                  report['changedPixelsAbove4Channels'], report['maxChannelDifference'], report['r7']['s'], flush=True)
        chrome.close()
finally:
    server.shutdown()
    server.server_close()

passed = all(not (row['shaderErrors'] or row['pageErrors'] or not row['sameCamera'] or not row['sameBones'] or
                  any(result['glError'] or not result['drawCalls'] for result in row['results'].values()))
             for row in all_results)
evidence = dict(format='posehub.v5-r6-shader-smoke/1', passed=passed, resolution=[640,640],
                scope='Static isolated V5 shader probes on paired poses from the package. No original scene or props.',
                localSequenceFrames=9, screenDifferenceThreshold=4,
                packageManifestSha256=hashlib.sha256((PACK/'manifest.json').read_bytes()).hexdigest(),
                cases=all_results)
(OUT/'v5-shader-smoke.json').write_text(json.dumps(evidence,indent=2)+'\n',encoding='utf-8',newline='\n')
if not passed:
    raise SystemExit('R6 V5 shader render failed')
