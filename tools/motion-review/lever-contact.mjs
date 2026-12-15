// Run in the checkout: node tools/motion-review/lever-contact.mjs dense.json [0,120]
// Replays V5 measured transforms on the patched body, without rendering.
// Pair counts are distinct triangle crossings, NOT depth or area.
// For the thigh test use triangles with three thigh-dominant vertices.
// Report mixed boundary triangles separately. The same shorts object
// includes pelvis, thighs and shins. Its fold tests do not test a shirt.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
import { createHash } from 'node:crypto';
const url = file => pathToFileURL(path.resolve(file));
const local = createRequire(url('tools/motion-review/validate.py'));
const { Vector3, Quaternion, Ray } = local('three');
const { GLTFLoader } = await import(url(local.resolve('three/addons/loaders/GLTFLoader.js')));
const { MeshoptDecoder } = await import(url(local.resolve('three/addons/libs/meshopt_decoder.module.js')));
const { loadCrotchFix, resolveCrotchFix } = await import(url('tools/v5/crotchfix-default.mjs'));
const { applyCrotchFixV5 } = await import(url('tools/v5/runtime/crotchfix-v5-r1.js'));
globalThis.self = globalThis;
const [file, subset] = process.argv.slice(2);
const data = fs.readFileSync(file);
const { id, mode, frames, spec, recipe, props } = JSON.parse(data);
const parallel = id === 'abs-C';
const supported = parallel
  ? props[0].type === 'dipBars' && props[0].height === 1.15 && props[0].r === .016 && props[0].gap === .5
  : id === 'h-tuck-front-lever' && props[0].type === 'pullupBar' && props[0].height === 2.15;
if (mode !== 'v5' || !frames.length || !supported) throw Error('Expected V5 lever or supported knee raise');
const include = parallel ? /^CoachV3r3_[234678]$/ : /^CoachV3r3_[23]$/;
const margin = parallel ? 'innerPostMarginMm' : 'legBarMm';
const body = fs.readFileSync('tools/v5/runtime/model/coach-v3r3-wristfix.glb');
const { scene: root } = await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
  .parseAsync(body.buffer.slice(body.byteOffset, body.byteOffset + body.byteLength), '');
root.updateMatrixWorld(true);
const fix = resolveCrotchFix({ id, recipe: JSON.parse(fs.readFileSync(recipe)), source: (await import(url(spec))).default });
if (fix.version) applyCrotchFixV5({root, patch: loadCrotchFix(fix.version).patch});
const bones = {}, points = [], faces = { shirt: [], thighs: [], hips: [], shins: [], mixed: [] };
root.traverse(mesh => {
  if (mesh.isBone) bones[mesh.name] = mesh;
  if (!mesh.isSkinnedMesh || !include.test(mesh.name)) return;
  const shirt = mesh.name.endsWith('_2');
  const { attributes: { skinIndex: si, skinWeight: sw }, index } = mesh.geometry;
  const vertices = Array.from({ length: si.count }, (_, i) => {
    let best = 0;
    for (let a = 1; a < 4; a++) if (sw.getComponent(i, a) > sw.getComponent(i, best)) best = a;
    const name = mesh.skeleton.bones[si.getComponent(i, best)].name;
    const leg = /Thigh|Shin/.test(name) || (parallel && /Foot/.test(name));
    const item = { mesh, i, name, leg, p: new Vector3() };
    points.push(item);
    return item;
  });
  for (let i = 0; i < index.count; i += 3) {
    const v = [vertices[index.array[i]], vertices[index.array[i+1]], vertices[index.array[i+2]]];
    const thigh = v.filter(u=>/Thigh/.test(u.name)).length;
    const group = shirt ? 'shirt' : thigh === 3 ? 'thighs' : thigh ? 'mixed'
      : v.every(u => /pelvis|spineLower/.test(u.name)) ? 'hips' : v.every(u => /Shin/.test(u.name)) ? 'shins' : null;
    if (group) faces[group].push(v.map(u=>u.p));
  }
});
if (Object.values(faces).some(v => !v.length)) throw Error('Missing labelled triangles');
const p = new Vector3(), d = new Vector3(), one = new Vector3(1,1,1), q = new Quaternion(), ray = new Ray();
const span = ([a,b,c], k) => [Math.floor(Math.min(a[k],b[k],c[k])*40),Math.floor(Math.max(a[k],b[k],c[k])*40)];
function cells(face, cb) {
  const [x,X] = span(face,'x'), [y,Y] = span(face,'y'), [z,Z] = span(face,'z');
  for (let i=x; i<=X; i++) for (let j=y; j<=Y; j++) for (let k=z; k<=Z; k++) cb((i*256+j)*256+k);
}
function cuts(a,b) {
  for (let i=0; i<3; i++) {
    const u = a[i], v = a[(i+1)%3], len2 = u.distanceToSquared(v);
    if (len2 < 1e-14) continue;
    ray.set(u,d.subVectors(v,u).normalize());
    if (ray.intersectTriangle(b[0],b[1],b[2],false,p) && p.distanceToSquared(u)>1e-14 &&
        p.distanceToSquared(v)>1e-14 && p.distanceToSquared(u)<len2) return true;
  }
  return false;
}
function replay(f) {
  for (const [name,r] of Object.entries(f.Q)) bones[name].matrixWorld.compose(p.fromArray(f.J[name]),q.fromArray(r).normalize(),one);
  let bar = Infinity;
  for (const { mesh, i, p, leg } of points) {
    mesh.getVertexPosition(i,p).applyMatrix4(mesh.matrixWorld);
    if (leg) bar = Math.min(bar,parallel ? props[0].gap/2 - .025 - Math.abs(p.x)
      : Math.hypot(p.y-props[0].height,p.z-props[0].at[2])-props[0].r);
  }
  const bins = new Map(), seen = new Map();
  for (const triangle of faces.thighs.concat(faces.mixed)) cells(triangle,i=>{
    if (!bins.has(i)) bins.set(i,[]);
    bins.get(i).push(triangle);
  });
  const mixed = new Set(faces.mixed);
  const out = { shirt: 0, shirtMixed: 0, hipFold: 0, kneeFold: 0, [margin]: +(bar*1000).toFixed(3) };
  for (const [name, label] of [['shirt','shirt'],['hips','hipFold'],['shins','kneeFold']]) {
    for (const face of faces[name]) cells(face,i=>{
      if (!bins.has(i)) return;
      for (const other of bins.get(i)) {
        if (seen.get(other) === face) continue;
        seen.set(other,face);
        if (mixed.has(other) && name !== 'shirt') continue;
        if (cuts(face,other) || cuts(other,face)) out[mixed.has(other) ? 'shirtMixed' : label]++;
      }
    });
  }
  return out;
}
const memo = new Map();
const rows = (subset ? subset.split(',').map(Number) : frames.map(f=>f.f)).map(i=>{
  const f = frames[i], key = JSON.stringify([f.J,f.Q]);
  if (!memo.has(key)) memo.set(key,replay(f));
  return { f:i, ...memo.get(key) };
});
console.log(JSON.stringify({ source:createHash('sha256').update(data).digest('hex'), spec, fix, frames: rows.length, distinct: memo.size,
  shirtHitFrames: rows.filter(r=>r.shirt).length, mixedHitFrames: rows.filter(r=>r.shirtMixed).length,
  [margin]: Math.min(...rows.map(r=>r[margin])), samples: subset ? rows : rows.filter(r=>(parallel ? [0,42,72] : [0,60,120]).includes(r.f)) },null,2));
