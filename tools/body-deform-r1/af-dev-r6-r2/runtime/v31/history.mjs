import * as THREE from 'three';
import { applyCrotchFixV31 } from './exact.mjs';

// The legacy layers share a writable Float32 position. When an r7 component
// equals the previous v3.1 write, the reference reuses its previous input,
// even when r7 independently produced exactly that float on the new pose.
// Only vertices written by both layers can have this ambiguity.
export function createInputHistory(mesh, precision, exactOutline) {
  const { position, skinIndex, skinWeight, aV31L, aV31R } = mesh.geometry.attributes;
  if (!position.r7ControlIndices) throw Error('Missing r7 control index map');
  const control = new Uint8Array(position.count);
  for (const i of position.r7ControlIndices) control[i] = 1;
  const selected = [],
    morphSlots = [];
  let overlap = 0;
  for (let i = 0; i < position.count; i++) {
    const thigh = Math.max(aV31L.getX(i), aV31R.getX(i));
    if (!thigh) continue;
    if (control[i]) overlap++;
    const positionTarget = control[i] || precision === 'all' || (precision === 'mixed' && thigh < 0.99999);
    if (positionTarget || exactOutline) {
      selected.push(i);
      morphSlots.push(positionTarget);
    }
  }
  const ids = Uint16Array.from(selected);
  const geometry = new THREE.BufferGeometry();
  const scratch = new THREE.BufferAttribute(new Float32Array(3 * ids.length), 3).setUsage(
    THREE.DynamicDrawUsage
  );
  const data = scratch.array,
    input = position.array;
  for (let c = 0; c < ids.length; c++) {
    const p = 3 * ids[c];
    data[3 * c] = input[p];
    data[3 * c + 1] = input[p + 1];
    data[3 * c + 2] = input[p + 2];
  }
  geometry.setAttribute('position', scratch);
  let normal = null;
  if (exactOutline) {
    normal = new Float32Array(3 * ids.length);
    const source = mesh.geometry.getAttribute('normal');
    for (let j = 0; j < ids.length; j++) {
      normal[3 * j] = source.getX(ids[j]);
      normal[3 * j + 1] = source.getY(ids[j]);
      normal[3 * j + 2] = source.getZ(ids[j]);
    }
    geometry.setAttribute('normal', new THREE.BufferAttribute(normal, 3));
  }
  for (const [name, source] of [
    ['skinIndex', skinIndex],
    ['skinWeight', skinWeight]
  ]) {
    const packed = new THREE.BufferAttribute(
      new source.array.constructor(ids.length * 4),
      4,
      source.normalized
    );
    for (let i = 0; i < ids.length; i++)
      for (let c = 0; c < 4; c++) packed.setComponent(i, c, source.getComponent(ids[i], c));
    geometry.setAttribute(name, packed);
  }
  // The reference rounds Float64 intermediates to the same Float32 targets as r4.
  // The outline can consume its exact normal. Shading keeps its separate toonN.
  const proxy = {
    geometry,
    skeleton: mesh.skeleton,
    bindMatrix: mesh.bindMatrix,
    bindMatrixInverse: mesh.bindMatrixInverse
  };
  const exact = applyCrotchFixV31({ scene: {}, mesh: proxy, opts: { nrm: exactOutline ? 1 : 0 } });
  const previousBase = new Float32Array(data.length);
  let previousActive = false,
    version = -1;
  const dirty = [],
    raw = [];
  function restoreInput() {
    let restored = false;
    if (version === position.version) {
      for (let n = 0; n < dirty.length; n++) input[dirty[n]] = raw[n];
      restored = dirty.length > 0;
    }
    dirty.length = 0;
    raw.length = 0;
    return restored;
  }
  function update(active) {
    let upload = restoreInput();
    for (let j = 0; j < ids.length; j++) {
      const dest = 3 * ids[j],
        slot = 3 * j;
      for (let c = 0; c < 3; c++) {
        const i = dest + c,
          k = slot + c,
          current = input[i],
          previousWrite = data[k];
        data[k] = current;
        if (previousActive && current === previousWrite && current !== previousBase[k]) {
          dirty.push(i);
          raw.push(current);
          input[i] = previousBase[k];
          upload = true;
        }
        previousBase[k] = input[i];
      }
    }
    // Drive the independent scratch state with the pristine r7 inputs. The
    // visible shader receives the history-selected input via the usual r7 buffer.
    exact.update();
    if (upload) position.needsUpdate = true;
    previousActive = active;
    version = position.version;
    return dirty.length;
  }
  function reset() {
    restoreInput();
    exact.disable();
    previousActive = false;
    version = -1;
  }
  return { update, reset, restoreInput, vertices: overlap, ids, positions: data, morphSlots, normal };
}
