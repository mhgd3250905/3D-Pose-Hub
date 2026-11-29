import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {prepare,applySample,installLayers,primaryJointNames} from './rig.mjs';
import {variants,createDriver} from './variants.mjs';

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
 if (!Object.hasOwn(variants,key)) throw Error('未知模型版本 '+key);
 const {scene:root}=await loader.loadAsync(variants[key].model);
 scene.add(root);
 const rig=prepare(root);
 const toon=applyToon({scene,...rig,skinned:rig.meshes,renderer,camera});
 if (key==='r2' && rig.meshes[0].geometry.hasAttribute('olW')) {
   const {applyApprovedOutline}=await import('./r2/toon-outline.mjs');
   const ink=await fetch('./r2/assets/toon-r5-outline.bin');
   if (!ink.ok) throw Error('无法载入定稿描边数据');
   applyApprovedOutline(rig.meshes,await ink.arrayBuffer());
 }
 await toon.hairReady;
 const driver=await createDriver(key,THREE,root,async file=>(await fetch(file)).json());
 const layers=variants[key].layers?await installLayers(rig,scene):[];
 return {scene,rig,driver,layers};
}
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
