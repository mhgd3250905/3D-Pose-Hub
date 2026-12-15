// Measure hand, wrist and arm clearances to the sloped office-chair
// backrest from drill-anim/page/props.js, in millimetres.
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {Vector3} from 'three';
import {setup} from './surface.mjs';

const [file, output] = process.argv.slice(2);
const bytes = fs.readFileSync(file);
const data = JSON.parse(bytes);
assert(data.mode === 'v6' && data.dense && data.frames.length === data.N + 1);
assert.equal(data.props.length, 1);
const [chair] = data.props;
assert(chair.type === 'officeChair' && chair.yaw === -90 && !chair.arms);
const [x, y, z] = chair.at;
const [width, depth] = chair.seat ?? [.48, .46];
const height = chair.back?.h ?? .50, angle = (chair.back?.tilt ?? 8) * Math.PI / 180;
const extent = [.03, height / 2, width * .46];
const up = new Vector3(Math.sin(angle), Math.cos(angle), 0);
const across = new Vector3(-Math.cos(angle), Math.sin(angle), 0);
const top = new Vector3(x + depth / 2 + .02, y + (chair.seatY ?? .46) + .1, z)
  .addScaledVector(up, height);
const {apply, geo} = await setup();
const pieces = geo.map(({mesh, parts}) => {
  const points = parts.map((name, i) => {
    if (!/^right(Hand|Wrist|Forearm|UpperArm)/.test(name)) return null;
    const key = name === 'rightHand' ? 'palm' : name.includes('Wrist') ? 'wrist' : 'arm';
    return {key, i, p:new Vector3()};
  });
  const I = mesh.geometry.index.array, triangles = [];
  for (let i=0; i<I.length; i+=3) {
    const a=points[I[i]], b=points[I[i+1]], c=points[I[i+2]];
    if (a && b && c) triangles.push([a.p, b.p, c.p]);
  }
  return {mesh, vertices:points.filter(Boolean), triangles};
});

// Clip triangles to the finite top footprint. This also catches edges
// which cross the rim with all their vertices outside the backrest.
function clip(poly, axis, sign, limit) {
  const result = [];
  for (let i=0; i<poly.length; i++) {
    const a = poly[i], b = poly[(i+1) % poly.length];
    const da = sign * a[axis] - limit, db = sign * b[axis] - limit;
    if (da <= 0) result.push(a);
    if ((da <= 0) !== (db <= 0)) result.push(a.clone().lerp(b, da / (da - db)));
  }
  return result;
}
function scan(frame) {
  apply(frame);
  const gap = {palm:Infinity, wrist:Infinity, arm:Infinity, top:Infinity};
  for (const {mesh, vertices, triangles} of pieces) {
    for (const {p, key, i} of vertices) {
      mesh.getVertexPosition(i,p).applyMatrix4(mesh.matrixWorld).sub(top);
      p.set(p.dot(across), p.dot(up), p.z);
      const dx=Math.abs(p.x)-extent[0], dy=Math.abs(p.y+extent[1])-extent[1], dz=Math.abs(p.z)-extent[2];
      const dist = Math.min(0,Math.max(dx,dy,dz)) + Math.hypot(Math.max(0,dx),Math.max(0,dy),Math.max(0,dz));
      gap[key] = Math.min(gap[key],dist);
    }
    for (const tri of triangles) {
      if (tri.every(p => p.y >= gap.top)) continue;
      let poly = tri;
      for (const sign of [-1,1]) {
        poly = clip(poly,'x',sign,extent[0]);
        poly = clip(poly,'z',sign,extent[2]);
      }
      for (const p of poly) gap.top = Math.min(gap.top,p.y);
    }
  }
  assert(Object.values(gap).every(Number.isFinite));
  return Object.fromEntries(Object.entries(gap).map(([k,v]) => [k, +(1000*v).toFixed(5)]));
}
const cache = new Map();
const frames = data.frames.map((f,index) => {
  assert.equal(f.f,index);
  const key = JSON.stringify([f.J,f.Q]);
  if (!cache.has(key)) cache.set(key,scan(f));
  return cache.get(key);
});
const source = createHash('sha256').update(bytes).digest('hex');
fs.writeFileSync(output, JSON.stringify({source,frames}), {flag:'wx'});
console.log(data.id, cache.size, frames[0], frames[Math.floor(data.N/2)]);
