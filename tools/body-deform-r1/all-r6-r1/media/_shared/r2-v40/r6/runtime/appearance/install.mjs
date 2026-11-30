import {BufferAttribute,BufferGeometry} from 'three';
import {ZSTDDecoder} from '../vendor/zstddec.module.js';
import {asBytes,resources,sha256} from '../resources.mjs';
import layout from './surface-layout.mjs';
import {shadeHair,shadeOutline,shadeSurface} from './surface-shader.mjs';

const installed = new WeakSet();
const caches = new WeakMap();

async function decodeSurface(compressed) {
  if (compressed.length !== layout.bytes || await sha256(compressed)!==layout.sha256)
    throw Error('R6 surface table fingerprint mismatch');
  const decoder = new ZSTDDecoder();
  await decoder.init();
  const raw = decoder.decode(compressed,layout.decodedBytes);
  if (raw.length !== layout.decodedBytes || await sha256(raw)!==layout.decodedSha256)
    throw Error('R6 decoded table fingerprint mismatch');
  return raw;
}

function sharedSurface(options) {
  if (options.surfaceBytes!=null) return decodeSurface(asBytes(options.surfaceBytes));
  const source=resources(options);
  let cache=caches.get(source.readBytes);
  if (!cache) {cache=new Map();caches.set(source.readBytes,cache);}
  const key=source.root.href;
  if (!cache.has(key)) cache.set(key,source.read('assets/af-r6-surface.zst')
    .then(decodeSurface).catch(error=>{cache.delete(key);throw error;}));
  return cache.get(key);
}

function getPalette(attribute, role) {
  const index = {skin:0, shirt:1, pants:2, sock:3, hand:0, laces:3, upper:3, sole:3}[role];
  const weights = attribute?.array;
  if (!weights || attribute.itemSize!==4) throw Error('Missing R5 toon palette');
  for (let i=0; i<weights.length; i++) {
    if (weights[i]!==((i&3)===index ? 1 : 0)) throw Error('R6 palette differs on '+role);
  }
  return index;
}

// Compute the static expression that the R6 body vertex shader previously
// evaluated every draw. Signed normalized bytes map -127..127 to -1..1.
function mergedNormals(original, delta) {
  const source = original.array;
  const result = new Float32Array(source.length);
  const f32 = Math.fround;
  for (let i=0; i<source.length; i+=3) {
    const x = f32(source[i]   + 0.5*f32(delta[i]/127));
    const y = f32(source[i+1] + 0.5*f32(delta[i+1]/127));
    const z = f32(source[i+2] + 0.5*f32(delta[i+2]/127));
    const dot = f32(f32(f32(x*x)+f32(y*y))+f32(z*z));
    const inv = dot>0 ? f32(1/Math.sqrt(dot)) : 0;
    result[i]=x*inv; result[i+1]=y*inv; result[i+2]=z*inv;
  }
  return new BufferAttribute(result,3);
}

// Private attribute bindings let two skinned actors share the same original GLTF
// buffers. The host still updates its existing position and deformation attributes.
function isolateBindings(mesh, outline, undo) {
  const original=mesh.geometry;
  const geometry=new BufferGeometry();
  geometry.name=original.name;
  geometry.setIndex(original.index);
  for (const [name,attribute] of Object.entries(original.attributes)) geometry.setAttribute(name,attribute);
  geometry.morphAttributes=original.morphAttributes;
  geometry.morphTargetsRelative=original.morphTargetsRelative;
  geometry.groups=original.groups;
  geometry.drawRange={...original.drawRange};
  geometry.boundingSphere=original.boundingSphere;
  geometry.boundingBox=original.boundingBox;
  mesh.geometry=outline.geometry=geometry;
  undo.push(()=>{
    mesh.geometry=outline.geometry=original;
    // Three removes GPU buffers for all attached attributes on disposal. Leave
    // only this actor's normal/feature attached so the host's buffers survive.
    geometry.setIndex(null);
    geometry.morphAttributes={};
    for (const [name,attribute] of Object.entries(original.attributes)) {
      if (geometry.getAttribute(name)===attribute) geometry.deleteAttribute(name);
    }
    geometry.dispose();
  });
  return geometry;
}

/** Install after the host's toon/outline and any externally owned deformation layer. */
export async function installR6(actor, renderer, options={}) {
  const rig = actor?.rig ?? actor?.player?.rig ?? actor;
  if (rig?.meshes?.length !== layout.meshes.length) throw Error('Expected the AF R5 eight-surface rig');
  const owner=rig.root ?? rig;
  if (installed.has(owner)) throw Error('R6 is already installed on this rig');
  installed.add(owner);
  const undo = [];
  const stats = {surfaceBytes:layout.bytes,attributeBytes:layout.decodedBytes,addedTriangles:0,
    savedOutlineTriangles:0,omittedOutlineDraws:0,modifiedSurfaces:0,modifiedHairMaterials:0};
  let disposed = false;
  function dispose() {
    if (disposed) return;
    disposed = true;
    for (const restore of undo.reverse()) restore();
    installed.delete(owner);
  }
  function changeMaterial(mesh, patch) {
    const original = mesh.material;
    const owned = original.clone();
    owned.uniforms = original.uniforms;
    try { patch(owned); } catch (error) { owned.dispose(); throw error; }
    mesh.material = owned;
    const beforeRender=mesh.onBeforeRender;
    const kneeInk=Object.hasOwn(original.defines ?? {}, 'TORSO_KNEE_INK');
    if (kneeInk) {
      mesh.onBeforeRender = function (...args) {
        beforeRender.apply(this, args);
        owned.uniformsNeedUpdate = true;
      };
    }
    undo.push(()=>{
      if (kneeInk) mesh.onBeforeRender=beforeRender;
      mesh.material=original;
      owned.dispose();
    });
  }
  try {
    const raw = await sharedSurface(options);
    for (let i=0;i<layout.meshes.length;i++) {
      const mesh=rig.meshes[i], row=layout.meshes[i];
      if (mesh.geometry.attributes.position.count !== row.vertices || mesh.geometry.index.count !== row.triangles*3)
        throw Error('Unexpected model topology at '+row.role);
      const outline = mesh.children.find(c=>c.userData.__outline);
      if (!outline || outline.geometry!==mesh.geometry || !mesh.geometry.attributes.toonN)
        throw Error('Install the R5 toon, outline and player before R6');
      const geometry=isolateBindings(mesh,outline,undo);
      const offset = raw.byteOffset + row.offset;
      const feature = new Uint8Array(raw.buffer,offset,4*row.vertices);
      const delta = new Int8Array(raw.buffer,offset+4*row.vertices,3*row.vertices);
      const palette = getPalette(geometry.getAttribute('toonW'),row.role);
      const original = geometry.getAttribute('toonN');
      geometry.setAttribute('toonN',mergedNormals(original,delta));
      if (row.role!=='sock') {
        if (geometry.hasAttribute('r6Feature')) throw Error('An R6 surface attribute already exists');
        geometry.setAttribute('r6Feature',new BufferAttribute(feature,4,true));
      }
      changeMaterial(mesh,material=>shadeSurface(material,row.role,palette));
      stats.modifiedSurfaces++;
      if (row.role==='laces') {
        const visible=outline.visible;
        outline.visible=false;
        undo.push(()=>{outline.visible=visible;});
        stats.omittedOutlineDraws++;
        stats.savedOutlineTriangles += row.triangles;
      } else {
        changeMaterial(outline,material=>shadeOutline(material,row.role,palette));
      }
    }
    rig.bones.head.traverse(node=>{
      if (!node.isMesh || !node.material?.fragmentShader?.includes('ring * face * 0.6')) return;
      changeMaterial(node,shadeHair);
      stats.modifiedHairMaterials++;
    });
    return {version:'candidate-r6',stats,dispose};
  } catch (error) {
    dispose();
    throw error;
  }
}

