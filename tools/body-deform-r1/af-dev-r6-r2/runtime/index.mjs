import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import {prepareRig} from './rig.mjs';
import {resources,asBuffer} from './resources.mjs';
import {readTrack} from './track.mjs';
import {applyApprovedOutline} from './outline.mjs';
import {loadR7Resources,createR7} from './r7.mjs';
import {createV31} from './v31/runtime.mjs';
import {installR6} from './appearance/install.mjs';

export {prepareRig,installR6};

const playbackOwners=new WeakSet();
const appearances=new WeakMap();
const sharedWidths=new WeakMap();

function checkThree() {
  if (THREE.REVISION!=='170') throw Error('AF r6 requires three@0.170.0');
}
async function parseGlb(bytes) {
  return new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(asBuffer(bytes),'');
}
/** Load a fresh model instance. The caller owns the returned scene and its GLTF resources. */
export async function loadAFModel(options={}) {
  checkThree();
  return (await parseGlb(await resources(options).verified('model'))).scene;
}
function hasToon(rig) {
  return rig.pants.material.isShaderMaterial &&
    rig.pants.children.some(o=>o.userData.__outline && o.geometry===rig.pants.geometry);
}
async function approvedWidths(rig,source) {
  if (rig.meshes.some(m=>!m.geometry.hasAttribute('olW'))) throw Error('Expected toon-r5 outline widths');
  const copies=rig.meshes.map(mesh=>{
    const original=mesh.geometry.getAttribute('olW');
    return {geometry:{attributes:{olW:original.clone(),position:mesh.geometry.getAttribute('position')},
      hasAttribute:name=>mesh.geometry.hasAttribute(name)}};
  });
  applyApprovedOutline(copies,asBuffer(await source.verified('outline')));
  const leases=[];
  for(let i=0;i<rig.meshes.length;i++) {
    const g=rig.meshes[i].geometry,original=g.getAttribute('olW'),patch=copies[i].geometry.attributes.olW;
    let lease=sharedWidths.get(g);
    if(!lease && patch.array.some((v,n)=>v!==original.array[n])) {
      lease={original,patch,users:0};
      sharedWidths.set(g,lease);
      g.setAttribute('olW',patch);
    }
    if(lease){lease.users++;leases.push([g,lease]);}
  }
  return ()=>{
    for(const [g,lease] of leases) {
      if(--lease.users===0) {
        if(g.getAttribute('olW')===lease.patch)g.setAttribute('olW',lease.original);
        sharedWidths.delete(g);
      }
    }
    leases.length=0;
  };
}

/** Install the approved R6 look on a prepared rig, including the pinned toon, hair and outline. */
export async function installToon({rig,...options}) {
  checkThree();
  if (!rig?.pants) throw Error('prepareRig(root) is required before installing toon');
  const existing=appearances.get(rig.root);
  if (existing) return existing;
  const source=resources(options);
  const ready=(async()=>{
    if (hasToon(rig)) {
      const release=await approvedWidths(rig,source);
      try {
        const look=await installR6(rig,options.renderer,options);
        let disposed=false;
        return {rig,version:look.version,stats:look.stats,dispose(){
          if(disposed)return;
          if(playbackOwners.has(rig.root))throw Error('Dispose the playback before its appearance');
          disposed=true;
          look.dispose();
          release();
          appearances.delete(rig.root);
        }};
      } catch(error) {release();throw error;}
    }
    const [{applyToon},hair,outline]=await Promise.all([
      import('./toon.mjs'),source.verified('hair').then(parseGlb),source.verified('outline')
    ]);
    const prior=rig.meshes.map(m=>[m,m.geometry,m.material]);
    const before=new Set();
    rig.root.traverse(o=>before.add(o));
    const ownedMaterials=new Set(),ownedGeometry=new Set(),additions=[];
    let disposed=false,look;
    function recordAdditions() {
      rig.root.traverse(o=>{
        if (before.has(o))return;
        additions.push(o);
        if (o.geometry) ownedGeometry.add(o.geometry);
        if (o.material) ownedMaterials.add(o.material);
      });
    }
    function cleanup(force=false) {
      if (disposed) return;
      if (!force && playbackOwners.has(rig.root)) throw Error('Dispose the playback before its appearance');
      disposed=true;
      look?.dispose();
      for (const obj of additions) if (before.has(obj.parent)) obj.removeFromParent();
      for (const [mesh,geometry,material] of prior) {
        if (mesh.geometry!==geometry) ownedGeometry.add(mesh.geometry);
        if (mesh.material!==material) ownedMaterials.add(mesh.material);
        mesh.geometry=geometry;
        mesh.material=material;
      }
      for (const g of ownedGeometry) g.dispose();
      for (const mat of ownedMaterials) mat.dispose();
      before.clear();ownedGeometry.clear();ownedMaterials.clear();prior.length=0;additions.length=0;
      appearances.delete(rig.root);
    }
    try {
      for (const [mesh] of prior) mesh.geometry=mesh.geometry.clone();
      applyToon({root:rig.root,bones:rig.bones,skinned:rig.meshes,hair});
      applyApprovedOutline(rig.meshes,asBuffer(outline));
      recordAdditions();
      look=await installR6(rig,options.renderer,options);
      return {rig,version:look.version,stats:look.stats,dispose:()=>cleanup()};
    } catch(error) {
      // Installation is transactional even when the GLTF's shape is incompatible.
      if (!additions.length) recordAdditions();
      cleanup(true);throw error;
    }
  })();
  appearances.set(rig.root,ready);
  try {return await ready;} catch(error) {appearances.delete(rig.root);throw error;}
}

/** Attach one controller to a single actor. setFrame advances bones and pants before the host renders. */
export async function createAFPlayback(options={}) {
  checkThree();
  const root=options.rig?.root ?? options.root;
  if (!root?.isObject3D) throw TypeError('Supply a prepared rig or a GLTF root');
  if (playbackOwners.has(root)) throw Error('AF playback already owns this actor');
  playbackOwners.add(root);
  let v31,r7,geometry,originalGeometry,bindings=[],ownedAppearance,appearance,rig,clip;
  let frame=-1,disposed=false,request=0;
  const snapshots=[];
  const source=resources(options);
  function dispose() {
    if(disposed)return;
    disposed=true;
    ++request;
    v31?.dispose();
    for (const [mesh,material] of bindings) {
      mesh.geometry=originalGeometry;
      if(!v31 && mesh.material!==material){mesh.material.dispose();mesh.material=material;}
    }
    geometry?.dispose();
    for(const [bone,p,q,s] of snapshots) {
      bone.position.copy(p);bone.quaternion.copy(q);bone.scale.copy(s);
    }
    root.updateMatrixWorld(true);
    playbackOwners.delete(root);
    ownedAppearance?.dispose();
    // The caller may retain this disposed controller. Release its decoded track and WASM heap.
    clip=null;r7=null;v31=null;ownedAppearance=null;appearance=null;geometry=null;originalGeometry=null;bindings=[];snapshots.length=0;
  }
  try {
    rig=options.rig ?? prepareRig(root);
    if(!rig.pants?.isSkinnedMesh || !rig.base || !rig.bones)throw Error('Incomplete AF rig');
    const [shared,initial]=await Promise.all([
      loadR7Resources(source),readTrack(rig,source,options.track,options.helperTrack)
    ]);
    clip=initial;
    if(appearances.has(root)) appearance=await appearances.get(root);
    else appearance=ownedAppearance=await installToon({...options,rig});
    for(const b of Object.values(rig.bones))snapshots.push([b,b.position.clone(),b.quaternion.clone(),b.scale.clone()]);
    originalGeometry=rig.pants.geometry;
    geometry=originalGeometry.clone();
    rig.pants.traverse(o=>{
      if(o.isSkinnedMesh && o.geometry===originalGeometry) bindings.push([o,o.material]);
    });
    for (const [mesh] of bindings) mesh.geometry=geometry;
    r7=await createR7(rig,shared);
    v31=createV31(rig,options.renderer,{precision:'mixed',outline:'exact'});
  } catch(error) {dispose();throw error;}
  function checkAlive(){if(disposed)throw Error('AF playback has been disposed');}
  async function setTrack(track,helperTrack) {
    checkAlive();
    const token=++request;
    const next=await readTrack(rig,source,track,helperTrack);
    checkAlive();
    if(token!==request)throw Error('AF track switch was superseded');
    v31.reset();r7.reset();
    clip=next;frame=-1;
  }
  function setFrame(index) {
    checkAlive();
    if(!Number.isInteger(index) || index<0 || index>=clip.track.frames.length)throw RangeError('Invalid AF source frame');
    if(index===frame)return;
    clip.apply(index);
    r7.update();v31.update();
    frame=index;
  }
  return {rig,setFrame,setTrack,dispose,get frame(){return frame;},get track(){return clip?.track;},
    get manifest(){return clip?.manifest;},get stats(){return {r7:r7?.stats,v31:v31?.stats,appearance:appearance?.stats};}
  };
}
