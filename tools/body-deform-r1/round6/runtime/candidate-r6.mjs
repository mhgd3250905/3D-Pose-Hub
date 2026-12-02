import {BufferAttribute} from 'three';
import {ZSTDDecoder} from 'three/addons/libs/zstddec.module.js';
import layout from '../model/surface-layout.mjs';
import {shadeHair,shadeOutline,shadeSurface} from './surface-shader.mjs';

const installed = new WeakSet();
let surfacePromise;

async function loadSurface() {
  const url = new URL('../model/candidate-r6.surface.zst', import.meta.url);
  let compressed;
  if (url.protocol === 'file:') {
    const {readFile} = await import('node:fs/promises');
    compressed = await readFile(url);
  } else {
    const response = await fetch(url);
    if (!response.ok) throw Error('Cannot load R6 surface table: '+response.status);
    compressed = new Uint8Array(await response.arrayBuffer());
  }
  if (compressed.length !== layout.bytes) throw Error('R6 surface table length mismatch');
  if (globalThis.crypto?.subtle) {
    const hash = await crypto.subtle.digest('SHA-256',compressed);
    const signature = Array.from(new Uint8Array(hash),v=>v.toString(16).padStart(2,'0')).join('');
    if (signature !== layout.sha256) throw Error('R6 surface table fingerprint mismatch');
  }
  const decoder = new ZSTDDecoder();
  await decoder.init();
  const raw = decoder.decode(compressed,layout.decodedBytes);
  if (raw.length !== layout.decodedBytes) throw Error('R6 decoded table length mismatch');
  return raw;
}

function sharedSurface() {
  if (!surfacePromise) surfacePromise = loadSurface().catch(error=>{
    surfacePromise = undefined;
    throw error;
  });
  return surfacePromise;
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

/** Install on a fully prepared R5 playback rig. Its own host owns frame updates. */
export async function installR6(actor, renderer) {
  const rig = actor?.rig ?? actor?.player?.rig;
  if (rig?.meshes?.length !== layout.meshes.length) throw Error('Expected the AF R5 eight-surface rig');
  if (installed.has(rig)) throw Error('R6 is already installed on this rig');
  installed.add(rig);
  const undo = [];
  const stats = {surfaceBytes:layout.bytes,attributeBytes:layout.decodedBytes,addedTriangles:0,
    savedOutlineTriangles:0,omittedOutlineDraws:0,modifiedSurfaces:0,modifiedHairMaterials:0};
  let disposed = false;
  function dispose() {
    if (disposed) return;
    disposed = true;
    for (const restore of undo.reverse()) restore();
    installed.delete(rig);
  }
  function changeMaterial(mesh, patch) {
    const original = mesh.material;
    const owned = original.clone();
    owned.uniforms = original.uniforms;
    try { patch(owned); } catch (error) { owned.dispose(); throw error; }
    mesh.material = owned;
    undo.push(()=>{mesh.material = original; owned.dispose();});
  }
  try {
    const raw = await sharedSurface();
    for (let i=0;i<layout.meshes.length;i++) {
      const mesh=rig.meshes[i], geometry=mesh.geometry, row=layout.meshes[i];
      if (geometry.attributes.position.count !== row.vertices || geometry.index.count !== row.triangles*3)
        throw Error('Unexpected model topology at '+row.role);
      const outline = mesh.children.find(c=>c.userData.__outline);
      if (!outline || outline.geometry!==geometry || !geometry.attributes.toonN)
        throw Error('Install the R5 toon, outline and player before R6');
      const offset = raw.byteOffset + row.offset;
      const feature = new Uint8Array(raw.buffer,offset,4*row.vertices);
      const delta = new Int8Array(raw.buffer,offset+4*row.vertices,3*row.vertices);
      const palette = getPalette(geometry.getAttribute('toonW'),row.role);
      const original = geometry.getAttribute('toonN');
      geometry.setAttribute('toonN',mergedNormals(original,delta));
      undo.push(()=>geometry.setAttribute('toonN',original));
      if (row.role!=='sock') {
        if (geometry.hasAttribute('r6Feature')) throw Error('An R6 surface attribute already exists');
        geometry.setAttribute('r6Feature',new BufferAttribute(feature,4,true));
        undo.push(()=>geometry.deleteAttribute('r6Feature'));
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

