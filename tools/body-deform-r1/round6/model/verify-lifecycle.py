"""Check install, remove and reinstall against real R5/R6 framebuffers on one actor."""
import argparse
import json
import sys
from http.server import ThreadingHTTPServer
from pathlib import Path
from threading import Thread

from playwright.sync_api import sync_playwright

sys.path.insert(0, str(Path(__file__).resolve().parents[2]))
from serve import ReviewHandler


class QuietHandler(ReviewHandler):
    def log_message(self, *_):
        pass


PROBE = """async () => {
  const T = await import('three');
  const sdk = await import('/af-dev-r5-r1/runtime/index.mjs');
  const {installR6} = await import('/round6/runtime/candidate-r6.mjs');
  const renderer = new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
  renderer.setSize(600,600,false);
  const gl = renderer.getContext();
  const backend = gl.getExtension('WEBGL_debug_renderer_info');
  const scene = new T.Scene();
  scene.background = new T.Color('#f4efe6');
  const root = await sdk.loadAFModel();
  scene.add(root);
  const rig = sdk.prepareRig(root);
  const appearance = await sdk.installToon({rig});
  const player = await sdk.createAFPlayback({rig,renderer});
  const v = player.track.cams.v0, camera = new T.PerspectiveCamera(v.f,1,.02,50);
  camera.position.fromArray(v.p);
  camera.lookAt(new T.Vector3().fromArray(v.t));
  camera.updateMatrixWorld(true);
  const meshes = [];
  root.traverse(o=>{if(o.isMesh)meshes.push(o);});
  const original = meshes.map(o=>[o.material,o.material.uniforms,o.visible,Object.entries(o.geometry.attributes)]);
  async function capture() {
    renderer.render(scene,camera);
    const bytes = new Uint8Array(600*600*4);
    gl.readPixels(0,0,600,600,gl.RGBA,gl.UNSIGNED_BYTE,bytes);
    const signature = await crypto.subtle.digest('SHA-256',bytes);
    return {rgbaSha256:Array.from(new Uint8Array(signature),x=>x.toString(16).padStart(2,'0')).join(''),
      draws:renderer.info.render.calls,triangles:renderer.info.render.triangles};
  }
  const results=[];
  for (const frame of [178,426]) {
    player.setFrame(frame);
    const baseline = await capture();
    const active = await installR6(player,renderer);
    let rejected = false;
    try { await installR6(player,renderer); } catch { rejected=true; }
    const styled = await capture();
    active.dispose();
    active.dispose();
    const restored = await capture();
    const identicalState = meshes.every((o,i)=>{
      const [material,uniforms,visible,attrs]=original[i];
      return o.material===material && o.material.uniforms===uniforms && o.visible===visible &&
        Object.keys(o.geometry.attributes).length===attrs.length && attrs.every(([k,a])=>o.geometry.getAttribute(k)===a);
    });
    if (styled.rgbaSha256===baseline.rgbaSha256 || restored.rgbaSha256!==baseline.rgbaSha256 ||
      !rejected || !identicalState) throw Error('R6 lifecycle mismatch at '+frame);
    results.push({frame,baseline,styled,restored,duplicateRejected:rejected,identicalState});
  }
  const gpu=backend?gl.getParameter(backend.UNMASKED_RENDERER_WEBGL):null;
  player.dispose();
  appearance.dispose();
  renderer.dispose();
  return {gpu,three:T.REVISION,pixelFormat:'600x600 RGBA8',results};
}"""


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--out', type=Path)
    args = parser.parse_args()
    with ThreadingHTTPServer(('127.0.0.1',0), QuietHandler) as server:
        Thread(target=server.serve_forever,daemon=True).start()
        with sync_playwright() as pw:
            browser = pw.chromium.launch(channel='chrome',headless=True)
            page = browser.new_page()
            errors = []
            page.on('pageerror', lambda error: errors.append(str(error)))
            page.on('console', lambda msg: errors.append(msg.text) if msg.type=='error' else None)
            page.goto(f'http://127.0.0.1:{server.server_port}/round6/visual/capture.html')
            result = page.evaluate(PROBE)
            browser.close()
            if errors:
                raise RuntimeError(errors)
        server.shutdown()
    data = json.dumps(result, ensure_ascii=False, indent=2)+'\n'
    if args.out:
        args.out.write_text(data, encoding='utf-8')
    print(data)


if __name__ == '__main__':
    main()

