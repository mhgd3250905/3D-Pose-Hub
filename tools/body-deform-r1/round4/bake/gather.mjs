// Offline capture of the authoritative toon geometry, sequential driver and both layers.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {registerHooks} from 'node:module';
import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import {prepare, applySample, installLayers, primaryJointNames} from '../../rig.mjs';
import {variants, createDriver} from '../../variants.mjs';

const here=path.dirname(fileURLToPath(import.meta.url));
const base=path.resolve(here,'../..');
const [out, key='r3', sourceFile]=process.argv.slice(2);
if(!out || !variants[key]) throw Error('Usage: node gather.mjs <scratch-dir> [r3|variant] [track.json]');
fs.mkdirSync(out,{recursive:true});
const sha=data=>createHash('sha256').update(data).digest('hex');
const bytes=file=>fs.readFileSync(path.resolve(base,file));
const raw=sourceFile?fs.readFileSync(sourceFile):execFileSync('git',['show',
  '1d689bdc08c0a25b7baa1d9f4e918485f5351269:tools/v5/breaking/release/breaking-airflare-r9f.json'],
  {cwd:base,maxBuffer:16e6});
const track=JSON.parse(raw), config=variants[key], model=bytes(config.model);
globalThis.window={}; globalThis.location={search:''};
registerHooks({resolve(spec,ctx,next){
  return next(spec==='three/addons/GLTFLoader.js'?'three/addons/loaders/GLTFLoader.js':spec,ctx);
}});
const {applyToon}=await import('../../reference/toon-r5.js');
const {applyApprovedOutline}=await import('../../r2/toon-outline.mjs');
const {scene:root}=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(
  model.buffer.slice(model.byteOffset,model.byteOffset+model.byteLength),'');
const rig=prepare(root), scene=new THREE.Scene(); scene.add(root);
const toon=applyToon({scene,...rig,skinned:rig.meshes,camera:new THREE.PerspectiveCamera()});
const outline=bytes(config.outline);
applyApprovedOutline(rig.meshes,outline.buffer.slice(outline.byteOffset,outline.byteOffset+outline.byteLength));
await toon.hairReady;
const driver=await createDriver(key,THREE,root,p=>JSON.parse(bytes(p)));
const layers=await installLayers(rig,scene);
const helpers=Object.keys(rig.bones).filter(n=>!primaryJointNames.includes(n));
const fields=['position','normal','toonN'];
const g=rig.pants.geometry,n=g.attributes.position.count;
const channels=fields.map(k=>g.attributes[k].array);
if(!channels.every(a=>a instanceof Float32Array && a.length===3*n)) throw Error('Expected packed float pants attributes');
const rest=channels.map(a=>Float32Array.from(a));
for(const [j,key] of fields.entries()) fs.writeFileSync(path.join(out,key+'-rest.f32'),Buffer.from(rest[j].buffer));
const ids=fields.map(()=>new Set());
const files=fields.map(k=>fs.openSync(path.join(out,k+'.f32'),'w'));
const poses=new Float32Array(track.frames.length*helpers.length*10), times=[];
for(const [i,f] of track.frames.entries()){
  const start=performance.now(); applySample(rig,f);
  const driveStart=performance.now(); driver.update({discontinuity:i===0});
  const r7Start=performance.now(); layers[0].update(); const v31Start=performance.now(); layers[1].update();
  const end=performance.now();
  if(layers.some(l=>l.stats.err)) throw Error(JSON.stringify(layers.map(l=>l.stats)));
  times.push({frame:i,sourceMs:driveStart-start,helpersMs:r7Start-driveStart,r7Ms:v31Start-r7Start,v31Ms:end-v31Start,
    r7Gate:layers[0].stats.s,v31Gate:layers[1].stats.s,r7Moved:layers[0].stats.moved,v31MaxOffM:layers[1].stats.maxOff});
  for(const [j,a] of channels.entries()){
    fs.writeSync(files[j],Buffer.from(a.buffer,a.byteOffset,a.byteLength));
    for(let v=0;v<n;v++){const k=v*3;if(a[k]!==rest[j][k]||a[k+1]!==rest[j][k+1]||a[k+2]!==rest[j][k+2])ids[j].add(v);}
  }
  for(const [j,k] of helpers.entries()){
    const b=rig.bones[k],off=(i*helpers.length+j)*10;
    b.position.toArray(poses,off);b.quaternion.toArray(poses,off+3);b.scale.toArray(poses,off+7);
  }
}
for(const fd of files)fs.closeSync(fd);
fs.writeFileSync(path.join(out,'helpers.f32'),Buffer.from(poses.buffer));
const names={model:config.model,rules:config.rules,runtime:config.runtime,outline:config.outline,
  toon:'reference/toon-r5.js',r7:'reference/crotchfix.js',v31:'reference/crotchfix-v31.js'};
const metadata={frames:track.frames.length,fps:track.fps,trackId:track.id,trackSha256:sha(raw),
  trackContentSha256:sha(JSON.stringify(track)),modelKey:key,
  sources:Object.fromEntries(Object.entries(names).map(([name,p])=>[name,{path:p,sha256:sha(bytes(p))}])),
  helpers,vertices:n,fields:Object.fromEntries(fields.map((k,j)=>[k,{ids:[...ids[j]].sort((a,b)=>a-b),
    baseSha256:sha(Buffer.from(rest[j].buffer))}])),r7Params:layers[0].params,
  layers:layers.map(l=>({...l.stats})),bindMatrix:rig.pants.bindMatrix.toArray(),
  boneInverse:rig.pants.skeleton.boneInverses[0].toArray(),timings:times};
fs.writeFileSync(path.join(out,'capture.json'),JSON.stringify(metadata));
console.log({frames:metadata.frames,vertices:n,affected:ids.map(s=>s.size),helpers:helpers.length});
