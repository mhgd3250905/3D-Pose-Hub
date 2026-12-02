// Video clip library r3 (2026-12-01): copy of tools/vid-library-r2/breaking/move-vid-kp.js (unchanged file) + THREE read-only methods used
// only by the r3 authoring / self-check tools (tools/vid-library-r3/probe-move.mjs); rendering and __T.kp are byte-for-byte the r2 page:
//   __T.rest()      bone parents, local rest offsets (after the same re-parenting), root world matrix -> python FK in author-thomas.py
//   __T.probe(f)    per anim frame: world origins of the V5 joints, and the lowest skinned vertex y per region (hands / feet / rest of body)
//   __T.regions()   vertex count per region (region = bone with the largest skin weight)
//   __T.footPts(f)  foot-region vertices (every 7th) in their foot bone's local frame at anim frame f (rigid sole model for author-thomas.py)
// Video clip library r2 (2026-12-01): copy of tools/vid-library-r1/breaking/move-vid.js (unchanged file) + ONE method __T.kp(f, bones):
// the V5 bones' world origins at anim frame f projected through the same camera (+ view window) to px of the SIZE canvas. Used only by
// tools/vid-library-r2/keypoints-move.mjs (no rendering). Everything else is byte-for-byte the r1 page.
/* Video clip library r1 (2026-12-01, tools/vid-library-r1): copy of tools/v5/breaking/move.js (that file is untouched) with three
 * opt-in URL options, used only by tools/vid-library-r1/breaking/render-vid-move.mjs:
 *   ?cam=px,py,pz,tx,ty,tz,fov   camera position / target / fov instead of anim.cams.v0 (cam=v0 or absent = v0 exactly as move.js)
 *   ?fxgroup=0                   hide the fx group (flame toe trails, stars, ground-contact rings) after fx.js updates it every
 *                                render; the fx hard ground shadow (its own group) stays. Absent = fx exactly as move.js.
 *   ?hair=none|spiky|...         read by toon-r6.js itself (move.js passes it through too).
 * Everything else (model, wrist fix, toon, shadow, passes, window) is byte-for-byte move.js. Original header follows. */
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
const gltf = await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync('/tools/v5/runtime/model/coach-v3r3-wristfix.glb');
const root = gltf.scene; scene.add(root); root.updateMatrixWorld(true);
const bones = {}, skinned = [];
root.traverse(o => { if (o.isBone) bones[o.name] = o; if (o.isSkinnedMesh) { skinned.push(o); o.frustumCulled = false; } });
for (const [c, p] of Object.entries(PARENT)) if (bones[c] && bones[p]) bones[p].attach(bones[c]);
root.updateMatrixWorld(true);
for (const b of Object.values(bones)) b.quaternion.identity();
const { installWristFix } = await import('/tools/v5/runtime/wristfix-r2.js'); const wf = installWristFix({ bones, renderer });
const { applyToon } = await import('/tools/v5/runtime/toon-r6.js');
const toon = applyToon({ scene, root, bones, skinned, grid, floor, renderer, camera });
if (toon.hairReady) await toon.hairReady;
let cur = null;
const { applyFx } = await import('/tools/v5/runtime/fx.js');
const fx = applyFx({ scene, root, bones, skinned, renderer, anim, getFrame: () => cur, getFrames: () => anim.frames, jointIds: JOINTS });
// transparent output: no page background, no floor disc
scene.background = null; floor.visible = false;
const shadowGroup = scene.getObjectByName('v3r7-fx-shadow');
shadowGroup?.traverse(o => o.layers.set(1));
// vid r1: ?fxgroup=0 hides trails / stars / rings (fx.js sets group.visible = true in its onBeforeRender; this wrapper runs after it)
if (QS.get('fxgroup') === '0') { const g = scene.getObjectByName('v3r7-fx3'), prevBR = scene.onBeforeRender;
  scene.onBeforeRender = (...a) => { prevBR && prevBR.apply(scene, a); if (g) g.visible = false; }; }   // shadow pass = camera layer 1 only; body pass = layer 0 (everything else)
// camera = app setCam(anim.cams.v0) on a square canvas
const CAMQ = QS.get('cam'), CAMV = CAMQ && CAMQ !== 'v0' ? CAMQ.split(',').map(Number) : null;
if (CAMV && (CAMV.length !== 7 || CAMV.some(x => !Number.isFinite(x)))) throw Error('bad ?cam=px,py,pz,tx,ty,tz,fov');
const c0 = CAMV ? { p: CAMV.slice(0, 3), t: CAMV.slice(3, 6), f: CAMV[6] } : anim.cams.v0; camera.position.fromArray(c0.p); camera.fov = c0.f; camera.aspect = 1; camera.updateProjectionMatrix(); camera.lookAt(new THREE.Vector3().fromArray(c0.t));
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
// r3: vertex regions for __T.probe (bone with the largest skin weight; hand / foot bones and their children by name)
const REG = skinned.map(m => { const si = m.geometry.attributes.skinIndex, sw = m.geometry.attributes.skinWeight, reg = [];
  for (let i = 0; i < si.count; i++) { let bi = 0, bw = -1; for (let c = 0; c < 4; c++) { const w = sw.getComponent(i, c); if (w > bw) { bw = w; bi = si.getComponent(i, c); } }
    const n = m.skeleton.bones[bi]?.name || '';
    reg.push(/^left(Hand|Thumb|Index|Middle|Ring|Pinky|Finger|WristBend)/.test(n) ? 'handL' : /^right(Hand|Thumb|Index|Middle|Ring|Pinky|Finger|WristBend)/.test(n) ? 'handR'
      : /^left(Foot|Toe)/.test(n) ? 'footL' : /^right(Foot|Toe)/.test(n) ? 'footR' : 'body'); }
  return { m, reg }; });
window.__T = {
  ready: true, renderer, camera, size: SIZE, count: anim.count, fps: anim.fps, info: { cam: c0, fxgroup: QS.get('fxgroup') !== '0', hair: toon.hair, outlines: toon.outlines, fx: { casters: fx.casters, params: fx.params }, wrist: wf && wf.sides, shadow: !!shadowGroup },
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
  kp(f, J) { setFrame(f); wf.update(); camera.updateMatrixWorld(); const o = {};
    for (const [k, b] of Object.entries(J)) { const v = wp(b), d = v.clone().applyMatrix4(camera.matrixWorldInverse), n = v.clone().project(camera);
      o[k] = [+((n.x + 1) / 2 * SIZE).toFixed(2), +((1 - n.y) / 2 * SIZE).toFixed(2), +(-d.z).toFixed(4)]; }
    return o; },
  pose(f) { setFrame(f); wf.update(); const q = {}; for (const j of JOINTS) q[j] = bones[j].quaternion.toArray(); return { q, p: bones.pelvis.position.toArray(), theta: { ...wf.stats.theta }, spread: wp('leftFoot').distanceTo(wp('rightFoot')) }; },
  rest() { const o = {}; for (const j of JOINTS) { const b = bones[j]; o[j] = { parent: PARENT[j] || null, pos: b.position.toArray() }; }
    root.updateMatrixWorld(true); return { bones: o, rootMatrix: root.matrixWorld.toArray(), pelvisParentMatrix: bones.pelvis.parent.matrixWorld.toArray() }; },
  regions() { return REG.map(r => r.reg.reduce((a, x) => { a[x] = (a[x] || 0) + 1; return a; }, {})); },
  footPts(f) { setFrame(f); wf.update(); root.updateMatrixWorld(true); const o = { footL: [], footR: [] }, v = new THREE.Vector3();
    const inv = { footL: bones.leftFoot.matrixWorld.clone().invert(), footR: bones.rightFoot.matrixWorld.clone().invert() };
    for (const { m, reg } of REG) { m.skeleton.update(); for (let i = 0; i < reg.length; i += 7) { if (!o[reg[i]]) continue; m.getVertexPosition(i, v); v.applyMatrix4(m.matrixWorld).applyMatrix4(inv[reg[i]]);
      o[reg[i]].push(v.toArray().map(x => +x.toFixed(5))); } }
    return o; },
  probe(f) { setFrame(f); wf.update(); root.updateMatrixWorld(true); const J = {}; for (const j of JOINTS) J[j] = wp(j).toArray();
    const minY = {}, minP = {}, v = new THREE.Vector3();
    for (const { m, reg } of REG) { m.skeleton.update(); for (let i = 0; i < reg.length; i++) { m.getVertexPosition(i, v); v.applyMatrix4(m.matrixWorld);
      if (minY[reg[i]] === undefined || v.y < minY[reg[i]]) { minY[reg[i]] = v.y; minP[reg[i]] = v.toArray(); } } }
    return { J, minY, minP }; },
};
