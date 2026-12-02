import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import {cameraFor,gpuProbe,hashBytes,matrices,snapshot} from './gpu.mjs';

const prefix='/relocated/sdk-dev/af-r5/';
const original='breaking-airflare-r9f-r5',loop='breaking-airflare-r9f-loop-r1-r5';
const json=async url=>{const r=await fetch(url);if(!r.ok)throw Error(url+' '+r.status);return r.json();};
async function mustReject(work,label) {
  let rejected=false;
  try{await work();}catch{rejected=true;}
  if(!rejected)throw Error('Expected rejection: '+label);
  return label;
}

export async function run() {
  const entry=await import(prefix+'runtime/index.mjs');
  const renderer=gpuProbe();
  const track=await json(prefix+'assets/'+original+'.source.json');
  const repeat=await json(prefix+'assets/'+loop+'.source.json');
  if(THREE.REVISION!=='170'|| track.frames.length!==661 || repeat.frames.length!==248)throw Error('Wrong inputs');
  const camera=cameraFor(track);
  const scene=new THREE.Scene();
  const {scene:root}=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(prefix+'assets/af-r5-coach-palm.glb');
  scene.add(root);
  const rig=entry.prepareRig(root);
  await entry.installToon({rig,scene,renderer:renderer.renderer,camera});
  const callback=scene.onBeforeRender;
  scene.traverse(o=>{if(o.isMesh)o.frustumCulled=false;});
  const material=rig.pants.material, geometry=rig.pants.geometry;
  const previousPositions=geometry.getAttribute('position'), previousNormal=geometry.getAttribute('normal');
  const bind=matrices(rig.bones).values,rigHash=await hashBytes(bind);
  const player=await entry.createAFPlayback({rig,renderer:renderer.renderer});
  const invalid=[];
  invalid.push(await mustReject(()=>entry.createAFPlayback({rig,renderer:renderer.renderer}),'same-rig double install'));
  for(const f of [-1,661,0.5,NaN])invalid.push(await mustReject(()=>player.setFrame(f),'invalid original frame '+String(f)));
  const frames=[], snapshots=[];
  async function take(label,f,snap=false) {
    player.setFrame(f);
    if (player.frame!==f)throw Error('Incorrect public frame '+label);
    const draw=renderer.frame(scene,camera,snap);
    const m=matrices(rig.bones);
    frames.push(m.values);
    if(snap)snapshots.push(await snapshot(label,draw,rig.bones));
  }
  const visit=async (name,n,inspect)=>{
    for(let f=0;f<n;f++)await take(name+'-'+f,f,inspect.includes(f));
  };
  await visit('original',661,[0,69,178,516,517,552,660]);
  for(const [i,f] of [660,0,552,178,178,0].entries())await take('original-seek-'+i,f,true);
  const held=player.frame;
  const helper=await json(prefix+'assets/'+loop+'.helper.json'), mainHelper=await json(prefix+'assets/'+original+'.helper.json');
  invalid.push(await mustReject(()=>player.setTrack(repeat,mainHelper),'mismatched helper'));
  if(player.frame!==held)throw Error('Failed setTrack changed active frame');
  await take('after-rejected-track',69,true);
  await player.setTrack(repeat,helper);
  if(player.frame!==-1)throw Error('Successful track switch failed to clear frame');
  for(const f of [-1,248])invalid.push(await mustReject(()=>player.setFrame(f),'invalid loop frame '+f));
  await visit('loop',248,[0,1,124,246,247]);
  for(const [i,f] of [0,1,247,0,125,124,124,247].entries())await take('loop-seek-'+i,f,true);
  await player.setTrack(track,mainHelper);
  await take('switch-back',122,true);
  player.dispose();player.dispose();
  invalid.push(await mustReject(()=>player.setFrame(0),'setFrame after disposal'));
  const released={sceneCallback:scene.onBeforeRender===callback,material:rig.pants.material===material,
    geometry:rig.pants.geometry===geometry,position:geometry.getAttribute('position')===previousPositions,
    normal:geometry.getAttribute('normal')===previousNormal,bones:await hashBytes(matrices(rig.bones).values)===rigHash};
  if(!Object.values(released).every(Boolean))throw Error('State after disposal: '+JSON.stringify(released));
  const bytes=new Uint8Array(await (await fetch(prefix+mainHelper.file.path)).arrayBuffer());
  const again=await entry.createAFPlayback({rig,renderer:renderer.renderer,track,helperTrack:{manifest:mainHelper,bytes}});
  again.setFrame(0);
  snapshots.push(await snapshot('reinstall',renderer.frame(scene,camera,true),rig.bones));
  frames.push(matrices(rig.bones).values);
  again.dispose();
  // Exercise the integration guide's complete-pack descriptors and caller-provided byte reader.
  const desc=await json(prefix+'af-r5-deformation.json'), reads=new Set();
  const readBytes=async u=>{
    if(!u.pathname.startsWith(prefix))throw Error('Injected reader escaped relocated pack');
    reads.add(u.pathname.slice(prefix.length));
    const response=await fetch(u);
    if(!response.ok)throw Error('Host reader failed');
    return response.arrayBuffer();
  };
  const owner=await entry.loadAFModel({packRoot:new URL(prefix,location.href),readBytes});
  const extra=new THREE.Scene();extra.add(owner);
  const map=o=>{const a=[];o.traverse(x=>{if(x.isSkinnedMesh)a.push([x,x.geometry,x.material]);});return a;};
  const before=map(owner);
  const owned=await entry.createAFPlayback({root:owner,renderer:renderer.renderer,packRoot:new URL(prefix,location.href),
    readBytes,track:desc.loop.source,helperTrack:desc.loop.helperTrack});
  owned.setFrame(247);
  const test=renderer.frame(extra,camera,true);
  if(test.draws.length!==22||test.triangles<1)throw Error('Single-call installer did not draw the loop');
  await owned.setTrack(desc.full.source,desc.full.helperTrack);
  owned.setFrame(660);
  invalid.push(await mustReject(()=>owned.setTrack({...desc.full.source,sha256:'0'.repeat(64)},desc.full.helperTrack),
    'corrupted source descriptor'));
  if(owned.frame!==660)throw Error('Corrupt descriptor did not preserve the preceding track');
  owned.dispose();
  const after=map(owner);
  released.ownedAppearance=after.length===before.length&&after.every(([o,g,m],i)=>
    o===before[i][0]&&g===before[i][1]&&m===before[i][2]);
  if(!released.ownedAppearance)throw Error('Owned appearance did not release its original geometry and materials');
  const flat=new Float64Array(frames.length*86*16);
  frames.forEach((m,i)=>flat.set(m,86*16*i));
  const res=await fetch('/__qa/matrices',{method:'POST',body:flat});if(!res.ok)throw Error('Matrix upload failed');
  renderer.dispose();
  return {version:THREE.REVISION,gpu:renderer.gpu,frameCount:frames.length,
    names:Object.keys(rig.bones).sort(),invalid,released,snapshots,readBytes:[...reads].sort(),projection:camera.projectionMatrix.toArray()};
}
