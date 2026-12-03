const GARMENTS = { shirt: 'CoachV3r3_2', shorts: 'CoachV3r3_3' };
// Mirrored posterior waist fields in the V5 garments' local bind coordinates (mm).
const WAIST_CENTER = [150, 173, -63];
const INNER = [7, 9, 47];
const OUTER = [24, 25, 76];
// Stop on the posterior side of the neutral pelvis plane.
const REAR_LIMITS = [-70, -52];
const ANCHOR = [['spineLower', 0.61], ['spineUpper', 0.24], ['pelvis', 0.15]];

function smoothstep(value) {
  const t = Math.max(0, Math.min(1, value));
  return t ** 2 * (3 - 2 * t);
}

function waistBlend(x, y, z) {
  const distances = [Math.abs(Math.abs(x) * 1000 - WAIST_CENTER[0]),
    Math.abs(y * 1000 - WAIST_CENTER[1]), Math.abs(z * 1000 - WAIST_CENTER[2])];
  const rear = 1 - smoothstep((z * 1000 - REAR_LIMITS[0]) / (REAR_LIMITS[1] - REAR_LIMITS[0]));
  return distances.reduce((blend, distance, axis) =>
    blend * (1 - smoothstep((distance - INNER[axis]) / (OUTER[axis] - INNER[axis]))), rear);
}

function fitWeights(geometry, skeleton) {
  const position = geometry.getAttribute('position');
  const bones = new Map(skeleton.bones.map((bone, index) => [bone.name, index]));
  const anchor = ANCHOR.map(([name, weight]) => {
    if (!bones.has(name)) throw Error('Hollow garment anchor missing bone ' + name);
    return [bones.get(name), weight];
  });
  const sourceIndices = geometry.getAttribute('skinIndex');
  const sourceWeights = geometry.getAttribute('skinWeight');
  if (sourceIndices?.itemSize !== 4 || sourceWeights?.itemSize !== 4 ||
      sourceIndices.count !== position.count || sourceWeights.count !== position.count) {
    throw Error('Unexpected hollow garment skin attributes');
  }

  // Isolate the V5 draw meshes from any attributes shared by the GLTF loader.
  const buffers = {};
  const indices = sourceIndices.clone(buffers);
  const weights = sourceWeights.clone(buffers);
  const counts = { left: 0, right: 0 };
  for (let vertex = 0; vertex < position.count; vertex++) {
    const x = position.getX(vertex);
    const blend = waistBlend(x, position.getY(vertex), position.getZ(vertex));
    if (blend < 0.00001) continue;

    const mixed = new Map();
    for (let slot = 0; slot < 4; slot++) {
      const bone = sourceIndices.getComponent(vertex, slot);
      const weight = sourceWeights.getComponent(vertex, slot) * (1 - blend);
      if (weight > 0) mixed.set(bone, (mixed.get(bone) ?? 0) + weight);
    }
    for (const [bone, weight] of anchor) {
      mixed.set(bone, (mixed.get(bone) ?? 0) + weight * blend);
    }
    const selected = [...mixed].sort((a, b) => b[1] - a[1] || a[0] - b[0]).slice(0, 4);
    const total = selected.reduce((sum, [, weight]) => sum + weight, 0);
    for (let slot = 0; slot < 4; slot++) {
      indices.setComponent(vertex, slot, selected[slot]?.[0] ?? 0);
      weights.setComponent(vertex, slot, (selected[slot]?.[1] ?? 0) / total);
    }
    const changed = [0, 1, 2, 3].some(slot =>
      sourceIndices.getComponent(vertex, slot) !== indices.getComponent(vertex, slot) ||
      sourceWeights.getComponent(vertex, slot) !== weights.getComponent(vertex, slot));
    if (changed) counts[x > 0 ? 'left' : 'right']++;
  }
  if (!counts.left || !counts.right) throw Error('Hollow garment fit missed one side');
  geometry.setAttribute('skinIndex', indices);
  geometry.setAttribute('skinWeight', weights);
  return counts;
}

export function applyHollowRearWaistFit(root) {
  const result = { profile: 'hollow-rear-waist-r1', mode: 'local-skin-weights', vertices: {} };
  for (const [piece, name] of Object.entries(GARMENTS)) {
    const mesh = root.getObjectByName(name);
    if (!mesh?.isSkinnedMesh) throw Error('Hollow garment mesh missing ' + name);
    result.vertices[piece] = fitWeights(mesh.geometry, mesh.skeleton);
  }
  return result;
}
