import * as THREE from 'three';
import { patchV31 } from './shader.mjs';
import { createInputHistory } from './history.mjs';
import { createPositionMorph, patchPositionMorph } from './precision.mjs';

const RAD_TO_DEG = 180 / Math.PI;
function smooth(value, low, high) {
  const t = Math.min(1, Math.max(0, (value - low) / (high - low)));
  return t * t * (3 - 2 * t);
}

function bindData(mesh, indices, transforms, pelvisIndices) {
  const geometry = mesh.geometry,
    { position, skinWeight, skinIndex } = geometry.attributes;
  const out = indices.map(() => new Float32Array(position.count * 4));
  const hips = indices.map(i =>
    new THREE.Vector3()
      .setFromMatrixPosition(mesh.skeleton.boneInverses[i].clone().invert())
      .applyMatrix4(mesh.bindMatrix)
  );
  const lateral = hips.map((hip, k) =>
    hip
      .clone()
      .sub(hips[1 - k])
      .normalize()
  );
  const p = new THREE.Vector3(),
    delta = new THREE.Vector3(),
    thigh = [0, 0];
  const data = [new Array(4), new Array(4)];
  let active = 0;
  for (let i = 0; i < position.count; i++) {
    thigh.fill(0);
    let total = 0,
      pelvis = 0;
    for (let c = 0; c < 4; c++) {
      const w = skinWeight.getComponent(i, c),
        index = skinIndex.getComponent(i, c);
      total += w;
      if (index === indices[0]) thigh[0] += w;
      else if (index === indices[1]) thigh[1] += w;
      else if (pelvisIndices.includes(index)) pelvis += w;
    }
    if (total === 0 || (thigh[0] <= 1e-4 && thigh[1] <= 1e-4)) continue;
    p.fromBufferAttribute(position, i);
    let keep = false;
    for (let k = 0; k < 2; k++) {
      const c = transforms[k].elements,
        w = thigh[k],
        norm = w / total;
      const depth = -(c[1] * p.x + c[5] * p.y + c[9] * p.z + c[13]);
      const taper = w > 1e-4 ? 1 - smooth(depth, -0.02, 0.22) : 0;
      delta.copy(p).sub(hips[k]);
      const mask = smooth(delta.dot(lateral[k]) / (delta.length() || 1), -1, -0.3);
      const swingMask =
        ((w + pelvis) / total) * mask * (1 - smooth(depth, 0.08, 0.14)) * smooth(depth, 0.03, 0.07);
      const share = w > 1e-4 && pelvis > 1e-4 ? w / (w + pelvis) : 0;
      const blend = share * (1 - share) * swingMask;
      keep ||= norm * taper >= 0.004 || blend >= 0.004;
      data[k][0] = norm;
      data[k][1] = taper;
      data[k][2] = blend >= 0.004 ? share : 0;
      data[k][3] = swingMask;
    }
    if (keep) {
      active++;
      for (let k = 0; k < 2; k++) out[k].set(data[k], i * 4);
    }
  }
  geometry.setAttribute('aV31L', new THREE.BufferAttribute(out[0], 4));
  geometry.setAttribute('aV31R', new THREE.BufferAttribute(out[1], 4));
  return active;
}

export function createV31(rig, renderer, options = {}) {
  const precision = options.precision ?? 'mixed';
  const query = new URLSearchParams(globalThis.location?.search);
  const outline = options.outline ?? query.get('v31Outline') ?? 'exact';
  const mesh = rig.pants,
    geometry = mesh.geometry,
    skeleton = mesh.skeleton;
  const index = name => {
    const i = skeleton.bones.findIndex(b => b.name === name);
    if (i < 0) throw Error('Missing V3R3 joint ' + name);
    return i;
  };
  const thighs = ['leftThigh', 'rightThigh'].map(index);
  const pelvisIndices = ['pelvis', 'spineLower', 'spineUpper'].map(index);
  const hips = thighs.map(i => skeleton.bones[i]);
  const pelvis = skeleton.bones[pelvisIndices[0]];
  const C = thighs.map(i => skeleton.boneInverses[i].clone().multiply(mesh.bindMatrix));
  const count = bindData(mesh, thighs, C, pelvisIndices);
  if (!['none', 'mixed', 'all'].includes(precision)) throw Error('Unknown V3.1 precision mode');
  if (!['exact', 'shader'].includes(outline)) throw Error('Unknown V3.1 outline mode');
  const exactOutline = outline === 'exact';
  if (exactOutline && precision === 'none') throw Error('Exact outline needs a morph texture');
  const history = createInputHistory(mesh, precision, exactOutline);
  const morph = precision === 'none' ? null : createPositionMorph(geometry, history);
  // The reference promotes SNORM normals to a float attribute once, before the first pose.
  const originalNormal = geometry.attributes.normal;
  if (!(originalNormal.array instanceof Float32Array) || originalNormal.isInterleavedBufferAttribute) {
    const values = new Float32Array(originalNormal.count * 3);
    for (let i = 0; i < originalNormal.count; i++) {
      values[3 * i] = originalNormal.getX(i);
      values[3 * i + 1] = originalNormal.getY(i);
      values[3 * i + 2] = originalNormal.getZ(i);
    }
    geometry.setAttribute('normal', new THREE.BufferAttribute(values, 3));
  }
  const G = hips.map(() => new THREE.Matrix4());
  const axis = hips.map(() => new THREE.Vector4()),
    centers = hips.map(() => new THREE.Vector4());
  const pelvisMatrix = new THREE.Matrix4(),
    factors = new THREE.Vector4();
  const uniforms = {
    uV31C: { value: C },
    uV31G: { value: G },
    uV31Pelvis: { value: pelvisMatrix },
    uV31Axis: { value: axis },
    uV31Hip: { value: centers },
    uV31Factors: { value: factors },
    uV31On: { value: 0 }
  };
  const originals = [];
  if (morph) uniforms.uV31Morph = { value: morph.texture };
  if (morph?.normalTexture) uniforms.uV31OutlineNormal = { value: morph.normalTexture };
  mesh.traverse(obj => {
    if (!obj.isSkinnedMesh || obj.geometry !== geometry) return;
    const old = obj.material;
    if (!old.isShaderMaterial) throw Error('Install v3.1 after toon-r5');
    const material = old.clone();
    material.uniforms = { ...old.uniforms, ...uniforms };
    material.vertexShader = patchV31(old.vertexShader);
    if (morph)
      material.vertexShader = patchPositionMorph(
        material.vertexShader,
        exactOutline && obj.userData.__outline === true
      );
    obj.material = material;
    originals.push([obj, old]);
  });
  if (!originals.length) throw Error('No V3R3 pants shader found');
  const qp = new THREE.Quaternion(),
    relative = new THREE.Quaternion();
  const st = {
    verts: count,
    historyVertices: history.vertices,
    morphVertices: morph ? history.morphSlots.filter(Boolean).length : 0,
    outlineTargetVertices: exactOutline ? history.ids.length : 0,
    morphBytes: morph?.bytes ?? 0,
    historyComponents: 0,
    draws: originals.length,
    frames: 0,
    ms: 0,
    err: null
  };
  const d = [new THREE.Vector3(), new THREE.Vector3()];
  const q = hips.map(() => new THREE.Quaternion());
  const swing = new THREE.Quaternion(),
    twistQ = new THREE.Quaternion(),
    inv = new THREE.Quaternion();
  const origin = new THREE.Vector3(),
    bindQ = new THREE.Quaternion(),
    dc = new THREE.Vector3();
  mesh.bindMatrixInverse.decompose(origin, bindQ, dc);
  const turn = [0, 0],
    volume = [0, 0];
  function update() {
    const start = performance.now();
    pelvis.getWorldQuaternion(qp);
    for (let k = 0; k < 2; k++) {
      hips[k].getWorldQuaternion(q[k]);
      d[k].set(0, -1, 0).applyQuaternion(q[k]);
    }
    const spread = smooth(Math.acos(Math.min(1, Math.max(-1, d[0].dot(d[1])))) * RAD_TO_DEG, 60, 90);
    let hasTwist = false;
    for (let k = 0; k < 2; k++) {
      relative.copy(qp).invert().multiply(q[k]);
      if (relative.w < 0) relative.set(-relative.x, -relative.y, -relative.z, -relative.w);
      const radians = 2 * Math.atan2(relative.y, relative.w),
        degrees = Math.abs(radians) * 57.29578;
      const strip = Math.max(spread, smooth(degrees, 40, 90)),
        twistGate = smooth(degrees, 8, 15);
      turn[k] = -radians * twistGate * strip;
      hasTwist ||= strip > 1e-4;
      const len = Math.hypot(relative.y, relative.w) || 1;
      twistQ.set(0, relative.y / len, 0, relative.w / len);
      swing.copy(relative).multiply(twistQ.invert());
      swing.premultiply(qp).multiply(inv.copy(qp).invert());
      swing.premultiply(bindQ).multiply(inv.copy(bindQ).invert());
      if (swing.w < 0) swing.set(-swing.x, -swing.y, -swing.z, -swing.w);
      const sn = Math.hypot(swing.x, swing.y, swing.z);
      const theta = 2 * Math.atan2(sn, swing.w);
      if (sn > 1e-9) axis[k].set(swing.x / sn, swing.y / sn, swing.z / sn, Math.sin(theta / 2));
      else axis[k].set(1, 0, 0, Math.sin(theta / 2));
      origin.setFromMatrixPosition(hips[k].matrixWorld).applyMatrix4(mesh.bindMatrixInverse);
      centers[k].set(origin.x, origin.y, origin.z, Math.cos(theta / 2));
      volume[k] = 1.9 * spread * smooth(theta * 57.29578, 45, 75) * twistGate;
      G[k].multiplyMatrices(mesh.bindMatrixInverse, hips[k].matrixWorld);
    }
    factors.set(turn[0], turn[1], volume[0], volume[1]);
    uniforms.uV31On.value =
      hasTwist && (turn[0] !== 0 || turn[1] !== 0 || volume[0] !== 0 || volume[1] !== 0) ? 1 : 0;
    st.historyComponents = history.update(Boolean(uniforms.uV31On.value));
    morph?.update();
    pelvisMatrix
      .multiplyMatrices(mesh.bindMatrixInverse, pelvis.matrixWorld)
      .multiply(skeleton.boneInverses[pelvisIndices[0]])
      .multiply(mesh.bindMatrix);
    st.frames++;
    st.ms = performance.now() - start;
  }
  return {
    stats: st,
    update,
    dispose() {
      history.restoreInput();
      for (const [obj, original] of originals) {
        obj.material.dispose();
        obj.material = original;
      }
      geometry.deleteAttribute('aV31L');
      geometry.deleteAttribute('aV31R');
      morph?.dispose();
      geometry.setAttribute('normal', originalNormal);
    }
  };
}
