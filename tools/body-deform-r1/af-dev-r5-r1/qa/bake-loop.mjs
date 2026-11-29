// Rebuild the independent corrected home loop using the release wrist driver.
// Run from this worktree with Node 24+ and the repository's pinned Three.js.
import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {constants,zstdCompressSync,zstdDecompressSync} from 'node:zlib';
import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import {prepare,primaryJointNames,applySample} from '../../rig.mjs';
import {variants,createDriver} from '../../variants.mjs';

const anchor = '042107bfa54c6fc90b6aececbd65ebfa804acbba';
const sourceRef = '8dc6163f066e731e367713e5991b62a9ee1a8425:tools/airflare-loop/breaking-airflare-r9f-loop.json';
const expectedSource = 'a92269893eee861232a5e2a2f36248b990e05318c1c620e6cd0f532f6b4735b1';
const base = new URL('../../', import.meta.url);
const release = new URL('../', import.meta.url);
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const git = ref => execFileSync('git',['show',ref],{cwd:base,maxBuffer:12e6});
const canonical = text => Buffer.from(text.replaceAll('\r\n','\n'),'utf8');
const config = variants.palm;
for(const name of ['rig.mjs','variants.mjs','round3/r3/runtime.mjs',config.runtime,config.model,config.rules]){
  const path='tools/body-deform-r1/'+name;
  const current=fs.readFileSync(new URL(name,base));
  const pinned=git(anchor+':'+path);
  if(!current.equals(pinned) && !(name.endsWith('.mjs') && canonical(current.toString()).equals(pinned))){
    throw Error('Unexpected model or driver inputs: '+path);
  }
}
if(new Uint8Array(new Uint32Array([1]).buffer)[0]!==1)throw Error('Little-endian packing required');
const src=git(sourceRef);
if(src.length!==262571 || sha(src)!==expectedSource)throw Error('Unexpected corrected loop source');
const track=JSON.parse(src);
if(track.id!=='breaking-airflare' || track.fps!==120 || track.count!==248 || track.frames.length!==248 ||
    track.loop.period!==248 || track.loop.srcRange.toString()!=='246,493')throw Error('Unexpected loop semantics');
const model=fs.readFileSync(new URL(config.model,base));
const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
const modelData=model.buffer.slice(model.byteOffset,model.byteOffset+model.byteLength);
const rig=prepare((await loader.parseAsync(modelData,'')).scene);
const decodedRig=prepare((await loader.parseAsync(modelData,'')).scene);
const names=Object.keys(rig.bones).filter(name=>!primaryJointNames.includes(name));
const orderSha256=sha(JSON.stringify(names));
if(names.length!==64 || orderSha256!=='a82ef46d2b1a41518045a805dd80b15cd2267f192df52024eb930d305204a375'){
  throw Error('Changed helper ordering');
}
const helpers=names.map(name=>rig.bones[name]);
const driver=await createDriver('palm',THREE,rig.root,p=>JSON.parse(fs.readFileSync(new URL(p,base))));
const stride=10*helpers.length;
const reference=new Float64Array(track.count*stride);
const recorded=new Float32Array(track.count*stride);
const q=new THREE.Quaternion(),v=new THREE.Vector3(),srcWorld=new THREE.Vector3(),outWorld=new THREE.Vector3();
let maxPositionMm=0,maxAngleDeg=0,maxScale=0,maxWorldPositionMm=0;
let differingLoopValues=0;
for(let loop=0;loop<4;loop++){
  for(let frame=0;frame<track.count;frame++){
    applySample(rig,track.frames[frame]);
    driver.update({discontinuity:loop===0 && frame===0});
    const row=new Float64Array(stride);
    for(const [i,b] of helpers.entries()){
      const k=i*10;
      b.position.toArray(row,k);b.quaternion.toArray(row,k+3);b.scale.toArray(row,k+7);
    }
    if(!row.every(Number.isFinite))throw Error('Non-finite helper values');
    const start=frame*stride;
    if(loop){
      for(let k=0;k<stride;k++)if(!Object.is(reference[start+k],row[k]))differingLoopValues++;
      continue;
    }
    reference.set(row,start);recorded.set(row,start);
    // The second independent rig is driven by precisely what the player reads.
    for(const [i,name] of names.entries()) {
      const k=start+i*10,b=decodedRig.bones[name];
      b.position.fromArray(recorded,k);b.quaternion.fromArray(recorded,k+3);b.scale.fromArray(recorded,k+7);
    }
    applySample(decodedRig,track.frames[frame]);
    rig.root.updateMatrixWorld(true);
    for(const [i,b] of helpers.entries()){
      const k=start+i*10;
      v.fromArray(recorded,k);
      maxPositionMm=Math.max(maxPositionMm,b.position.distanceTo(v)*1000);
      srcWorld.setFromMatrixPosition(b.matrixWorld);
      outWorld.setFromMatrixPosition(decodedRig.bones[names[i]].matrixWorld);
      maxWorldPositionMm=Math.max(maxWorldPositionMm,srcWorld.distanceTo(outWorld)*1000);
      q.fromArray(recorded,k+3).normalize();
      const s=b.quaternion.dot(q)<0?-1:1;
      const n=b.quaternion.length();
      const chord=Math.hypot(q.x-s*b.quaternion.x/n,q.y-s*b.quaternion.y/n,q.z-s*b.quaternion.z/n,q.w-s*b.quaternion.w/n);
      maxAngleDeg=Math.max(maxAngleDeg,4*Math.asin(Math.min(1,chord/2))*180/Math.PI);
      for(let c=0;c<3;c++)maxScale=Math.max(maxScale,Math.abs(row[i*10+7+c]-recorded[k+7+c]));
    }
  }
}
if(differingLoopValues)throw Error('Driver history varies after wrapping: '+differingLoopValues+' Float64 values');
const raw=Buffer.from(recorded.buffer);
const bin=zstdCompressSync(raw,{params:{[constants.ZSTD_c_compressionLevel]:13}});
if(!zstdDecompressSync(bin).equals(raw))throw Error('Incomplete compression round trip');
const stem='breaking-airflare-r9f-loop-r1-r5';
const descriptor={
  format:'posehub.helper-track/1',action:track.id,frames:track.count,fps:track.fps,
  trackContentSha256:sha(JSON.stringify(track)),sourceSha256:sha(src),modelSha256:sha(model),
  driverSha256:sha(git(anchor+':tools/body-deform-r1/'+config.runtime)),orderSha256,
  file:{path:'assets/'+stem+'.helper.bin',bytes:bin.length,sha256:sha(bin),decodedSha256:sha(raw)}
};
const files=new Map([[stem+'.source.json',src],[stem+'.helper.bin',bin],[stem+'.helper.json',Buffer.from(JSON.stringify(descriptor,null,2)+'\n')]]);
const verifyOnly=process.argv.includes('--verify');
const dir=new URL('assets/',release);
if(!verifyOnly)fs.mkdirSync(dir,{recursive:true});
for(const [name,bytes] of files){
  const file=new URL(name,dir);
  if(fs.existsSync(file)){
    if(!fs.readFileSync(file).equals(bytes))throw Error('Existing asset differs: '+fileURLToPath(file));
  }else{
    if(verifyOnly)throw Error('Missing '+fileURLToPath(file));
    fs.writeFileSync(file,bytes,{flag:'wx'});
  }
}
console.log(JSON.stringify({sourceRef,anchor,frames:track.count,fps:track.fps,helpers:names.length,lapsCompared:4,
  differingLoopValues,maxPositionMm,maxWorldPositionMm,maxAngleDeg,maxScale,
  rawBytes:raw.length,rawSha256:sha(raw),files:[...files].map(([file,data])=>({file,bytes:data.length,sha256:sha(data)}))},null,2));
