import {BufferAttribute} from 'three';
import {ZSTDDecoder} from '../../all-r6-r1/media/_shared/r2-v40/r6/runtime/vendor/zstddec.module.js';
import {asBytes, sha256} from '../../all-r6-r1/media/_shared/r2-v40/r6/runtime/resources.mjs';
import layout from '../../all-r6-r1/media/_shared/r2-v40/r6/runtime/appearance/surface-layout.mjs';
import {shadeOutline, shadeSurface} from '../../all-r6-r1/media/_shared/r2-v40/r6/runtime/appearance/surface-shader.mjs';

const modelSha = '06fb4e73e82a7f47ccc9b42cb16a736feb110f2ff64aa4126f89aedf06372899';
const paletteSlots = {skin: 0, shirt: 1, pants: 2, sock: 3, hand: 0, laces: 3, upper: 3, sole: 3};
const witnesses = new WeakMap();
const active = new WeakSet();

/** Call before the V5 renderer applies grip geometry, cloth weights or toon materials. */
export async function captureV5Topology({meshes, glb}) {
  if (await sha256(asBytes(glb)) !== modelSha || meshes.length !== layout.meshes.length) {
    throw Error('R7 requires the frozen V5 production model');
  }
  const rows = meshes.map((mesh, i) => {
    const {role, vertices, triangles} = layout.meshes[i];
    const {attributes, index} = mesh.geometry;
    if (!mesh.isSkinnedMesh || attributes.position.count !== vertices || index?.count !== triangles * 3) {
      throw Error(`Unexpected V5 source primitive: ${role}`);
    }
    return {mesh, indices: index.array.slice(), position: attributes.position};
  });
  const token = {};
  witnesses.set(token, rows);
  return token;
}

function checkIndices(previous, current, role) {
  if (!current || current.length > previous.length || current.length % 3 !== 0 || !current.length) {
    throw Error(`Invalid V5 face list: ${role}`);
  }
  if (previous.length !== current.length && role !== 'skin' && role !== 'hand') {
    throw Error(`Only V5 grip cuts on hand surfaces are supported: ${role}`);
  }
  let next = 0;
  for (let i = 0; i < previous.length && next < current.length; i += 3) {
    if (previous[i] === current[next] && previous[i+1] === current[next+1] && previous[i+2] === current[next+2]) next += 3;
  }
  if (next !== current.length) throw Error(`V5 triangles were inserted or reordered: ${role}`);
  return (previous.length - current.length) / 3;
}

async function decodeSurface(surfaceBytes) {
  const bytes = asBytes(surfaceBytes);
  if (bytes.length !== layout.bytes || await sha256(bytes) !== layout.sha256) throw Error('R6 surface checksum mismatch');
  const decoder = new ZSTDDecoder();
  await decoder.init();
  const raw = decoder.decode(bytes, layout.decodedBytes);
  if (raw.length !== layout.decodedBytes || await sha256(raw) !== layout.decodedSha256) {
    throw Error('R6 decoded surface checksum mismatch');
  }
  return raw;
}

function applyNormalTable(attribute, delta) {
  const source = attribute.array;
  const f32 = Math.fround;
  for (let i = 0; i < source.length; i += 3) {
    const x = f32(source[i] + 0.5 * f32(delta[i] / 127));
    const y = f32(source[i+1] + 0.5 * f32(delta[i+1] / 127));
    const z = f32(source[i+2] + 0.5 * f32(delta[i+2] / 127));
    const dot = f32(f32(f32(x*x) + f32(y*y)) + f32(z*z));
    const inverse = dot > 0 ? f32(1 / Math.sqrt(dot)) : 0;
    source[i] = x * inverse;
    source[i+1] = y * inverse;
    source[i+2] = z * inverse;
  }
  attribute.needsUpdate = true;
}

function installMaterial(mesh, patch, undo) {
  const previous = mesh.material;
  const material = previous.clone();
  material.uniforms = previous.uniforms;
  try { patch(material); } catch (error) { material.dispose(); throw error; }
  const hook = mesh.onBeforeRender;
  const kneeInk = Object.hasOwn(previous.defines ?? {}, 'TORSO_KNEE_INK');
  if (kneeInk) {
    mesh.onBeforeRender = function(...args) {
      hook.apply(this, args);
      material.uniformsNeedUpdate = true;
    };
  }
  mesh.material = material;
  undo.push(() => {
    if (kneeInk) mesh.onBeforeRender = hook;
    mesh.material = previous;
    material.dispose();
  });
}

/** Apply the frozen R6 surface to the original live V5 renderer without changing its skinned geometry. */
export async function installV5Appearance({witness, surfaceBytes}) {
  const rows = witnesses.get(witness);
  if (!rows || rows.some(({mesh}) => active.has(mesh.geometry))) throw Error('Expected an unused V5 appearance witness');
  const raw = await decodeSurface(surfaceBytes);
  const undo = [];
  const stats = {surfaces: 0, v5GripTrianglesRemoved: 0, omittedLaceOutlineTriangles: 0};
  function dispose() {
    while (undo.length) undo.pop()();
  }
  try {
    for (const [i, {mesh, indices, position}] of rows.entries()) {
      const {geometry} = mesh;
      const {role, vertices, offset, triangles} = layout.meshes[i];
      const outline = mesh.children.find(child => child.userData.__outline);
      const toon = geometry.getAttribute('toonN');
      const palette = geometry.getAttribute('toonW');
      if (active.has(geometry) || geometry.getAttribute('position') !== position || outline?.geometry !== geometry ||
          !(toon?.array instanceof Float32Array) || toon.array.length !== vertices * 3 ||
          palette?.itemSize !== 4 || palette.count !== vertices || geometry.hasAttribute('r6Feature')) {
        throw Error(`V5 appearance is incompatible at ${role}`);
      }
      const slot = paletteSlots[role];
      if (!palette.array.every((value, index) => value === (index % 4 === slot ? 1 : 0))) {
        throw Error(`Unexpected V5 one-hot palette at ${role}`);
      }
      stats.v5GripTrianglesRemoved += checkIndices(indices, geometry.index?.array, role);
      active.add(geometry);
      const before = toon.array.slice();
      undo.push(() => {
        if (role !== 'sock') geometry.deleteAttribute('r6Feature');
        toon.array.set(before);
        toon.needsUpdate = true;
        active.delete(geometry);
      });
      const start = raw.byteOffset + offset;
      const delta = new Int8Array(raw.buffer, start + 4 * vertices, 3 * vertices);
      applyNormalTable(toon, delta);
      if (role !== 'sock') geometry.setAttribute('r6Feature', new BufferAttribute(new Uint8Array(raw.buffer, start, 4 * vertices), 4, true));
      installMaterial(mesh, material => shadeSurface(material, role, slot), undo);
      if (role === 'laces') {
        const visible = outline.visible;
        outline.visible = false;
        undo.push(() => { outline.visible = visible; });
        stats.omittedLaceOutlineTriangles = triangles;
      } else {
        installMaterial(outline, material => shadeOutline(material, role, slot), undo);
      }
      stats.surfaces++;
    }
    return {id: 'all-r7-r1-v5-surface-r6', stats, dispose};
  } catch (error) {
    dispose();
    throw error;
  }
}
