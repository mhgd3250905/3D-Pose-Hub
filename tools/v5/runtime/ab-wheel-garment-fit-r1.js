const GARMENTS = {
  shirt: { name: 'CoachV3r3_2', vertices: 28571, indices: 167784 },
  shorts: { name: 'CoachV3r3_3', vertices: 39501, indices: 235092 },
};
// The left hem neighborhoods in garment bind coordinates (mm).
const WAIST = {
  front: { center: [98, 156, 57], inner: [9, 8, 5], outer: [24, 20, 15] },
  rear: { center: [56, 176, -149], inner: [4, 5, 4], outer: [17, 14, 16] },
};
const QUANTUM = 255;
const CORRECTION = 0.035;

function smoothstep(value) {
  const t = Math.max(0, Math.min(1, value));
  return t * t * (3 - 2 * t);
}

function influence(xyz, { center, inner, outer }) {
  return xyz.reduce((weight, value, axis) => {
    const distance = Math.abs(value - center[axis]);
    return weight * (1 - smoothstep((distance - inner[axis]) / (outer[axis] - inner[axis])));
  }, 1);
}

function fitWeights(root, { name, vertices, indices }) {
  const mesh = root.getObjectByName(name);
  const position = mesh?.geometry?.getAttribute('position');
  const joints = mesh?.geometry?.getAttribute('skinIndex');
  const original = mesh?.geometry?.getAttribute('skinWeight');
  if (!mesh?.isSkinnedMesh || position?.count !== vertices || mesh.geometry.index?.count !== indices ||
      joints?.itemSize !== 4 || original?.itemSize !== 4 ||
      joints.count !== vertices || original.count !== vertices ||
      !original.normalized || !(original.array instanceof Uint8Array)) {
    throw Error('Ab wheel fit requires the pinned V5 garment ' + name);
  }
  const leftThigh = mesh.skeleton.bones.findIndex(bone => bone.name === 'leftThigh');
  const spineLower = mesh.skeleton.bones.findIndex(bone => bone.name === 'spineLower');
  if (leftThigh < 0 || spineLower < 0) throw Error('Missing ab wheel garment anchors');

  const weights = original.clone({});
  const counts = { front: 0, rear: 0 };
  for (let vertex = 0; vertex < vertices; vertex++) {
    const xyz = [position.getX(vertex), position.getY(vertex), position.getZ(vertex)].map(value => value * 1000);
    if (xyz[0] <= 0) continue;
    for (const [site, field] of Object.entries(WAIST)) {
      const factor = influence(xyz, field);
      if (!factor) continue;
      const slots = [0, 1, 2, 3].map(slot => joints.getComponent(vertex, slot));
      const thighSlot = slots.indexOf(leftThigh);
      const spineSlot = slots.indexOf(spineLower);
      if (thighSlot < 0 || spineSlot < 0) continue;
      const thigh = Math.round(original.getComponent(vertex, thighSlot) * QUANTUM);
      const spine = Math.round(original.getComponent(vertex, spineSlot) * QUANTUM);
      // Transfer packed units so the existing weight sum and sewn-pair equality are preserved.
      const target = CORRECTION * QUANTUM - (site === 'rear' ? thigh : 0);
      const transfer = Math.max(-thigh, Math.min(spine, Math.round(target * factor)));
      if (!transfer) continue;
      weights.setComponent(vertex, thighSlot, (thigh + transfer) / QUANTUM);
      weights.setComponent(vertex, spineSlot, (spine - transfer) / QUANTUM);
      counts[site]++;
    }
  }
  if (!counts.front || !counts.rear) throw Error('Ab wheel garment fit missed a left waist region');
  mesh.geometry.setAttribute('skinWeight', weights);
  return counts;
}

export function applyAbWheelLeftWaistFit(root) {
  const vertices = {};
  for (const [piece, mesh] of Object.entries(GARMENTS)) vertices[piece] = fitWeights(root, mesh);
  return { profile: 'ab-wheel-left-waist-r1', mode: 'local-skin-weights', vertices };
}
