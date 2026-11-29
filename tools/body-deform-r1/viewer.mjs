import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {applySample,primaryJointNames} from './rig.mjs';
import {loadActor} from './round3/playback.mjs';

const url = new URL(location);
url.searchParams.set('hair','spiky');
history.replaceState(null,'',url);
const renderer=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
renderer.setSize(640,640,false);
renderer.outputColorSpace=THREE.SRGBColorSpace;
document.querySelector('#stage').appendChild(renderer.domElement);
const camera=new THREE.PerspectiveCamera(30,1,.02,50);
const orbit=new OrbitControls(camera,renderer.domElement);
orbit.enablePan=true;
const model=document.querySelector('#model'), pose=document.querySelector('#pose'), angle=document.querySelector('#angle');
const status=document.querySelector('#status');
const sampleFile=url.searchParams.get('set')==='holdout'?'./round3/holdout-samples.json':'./motion-samples.json';
const samples=(await (await fetch(sampleFile)).json()).samples;
const actors=new Map();
let current,version=0;
function fit(rig,side){
 const bounds=new THREE.Box3();
 for(const name of primaryJointNames) bounds.expandByPoint(rig.bones[name].getWorldPosition(new THREE.Vector3()));
 const center=bounds.getCenter(new THREE.Vector3());
 const size=bounds.getSize(new THREE.Vector3());
 const horizontal=side==='side'?size.z:size.x;
 const dist=(Math.max(horizontal,size.y)+.45)*.5/Math.tan(camera.fov*Math.PI/360)+Math.max(size.x,size.z)*.45;
 const dir=side==='side'?new THREE.Vector3(1,.05,.06):new THREE.Vector3(.12,-.025,side==='back'?-1:1);
 orbit.target.copy(center); camera.position.copy(center).addScaledVector(dir.normalize(),dist*1.19);
 orbit.update();
}
async function loadReviewActor(key) {
 if (key!=='compact' && key!=='r6') return loadActor(key,renderer,camera);
 const [{installCompact},{createDriver},actor]=await Promise.all([
  import('./round5/compact.mjs'),import('./variants.mjs'),loadActor('palm',renderer,camera,{baked:true})
 ]);
 // A static pose has no surrounding action. Use the frozen helper driver's discontinuity convention.
 const driver=await createDriver('palm',THREE,actor.rig.root,async file=>{
  const response=await fetch(new URL(file,import.meta.url));
  if (!response.ok) throw Error('掌根配置 HTTP '+response.status);
  return response.json();
 });
 const helpers=Object.entries(actor.rig.bones).filter(([name])=>!primaryJointNames.includes(name)).map(([,bone])=>bone);
 const packed=new Float32Array(10);
 actor.driver={update(options){
  driver.update(options);
  for(const bone of helpers) {
   bone.position.toArray(packed,0); bone.quaternion.toArray(packed,3); bone.scale.toArray(packed,7);
   bone.position.fromArray(packed,0); bone.quaternion.fromArray(packed,3); bone.scale.fromArray(packed,7);
  }
 }};
 await installCompact(actor,renderer);
 if (key==='r6') {
  const {installR6}=await import('./round6/runtime/candidate-r6.mjs');
  actor.appearance=await installR6(actor,renderer);
 }
 return actor;
}
async function show(key,index,side='front',reset=true){
 const token=++version;
 status.textContent='正在载入人体…';
 if(!actors.has(key)) actors.set(key,loadReviewActor(key));
 const a=await actors.get(key);
 if(token!==version) return;
 current=a;
 const sample=samples[index];
 applySample(a.rig,sample);a.driver?.update({discontinuity:true});
 if(reset) fit(a.rig,side);
 renderer.render(a.scene,camera);
 if(a.layers.some(l=>l.stats.err)) throw Error(a.layers.map(l=>l.stats.err).join(' '));
 model.value=key;pose.value=String(index);angle.value=side;
 status.textContent='拖动旋转，滚轮缩放。';
 return {mode:key,action:sample.actionId,frame:sample.frame,meshes:a.rig.meshes.length,
   hair:!!a.rig.bones.head.getObjectByName('hair-spiky'),
   camera:new THREE.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).toArray()};
}
for(const [i,s] of samples.entries()){
 pose.add(new Option(s.actionId+' · f'+s.frame,String(i)));
}
function request(reset){
 return show(model.value,+pose.value,angle.value,reset).catch(err=>{status.textContent=String(err);console.error(err);});
}
model.onchange=()=>request(false); pose.onchange=angle.onchange=()=>request(true);
orbit.addEventListener('change',()=>{if(current) renderer.render(current.scene,camera);});
const requestedAction=url.searchParams.get('action') || 'breaking-airflare';
const requestedFrame=Number(url.searchParams.get('frame') ?? 122);
const first=samples.findIndex(s=>s.actionId===requestedAction&&s.frame===requestedFrame);
pose.value=String(Math.max(0,first));
const requestedModel=url.searchParams.get('model');
if ([...model.options].some(option=>option.value===requestedModel)) model.value=requestedModel;
await request(true);
window.review={show,samples};
