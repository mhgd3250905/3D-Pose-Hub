#!/usr/bin/env python3
"""vid-library r8: build tools/vid-library-r8/page/move-af-vid.{html,js} from the AF loop page (tools/airflare-loop/page/move-airflare-loop.*,
unchanged) = that page + header + 3 marked blocks (VID-R8 cam / fxgroup / kp). Same body, toon-r5, crotchfix r7 + v3.1, fx.js as the
published r2-v35 loop video. --check: the committed files are exactly what this script builds (and stripping the blocks gives the base back)."""
import sys, os
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..'))
BASE_JS = 'tools/airflare-loop/page/move-airflare-loop.js'
BASE_HTML = 'tools/airflare-loop/page/move-airflare-loop.html'
OUT_JS = 'tools/vid-library-r8/page/move-af-vid.js'
OUT_HTML = 'tools/vid-library-r8/page/move-af-vid.html'
HEAD = ('// VID-R8 视频素材库 r8 AF 循环渲染页 = tools/airflare-loop/page/move-airflare-loop.js（原文件不改）+ 3 段 VID-R8 块（tools/vid-library-r8/page/make_page.py 生成）：\n'
        '//   ?cam=px,py,pz,tx,ty,tz,fov 换机位（缺省 / v0 = anim.cams.v0，同原页）；?fxgroup=0 只关火焰拖尾/星点/撑地圈（硬投影保留，同 r1 托马斯 move-vid.js）；\n'
        '//   __T.kp(f, J)：骨骼原点 + 脚尖（皮肤顶点）+ 骨盆的世界坐标（米）与经同一相机 / 窗口投影的 SIZE 像素坐标。其余逐字节 = 原页。')
CAM_OLD = 'const c0 = anim.cams.v0; camera.position.fromArray(c0.p); camera.fov = c0.f; camera.aspect = 1; camera.updateProjectionMatrix(); camera.lookAt(new THREE.Vector3().fromArray(c0.t));'
CAM_NEW = ('// >>> VID-R8 cam\n'
           "const CAMQ = QS.get('cam'), CAMV = CAMQ && CAMQ !== 'v0' ? CAMQ.split(',').map(Number) : null;\n"
           "if (CAMV && (CAMV.length !== 7 || CAMV.some(x => !Number.isFinite(x)))) throw Error('bad ?cam=px,py,pz,tx,ty,tz,fov');\n"
           'const c0 = CAMV ? { p: CAMV.slice(0, 3), t: CAMV.slice(3, 6), f: CAMV[6] } : anim.cams.v0; camera.position.fromArray(c0.p); camera.fov = c0.f; camera.aspect = 1; camera.updateProjectionMatrix(); camera.lookAt(new THREE.Vector3().fromArray(c0.t));\n'
           '// <<< VID-R8')
FXG_AFTER = "shadowGroup?.traverse(o => o.layers.set(1));   // shadow pass = camera layer 1 only; body pass = layer 0 (everything else)"
FXG = ('// >>> VID-R8 fxgroup — ?fxgroup=0 关拖尾/星点/撑地圈（fx.js 每次渲染前把 group.visible 设回 true，这里包在它后面）；硬投影组不动\n'
       "if (QS.get('fxgroup') === '0') { const g = scene.getObjectByName('v3r7-fx3'), prevBR = scene.onBeforeRender;\n"
       '  scene.onBeforeRender = (...a) => { prevBR && prevBR.apply(scene, a); if (g) g.visible = false; }; }\n'
       '// <<< VID-R8')
KP = r'''// >>> VID-R8 kp — 关键点：toeL/toeR = 脚部蒙皮里离踝（foot 骨原点）最远的顶点（绑定姿态选一次，逐帧按蒙皮求实际位置，= 画面里那只鞋尖）
const TOE = {};
for (const sd of ['left', 'right']) { const fb = bones[sd + 'Foot']; let best = null;
  for (const m of skinned) { const si = m.geometry.attributes.skinIndex, sw = m.geometry.attributes.skinWeight; if (!si || !sw) continue;
    const bi = m.skeleton.bones.indexOf(fb); if (bi < 0) continue; m.skeleton.update(); const v = new THREE.Vector3(), a = fb.getWorldPosition(new THREE.Vector3());
    for (let i = 0; i < si.count; i++) { let w = 0; for (let c = 0; c < 4; c++) if (si.getComponent(i, c) === bi) w += sw.getComponent(i, c);
      if (w < 0.95) continue; m.getVertexPosition(i, v); m.localToWorld(v); const d = v.distanceTo(a); if (!best || d > best.d) best = { m, i, d, name: m.name }; } }
  TOE[sd] = best; }
window.__VIDR8 = { toe: Object.fromEntries(Object.entries(TOE).map(([k, b]) => [k, b && { mesh: b.name, vertex: b.i, restDistM: +b.d.toFixed(4) }])), cam: c0 };
function kpWorld(J) { const o = {}, v = new THREE.Vector3();
  for (const [k, b] of Object.entries(J)) {
    if (b === 'toe:left' || b === 'toe:right') { const t = TOE[b.slice(4)]; t.m.skeleton.update(); t.m.getVertexPosition(t.i, v); t.m.localToWorld(v); o[k] = v.clone(); }
    else o[k] = bones[b].getWorldPosition(new THREE.Vector3()); }
  return o; }
// <<< VID-R8'''
KP_METHOD_AFTER = "  pose(f) { setFrame(f); wf.update();"
KP_METHOD = ('  // >>> VID-R8 kp(f, J)：{name: [x_px, y_px, camDepth_m, wx, wy, wz]}，像素 = SIZE 画布（含 ?vx/vy/vw 窗口），世界坐标 = three 世界（米，y 向上）\n'
             '  kp(f, J) { setFrame(f); wf.update(); camera.updateMatrixWorld(); const W = kpWorld(J), o = {};\n'
             '    for (const [k, w] of Object.entries(W)) { const d = w.clone().applyMatrix4(camera.matrixWorldInverse), n = w.clone().project(camera);\n'
             '      o[k] = [+((n.x + 1) / 2 * SIZE).toFixed(3), +((1 - n.y) / 2 * SIZE).toFixed(3), +(-d.z).toFixed(5), +w.x.toFixed(5), +w.y.toFixed(5), +w.z.toFixed(5)]; }\n'
             '    return o; },\n'
             '  // <<< VID-R8')
INFO_OLD = "info: { hair: toon.hair,"
INFO_NEW = "info: { cam: c0, fxgroup: QS.get('fxgroup') !== '0', vidr8: window.__VIDR8, hair: toon.hair,"


def build():
    js = open(os.path.join(ROOT, BASE_JS), encoding='utf-8').read().replace('\r\n', '\n')
    for old in (CAM_OLD, FXG_AFTER, KP_METHOD_AFTER, INFO_OLD):
        assert js.count(old) == 1, old
    js = js.replace(CAM_OLD, CAM_NEW).replace(FXG_AFTER, FXG_AFTER + '\n' + FXG)
    js = js.replace('let primed = null;', 'let primed = null;\n' + KP)
    js = js.replace(KP_METHOD_AFTER, KP_METHOD + '\n' + KP_METHOD_AFTER).replace(INFO_OLD, INFO_NEW)
    html = open(os.path.join(ROOT, BASE_HTML), encoding='utf-8').read().replace('\r\n', '\n')
    assert html.count('src="./move-airflare-loop.js"') == 1
    return HEAD + '\n' + js, html.replace('src="./move-airflare-loop.js"', 'src="./move-af-vid.js"')


if __name__ == '__main__':
    js, html = build()
    if '--check' in sys.argv:
        ok = open(os.path.join(ROOT, OUT_JS), encoding='utf-8').read().replace('\r\n', '\n') == js and \
             open(os.path.join(ROOT, OUT_HTML), encoding='utf-8').read().replace('\r\n', '\n') == html
        print('ok' if ok else 'MISMATCH'); sys.exit(0 if ok else 1)
    open(os.path.join(ROOT, OUT_JS), 'w', encoding='utf-8', newline='\n').write(js)
    open(os.path.join(ROOT, OUT_HTML), 'w', encoding='utf-8', newline='\n').write(html)
    print('wrote', OUT_JS, OUT_HTML)
