// Measure the reused straddle and neck movements on the same posed V5 skin
// as the review renders, without occupying a browser lane.
import fs from 'node:fs';
import { registerHooks } from 'node:module';
import * as T from 'three';
import { prepareRecipe } from '../action-completion-v3-r2/recipe.mjs';
import { createRigSampler } from '../full-body-gaps-r1/sample-rig.mjs';
import { measureSelfInPage } from '../self-collision-r1/self-collision-audit.mjs';
import { loadCrotchFix, resolveCrotchFix } from '../v5/crotchfix-default.mjs';
import { applyCrotchFixV5 } from '../v5/runtime/crotchfix-v5-r1.js';

const [recipePath, outputPath, strideArg = '1'] = process.argv.slice(2);
const stride = Number(strideArg);
if (!recipePath || !outputPath || !Number.isInteger(stride) || stride < 1) {
  throw Error('Usage: node tools/full-body-gaps-r3/measure-reuse.mjs RECIPE OUT_JSON [FRAME_STRIDE]');
}
const { spec, recipe } = await prepareRecipe(recipePath);
const neck = recipe.id === 't-standing-neck-isometric';
if (!neck && recipe.id !== 'n-seated-straddle-active-fold') throw Error('Unsupported reuse recipe');

const rig = await createRigSampler();
const scene = new T.Scene();
scene.add(rig.scene);
globalThis.window = { __toonT: T };
globalThis.location = { search: '' };
globalThis.flareInspector = { viewer: {
  scene, coach: rig.scene, motion: rig.motion, renderer: { shadowMap: {} },
  camera: new T.PerspectiveCamera(),
} };
rig.engine.applyAt(spec, 0, null);

const hook = registerHooks({
  resolve(name, context, next) {
    return next(name === 'three/addons/GLTFLoader.js' ? 'three/addons/loaders/GLTFLoader.js' : name, context);
  },
});
const glb = fs.readFileSync(new URL('../v5/runtime/model/coach-v3r3-wristfix.glb', import.meta.url));
try {
  const { installV5 } = await import('../v5/runtime/v5-hub.js');
  await installV5({
    glb: glb.buffer.slice(glb.byteOffset, glb.byteOffset + glb.byteLength),
    groundShadow: false, scapulaShift: spec.v5?.scapulaShift === true,
  });
} finally {
  hook.deregister();
}
const v5 = window.__v5;
const route = resolveCrotchFix({ id: recipe.id, recipe, source: spec });
if (route.version) applyCrotchFixV5({ root: v5.root, patch: loadCrotchFix(route.version).patch });
if (neck) {
  const { installR2 } = await import('../neck-relief-r1/v5/v5r2-ext.js');
  installR2(spec.v5r2);
}

const meshes = [];
v5.root.traverse(mesh => {
  if (!mesh.isSkinnedMesh || !mesh.visible || mesh.userData.__outline || mesh.userData.__eye) return;
  const { geometry: g, skeleton } = mesh;
  const ranges = Array.isArray(mesh.material)
    ? g.groups.filter(group => mesh.material[group.materialIndex]?.visible !== false)
    : [{ start: 0, count: g.index.count }];
  const indices = ranges.flatMap(range =>
    Array.from({ length: range.count }, (_, i) => g.index.getX(range.start + i)));
  const vertices = [...new Set(indices)];
  const region = new Map(vertices.map(vertex => {
    const { skinIndex, skinWeight } = g.attributes;
    let largest = 0;
    for (let slot = 1; slot < 4; slot++) {
      if (skinWeight.getComponent(vertex, slot) > skinWeight.getComponent(vertex, largest)) largest = slot;
    }
    return [vertex, skeleton.bones[skinIndex.getComponent(vertex, largest)].name];
  }));
  meshes.push({ mesh, indices, vertices, region });
});

const p = new T.Vector3();
const delta = new T.Vector3();
const q = new T.Quaternion();
const invHead = new T.Matrix4();
const normal = new T.Vector3();
const nearest = new T.Vector3();
const resolution = 0.012;
const cells = new Map();
const headTriangles = [];
const headBounds = new T.Box3();
const headRay = new T.Ray();
const rayHit = new T.Vector3();
const skullCenter = new T.Vector3(0, 0.115, 0.02);
const tag = (x, y, z) => x + ',' + y + ',' + z;
const cell = x => Math.floor(x / resolution);
const mm = meters => Number.isFinite(meters) ? +(1000 * meters).toFixed(3) : null;

function headGrid() {
  for (const { mesh, indices, region } of meshes) {
    const vertices = new Map();
    for (let i = 0; i < indices.length; i += 3) {
      const ids = indices.slice(i, i + 3);
      if (ids.filter(id => region.get(id) === 'head').length < 2) continue;
      for (const id of ids) {
        if (!vertices.has(id)) vertices.set(id, mesh.getVertexPosition(id, new T.Vector3())
          .applyMatrix4(mesh.matrixWorld).applyMatrix4(invHead));
      }
      const points = ids.map(id => vertices.get(id));
      const triangle = new T.Triangle(...points);
      const n = triangle.getNormal(new T.Vector3());
      if (n.lengthSq() < 0.1) continue;
      const box = new T.Box3().setFromPoints(points);
      headBounds.union(box);
      headTriangles.push(triangle);
      for (let x = cell(box.min.x); x <= cell(box.max.x); x++) {
        for (let y = cell(box.min.y); y <= cell(box.max.y); y++) {
          for (let z = cell(box.min.z); z <= cell(box.max.z); z++) {
            const key = tag(x, y, z);
            if (!cells.has(key)) cells.set(key, []);
            cells.get(key).push({ triangle, n });
          }
        }
      }
    }
  }
  if (!cells.size) throw Error('No head triangles in the visible V5 skin');
  headBounds.expandByScalar(0.018);
}

function headDistance(point) {
  if (!headBounds.containsPoint(point)) return Infinity;
  const i = cell(point.x), j = cell(point.y), k = cell(point.z);
  let distance = 0.018 ** 2;
  let signed = Infinity;
  const seen = new Set();
  for (let x = i - 1; x <= i + 1; x++) {
    for (let y = j - 1; y <= j + 1; y++) {
      for (let z = k - 1; z <= k + 1; z++) {
        for (const hit of cells.get(tag(x, y, z)) ?? []) {
          if (seen.has(hit)) continue;
          seen.add(hit);
          hit.triangle.closestPointToPoint(point, nearest);
          const square = nearest.distanceToSquared(point);
          if (square >= distance) continue;
          distance = square;
          normal.copy(point).sub(nearest);
          signed = Math.sign(normal.dot(hit.n)) * Math.sqrt(distance);
        }
      }
    }
  }
  if (signed >= 0) return signed;
  // The nearest normal can point inward around the ear folds. Confirm
  // a negative distance by counting distinct skin exits along an outward ray.
  headRay.origin.copy(point);
  headRay.direction.copy(point).sub(skullCenter).normalize();
  const crossings = [];
  for (const triangle of headTriangles) {
    if (headRay.intersectTriangle(triangle.a, triangle.b, triangle.c, false, rayHit)) {
      const d = rayHit.distanceTo(point);
      if (d > 0.00001 && crossings.every(other => Math.abs(d - other) > 0.0001)) crossings.push(d);
    }
  }
  return crossings.length % 2 ? signed : -signed;
}

const cycle = Math.round(spec.timeline.duration * 30);
const keyFrames = spec.keyFrames.map(time => Math.round(time * 30));
const frames = [...new Set([...Array.from({ length: Math.ceil(cycle / stride) }, (_, i) => i * stride), ...keyFrames, cycle])].sort((a, b) => a - b);
const rows = [];
const collisionFrames = new Set([0, cycle, ...keyFrames]);
const viewer = flareInspector.viewer;
function visibleSelfScreen() {
  const oldCoach = viewer.coach;
  viewer.coach = {
    updateWorldMatrix: (...args) => v5.root.updateWorldMatrix(...args),
    traverse: visit => v5.root.traverse(mesh => {
      if (!mesh.userData.__outline && !mesh.userData.__eye) visit(mesh);
    }),
  };
  try {
    return measureSelfInPage({}).pairs;
  } finally {
    viewer.coach = oldCoach;
  }
}
const initial = [];
const headStart = new T.Quaternion();
const pelvis = new T.Vector3();
const feetStart = {};
let warm = null;
for (const frame of frames) {
  const time = frame / 30;
  const solved = rig.engine.applyAt(spec, time, warm);
  warm = solved.x;
  window.__v5r2?.setTime(time);
  const pose = v5.pose();
  scene.updateMatrixWorld(true);
  const head = v5.bones.head;
  head.getWorldQuaternion(q);
  if (frame === 0) headStart.copy(q);
  invHead.copy(head.matrixWorld).invert();
  for (const { mesh } of meshes) mesh.skeleton.update();
  if (neck && frame === 0) headGrid();

  let floor = Infinity, seat = Infinity, nearSeat = Infinity, handHeight = Infinity, loopDrift = 0;
  let floorBone, floorPoint, floorMesh;
  v5.bones.pelvis.getWorldPosition(pelvis);
  const footFloor = { left: Infinity, right: Infinity };
  const headGap = { left: Infinity, right: Infinity };
  let index = 0;
  for (const { mesh, vertices, region } of meshes) {
    for (const vertex of vertices) {
      const bone = region.get(vertex);
      mesh.getVertexPosition(vertex, p).applyMatrix4(mesh.matrixWorld);
      if (p.y < floor) {
        floor = p.y;
        floorBone = bone;
        floorMesh = mesh.name;
        floorPoint = p.toArray();
      }
      if (!neck && Math.abs(p.x - pelvis.x) < .16 && p.z < pelvis.z + .10) {
        nearSeat = Math.min(nearSeat, p.y);
      }
      if (/(pelvis|hip)/i.test(bone)) seat = Math.min(seat, p.y);
      const foot = /^(left|right)Foot/i.exec(bone)?.[1];
      if (foot) footFloor[foot] = Math.min(footFloor[foot], p.y);
      const side = /^(left|right)(Hand|Thumb|Index|Middle|Ring|Pinky|Little|Wrist)/i.exec(bone)?.[1];
      if (side) {
        handHeight = Math.min(handHeight, p.y);
        if (neck) headGap[side] = Math.min(headGap[side], headDistance(delta.copy(p).applyMatrix4(invHead)));
      }
      if (frame === 0) initial.push(p.x, p.y, p.z);
      if (frame === cycle) {
        loopDrift = Math.max(loopDrift, Math.hypot(initial[index] - p.x, initial[index + 1] - p.y, initial[index + 2] - p.z));
      }
      index += 3;
    }
  }
  const footDrift = {};
  for (const side of ['left', 'right']) {
    v5.bones[side + 'Foot'].getWorldPosition(p);
    if (frame === 0) feetStart[side] = p.clone();
    footDrift[side] = mm(p.distanceTo(feetStart[side]));
  }
  rows.push({
    frame, floorMm: mm(floor), floorBone, floorMesh, floorPointM: floorPoint, seatMm: mm(seat),
    nearbySeatMm: mm(nearSeat), handHeightMm: mm(handHeight),
    footFloorMm: { left: mm(footFloor.left), right: mm(footFloor.right) }, footDriftMm: footDrift,
    headGapMm: { left: mm(headGap.left), right: mm(headGap.right) },
    headTurnDeg: +(headStart.angleTo(q) * 180 / Math.PI).toFixed(3),
    kneeDeg: { left: pose.angV5.leftKnee, right: pose.angV5.rightKnee },
    elbowDeg: { left: pose.angV5.leftElbow, right: pose.angV5.rightElbow },
    ...(frame === cycle && { loopDriftMm: mm(loopDrift) }),
    ...((collisionFrames.has(frame) || frame % 15 === 0) && { selfScreen: visibleSelfScreen() }),
  });
}
fs.writeFileSync(outputPath, JSON.stringify({
  id: recipe.id, recipe: recipePath, spec: recipe.spec, fps: 30, stride,
  sampledFrames: rows.length, closingFrame: cycle, frames: rows,
}, null, 2) + '\n', { flag: 'wx' });
console.log(recipe.id + ' measured on ' + rows.length + ' V5 frames');
