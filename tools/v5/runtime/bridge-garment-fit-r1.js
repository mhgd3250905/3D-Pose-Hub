import { Vector3 } from 'three';

// The four affected hem regions in the pinned garment's bind coordinates, in millimeters.
const hemSpots = [
  { center: [-74.5, 151, 68.5], outward: [-0.371, 0.929], inner: 6, outer: 17 },
  { center: [-142.3, 169.8, 13.3], outward: [-0.991, -0.137], inner: 7, outer: 20 },
  { center: [56.5, 177.5, -148], outward: [0.036, -0.999], inner: 5, outer: 16 },
  { center: [-148.7, 176.2, -75.2], outward: [-0.97, 0.24], inner: 6, outer: 16 },
];

function influence(distance, inner, outer) {
  const t = Math.max(0, Math.min(1, (distance - inner) / (outer - inner)));
  return 1 - t * t * (3 - 2 * t);
}

function garment(root, name, vertices, indices) {
  const mesh = root.getObjectByName(name);
  const positions = mesh?.geometry?.getAttribute('position');
  if (!mesh?.isSkinnedMesh || positions?.count !== vertices || mesh.geometry.index?.count !== indices) {
    throw Error('Bridge garment fit requires the pinned V5 garment mesh: ' + name);
  }
  return { mesh, positions, before: positions.array.slice() };
}

function seamKeys({ mesh, positions }) {
  const point = new Vector3();
  mesh.skeleton.update();
  return Array.from({ length: positions.count }, (_, i) => {
    mesh.getVertexPosition(i, point).applyMatrix4(mesh.matrixWorld);
    if (point.y < 0.88 || point.y > 1.065) return null;
    return point.toArray().map(value => Math.round(value * 1e6)).join(':');
  });
}

function bindKey(positions, i) {
  return [positions.getX(i), positions.getY(i), positions.getZ(i)].join(',');
}

function duplicateVertices(positions, key) {
  return Array.from({ length: positions.count }, (_, i) => i).filter(i => bindKey(positions, i) === key);
}

function adjustHem(positions, keys, stitched, radialMm, axialMm) {
  for (let i = 0; i < positions.count; i++) {
    if (stitched.has(keys[i])) continue;
    const x = positions.getX(i), y = positions.getY(i), z = positions.getZ(i);
    let dx = 0, dy = 0, dz = 0;
    for (const { center, outward, inner, outer } of hemSpots) {
      const distance = Math.hypot(x * 1000 - center[0], y * 1000 - center[1], z * 1000 - center[2]);
      if (distance >= outer) continue;
      const weight = influence(distance, inner, outer);
      dx += weight * radialMm * outward[0];
      dy += weight * axialMm;
      dz += weight * radialMm * outward[1];
    }
    if (dx === 0 && dy === 0 && dz === 0) continue;
    positions.setXYZ(i, x + dx * 0.001, y + dy * 0.001, z + dz * 0.001);
  }
}

function finish({ mesh, positions, before }) {
  positions.needsUpdate = true;
  mesh.geometry.computeBoundingBox();
  mesh.geometry.computeBoundingSphere();
  const stride = positions.isInterleavedBufferAttribute ? positions.data.stride : positions.itemSize;
  const offset = positions.isInterleavedBufferAttribute ? positions.offset : 0;
  const after = positions.array;
  let vertices = 0;
  for (let vertex = 0; vertex < positions.count; vertex++) {
    const i = offset + vertex * stride;
    if (before[i] !== after[i] || before[i + 1] !== after[i + 1] || before[i + 2] !== after[i + 2]) vertices++;
  }
  return vertices;
}

export function applyFullBridgeGarmentFit(root) {
  const shirt = garment(root, 'CoachV3r3_2', 28571, 167784);
  const pants = garment(root, 'CoachV3r3_3', 39501, 235092);
  const s = shirt.positions, p = pants.positions;
  const shirtKeys = seamKeys(shirt), pantsKeys = seamKeys(pants);
  const pantsSeam = new Set(pantsKeys.filter(Boolean));
  const stitched = new Set(shirtKeys.filter(key => pantsSeam.has(key)));
  if (stitched.size !== 419) throw Error('Unexpected bridge waist seam topology');

  // Keep the paired stitch loop together. Adjust the fabric on each side of it.
  const rear = duplicateVertices(s, bindKey(s, 3510));
  const sideKey = bindKey(p, 5988);
  if (sideKey !== bindKey(s, 19961)) throw Error('Unexpected bridge waist stitch pair');
  const sideShirt = duplicateVertices(s, sideKey);
  const sidePants = duplicateVertices(p, sideKey);
  adjustHem(s, shirtKeys, stitched, -0.25, 0.5);
  adjustHem(p, pantsKeys, stitched, 0, -0.5);
  for (const i of rear) s.setXYZ(i, s.getX(i) + 0.00035, s.getY(i) + 0.00030, s.getZ(i));
  for (const i of sideShirt) s.setX(i, s.getX(i) + 0.00008);
  for (const i of sidePants) p.setX(i, p.getX(i) + 0.00008);
  for (const i of sideShirt) {
    for (const j of sidePants) {
      if (bindKey(s, i) !== bindKey(p, j)) throw Error('Bridge garment fit split a stitch pair');
    }
  }

  const shirtVertices = finish(shirt);
  const pantsVertices = finish(pants);
  return { id: 'bridge-waist-r1', vertices: shirtVertices + pantsVertices, shirtVertices, pantsVertices, stitchedPositions: stitched.size };
}
