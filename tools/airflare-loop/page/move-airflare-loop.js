// AF 循环样片渲染页 airflare-loop-sample-r1（只给 breaking-airflare 循环样片用）= r2-v34 AF 页 tools/airflare-r2-v34/page/move-airflare.js 原样 + 下面 1 段 AF-LOOP 块（tools/airflare-loop/page/make_page.py 生成）；toon-r5 / 裆部两层 / 发型由渲染脚本的静态服务映射到 r2-v34 page/ 的同一文件。
/* V5 breaking move render page (copy of runtime/thomas.js; only change: ?anim=<url> picks the anim json, absolute runtime paths). Reproduces the Pose Studio v3r7 default entry + v3r8b wrist fix
 * (app.js load order: model → wristfix-r2 → toon-r6 (+ spiky hair) → fx.js) without the editor UI:
 *   ?hair=spiky (default entry), fx on (flame toe trails, stars, ground-contact ring, hard projected shadow), camera anim.cams.v0.
 * Pose per frame = anim.frames[f] exactly like app.js setBaseFrame/applyBase (whole-frame switch, no interpolation).
 * __T.frame(f, pass): pass 'body' = everything but the fx shadow on a transparent background; pass 'shadow' = the fx shadow only
 * (original opaque two-tone colours; tools/v5/thomas/merge-shadow.py turns it into a translucent shadow under the body). */
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from '/tools/v5/runtime/vendor/meshopt_decoder.module.js';
const QS = new URLSearchParams(location.search), SIZE = +(QS.get('size') || 1080);
const PARENT = {
  spineLower: 'pelvis', spineUpper: 'spineLower', torso: 'spineUpper', neck: 'torso', head: 'neck',
  leftScapula: 'torso', leftUpperArm: 'leftScapula', leftForearm: 'leftUpperArm', leftHand: 'leftForearm',
  rightScapula: 'torso', rightUpperArm: 'rightScapula', rightForearm: 'rightUpperArm', rightHand: 'rightForearm',
  leftThigh: 'pelvis', leftShin: 'leftThigh', leftPatella: 'leftShin', leftFoot: 'leftShin',
  rightThigh: 'pelvis', rightShin: 'rightThigh', rightPatella: 'rightShin', rightFoot: 'rightShin',
};
for (const sd of ['left', 'right']) for (let k = 1; k <= 8; k++) { PARENT[sd + 'ForearmTwist' + k] = sd + 'Forearm'; PARENT[sd + 'WristBend' + k] = sd + 'Forearm'; }
const JOINTS = ['pelvis', 'spineLower', 'spineUpper', 'torso', 'neck', 'head', 'leftScapula', 'leftUpperArm', 'leftForearm', 'leftHand', 'rightScapula', 'rightUpperArm', 'rightForearm', 'rightHand', 'leftThigh', 'leftShin', 'leftFoot', 'rightThigh', 'rightShin', 'rightFoot'];
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true, alpha: true });
renderer.setPixelRatio(1); renderer.setSize(SIZE, SIZE, false); renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.setClearColor(0x000000, 0);
document.body.appendChild(renderer.domElement);
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(35, 1, 0.05, 50);
// app.js scene (lights only matter for non-toon materials; grid/floor are replaced/removed by toon and hidden below)
scene.add(new THREE.HemisphereLight(0xffffff, 0x8890a0, 1.6));
const sun = new THREE.DirectionalLight(0xffffff, 1.8); sun.position.set(2, 4, 3); scene.add(sun);
const rim = new THREE.DirectionalLight(0xffffff, 0.6); rim.position.set(-3, 2, -3); scene.add(rim);
const grid = new THREE.GridHelper(4, 20, 0x8a93a3, 0xc3c8d2); scene.add(grid);
const floor = new THREE.Mesh(new THREE.CircleGeometry(2, 48).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xdfe3ea, transparent: true, opacity: .5 }));
floor.position.y = -0.001; scene.add(floor);
const anim = await (await fetch(QS.get('anim') || '/tools/v5/runtime/anim/flare-arm8legs-v3r3.json')).json();
// >>> AF-R2V34 body-model — 定稿身体 = 预览 model/coach-v3r3.glb（SHA ce9b7f1f…，原字节拷在 page/model/），不是 r2-v30/v33 的 coach-v3r3-wristfix.glb
const gltf = await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync('/tools/airflare-r2-v34/page/model/coach-v3r3.glb');
// <<< AF-R2V34
const root = gltf.scene; scene.add(root); root.updateMatrixWorld(true);
const bones = {}, skinned = [];
root.traverse(o => { if (o.isBone) bones[o.name] = o; if (o.isSkinnedMesh) { skinned.push(o); o.frustumCulled = false; } });
for (const [c, p] of Object.entries(PARENT)) if (bones[c] && bones[p]) bones[p].attach(bones[c]);
// >>> AF-R2V34 crotchfix-pants — = 预览 app.js L129：toon 换材质之前按 glb 材质名 pants 取裤子网格（同 r2-v33）
const AF_PANTS = skinned.find(o => o.material && o.material.name === 'pants');
// <<< AF-R2V34
root.updateMatrixWorld(true);
for (const b of Object.values(bones)) b.quaternion.identity();
// >>> AF-R2V34 no-wristfix — 预览 app.js 不加载 wristfix（coach-v3r3 没有 ForearmTwist / WristBend 辅助骨）；留一个空壳让 __T.pose / info 照常
const wf = { sides: [], update() {}, stats: { theta: {} }, off: 'no wristfix (= af-crotch-preview app.js; coach-v3r3 has no helper bones)' };
// <<< AF-R2V34
// >>> AF-R2V34 toon-r5 — 预览 ?model=v3r3&skin=toon 用 toon-r5.js（SHA 49e49946…，原字节拷在 page/）；toon-r5 按页面相对路径读 ./model/hair-v3r5.glb（= 仓库 tools/v5/runtime/model/hair-v3r5.glb，SHA 4ddb1edf…，渲染脚本的静态服务映射过去）
const { applyToon } = await import('./toon-r5.js');
// <<< AF-R2V34
const toon = applyToon({ scene, root, bones, skinned, grid, floor, renderer, camera });
if (toon.hairReady) await toon.hairReady;
// >>> AF-R2V34 crotchfix-layers — = 预览 app.js L147–150：toon → r7 crotchfix.js（?cf=0 关）→ crotchfix-v3.1（?cf2=0 关）→ fx.js；参数全默认（同 r2-v33）
window.__AFCF = { pants: !!AF_PANTS, r7: null, v31: null, err: [] };
if (AF_PANTS && QS.get('cf') !== '0') { try { const { applyCrotchFix } = await import('./crotchfix.js'); window.__AFCF.r7 = applyCrotchFix({ scene, mesh: AF_PANTS }); } catch (e) { window.__AFCF.err.push('r7: ' + e); } }
if (AF_PANTS && QS.get('cf2') !== '0') { try { const { applyCrotchFixV31, CROTCHFIX_V31_VERSION } = await import('./crotchfix-v31.js'); window.__AFCF.v31 = applyCrotchFixV31({ scene, mesh: AF_PANTS }); window.__AFCF.v31version = CROTCHFIX_V31_VERSION; } catch (e) { window.__AFCF.err.push('v31: ' + e); } }
// <<< AF-R2V34
let cur = null;
// >>> AF-LOOP fx-duration — ?fxref=<r9f 帧数 661>：拖尾 / 撑地圈时长按 r9f 全长算（= r2-v34 成片），不随循环轨道变短；只改本页内 fx.js 模块的 FX_PARAMS 对象，fx.js 文件不改
if (QS.get('fx') !== '0' && +QS.get('fxref') > 0) { const m = await import('/tools/v5/runtime/fx.js'); m.FX_PARAMS.refTurn = m.FX_PARAMS.refTurn * anim.count / +QS.get('fxref'); window.__AFLOOP = { fxref: +QS.get('fxref'), refTurn: m.FX_PARAMS.refTurn }; } else window.__AFLOOP = { fxref: 0 };
// <<< AF-LOOP
// >>> AF-R2V34 fx-switch — 成片 fx 照开（= 预览默认）；阶段封面 / 首启人物图带 ?fx=0（= 预览 ?fx=0；Flare 角度封面 / 首启图都是只有人物、没有火焰拖尾 / 星点 / 撑地圈 / 投影）
const FX_ON = QS.get('fx') !== '0';
const fx = FX_ON ? (await import('/tools/v5/runtime/fx.js')).applyFx({ scene, root, bones, skinned, renderer, anim, getFrame: () => cur, getFrames: () => anim.frames, jointIds: JOINTS }) : { casters: 0, params: null, off: true };
// <<< AF-R2V34
// transparent output: no page background, no floor disc
scene.background = null; floor.visible = false;
const shadowGroup = scene.getObjectByName('v3r7-fx-shadow');
shadowGroup?.traverse(o => o.layers.set(1));   // shadow pass = camera layer 1 only; body pass = layer 0 (everything else)
// camera = app setCam(anim.cams.v0) on a square canvas
const c0 = anim.cams.v0; camera.position.fromArray(c0.p); camera.fov = c0.f; camera.aspect = 1; camera.updateProjectionMatrix(); camera.lookAt(new THREE.Vector3().fromArray(c0.t));
// ?vx=&vy=&vw= : image window in px of the app-equivalent SIZE x SIZE view (same camera position/fov/perspective, only the window
// moves and widens, i.e. a crop of a wider render). anim.cams.v0 frames the turn off-centre and the far shadow tip reaches x≈1154
// of 1080 (frames ~28-47): render-thomas.mjs passes a window around the measured extent (x 54..1154, y 230..1050) so nothing clips.
const VX = +(QS.get('vx') || 0), VY = +(QS.get('vy') || 0), VW = +(QS.get('vw') || SIZE);
if (VX || VY || VW !== SIZE) camera.setViewOffset(SIZE, SIZE, VX, VY, VW, VW);
function setFrame(f) {
  const fr = anim.frames[f];
  for (const j of JOINTS) bones[j].quaternion.fromArray(fr.q[j] || [0, 0, 0, 1]).normalize();
  bones.pelvis.position.fromArray(fr.p); cur = f; root.updateMatrixWorld(true);
}
const BG_L = new THREE.Color(QS.get('bgL') || '#f3f2ef'), BG_D = new THREE.Color(QS.get('bgD') || '#101013');   // = profile-v5 themes
let primed = null;
const wp = n => bones[n].getWorldPosition(new THREE.Vector3());
window.__T = {
  ready: true, renderer, camera, size: SIZE, count: anim.count, fps: anim.fps, info: { hair: toon.hair, outlines: toon.outlines, fx: { casters: fx.casters, params: fx.params }, wrist: wf && wf.sides, shadow: !!shadowGroup },
  // pass 'bodyL' / 'bodyD': body+fx over the opaque light / dark theme colour (BG_L / BG_D). The fx glow is premultiplied-additive
  // (rgb > alpha), which a transparent canvas clamps on readback (trails/stars came out ~half as strong as in Pose Studio);
  // merge-shadow.py pulls a straight-alpha matte from the two opaque renders instead.
  frame(f, pass = 'body') {
    setFrame(f);
    // fx.js moves the ground-ring meshes in scene.onBeforeRender, i.e. after three's updateMatrixWorld, so a render shows the ring
    // where the previous render put it (one frame late; invisible live in the app, but here it broke the loop seam and made the
    // light/dark passes disagree). Prime once per new frame with a throw-away render so every pass of frame f is exact.
    if (primed !== f) { renderer.render(scene, camera); primed = f; }
    camera.layers.set(pass === 'shadow' ? 1 : 0);
    scene.background = pass === 'bodyL' ? BG_L : pass === 'bodyD' ? BG_D : null;
    renderer.render(scene, camera);
    scene.background = null; camera.layers.set(0);
    return renderer.domElement.toDataURL('image/png');
  },
  pose(f) { setFrame(f); wf.update(); const q = {}; for (const j of JOINTS) q[j] = bones[j].quaternion.toArray(); return { q, p: bones.pelvis.position.toArray(), theta: { ...wf.stats.theta }, spread: wp('leftFoot').distanceTo(wp('rightFoot')) }; },
};
