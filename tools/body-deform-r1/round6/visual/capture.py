"""Capture 17 poses on one real browser/GPU using the published R5 player."""
from argparse import ArgumentParser
import base64
import hashlib
import json
from http.server import ThreadingHTTPServer
from pathlib import Path
import sys
import subprocess
from threading import Thread
from urllib.parse import urlsplit
from playwright.sync_api import sync_playwright

ROOT=Path(__file__).resolve().parents[2]
sys.path.insert(0,str(ROOT))
from serve import ReviewHandler


def main():
    ap=ArgumentParser(description=__doc__)
    ap.add_argument('model',choices=['r5','r6'])
    ap.add_argument('--audit',type=Path,default=Path('F:/PoseHub-v3/audit/body-deform-round6'))
    args=ap.parse_args()
    target=args.audit/'visual'/args.model
    target.mkdir(parents=True,exist_ok=True)
    fixture=args.audit/'geometry/fixtures/original'
    neutral=target.parent/'neutral'
    subprocess.run(['node',str(Path(__file__).with_name('neutral.mjs')),str(neutral)],check=True)
    if not (fixture/'helpers.bin').exists():
        raise FileNotFoundError('Build the original static geometry fixture first')
    assets={}
    class Handler(ReviewHandler):
        def translate_path(self,path):
            clean=urlsplit(path).path
            if clean.startswith('/__r6fixture/'):
                return str(fixture/Path(clean).name)
            if clean.startswith('/__r6neutral/'):
                return str(neutral/Path(clean).name)
            return super().translate_path(path)
        def log_message(self,*args):
            pass
    with ThreadingHTTPServer(('127.0.0.1',0),Handler) as server:
        Thread(target=server.serve_forever,daemon=True).start()
        with sync_playwright() as pw:
            browser=pw.chromium.launch(channel='chrome',headless=True)
            page=browser.new_page(viewport={'width':910,'height':910},device_scale_factor=1)
            errors=[]
            page.on('pageerror',lambda err:errors.append(str(err)))
            page.on('response',lambda res:errors.append(f'{res.status} {res.url}') if res.status>=400 else None)
            page.on('console',lambda msg:errors.append(msg.text) if msg.type=='error' else None)
            page.goto(f'http://127.0.0.1:{server.server_port}/round6/visual/capture.html')
            details=page.evaluate("""async model => {
              const m=await import(new URL('./round6/visual/capture.mjs',document.baseURI));
              window.visualCapture=await m.openCapture(model);return {order:visualCapture.order,backend:visualCapture.backend};
            }""",args.model)
            rows={}
            for key in details['order']:
                shot=page.evaluate('id=>visualCapture.capture(id)',key)
                img=base64.b64decode(shot.pop('png').split(',',1)[1]);png=target/(key+'.png')
                png.write_bytes(img);shot['sha256']=hashlib.sha256(img).hexdigest()
                if not shot['hair']:raise ValueError('Missing spiky hair at '+key)
                rows[key]=shot
            for u in page.evaluate("performance.getEntriesByType('resource').map(r=>new URL(r.name).pathname)"):
                if u.startswith('/__r6fixture/'): path=fixture/Path(u).name
                elif u.startswith('/__r6neutral/'): path=neutral/Path(u).name
                elif u.startswith('/node_modules/'):path=ROOT.parents[1]/u.lstrip('/')
                else:path=ROOT/u.lstrip('/')
                if path.is_file():assets[u]=hashlib.sha256(path.read_bytes()).hexdigest()
            if errors:raise RuntimeError(errors)
            data={'variant':args.model,'backend':details['backend'],'chrome':browser.version,'width':900,'height':900,'shots':rows,'assets':assets}
            browser.close()
        server.shutdown()
    if args.model=='r6':
        previous=json.loads((target.parent/'r5/manifest.json').read_bytes())
        if set(rows)!=set(previous['shots']):raise ValueError('Sample inventory changed')
        for key,row in rows.items():
            if row['camera']!=previous['shots'][key]['camera']:raise ValueError('Camera changed at '+key)
    (target/'manifest.json').write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n',encoding='utf8',newline='\n')
    print(target,len(rows),details['backend'],flush=True)


if __name__=='__main__':
    main()
