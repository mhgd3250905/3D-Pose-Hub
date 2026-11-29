import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { prepare, applySample, installLayers, captureJoints } from './rig.mjs';

const here=path.dirname(fileURLToPath(import.meta.url));
const [variant, input, out]=process.argv.slice(2);
if (!['bare','layers','candidate'].includes(variant)||!out) throw Error('Usage: node export-geometry.mjs bare|layers|candidate motion-samples.json output-dir');
globalThis.window={}; globalThis.location={search:''};
const samples=JSON.parse(fs.readFileSync(input)).samples;
const file=variant==='candidate'?'assets/coach-v4-candidate.glb':'model/coach-v3r3.glb';
const data=fs.readFileSync(path.join(here,file));
const gltf=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(data.buffer.slice(data.byteOffset,data.byteOffset+data.byteLength),'');
const scene=new THREE.Scene(); scene.add(gltf.scene);
const rig=prepare(gltf.scene);
let driver;
const layers=variant==='layers'?await installLayers(rig,scene):[];
if(variant==='candidate'){
 const {createCandidateDriver}=await import('./candidate-runtime.mjs');
 driver=createCandidateDriver(THREE,gltf.scene,JSON.parse(fs.readFileSync(path.join(here,'assets/coach-v4-candidate.rules.json'))));
}
fs.mkdirSync(out,{recursive:true});
const write=(name,value)=>fs.writeFileSync(path.join(out,name), ArrayBuffer.isView(value)?Buffer.from(value.buffer,value.byteOffset,value.byteLength):JSON.stringify(value));
const info={variant,rest:captureJoints(rig),meshes:[],samples:[]};
let count=0;const faces=[],weights=[],joints=[];
const names=Object.keys(rig.bones);
for (const mesh of rig.meshes){
 const g=mesh.geometry, size=g.attributes.position.count;
 const ids=g.index?.array??Array.from({length:size},(_,i)=>i);
 for(const index of ids) faces.push(index+count);
 const boneNames=mesh.skeleton.bones.map(b=>names.indexOf(b.name));
 for(let i=0;i<size;i++) for(let k=0;k<4;k++){
  joints.push(boneNames[g.attributes.skinIndex.getComponent(i,k)]);
  weights.push(g.attributes.skinWeight.getComponent(i,k));
 }
 info.meshes.push({material:mesh.material.name,offset:count,size});
 count+=size;
}
info.bones=names;
write('faces.i32',Int32Array.from(faces));write('joints.u16',Uint16Array.from(joints));write('weights.f32',Float32Array.from(weights));
function positions(){
 const result=new Float32Array(3*count),v=new THREE.Vector3();let k=0;
 for (const mesh of rig.meshes){
  for(let i=0;i<mesh.geometry.attributes.position.count;i++){
   mesh.getVertexPosition(i,v).applyMatrix4(mesh.matrixWorld);
   result[k++]=v.x;result[k++]=v.y;result[k++]=v.z;
  }
 }
 return result;
}
write('rest.f32',positions());
for(const [index,sample] of samples.entries()){
 applySample(rig,sample);driver?.update({discontinuity:true});
 scene.updateMatrixWorld(true);
 for(const l of layers){ l.update(); if(l.stats.err) throw Error(l.stats.err); }
 write(index+'.f32',positions());
 info.samples.push({actionId:sample.actionId,frame:sample.frame,joints:captureJoints(rig),layers:layers.map(l=>({...l.stats}))});
}
write('manifest.json',info);
console.log(variant,count,faces.length/3,samples.length);
