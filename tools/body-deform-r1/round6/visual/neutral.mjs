import {createHash} from 'node:crypto';
import {readFile, writeFile, mkdir} from 'node:fs/promises';
import path from 'node:path';
import {zstdCompressSync} from 'node:zlib';
import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import {applySample,prepare,primaryJointNames} from '../../rig.mjs';
import {createDriver,variants} from '../../variants.mjs';

const out=process.argv[2],base=new URL('../../',import.meta.url);
if(!out)throw Error('Pass the audit fixture directory');
const sha=b=>createHash('sha256').update(b).digest('hex');
const json=async name=>JSON.parse(await readFile(new URL(name,base)));
const model=await readFile(new URL(variants.palm.model,base));
const {scene}=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(
  model.buffer.slice(model.byteOffset,model.byteOffset+model.byteLength),'');
const rig=prepare(scene),driver=await createDriver('palm',THREE,rig.root,json);
const sample={p:rig.base.pelvis.toArray(),q:{},offsets:{}};
applySample(rig,sample);driver.update({discontinuity:true});
const names=Object.keys(rig.bones).filter(n=>!primaryJointNames.includes(n));
const template=await json('af-dev-r5-r1/assets/breaking-airflare-r9f-r5.helper.json');
if(sha(JSON.stringify(names))!==template.orderSha256 || sha(model)!==template.modelSha256)throw Error('Baseline identity changed');
const raw=new Float32Array(64*10);
for(const [i,name] of names.entries()){
  const b=rig.bones[name];b.position.toArray(raw,i*10);b.quaternion.toArray(raw,i*10+3);b.scale.toArray(raw,i*10+7);
}
const clip={id:'qa-rest',fps:120,frames:[sample]},track=Buffer.from(JSON.stringify(clip)),bytes=zstdCompressSync(raw);
const manifest={...template,action:clip.id,frames:1,fps:120,trackContentSha256:sha(track),sourceSha256:sha(track),
  file:{path:'helpers.bin',bytes:bytes.length,sha256:sha(bytes),decodedSha256:sha(Buffer.from(raw.buffer))}};
await mkdir(out,{recursive:true});
await Promise.all([['helpers.bin',bytes],['helpers.json',JSON.stringify(manifest)],['track.json',track]].map(([n,b])=>writeFile(path.join(out,n),b)));
