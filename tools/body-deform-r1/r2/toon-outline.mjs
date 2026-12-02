// The reference shader assigns hand ink width from bone names. Its precomputed
// values remain valid on r2 because every original vertex keeps its index.
export function applyApprovedOutline(meshes, bytes) {
  if (!meshes[0].geometry.hasAttribute('olW')) return;
  const values = new DataView(bytes);
  const count = meshes.reduce((sum, mesh) => sum + mesh.geometry.attributes.position.count, 0);
  if (values.byteLength < 4 || (values.byteLength - 4) % 8 || values.getUint32(0, true) !== count) {
    throw Error('Outline patch does not match the r2 mesh');
  }
  let cursor = 4, base = 0;
  for (const mesh of meshes) {
    const attribute = mesh.geometry.attributes.olW;
    const end = base + attribute.count;
    while (cursor < values.byteLength && values.getUint32(cursor, true) < end) {
      const vertex = values.getUint32(cursor, true) - base;
      if (vertex < 0) throw Error('Outline patch vertex order is invalid');
      attribute.setX(vertex, values.getFloat32(cursor + 4, true));
      cursor += 8;
    }
    attribute.needsUpdate = true;
    base = end;
  }
  if (cursor !== values.byteLength) throw Error('Outline patch exceeds vertex range');
}
