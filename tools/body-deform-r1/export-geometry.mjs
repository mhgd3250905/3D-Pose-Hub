import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { prepare, applySample, installLayers, captureJoints } from './rig.mjs';
import { variants, createDriver } from './variants.mjs';
import { createHash } from 'node:crypto';

const here=path.dirname(fileURLToPath(import.meta.url));
const [variant, input, out]=process.argv.slice(2);
if (!Object.hasOwn(variants,variant)||!out) throw Error('Usage: node export-geometry.mjs bare|layers|candidate|r2 motion-samples.json output-dir');
globalThis.window={}; globalThis.location={search:''};
const samples=JSON.parse(fs.readFileSync(input)).samples;
const options=variants[variant];
const file=options.model;
const data=fs.readFileSync(path.join(here,file));
const gltf=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(data.buffer.slice(data.byteOffset,data.byteOffset+data.byteLength),'');
const scene=new THREE.Scene(); scene.add(gltf.scene);
const rig=prepare(gltf.scene);
const driver=await createDriver(variant,THREE,gltf.scene,p=>JSON.parse(fs.readFileSync(path.join(here,p))));
const layers=options.layers?await installLayers(rig,scene):[];
fs.mkdirSync(out,{recursive:true});
const write=(name,value)=>fs.writeFileSync(path.join(out,name), ArrayBuffer.isView(value)?Buffer.from(value.buffer,value.byteOffset,value.byteLength):JSON.stringify(value));
const info={variant,rest:captureJoints(rig),meshes:[],samples:[]};
let original, referenceNames, referenceLayers;
const matrixEvidence={format:'body-deform-main-bone-matrices@1',layout:'gltf Y-up; THREE.Matrix4.elements in column-major order',
  modelSha256:createHash('sha256').update(data).digest('hex'),inputsSha256:createHash('sha256').update(fs.readFileSync(input)).digest('hex'),rest:null,frames:[],peakAbsoluteDifference:0};
if(variant==='r2'){
 const ref=fs.readFileSync(path.join(here,variants.bare.model));
 const actor=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(ref.buffer.slice(ref.byteOffset,ref.byteOffset+ref.byteLength),'');
 const referenceScene=new THREE.Scene();
 referenceScene.add(actor.scene);
 original=prepare(actor.scene);
 referenceLayers=await installLayers(original,referenceScene);
 referenceNames=Object.keys(original.bones);
 if(referenceNames.length!==22 || referenceNames.some(n=>!rig.bones[n])) throw Error('Missing original rig bones');
 matrixEvidence.referenceSha256=createHash('sha256').update(ref).digest('hex');
 matrixEvidence.referenceMode='layers';
 matrixEvidence.bones=referenceNames;
 info.sources={modelSha256:matrixEvidence.modelSha256,inputsSha256:matrixEvidence.inputsSha256};
 for(const [name,file] of Object.entries({rules:options.rules,runtime:options.runtime,r7:'reference/crotchfix.js',v31:'reference/crotchfix-v31.js'})){
   info.sources[name+'Sha256']=createHash('sha256').update(fs.readFileSync(path.join(here,file))).digest('hex');
 }
 matrixEvidence.sources=info.sources;
}
function compareMatrices(){
 const pair={v3r3:[],r2:[]};
 for(const n of referenceNames){
  const a=original.bones[n].matrixWorld.toArray(), b=rig.bones[n].matrixWorld.toArray();
  if([...a,...b].some(v=>!Number.isFinite(v))) throw Error('Nonfinite bone matrix: '+n);
  pair.v3r3.push(a); pair.r2.push(b);
  for(let k=0;k<16;k++) matrixEvidence.peakAbsoluteDifference=Math.max(matrixEvidence.peakAbsoluteDifference,Math.abs(a[k]-b[k]));
 }
 return pair;
}
if(original) matrixEvidence.rest=compareMatrices();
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
 if(original){
   applySample(original,sample);
   for(const layer of referenceLayers){layer.update();if(layer.stats.err) throw Error(layer.stats.err);}
   matrixEvidence.frames.push({actionId:sample.actionId,frame:sample.frame,...compareMatrices()});
 }
 write(index+'.f32',positions());
 info.samples.push({actionId:sample.actionId,frame:sample.frame,joints:captureJoints(rig),layers:layers.map(l=>({...l.stats}))});
}
write('manifest.json',info);
if(original) write('main-bone-matrices.json',matrixEvidence);
console.log(variant,count,faces.length/3,samples.length);
