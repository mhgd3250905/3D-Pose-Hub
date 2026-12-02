// Offline only. Learn relative-hip-pose examples from the fixed approved corrections.
import fs from 'node:fs';
import path from 'node:path';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import {prepare,applySample,installLayers} from './rig.mjs';

globalThis.window={};globalThis.location={search:''};
const dir=fileURLToPath(new URL('./',import.meta.url));
const [output,runs]=process.argv.slice(2);
if (!output || !runs) throw Error('Usage: node candidate-calibrate.mjs new-directory production-runs-directory');
fs.mkdirSync(output,{recursive:false});
const read=p=>fs.readFileSync(path.join(dir,p));
const inv=JSON.parse(read('motion-inventory.json')).sources;
const review=JSON.parse(read('motion-samples.json')).samples;
const glb=read('model/coach-v3r3.glb');
const gltf=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(glb.buffer.slice(glb.byteOffset,glb.byteOffset+glb.byteLength),'');
const rig=prepare(gltf.scene),scene=new THREE.Scene();
scene.add(rig.root);
const layers=await installLayers(rig,scene);
const attr=rig.pants.geometry.attributes.position;
const rest=Float32Array.from(attr.array), delta=new Float32Array(rest.length);
const examples=[];
const hash=data=>createHash('sha256').update(data).digest('hex');
function example(sample,source,frame) {
  applySample(rig,sample);
  for(const layer of layers) layer.update();
  if(layers.some(l=>l.stats.err)) throw Error(layers.map(l=>l.stats.err).join(';'));
  const descriptor=['leftThigh','rightThigh'].map(name=>rig.bones[name].quaternion.toArray());
  if(examples.some(e=>e.descriptor.every((q,i)=>Math.abs(q.reduce((s,x,j)=>s+x*descriptor[i][j],0))>.999999))) return;
  for(let i=0;i<delta.length;i++) delta[i]=attr.array[i]-rest[i];
  fs.writeFileSync(path.join(output,examples.length+'.f32'),Buffer.from(delta.buffer),{flag:'wx'});
  examples.push({source,frame,descriptor});
}
for(const [id,step] of [['breaking-airflare',5],['flare-arm8legs',7],['h-squat',25],['h-db-press',27]]) {
  const src=inv[id] ?? JSON.parse(read('motion-samples.json')).supplementaryFlare, file=src.originalTrack;
  const bytes=file?execFileSync('git',['-C',dir,'show',file.commit+':'+file.path],{maxBuffer:24e6}):fs.readFileSync(id==='flare-arm8legs'?path.join(dir,'../..',src.path):path.join(runs,src.path));
  if(hash(bytes)!==(file||src).sha256) throw Error('Source hash mismatch: '+id);
  const frames=JSON.parse(bytes).frames;
  const excluded=review.filter(s=>s.actionId===id).map(s=>s.frame);
  for(let f=1;f<frames.length-1;f+=step) {
    if(excluded.some(k=>Math.abs(k-f)<= (id==='breaking-airflare'?6:3))) continue;
    example(frames[f],id,f);
  }
}
const P=rig.base.pelvis.toArray(), axis=new THREE.Vector3(0,0,1),axisX=new THREE.Vector3(1,0,0);
for(const l of [0,22,45,64,81]) for(const r of [0,22,45,64,81]) for(const pitch of [-50,0,50]) {
  const q=(angle,side)=>new THREE.Quaternion().setFromAxisAngle(axisX,pitch*Math.PI/180)
    .multiply(new THREE.Quaternion().setFromAxisAngle(axis,side*angle*Math.PI/180)).toArray();
  example({p:P,q:{leftThigh:q(l,1),rightThigh:q(r,-1)}},'calibration-straddle',[l,r,pitch]);
}
fs.writeFileSync(path.join(output,'manifest.json'),JSON.stringify({examples,sourceSha256:hash(glb),pantsVertices:rest.length/3}),{flag:'wx'});
console.log('Calibration examples:',examples.length);
