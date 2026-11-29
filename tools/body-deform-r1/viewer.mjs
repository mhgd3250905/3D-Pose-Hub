import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {prepare,applySample,installLayers} from './rig.mjs';

const url = new URL(location);
url.searchParams.set('hair','spiky');
history.replaceState(null,'',url);
const {applyToon}=await import('./reference/toon-r5.js');
const renderer=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
renderer.setSize(640,640,false);
renderer.outputColorSpace=THREE.SRGBColorSpace;
document.querySelector('#stage').appendChild(renderer.domElement);
const camera=new THREE.PerspectiveCamera(30,1,.02,50);
const orbit=new OrbitControls(camera,renderer.domElement);
orbit.enablePan=true;
const model=document.querySelector('#model'), pose=document.querySelector('#pose'), angle=document.querySelector('#angle');
const status=document.querySelector('#status');
const samples=(await (await fetch('./motion-samples.json')).json()).samples;
const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
const actors=new Map();
let current,version=0;
async function actor(key){
 const scene=new THREE.Scene();
 const {scene:root}=await loader.loadAsync(key==='candidate'?'./assets/coach-v4-candidate.glb':'./model/coach-v3r3.glb');
 scene.add(root);
 const rig=prepare(root);
 const toon=applyToon({scene,...rig,skinned:rig.meshes,renderer,camera});
 await toon.hairReady;
 let driver;
 const layers=key==='layers'?await installLayers(rig,scene):[];
 if(key==='candidate'){
   const {createCandidateDriver}=await import('./candidate-runtime.mjs');
   const rules=await(await fetch('./assets/coach-v4-candidate.rules.json')).json();
   driver=createCandidateDriver(THREE,root,rules);
 }
 return {scene,rig,driver,layers};
}
function fit(rig,side){
 const bounds=new THREE.Box3();
 for(const [n,b] of Object.entries(rig.bones)){
  if(!/Twist|Bend|Deform|Helper|RollR1/i.test(n)) bounds.expandByPoint(b.getWorldPosition(new THREE.Vector3()));
 }
 const center=bounds.getCenter(new THREE.Vector3());
 const size=bounds.getSize(new THREE.Vector3());
 const horizontal=side==='side'?size.z:size.x;
 const dist=(Math.max(horizontal,size.y)+.45)*.5/Math.tan(camera.fov*Math.PI/360)+Math.max(size.x,size.z)*.45;
 const dir=side==='side'?new THREE.Vector3(1,.05,.06):new THREE.Vector3(.12,-.025,side==='back'?-1:1);
 orbit.target.copy(center); camera.position.copy(center).addScaledVector(dir.normalize(),dist*1.19);
 orbit.update();
}
async function show(key,index,side='front',reset=true){
 const token=++version;
 status.textContent='正在载入人体…';
 if(!actors.has(key)) actors.set(key,actor(key));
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
 return {mode:key,action:sample.actionId,frame:sample.frame,meshes:a.rig.meshes.length,hair:!!a.rig.bones.head.getObjectByName('hair-spiky')};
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
await request(true);
window.review={show,samples};
