import * as THREE from 'three';
import {loadFlareV5} from './src/v5/renderer.js';
import {loadAirFlareTrack,resolveV5Motion} from './src/v5/motions.js';
import {createAirFlareHomeLoop} from './src/v5/home-loop.js';
import {installR6} from './src/v5/deformation-r6/runtime/appearance/install.mjs';
import {captureMaterial} from './probe-hub-material.mjs';

function assert(condition,message){if(!condition)throw Error(message);}
async function digest(bytes){
  const result=await crypto.subtle.digest('SHA-256',bytes);
  return Array.from(new Uint8Array(result),n=>n.toString(16).padStart(2,'0')).join('');
}
function stateGeometry(a){
  const object=a.skinned.find(o=>o.material?.uniforms?.uV31Morph);
  assert(object,'Actual AF v31 pants selection failed');
  return object;
}
async function run(){
  const size=640,renderer=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
  renderer.setSize(size,size,false);renderer.setPixelRatio(1);
  document.body.append(renderer.domElement);
  const gl=renderer.getContext(),device=gl.getExtension('WEBGL_debug_renderer_info');
  const [full,loop]=await Promise.all(['airflare-track.json','airflare-loop-track.json'].map(n=>loadAirFlareTrack(n)));
  const home=createAirFlareHomeLoop(full,loop,246,0);
  const seam=(246+247.75)/120,wrapped=home.advance(seam,.25/120);
  const shots=[['full-178',178,null],['full-516',516,null],['full-517',517,null],
    ['loop-247.75',seam*120,home.sample(seam)],['loop-0',wrapped*120,home.sample(wrapped)],
    ['loop-1.5',247.5,home.sample(247.5/120)],
    ['flight-half',346.5,home.sample(346.5/120,.5)],['full-426',426,null]];
  assert(shots[3][2].frame>247 && shots[4][2].frame<.001,'Frozen host loop did not wrap');
  const cam=new THREE.PerspectiveCamera(full.cams.v0.f,1,.02,50);
  cam.position.fromArray(full.cams.v0.p);cam.lookAt(...full.cams.v0.t);cam.updateMatrixWorld(true);
  const create=async()=>{
    const scene=new THREE.Scene();scene.background=new THREE.Color('#f4efe6');
    const actor=await loadFlareV5(renderer,{scene,motion:resolveV5Motion('breaking-airflare'),animation:full,
      loopAnimation:loop,deformation:true,fixedPose:true});
    assert(actor.bodyDeformation==='r5','Actual AF loader fell through to legacy');
    return actor;
  };
  const buffers=new Uint8Array(size*size*4),offscreen=new THREE.WebGLRenderTarget(size,size);
  const copies=new Map();
  async function captureOffscreen(a) {
    const originals=[];
    a.root.traverse(object=>{
      if (!object.isMesh || !object.visible) return;
      const original=object.material;
      if(!copies.has(original))copies.set(original,captureMaterial(original));
      const copied=copies.get(original);
      if(original.uniforms?.uV31Morph)assert(copied.uniforms===original.uniforms,'Training hub detached a dynamic uniform');
      originals.push([object,original]);object.material=copied;
    });
    try{
      renderer.setRenderTarget(offscreen);renderer.render(a.scene,cam);
      renderer.readRenderTargetPixels(offscreen,0,0,size,size,buffers);
      assert(gl.getError()===gl.NO_ERROR,'Training hub material failed on the offscreen target');
      return await digest(buffers);
    }finally{
      renderer.setRenderTarget(null);
      for(const [object,original] of originals)object.material=original;
    }
  }
  async function sample(a,frame,loopSample){
    a.setProgress(frame/full.count,loopSample);
    renderer.render(a.scene,cam);
    gl.readPixels(0,0,size,size,gl.RGBA,gl.UNSIGNED_BYTE,buffers);
    assert(gl.getError()===gl.NO_ERROR,'WebGL failed to render');
    const pants=stateGeometry(a),u=pants.material.uniforms;
    const row={rgba:await digest(buffers),r7Position:await digest(pants.geometry.attributes.position.array),
      v31Texture:await digest(u.uV31Morph.value.image.data),draws:renderer.info.render.calls};
    if(u.uV31OutlineNormal)row.v31Outline=await digest(u.uV31OutlineNormal.value.image.data);
    const values=Object.values(u).filter(v=>v.value?.isMatrix4).flatMap(v=>v.value.elements);
    row.v31Matrices=await digest(new Float64Array(values));
    row.offscreenRgba=await captureOffscreen(a);
    return row;
  }
  const result={three:THREE.REVISION,gpu:device&&gl.getParameter(device.UNMASKED_RENDERER_WEBGL),
    viewport:[size,size],clock:{full:full.count,loop:loop.count,fps:full.fps},samples:{}};
  const base=await create();
  for(const [id,frame,s] of shots)result.samples[id]={frame,loop:s,base:await sample(base,frame,s)};
  base.dispose();
  const candidate=await create();
  const bones={};candidate.root.traverse(o=>{if(o.isBone)bones[o.name]=o;});
  const pants=stateGeometry(candidate),ink=pants.children.find(o=>o.userData.__outline);
  const original={pants:pants.material,ink:ink.material,g:pants.geometry,hook:candidate.scene.onBeforeRender};
  const url=new URL('./v5/af-deformation/surface.bin',document.baseURI);
  const response=await fetch(url,{redirect:'error'});assert(response.ok,'Surface alias was not served');
  const bytes=await response.arrayBuffer(),rig={root:candidate.root,bones,meshes:candidate.skinned,pants};
  const look=await installR6({rig},renderer,{surfaceBytes:bytes});
  assert(look.stats.modifiedSurfaces===8 && look.stats.modifiedHairMaterials>0,'Missing AF body/hair surface binding');
  assert(pants.material!==original.pants && ink.material!==original.ink,'Missing new materials');
  assert(pants.material.uniforms===original.pants.uniforms && ink.material.uniforms===original.ink.uniforms,'Detached AF r5 uniforms');
  assert(pants.material.userData.afBodyDeformation==='r5' && ink.material.userData.afBodyDeformation==='r5','Host clone marker missing');
  assert(candidate.scene.onBeforeRender===original.hook,'Host cloth callback was replaced');
  result.appearance=look.stats;result.uniformIdentity=true;result.hookIdentity=true;
  for(const [id,frame,s] of shots){
    const row=result.samples[id],next=await sample(candidate,frame,s);row.after=next;
    for(const k of ['r7Position','v31Texture','v31Matrices','v31Outline']){
      assert(next[k]===row.base[k],id+' host cloth differs in '+k);
    }
    assert(next.rgba!==row.base.rgba && next.offscreenRgba!==row.base.offscreenRgba &&
      next.draws===row.base.draws-1,id+' appearance not active');
  }
  assert(new Set(Object.values(result.samples).map(row=>row.after.r7Position)).size>1,'r7 pants positions did not animate');
  assert(new Set(Object.values(result.samples).map(row=>row.after.v31Texture)).size>1,'v31 morph did not animate');
  look.dispose();
  assert(pants.material===original.pants && ink.material===original.ink && pants.geometry===original.g,'Failed to restore r5 resources');
  const frame426=await sample(candidate,426,null);
  assert(frame426.rgba===result.samples['full-426'].base.rgba,'Original R5 image failed to restore after disposal');
  assert(frame426.offscreenRgba===result.samples['full-426'].base.offscreenRgba,'Original hub offscreen image failed to restore');
  result.afterDispose={originalMaterialsAndGeometry:true,frame426};
  candidate.dispose();for(const material of copies.values())material.dispose();offscreen.dispose();renderer.dispose();
  return result;
}
window.hostProof=run();
