// Replay the V6 poses for h-wall-hip-press-hold. The wall has yaw -90
// and its near face lies at x = .2855 m. All reported gaps are in mm.
import fs from 'node:fs';
import { Vector3, Quaternion } from 'three';
import { setup } from './surface.mjs';

const { apply, geo } = await setup();
const sides = ['left', 'right'];
const v = new Vector3();

function check(f) {
  apply(f);
  const k = new Vector3(...f.J.leftShin);
  const wall = { knee: Infinity, shoe: Infinity, other: Infinity };
  const hands = { left: [], right: [] };
  const triangles = [];
  for (const { mesh, parts } of geo) {
    const body = [], idx = mesh.geometry.index;
    for (let i = 0; i < parts.length; i++) {
      const name = parts[i];
      mesh.getVertexPosition(i, v).applyMatrix4(mesh.matrixWorld);
      if (v.y >= 0 && v.y <= 2.2 && Math.abs(v.z - .05) <= .9) {
        const knee = /^left(Shin|Thigh|Patella|Knee)/.test(name) && v.distanceToSquared(k) < .1 ** 2;
        const region = knee ? 'knee' : /^left(Foot|Toe)/.test(name) ? 'shoe' : 'other';
        wall[region] = Math.min(wall[region], 1000 * (.2855 - v.x));
      }
      if (name.endsWith('Hand')) {
        hands[name.startsWith('left') ? 'left' : 'right'].push(v.toArray());
      } else if (/pelvis|spine|torso|Thigh|HipBlend/.test(name) &&
                 Math.abs(v.y - f.J.pelvis[1]) < .32 && Math.abs(v.z) < .33) {
        body[i] = v.toArray();
      }
    }
    for (let i = 0; i < (idx ? idx.count : parts.length); i += 3) {
      const a = body[idx ? idx.getX(i) : i];
      const b = body[idx ? idx.getX(i + 1) : i + 1];
      const c = body[idx ? idx.getX(i + 2) : i + 2];
      if (a && b && c) triangles.push([a, b, c]);
    }
  }

  // Index the waist, hip and upper-leg triangles in the YZ plane.
  // Cast along X through each hand vertex. The outermost hit provides
  // clearance in the lateral direction. Odd crossings past a point
  // detect a hand vertex inside the mesh, including on the raised side.
  const bins = new Map();
  const grid = u => Math.floor(u * 100);
  for (const tri of triangles) {
    const ys = tri.map(p => grid(p[1])), zs = tri.map(p => grid(p[2]));
    for (let y = Math.min(...ys); y <= Math.max(...ys); y++) {
      for (let z = Math.min(...zs); z <= Math.max(...zs); z++) {
        const key = y * 1000 + z;
        if (!bins.has(key)) bins.set(key, []);
        bins.get(key).push(tri);
      }
    }
  }
  function palm(side) {
    const hand = side + 'Hand', sign = side === 'left' ? 1 : -1;
    const wrist = new Vector3(...f.J[hand]);
    const inv = new Quaternion(...f.Q[hand]).invert();
    let gap = Infinity, near = 0, inside = 0;
    for (const [x, y, z] of hands[side]) {
      const d = sign * v.set(x, y, z).sub(wrist).applyQuaternion(inv).x;
      let high = -Infinity, hits = 0;
      for (const [a, b, c] of bins.get(grid(y) * 1000 + grid(z)) || []) {
        const ay = b[1] - a[1], az = b[2] - a[2], by = c[1] - a[1], bz = c[2] - a[2];
        const det = ay * bz - az * by;
        if (Math.abs(det) < 1e-13) continue;
        const p = ((y - a[1]) * bz - (z - a[2]) * by) / det;
        const q = ((z - a[2]) * ay - (y - a[1]) * az) / det;
        if (p < 0 || q < 0 || p + q > 1) continue;
        const face = sign * (a[0] + (b[0] - a[0]) * p + (c[0] - a[0]) * q);
        if (face > sign * x) hits++;
        high = Math.max(high, face);
      }
      if (hits % 2) inside++;
      const mm = 1000 * (sign * x - high);
      gap = Math.min(gap, mm);
      if (d > .025 && d < .10 && mm > 0 && mm < 3) near++;
    }
    return { gap, near, inside };
  }
  return { ...wall, ...Object.fromEntries(sides.map(s => [s, palm(s)])) };
}

const poses = JSON.parse(fs.readFileSync(0, 'utf8')), cache = new Map();
const result = poses.map(f => {
  const key = JSON.stringify([f.J, f.Q]);
  if (!cache.has(key)) cache.set(key, check(f));
  return cache.get(key);
});
console.log(JSON.stringify(result));
