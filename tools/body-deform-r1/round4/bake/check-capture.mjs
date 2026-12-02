// Verify raw shader inputs against the offline reference arrays at all source ticks.
import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import {prepare} from '../../rig.mjs';
import {createBakedBlocks} from './block-runtime.mjs';

const [file,scratch,report]=process.argv.slice(2);
if(!report)throw Error('Usage: node check-capture.mjs <manifest> <gather scratch> <report.json>');
const here=path.dirname(fileURLToPath(import.meta.url)),base=path.resolve(here,'../..');
const m=JSON.parse(fs.readFileSync(file)),meta=JSON.parse(fs.readFileSync(path.join(scratch,'capture.json')));
const bytes=fs.readFileSync(path.join(base,m.sources.model.path));
const g=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length),'');
const rig=prepare(g.scene);
const track=JSON.parse(execFileSync('git',['show','1d689bdc08c0a25b7baa1d9f4e918485f5351269:tools/v5/breaking/release/breaking-airflare-r9f.json'],{cwd:base,maxBuffer:16e6}));
const keys=['position','normal','toonN'];
const src=Object.fromEntries(keys.map(k=>[k,fs.openSync(path.join(scratch,k+'.f32'),'r')]));
for(const k of keys){
  const d=fs.readFileSync(path.join(scratch,k+'-rest.f32'));
  rig.pants.geometry.setAttribute(k,new THREE.BufferAttribute(new Float32Array(d.buffer,d.byteOffset,d.length/4),3));
}
const readChunk=f=>fs.promises.readFile(path.join(path.dirname(file),f));
const load=await createBakedBlocks(rig,track,m,readChunk);
const n=3*m.vertices,sampleBytes=n*4,buf=Buffer.alloc(sampleBytes),source=new Float32Array(buf.buffer,buf.byteOffset,n);
const peak={position:0,normal:0,toonN:0};
let normalBitMismatches=0, checked=0;
const attributeHashes={};
const copyTimes=[],blockTimes=[];
const sha=a=>createHash('sha256').update(a).digest('hex');
for(const block of m.chunks){
  const start=performance.now();await load.prepare(block.first);blockTimes.push(performance.now()-start);
  load.releaseExcept([block.first]);
  for(let f=block.first;f<block.first+block.count;f++){
    const t=performance.now();load.advance(f);copyTimes.push(performance.now()-t);
    let mask;
    for(const k of keys){
      if(fs.readSync(src[k],buf,0,buf.length,sampleBytes*f)!==buf.length)throw Error('Incomplete reference '+k);
      const arr=rig.pants.geometry.attributes[k].array;
      if(k==='normal'&&!Buffer.from(arr.buffer).equals(buf)){
        const out=new Uint32Array(arr.buffer),ref=new Uint32Array(buf.buffer,buf.byteOffset,n);
        for(let j=0;j<n;j++)if(out[j]!==ref[j])normalBitMismatches++;
      }
      let e=0;
      for(let j=0;j<n;j++)e=Math.max(e,Math.abs((k==='normal'?arr[j]:arr[j]/32767)-source[j]));
      peak[k]=Math.max(peak[k],e);
      if([0,1,122,191,548,660].includes(f)){
        mask??={};
        mask[k]=sha(Buffer.from(arr.buffer));
      }
    }
    if(mask)attributeHashes[f]=mask;
    checked++;
  }
}
for(const f of [660,1,548,0,191,122,1]){
  const block=m.chunks.find(c=>f>=c.first && f<c.first+c.count);
  await load.prepare(f);load.advance(f);load.releaseExcept([block.first]);
  for(const k of keys)if(sha(Buffer.from(rig.pants.geometry.attributes[k].array.buffer))!==attributeHashes[f][k])
    throw Error('Random seek mismatch: '+f+' '+k);
}
load.dispose();for(const fd of Object.values(src))fs.closeSync(fd);
if(normalBitMismatches || peak.position>1/65534+1e-7 || peak.toonN>1/65534+1e-7)throw Error(JSON.stringify({peak,normalBitMismatches}));
const stats=arr=>{const x=[...arr].sort((a,b)=>a-b);return {p50:x[Math.floor(.5*(x.length-1))],p95:x[Math.floor(.95*(x.length-1))],max:x.at(-1)};};
const summary={format:m.format,trackSha256:m.trackSha256,manifestSha256:sha(fs.readFileSync(file)),frames:checked,vertices:m.vertices,
  normalBitMismatches,maximumBindComponentError:peak,helperSamples:meta.helpers.length*checked,randomSeeks:7,
  transferBytes:fs.statSync(file).size+m.helperFile.bytes+m.chunks.reduce((s,c)=>s+c.bytes,0),
  blockBytesPeak:Math.max(...m.chunks.map(c=>c.bytes)),loadedDecodedBytesPerFullChunk:m.changedVertices*3*8*m.chunks[0].count,
  nodeCopyAndBoneMs:stats(copyTimes),nodeReadVerifyExpandMs:stats(blockTimes),
  nodeOfflineReferenceMs:Object.fromEntries(['sourceMs','helpersMs','r7Ms','v31Ms'].map(k=>[k,stats(meta.timings.map(r=>r[k]))])),
  sourceLayerActiveFrames:{r7:meta.timings.filter(r=>r.r7Moved>0).length,v31:meta.timings.filter(r=>r.v31MaxOffM>0).length}};
fs.writeFileSync(report,JSON.stringify(summary,null,2)+'\n');console.log(JSON.stringify(summary));
