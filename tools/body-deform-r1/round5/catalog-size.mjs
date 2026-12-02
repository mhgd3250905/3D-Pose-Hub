// Measure the frozen 300-action inventory. Only write the AF manifest and
// compact totals. The other 299 sidecars stay in memory and are never published.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {zstdCompressSync,constants} from 'node:zlib';
import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {prepare,applySample,primaryJointNames} from '../rig.mjs';
import {createDriver,variants} from '../variants.mjs';

const here=path.dirname(fileURLToPath(import.meta.url)),base=path.resolve(here,'..');
const [runs,out]=process.argv.slice(2);
if (!runs || !out) throw Error('Usage: node catalog-size.mjs <production-runs> <output-directory>');
fs.mkdirSync(out,{recursive:true});
const sha=data=>createHash('sha256').update(data).digest('hex');
const read=p=>fs.readFileSync(path.join(base,p));
const json=data=>JSON.parse(data);
const encode=obj=>Buffer.from(JSON.stringify(obj,null,2)+'\n');
const source=read('motion-inventory.json'), {sources}=json(source);
if (Object.keys(sources).length!==300) throw Error('Expected the frozen 300-action catalog');
const r4=json(read('round4/bake/assets/af-r9f-palm.json'));
const config=variants.palm, model=read(config.model);
const {scene}=await new GLTFLoader().parseAsync(model.buffer.slice(model.byteOffset,model.byteOffset+model.length),'');
const rig=prepare(scene);
const names=Object.keys(rig.bones).filter(n=>!primaryJointNames.includes(n));
const bones=names.map(n=>rig.bones[n]);
if (JSON.stringify(names)!==JSON.stringify(r4.helperNames)) throw Error('Unexpected helper order');
const orderSha256=sha(JSON.stringify(names));
const driver=await createDriver('palm',THREE,scene,async file=>json(read(file)));
const rows=[];
const unique=new Map();
for (const [action,s] of Object.entries(sources)) {
  let bytes,track,rawHash;
  if (s.originalTrack) {
    const a=s.originalTrack;
    bytes=execFileSync('git',['show',a.commit+':'+a.path],{cwd:here,maxBuffer:24e6});
    rawHash=sha(bytes);
    if(rawHash!==a.sha256) throw Error('Original track changed: '+action);
    track=json(bytes);
  } else {
    bytes=fs.readFileSync(path.join(runs,s.path));
    rawHash=sha(bytes);
    if(rawHash!==s.sha256) throw Error('Archived track changed: '+action);
    const d=json(bytes);
    if (d.actionId!==action || d.fps!==s.fps || d.frames.length!==s.playbackFrames+1)
      throw Error('Unexpected playback convention: '+action);
    track={id:action,fps:d.fps,frames:d.frames.slice(0,s.playbackFrames).map(f=>({p:f.p,q:f.q,offsets:f.scapulaShift??{}}))};
  }
  const poses=new Float32Array(track.frames.length*names.length*10);
  let off=0;
  for(const [i,frame] of track.frames.entries()){
    applySample(rig,frame); driver.update({discontinuity:i===0});
    for(const b of bones){
      b.position.toArray(poses,off); b.quaternion.toArray(poses,off+3); b.scale.toArray(poses,off+7);off+=10;
    }
  }
  const raw=Buffer.from(poses.buffer);
  let packed=zstdCompressSync(raw,{params:{[constants.ZSTD_c_compressionLevel]:13}});
  if (s.originalTrack){
    if (sha(raw)!=='1305e3aab8e245f881e321cb7401526f6f10245d1fce395c645f907b60d9f856') throw Error('AF helper regression');
    // Count the actual fourth-round bytes already available under this URL.
    packed=read('round4/bake/assets/'+r4.helperFile.file);
    if (sha(packed)!==r4.helperFile.sha256) throw Error('Frozen AF payload changed');
  }
  const hash=sha(packed);
  const manifest={format:'posehub.helper-track/1',action,frames:track.frames.length,fps:track.fps,
    trackContentSha256:sha(JSON.stringify(track)),sourceSha256:rawHash,modelSha256:r4.sources.model.sha256,
    driverSha256:r4.sources.runtime.sha256,orderSha256,
    file:{path:s.originalTrack?'../round4/bake/assets/'+r4.helperFile.file:'assets/aux-'+hash.slice(0,16)+'.bin',
      bytes:packed.length,sha256:hash,decodedSha256:sha(raw)}};
  const descriptor=encode(manifest);
  if (s.originalTrack) fs.writeFileSync(path.join(out,'af-r9f.json'),descriptor);
  rows.push({action,frames:track.frames.length,hz:track.fps,helperBytes:packed.length,manifestBytes:descriptor.length,
    total:packed.length+descriptor.length,helperSha256:hash});
  unique.set(hash,packed.length);
}
const sum=key=>rows.reduce((s,r)=>s+r[key],0);
const summary={catalog:'r2-v34',inventorySha256:sha(source),actions:rows.length,frames:sum('frames'),
  totalBytes:sum('total'),helperBytes:sum('helperBytes'),manifestBytes:sum('manifestBytes'),
  uniquePayloads:unique.size,deduplicatedBytes:[...unique.values()].reduce((a,b)=>a+b,0)+sum('manifestBytes'),
  largest:rows.reduce((a,b)=>a.total>b.total?a:b),rows};
fs.writeFileSync(path.join(out,'catalog-size.json'),encode(summary));
console.log(JSON.stringify({...summary,rows:undefined}));
