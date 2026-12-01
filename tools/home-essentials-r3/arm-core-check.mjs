import assert from 'node:assert/strict';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import * as THREE from 'three';
import { Triangle, Vector3 } from 'three';
import { warpBase } from '../../drill-anim/models/training-human-v3-armfix-r2/proportion-base.mjs';
import { prepareRecipe } from '../action-completion-v3-r2/recipe.mjs';
import { createNativeHandSurfaceCpu } from '../action-completion-v3-r2/native-hand-surface-cpu-r1.mjs';
import { createRigSampler } from '../full-body-gaps-r1/sample-rig.mjs';

const rig = await createRigSampler();
const surface = createNativeHandSurfaceCpu({ model: rig.scene, motion: rig.motion });
const shoe = rig.scene.getObjectByName('Coach_Sneakers');
const body = rig.scene.getObjectByName('Coach_Body');
const v = p => new Vector3(...p);
const world = (m, i) => m.getVertexPosition(i, new Vector3()).applyMatrix4(m.matrixWorld);
const sides = ['left', 'right'];
function indices(mesh, accept, stride) {
  const list = [];
  for (let i = 0; i < mesh.geometry.attributes.position.count; i += stride) {
    if (accept(world(mesh, i), i)) list.push(i);
  }
  assert.ok(list.length > 20);
  return list;
}
function isDistalFinger(mesh, i) {
  const weights = mesh.geometry.attributes.skinWeight, bones = mesh.geometry.attributes.skinIndex;
  let strongest = 0;
  for (let k = 1; k < 4; k++) {
    if (weights.getComponent(i, k) > weights.getComponent(i, strongest)) strongest = k;
  }
  return /(?:index|middle|ring|pinky)3$/.test(mesh.skeleton.bones[bones.getComponent(i, strongest)].name);
}
const regions = {};
for (const side of sides) {
  const sign = side === 'left' ? 1 : -1;
  const centre = v(rig.engine.R[side + 'Elbow']);
  regions[side] = {
    fingertips: indices(surface.mesh, (p, i) => p.x * sign > 0 && isDistalFinger(surface.mesh, i), 3),
    heel: new Set(indices(shoe, p => p.x * sign > 0 && p.z < 0.035 && p.y < 0.16, 1)),
    elbow: indices(body, p => p.distanceTo(centre) < 0.085, 1),
  };
}
const pts = (mesh, ids) => ids.map(i => world(mesh, i));
function heelSurface(accepted) {
  const triangles = [], index = shoe.geometry.index;
  for (let i = 0; i < index.count; i += 3) {
    const ids = [index.getX(i), index.getX(i + 1), index.getX(i + 2)];
    if (ids.every(id => accepted.has(id))) triangles.push(new Triangle(...ids.map(id => world(shoe, id))));
  }
  assert.ok(triangles.length > 100);
  return triangles;
}
function gap(points, triangles) {
  let squared = Infinity;
  const q = new Vector3();
  for (const p of points) for (const tri of triangles) {
    tri.closestPointToPoint(p, q);
    squared = Math.min(squared, p.distanceToSquared(q));
  }
  return Math.sqrt(squared);
}
function angle(j, a, b, c) {
  return v(j[a]).sub(v(j[b])).angleTo(v(j[c]).sub(v(j[b]))) * 180 / Math.PI;
}
async function wallSupportRig() {
  const rig = await createRigSampler();
  const read = path => fs.readFileSync(new URL('../../' + path, import.meta.url), 'utf8');
  const model = path => JSON.parse(read('drill-anim/models/' + path));
  const window = { __toonT: THREE, __drill: rig.engine };
  const context = vm.createContext({ window, atob, structuredClone,
    flareInspector: { viewer: { motion: rig.motion, coach: rig.scene, scene: rig.scene } } });
  const selectProfile = rig.engine.selectModelProfile;
  vm.runInContext(read('drill-anim/models/training-human-v3/human-v3.js'), context);
  const graft = window.__v2p, handRig = model('hands-native-c1r2-symmetric-r1/hands-rig.json');
  graft.load(handRig);
  graft.loadTorso(warpBase(model('training-human-v2plus-torso-base.json')));
  graft.loadLimbs(warpBase(model('training-human-v2plus-limbs-base.json')));
  graft.loadHands(warpBase(model('hands-native-c1r2-symmetric-r1/hands-base.json')));
  graft.setHands(true);
  const support = model('fixed-hand-presets-r1/presets.json').support;
  vm.runInContext(read('tools/body-v3/armfix-r2/support-runtime.js'), context);
  window.__installFixedSupport(support, { sourceId: support.sourceId });
  for (const side of sides) graft.setHandPose(side, 'support');
  rig.engine.selectModelProfile = selectProfile;
  rig.scene.updateMatrixWorld(true);
  const mesh = graft.hands.mesh;
  mesh.skeleton.update();
  // Classify the actual vertices in the same bind frame as the support preset.
  const groups = {}, digits = ['thumb','index','middle','ring','pinky'];
  const { skinIndex, skinWeight } = mesh.geometry.attributes;
  for (const side of sides) {
    const sideLocal = p => { const a = v(p); if (side === 'right') a.x *= -1; return a; };
    const bind = new THREE.Quaternion(...support.bindRotations[side]);
    const invWrist = rig.scene.getObjectByName(side + 'Hand').matrixWorld.clone().invert();
    const along = new Vector3();
    for (const finger of digits.slice(1)) along.add(sideLocal(handRig.fingers[finger].joints[3]));
    along.applyQuaternion(bind).normalize();
    const palmar = sideLocal(handRig.palmar).applyQuaternion(bind);
    const across = along.clone().cross(palmar).normalize();
    const thumbSign = Math.sign(sideLocal(handRig.fingers.thumb.joints[0]).applyQuaternion(bind).dot(across));
    const normal = v(support.sides[side].palmarNormal);
    const prefix = 'v2p_' + (side === 'left' ? 'L_' : 'R_');
    const group = Object.fromEntries(['all','palm','heelThumb','heelPinky', ...digits].map(k => [k, []]));
    for (let i = 0; i < mesh.geometry.attributes.position.count; i++) {
      let dominant = 0;
      for (let k = 1; k < 4; k++) if (skinWeight.getComponent(i,k) > skinWeight.getComponent(i,dominant)) dominant = k;
      const name = mesh.skeleton.bones[skinIndex.getComponent(i,dominant)].name;
      if (!name.startsWith(side) && !name.startsWith(prefix)) continue;
      const offset = world(mesh,i).applyMatrix4(invWrist).applyQuaternion(bind);
      const distance = offset.dot(along);
      if (distance > -0.005) group.all.push(i);
      if (name === side + 'Hand' && offset.dot(normal) > 0) {
        if (distance > 0.015 && distance < 0.075) group.palm.push(i);
        if (distance > 0.005 && distance < 0.035) group[offset.dot(across)*thumbSign >= 0 ? 'heelThumb' : 'heelPinky'].push(i);
      }
      for (const finger of digits) if (name === prefix + finger + '3') group[finger].push(i);
    }
    const reference = support.sides[side].contact;
    for (const [part, ids] of Object.entries(group)) {
      assert.equal(ids.length, (reference[part] ?? reference.distal[part]).vertices, side + ' support vertex count ' + part);
    }
    groups[side] = group;
  }
  return { rig, mesh, groups, body: rig.scene.getObjectByName('Coach_Body') };
}
function checkWallContact(wall, side, frame, worstGap) {
  const groups = wall.groups[side], clearances = new Map();
  const p = new Vector3();
  for (const i of groups.all) {
    wall.mesh.getVertexPosition(i, p).applyMatrix4(wall.mesh.matrixWorld);
    assert.ok(Math.abs(p.z) < 0.395 && p.y > 0 && p.y < 1.73, side + ' outside wall panel at ' + frame);
    clearances.set(i, p.x * 1000);
  }
  for (const [part, ids] of Object.entries(groups)) {
    const gaps = ids.map(i => clearances.get(i)), min = Math.min(...gaps);
    const contactCount = gaps.filter(gap => gap < 4).length;
    // The arm-weighted wrist creases move slightly as the elbow folds.
    const limit = part.startsWith('heel') ? 3.5 : 1;
    assert.ok(min >= -0.5 && min < limit && contactCount >= 5, side + ' ' + part + ' at ' + frame + ': gap ' + min + ' mm, contact vertices ' + contactCount);
    worstGap[part] = Math.max(worstGap[part] ?? -Infinity, min);
  }
}
for (const id of ['h-alternating-heel-touch', 'h-wall-triceps-extension']) {
  const url = new URL('../../catalog/production/home-essentials-r3/recipes/' + id + '.json', import.meta.url);
  const {spec, handSetup} = await prepareRecipe(fileURLToPath(url));
  const touch = id.includes('heel'), mode = 'assist';
  for (const s of sides) assert.equal(handSetup.modes[s], touch ? 'assist' : 'support');
  if (!touch) assert.equal(handSetup.adapter, 'symmetric-native');
  const wall = touch ? null : await wallSupportRig(), activeRig = wall?.rig ?? rig;
  const worstWallGap = { left: {}, right: {} };
  const first = activeRig.sample(spec, 0), totalFrames = spec.timeline.duration * spec.fps;
  // The fixed shoes are checked for drift on every frame below.
  const heels = touch ? Object.fromEntries(sides.map(s => [s, heelSurface(regions[s].heel)])) : {};
  const heelGaps = [], elbowGaps = [], elbowRanges = [];
  for (let f = 0; f <= totalFrames; f++) {
    const j = activeRig.sample(spec, f / spec.fps);
    assert.deepEqual(activeRig.motion.getMetrics().warnings, []);
    const withinRep = f % 120;
    for (const side of sides) {
      for (const k of ['Ankle', 'Toe']) assert.ok(v(j[side+k]).distanceTo(v(first[side+k])) < 0.0002);
      if (!touch) assert.ok(v(j[side+'Palm']).distanceTo(v(first[side+'Palm'])) < 0.0002);
    }
    if (touch) {
      assert.ok(v(j.pelvis).distanceTo(v(first.pelvis)) < 0.0001);
      assert.ok(Math.abs(j.leftShoulder[1]-j.rightShoulder[1]) < 0.005);
      assert.ok(j.shoulderCenter[1] > 0.20 && j.head[1] > 0.27);
      if ([0, 28, 88].includes(withinRep)) {
        surface.sample({ left: mode, right: mode });
        for (const side of sides) {
          const r = regions[side];
          const d = gap(pts(surface.mesh, r.fingertips), heels[side]);
          const active = (side === 'right' && withinRep === 28) || (side === 'left' && withinRep === 88);
          if (active) {
            heelGaps.push(d);
            assert.ok(d < 0.0015, side + ' fingertips missed heel by ' + d);
            const direction = side === 'right' ? 1 : -1;
            assert.ok(direction * j.head[2] > 0.12);
          } else assert.ok(d > 0.055, 'Non-working side must separate from its heel');
        }
      }
    } else {
      const trunk = v(j.rightShoulder).sub(v(j.rightHip)), leg = v(j.rightAnkle).sub(v(j.rightHip));
      trunk.z = 0;
      leg.z = 0;
      assert.ok(j.head[0] > 0.18 && trunk.angleTo(leg) * 180 / Math.PI > 177);
      for (const side of sides) {
        const elbow = angle(j, side+'Shoulder',side+'Elbow',side+'Wrist');
        elbowRanges.push(elbow);
        if (withinRep === 0) assert.ok(elbow > 165 && elbow < 177, side + ' starting elbow ' + elbow);
        checkWallContact(wall, side, f, worstWallGap[side]);
        const elbowDistance = Math.min(...pts(wall.body, regions[side].elbow).map(p=>p.x));
        assert.ok(elbowDistance >= -0.0015, side + ' elbow behind wall');
        if (withinRep === 60) {
          assert.ok(elbow > 80 && elbow < 95 && elbowDistance < 0.006 && Math.abs(j[side+'Elbow'][0]-j[side+'Wrist'][0]) < 0.03);
          elbowGaps.push(elbowDistance);
        }
      }
    }
    if (f === totalFrames) for (const k of Object.keys(first)) assert.ok(v(j[k]).distanceTo(v(first[k])) < 0.0002);
  }
  if (!touch) assert.ok(Math.min(...elbowRanges) < 95 && Math.max(...elbowRanges) > 165);
  console.log(id, JSON.stringify(touch ? {frames: totalFrames + 1, heelContactMm: heelGaps.map(n=>+(1000*n).toFixed(1))} :
    {frames: totalFrames + 1, elbowDeg: [Math.min(...elbowRanges),Math.max(...elbowRanges)].map(Math.round),
      elbowWallMm: elbowGaps.map(n=>+(1000*n).toFixed(1)), worstWallGapMm: Object.fromEntries(sides.map(s =>
        [s, Object.fromEntries(Object.entries(worstWallGap[s]).map(([part,n]) => [part, +n.toFixed(2)]))]))}));
}
