import * as THREE from 'three';

const prefix = '/relocated/host/articles/af/';
const primaryNames = new Set(['pelvis','spineLower','spineUpper','torso','neck','head']);
for (const side of ['left','right']) {
  for (const joint of ['Scapula','UpperArm','Forearm','Hand','Thigh','Shin','Patella','Foot']) {
    primaryNames.add(side+joint);
  }
}
const hex = buffer => Array.from(new Uint8Array(buffer), x=>x.toString(16).padStart(2,'0')).join('');
const sha = async bytes => hex(await crypto.subtle.digest('SHA-256',bytes));

async function reject(work,label) {
  try { await work(); } catch { return label; }
  throw Error('Expected rejection for '+label);
}

function inventory(root) {
  const items=[];
  root.traverse(obj=>{if(obj.isMesh)items.push([obj,obj.geometry,obj.material,obj.visible]);});
  return items;
}
function sameInventory(before,root) {
  const after=inventory(root);
  return before.length===after.length && before.every((item,i)=>item.every((x,j)=>x===after[i][j]));
}

export async function run(mode) {
  if (THREE.REVISION!=='170') throw Error('Expected Three r170');
  const lib=await import(prefix+'runtime/index.mjs');
  const descriptor=await (await fetch(prefix+(mode==='zip'?'af-r6-deformation.json':'af-r5-deformation.json'))).json();
  const source=async key=>(await fetch(prefix+descriptor[key].source.path)).json();
  const full=await source('full'), loop=await source('loop');
  if (full.frames.length!==661 || loop.frames.length!==248) throw Error('Wrong track lengths');
  const scene=new THREE.Scene();
  scene.background=new THREE.Color(0xe9f0f5);
  const cam=full.cams.v0,camera=new THREE.PerspectiveCamera(cam.f,1,.02,50);
  camera.position.fromArray(cam.p);camera.lookAt(...cam.t);camera.updateMatrixWorld(true);
  const canvas=document.createElement('canvas');
  const renderer=new THREE.WebGLRenderer({canvas,antialias:true,preserveDrawingBuffer:true});
  renderer.outputColorSpace=THREE.SRGBColorSpace;
  renderer.setSize(640,640,false);
  const gl=renderer.getContext(), ext=gl.getExtension('WEBGL_debug_renderer_info');
  const gpu=ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER);
  const gpuPixels=new Uint8Array(640*640*4);
  const packRoot=new URL(prefix,location.href),reads=new Set();
  const readBytes=async url=>{
    if (url.origin!==location.origin || !url.pathname.startsWith(prefix)) throw Error('Byte reader escaped the package');
    reads.add(url.pathname.slice(prefix.length));
    const response=await fetch(url);
    if(!response.ok)throw Error('Failed to load '+url);
    return response.arrayBuffer();
  };
  const root=await lib.loadAFModel({packRoot,readBytes});
  scene.add(root);
  const original=inventory(root),rig=lib.prepareRig(root);
  const appearance=await lib.installToon({rig,scene,renderer,camera,packRoot,readBytes});
  const beforePlayback=inventory(root);
  async function renderHash(target) {
    renderer.render(target,camera);
    gl.readPixels(0,0,640,640,gl.RGBA,gl.UNSIGNED_BYTE,gpuPixels);
    if(gl.getError()!==gl.NO_ERROR)throw Error('Appearance-only WebGL draw failed');
    return sha(gpuPixels);
  }
  const appearanceOnly=await renderHash(scene);
  let controller,look;
  async function attach(options) {
    controller=await lib.createAFPlayback({rig,renderer,...options});
    if(mode==='frozen-r6')look=await (await import('/reference/runtime/candidate-r6.mjs')).installR6(controller,renderer);
  }
  function release() {
    look?.dispose(); look=null;
    controller.dispose(); controller.dispose();
  }
  await attach({});
  const names=Object.keys(rig.bones).sort();
  if(names.length!==86 || names.filter(n=>primaryNames.has(n)).length!==22)throw Error('Wrong skeleton');
  const matrices=new Float64Array(926*86*16),rows=[];
  const invalid=[await reject(()=>lib.createAFPlayback({rig,renderer}),'same rig double install')];
  if(mode==='zip')invalid.push(await reject(()=>appearance.dispose(),'caller appearance still has live playback'));
  for (const f of [-1,661,0.5,NaN]) invalid.push(await reject(()=>controller.setFrame(f),'invalid full '+f));
  async function take(id,f,key=false) {
    controller.setFrame(f);
    if(controller.frame!==f)throw Error('Frame mismatch '+id);
    renderer.render(scene,camera);
    gl.readPixels(0,0,640,640,gl.RGBA,gl.UNSIGNED_BYTE,gpuPixels);
    if(gl.getError()!==gl.NO_ERROR)throw Error('WebGL failed '+id);
    if(key) {
      const response=await fetch('/__qa/pixels/'+id,{method:'POST',body:gpuPixels});
      if(!response.ok)throw Error('Cannot save key-frame pixels');
    }
    for(const [i,name] of names.entries())rig.bones[name].matrixWorld.toArray(matrices,(rows.length*86+i)*16);
    rows.push({id,f,key,pixelSha256:await sha(gpuPixels),triangles:renderer.info.render.triangles,draws:renderer.info.render.calls});
  }
  for(let f=0;f<661;f++)await take('full-'+f,f,[0,43,44,45,69,178,516,517,552,660].includes(f));
  for(const [i,f] of [660,0,552,178,178,0].entries())await take('full-seek-'+i,f,true);
  invalid.push(await reject(()=>controller.setTrack(descriptor.loop.source,descriptor.full.helperTrack),'wrong helper'));
  if(controller.frame!==0)throw Error('Invalid track replaced the current track');
  await take('after-rejected-track',69,true);
  await controller.setTrack(descriptor.loop.source,descriptor.loop.helperTrack);
  if(controller.frame!==-1)throw Error('Track switch did not reset frame');
  for(const f of [-1,248])invalid.push(await reject(()=>controller.setFrame(f),'invalid loop '+f));
  for(let f=0;f<248;f++)await take('loop-'+f,f,[0,1,124,246,247].includes(f));
  for(const [i,f] of [0,1,247,0,125,124,124,247].entries())await take('loop-seek-'+i,f,true);
  await controller.setTrack(descriptor.full.source,descriptor.full.helperTrack);
  await take('switch-back',122,true);
  release();
  invalid.push(await reject(()=>controller.setFrame(0),'setFrame after dispose'));
  if(!sameInventory(beforePlayback,root))throw Error('Playback disposal did not restore caller-owned appearance');
  await attach({packRoot,readBytes,track:descriptor.full.source,helperTrack:descriptor.full.helperTrack});
  await take('reinstall',0,true);
  release();appearance.dispose();appearance.dispose();
  if(!sameInventory(original,root))throw Error('Appearance disposal did not restore original model');
  // Exercise the simple public entry independently, with caller-supplied resource reads.
  const owner=await lib.loadAFModel({packRoot,readBytes});
  const afterLoad=inventory(owner),fresh=new THREE.Scene();fresh.background=scene.background;fresh.add(owner);
  const auto=await lib.createAFPlayback({root:owner,renderer,packRoot,readBytes,track:descriptor.loop.source,helperTrack:descriptor.loop.helperTrack});
  const referenceLook=mode==='frozen-r6' ? await (await import('/reference/runtime/candidate-r6.mjs')).installR6(auto,renderer) : null;
  auto.setFrame(247);renderer.render(fresh,camera);
  gl.readPixels(0,0,640,640,gl.RGBA,gl.UNSIGNED_BYTE,gpuPixels);
  const autoPixelHash=await sha(gpuPixels);
  // The auto-install starts at 247 directly. Compare that same history to the
  // frozen reference rather than assuming it equals an uninterrupted 0..247.
  referenceLook?.dispose();auto.dispose();auto.dispose();
  if(!sameInventory(afterLoad,owner))throw Error('Auto-install did not restore original model');
  let materialOnly=null;
  if(mode==='zip') {
    const {applyToon}=await import(prefix+'runtime/toon.mjs');
    const {applyApprovedOutline}=await import(prefix+'runtime/outline.mjs');
    const {GLTFLoader}=await import('three/addons/loaders/GLTFLoader.js');
    const {MeshoptDecoder}=await import('three/addons/libs/meshopt_decoder.module.js');
    const legacy=lib.prepareRig(owner);
    const hair=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(prefix+descriptor.hair.path);
    applyToon({root:owner,bones:legacy.bones,skinned:legacy.meshes,hair});
    applyApprovedOutline(legacy.meshes,await readBytes(new URL(descriptor.outline.path,packRoot)));
    const old=inventory(owner),prior=await renderHash(fresh);
    const bytes=await readBytes(new URL(descriptor.appearance.surface.path,packRoot));
    invalid.push(await reject(()=>lib.installR6({rig:legacy},renderer,{surfaceBytes:new Uint8Array(4)}),'corrupt surface'));
    if(!sameInventory(old,owner))throw Error('Failed surface install changed model');
    const look=await lib.installR6({rig:legacy},renderer,{surfaceBytes:bytes});
    const changed=await renderHash(fresh);
    if(changed===prior || appearanceOnly!==changed || look.version!=='candidate-r6')throw Error('Material-only route rendered a different rest appearance');
    invalid.push(await reject(()=>lib.installR6({rig:legacy},renderer,{surfaceBytes:bytes}),'double material install'));
    look.dispose();look.dispose();
    if(!sameInventory(old,owner) || await renderHash(fresh)!==prior)throw Error('Material release failed to restore host appearance');
    materialOnly={explicitRest:appearanceOnly,standaloneRest:changed,priorRest:prior,restored:true};
  }
  if(rows.length!==926)throw Error('Incomplete frame order');
  const reply=await fetch('/__qa/matrices',{method:'POST',body:matrices});
  if(!reply.ok)throw Error('Cannot save bone matrices');
  renderer.dispose();
  return {gpu,three:THREE.REVISION,names,primary:names.filter(n=>primaryNames.has(n)),projection:camera.projectionMatrix.toArray(),
    camera:cam,rows,invalid,readBytes:[...reads].sort(),released:true,autoPixelHash,materialOnly};
}

/** Identify depth ties at one pixel without changing normal draw order or shaders. */
export async function trace(mode) {
  const api=await import(prefix+'runtime/index.mjs');
  const renderer=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
  renderer.setSize(640,640,false);renderer.outputColorSpace=THREE.SRGBColorSpace;
  const desc=await (await fetch(prefix+(mode==='zip'?'af-r6-deformation.json':'af-r5-deformation.json'))).json();
  const track=await (await fetch(prefix+desc.full.source.path)).json(),cam=track.cams.v0;
  const scene=new THREE.Scene();scene.background=new THREE.Color(0xe9f0f5);
  const camera=new THREE.PerspectiveCamera(cam.f,1,.02,50);
  camera.position.fromArray(cam.p);camera.lookAt(...cam.t);camera.updateMatrixWorld(true);
  const root=await api.loadAFModel(),rig=api.prepareRig(root);scene.add(root);
  await api.installToon({rig,scene,renderer,camera});
  renderer.render(scene,camera);
  const player=await api.createAFPlayback({rig,renderer});
  if(mode==='frozen-r6')await (await import('/reference/runtime/candidate-r6.mjs')).installR6(player,renderer);
  for(let f=0;f<44;f++){player.setFrame(f);renderer.render(scene,camera);}
  const steps=[],pixel=new Uint8Array(4),gl=renderer.getContext(),draw=renderer.renderBufferDirect.bind(renderer);
  renderer.renderBufferDirect=(cam,sc,g,m,o,group)=>{
    draw(cam,sc,g,m,o,group);
    gl.readPixels(122,219,1,1,gl.RGBA,gl.UNSIGNED_BYTE,pixel);
    steps.push({object:o.name,material:m.name,order:o.renderOrder,materialId:m.id,pixel:[...pixel]});
  };
  player.setFrame(44);renderer.render(scene,camera);
  renderer.dispose();
  return steps;
}
