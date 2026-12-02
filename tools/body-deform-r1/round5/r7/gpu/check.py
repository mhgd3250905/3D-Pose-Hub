"""Run the isolated WebGL2 kernel on desktop, or an already served page URL."""
import argparse
import json
import sys
from http.server import ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright

BASE = Path(__file__).resolve().parents[3]
sys.path.insert(0,str(BASE))
from serve import ReviewHandler


class Quiet(ReviewHandler):
    def log_message(self,*args):
        pass


def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('output',type=Path)
    parser.add_argument('--url')
    parser.add_argument('--smoke',action='store_true')
    args=parser.parse_args()
    with ThreadingHTTPServer(('127.0.0.1',0),Quiet) as server:
        Thread(target=server.serve_forever,daemon=True).start()
        url=args.url or f'http://127.0.0.1:{server.server_port}/round5/r7/gpu/index.html'
        with sync_playwright() as pw:
            browser=pw.chromium.launch(channel='chrome',headless=True)
            page=browser.new_page()
            page.on('console',lambda msg:print(msg.text,flush=True) if msg.type=='error' else None)
            page.on('pageerror',lambda err:print(err,flush=True))
            page.goto(url)
            page.wait_for_function('typeof window.measureR7 === "function"')
            result=page.evaluate('o=>window.measureR7(o)',{'warmup':1,'frames':[185,516]} if args.smoke else {})
            result['chrome']=browser.version
            browser.close()
        server.shutdown()
    args.output.write_text(json.dumps(result,indent=2)+'\n',encoding='utf8')
    print(result['renderer'],json.dumps(result['summary'],indent=2))


if __name__=='__main__':
    main()
