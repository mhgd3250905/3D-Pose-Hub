"""Build a temporary, offline AF-Vite scene from pinned Git blobs and test the package's optional installer."""
import argparse
from functools import partial
from hashlib import sha256
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
import io,json
from pathlib import Path
import shutil,subprocess,tarfile,tempfile
from threading import Thread
from urllib.parse import urlsplit
from playwright.sync_api import sync_playwright

QA=Path(__file__).resolve().parent
PACK=QA.parent
AF_REV='8835a6197a07ee4daceea259b6b15ef6b18438da'
def digest(data):return sha256(data).hexdigest()

def main():
    ap=argparse.ArgumentParser(description=__doc__)
    ap.add_argument('--af',type=Path,required=True,help='AF Git checkout with its locked app/scene/node_modules installed')
    ap.add_argument('--scratch',type=Path,required=True)
    ap.add_argument('--receipt',type=Path,required=True)
    args=ap.parse_args()
    args.scratch.mkdir(exist_ok=True,parents=True)
    scratch=Path(tempfile.mkdtemp(prefix='af-vite-',dir=args.scratch))
    def git(*arg):return subprocess.check_output(['git','-C',str(args.af),*arg])
    paths=['app/scene/src/v5','app/scene/vite.config.js','app/scene/package.json','app/scene/package-lock.json','app/scene/public/v5/hair-v3r5.glb']
    archive=git('archive','--format=tar',AF_REV,*paths)
    with tarfile.open(fileobj=io.BytesIO(archive)) as tar:tar.extractall(scratch,filter='data')
    scene=scratch/'app/scene';deps=scene/'node_modules'
    # The production offscreen material builder is private. Expose its exact body in the probe only.
    hub=git('show',AF_REV+':app/scene/src/training-hub-stage.js').decode('utf8').replace('\r\n','\n')
    helper=hub[hub.index('function captureMaterial(source) {'):hub.index('\nexport function createTrainingHub(')].rstrip()
    (scene/'probe-hub-material.mjs').write_text("import * as THREE from 'three';\nexport "+helper+'\n',encoding='utf8')
    shutil.copytree(args.af/'app/scene/node_modules',deps,ignore=shutil.ignore_patterns('.cache','.vite','.vite-temp'))
    locked=json.loads((scene/'package-lock.json').read_bytes())['packages']
    for name in ('three','vite'):
        version=json.loads((deps/name/'package.json').read_bytes())['version']
        if version!=locked['node_modules/'+name]['version']:raise ValueError('Unexpected '+name+' '+version)
    mod=scene/'src/v5/deformation-r6/runtime'
    for name in ['appearance','vendor']:shutil.copytree(PACK/'runtime'/name,mod/name)
    shutil.copy2(PACK/'runtime/resources.mjs',mod/'resources.mjs')
    d=json.loads((PACK/'af-r6-deformation.json').read_bytes());public=scene/'public/v5'
    aliases={'airflare-track.json':d['full']['source'],'airflare-loop-track.json':d['loop']['source']}
    roles={'model.glb':d['model'],'hair.glb':d['hair'],'outline.bin':d['outline'],
           'helper-track.json':d['full']['helperTrack'],'helpers.bin':d['full']['helperData'],
           'loop-helper-track.json':d['loop']['helperTrack'],'loop-helpers.bin':d['loop']['helperData'],
           'topology.json':d['topology']['map'],'topology.bin':d['topology']['data'],'solver.wasm':d['solver'],
           'surface.bin':d['appearance']['surface']}
    aliases.update({'af-deformation/'+alias:ref for alias,ref in roles.items()})
    for dest,ref in aliases.items():
        data=(PACK/ref['path']).read_bytes()
        if len(data)!=ref['bytes'] or digest(data)!=ref['sha256']:raise ValueError('Wrong descriptor binding: '+dest)
        target=public/dest;target.parent.mkdir(exist_ok=True);target.write_bytes(data)
    (scene/'index.html').write_text('<!doctype html><meta charset="utf-8"><link rel="icon" href="data:,"><script type="module" src="./probe.mjs"></script>',encoding='utf8')
    shutil.copyfile(QA/'af-host-sample.mjs',scene/'probe.mjs')
    build=subprocess.run(['node',str(deps/'vite/bin/vite.js'),'build'],cwd=scene,capture_output=True,text=True,encoding='utf8',errors='replace')
    if build.returncode:raise RuntimeError(build.stdout+build.stderr)
    dist=scene.parent/'assets/scene'
    class Handler(SimpleHTTPRequestHandler):
        def log_message(self,*args):pass
    with ThreadingHTTPServer(('127.0.0.1',0),partial(Handler,directory=dist)) as server:
        Thread(target=server.serve_forever,daemon=True).start()
        with sync_playwright() as pw:
            browser=pw.chromium.launch(channel='chrome',headless=True)
            page=browser.new_page();errors=[];requests=[]
            page.on('pageerror',lambda e:errors.append(str(e)))
            page.on('console',lambda m:errors.append(m.text) if m.type=='error' or 'deformation unavailable' in m.text else None)
            page.on('response',lambda res:requests.append([urlsplit(res.url).path,res.status]))
            page.goto(f'http://127.0.0.1:{server.server_port}/index.html')
            page.wait_for_function("typeof window.hostProof!=='undefined'",timeout=20000)
            report=page.evaluate('window.hostProof')
            if errors or any(s>=400 for _,s in requests):raise RuntimeError({'errors':errors,'responses':requests})
            report.update(chrome=browser.version,vite=locked['node_modules/vite']['version'],afCommit=AF_REV,
                packageDescriptorSha256=digest((PACK/'af-r6-deformation.json').read_bytes()),
                renderFixture=dict(fixedPose=True,fx=False,canvasOnly=True,flutter=False,device='desktop'),
                requests=sorted(requests),sceneBundle={p.name:digest(p.read_bytes()) for p in (dist/'assets').glob('*.js')},
                afSources={path:digest(git('show',AF_REV+':'+path)) for path in [
                    'app/scene/src/v5/renderer.js','app/scene/src/v5/toon-r5.js','app/scene/src/v5/deformation-r5/outline.js',
                    'app/scene/src/v5/deformation-r5/body.js','app/scene/src/v5/deformation-r5/v31.js','app/scene/src/v5/home-loop.js',
                    'app/scene/vite.config.js','app/scene/src/training-hub-stage.js','app/scene/public/v5/hair-v3r5.glb']},
                offscreenCaptureMaterialSourceSha256=digest(helper.encode()))
            browser.close()
        server.shutdown()
    args.receipt.parent.mkdir(exist_ok=True,parents=True)
    args.receipt.write_text(json.dumps(report,indent=2)+'\n',encoding='utf8',newline='\n')
    print(args.receipt,len(report['samples']),'AF source poses validated; scratch',scratch)
if __name__=='__main__':
    main()
