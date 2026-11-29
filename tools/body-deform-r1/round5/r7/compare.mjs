import fs from 'node:fs';
import {Vector3} from 'three';
import {execFileSync} from 'node:child_process';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import {prepare,applySample} from '../../rig.mjs';
import {applyCrotchFix} from '../../reference/crotchfix.js';
import {registerHooks} from 'node:module';
import {pathToFileURL} from 'node:url';

// Offline ablation can point to an independently built solver without
// replacing the module under test by the phone or the GPU verifier.
if(process.argv[3]){
  const wasmUrl=pathToFileURL(process.argv[3]).href;
  registerHooks({load(url,context,next){
    const result=next(url,context);
    if(!url.endsWith('/r7/runtime.mjs'))return result;
    return {...result,source:String(result.source).replace("'solver.wasm'",JSON.stringify(wasmUrl))};
  }});
}
const {createR7}=await import('./runtime.mjs');

const where=new URL('../../',import.meta.url);
const glb=fs.readFileSync(new URL('round3/r3/assets/coach-v4-candidate-r3.glb',where));
const bytes=glb.buffer.slice(glb.byteOffset,glb.byteOffset+glb.byteLength);
const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
const ref=prepare((await loader.parseAsync(bytes,'')).scene);
const test=prepare((await loader.parseAsync(bytes,'')).scene);
globalThis.location={search:''};globalThis.window={};
const baseline=applyCrotchFix({scene:ref.root,mesh:ref.pants});
const candidate=await createR7(test);
const track=JSON.parse(execFileSync('git',['show','1d689bdc08c0a25b7baa1d9f4e918485f5351269:tools/v5/breaking/release/breaking-airflare-r9f.json'],
  {cwd:where,maxBuffer:16e6}));
const times=[],refTimes=[];
let max=0,worst=null,maxWorld=0,worstWorld=null,large=0;
const a=new Vector3(),b=new Vector3();
const source=ref.pants.geometry.attributes.position.array, output=test.pants.geometry.attributes.position.array;
const srcBits=new Uint32Array(source.buffer,source.byteOffset,source.length),outBits=new Uint32Array(output.buffer,output.byteOffset,output.length);
const sets=process.env.R7_COMPARE_STATIC ? ['motion-samples.json','round3/holdout-samples.json'] : [];
const extra=sets.flatMap(file=>JSON.parse(fs.readFileSync(new URL(file,where))).samples);
const frames=[...track.frames,...extra];
let differingFloat32=0;
for (const [f,sample] of frames.entries()){
  applySample(ref,sample);baseline.update();
  applySample(test,sample);candidate.update();
  times.push(candidate.stats.ms);refTimes.push(baseline.stats.ms);
  for(let i=0;i<source.length;i+=3){
    for(let j=0;j<3;j++)if(srcBits[i+j]!==outBits[i+j])differingFloat32++;
    const dx=source[i]-output[i],dy=source[i+1]-output[i+1],dz=source[i+2]-output[i+2];
    const err=dx*dx+dy*dy+dz*dz;
    if(!Number.isFinite(err))throw Error('Non-finite r7 position at frame '+f+' vertex '+i/3);
    if(err>0) {
      a.fromArray(source,i);b.fromArray(output,i);
      ref.pants.applyBoneTransform(i/3,a);test.pants.applyBoneTransform(i/3,b);
      const mm=a.distanceTo(b)*1000;
      if(mm>maxWorld){maxWorld=mm;worstWorld={frame:f,index:i/3};}
      if(mm>.01)large++;
    }
    if(err>max){max=err;worst={frame:f,index:i/3,baseline:[...source.slice(i,i+3)],actual:[...output.slice(i,i+3)]};}
  }
}
function stats(ns){
  const sorted=ns.slice().sort((a,b)=>a-b);
  return {p50:sorted[Math.floor((ns.length-1)*.50)],p95:sorted[Math.floor((ns.length-1)*.95)],max:sorted.at(-1)};
}
const result={frames:times.length,vertices:source.length/3,backend:candidate.stats.backend,wasmBytes:candidate.stats.wasmBytes,
  maxBindDistance:Math.sqrt(max),worst,maxWorldMm:maxWorld,worstWorld,pairsOverPoint01mm:large,differingFloat32,staticFrames:extra.length,
  referenceMs:stats(refTimes),candidateMs:stats(times)};
if(process.argv[2])fs.writeFileSync(process.argv[2],JSON.stringify(result,null,2)+'\n');
console.log(result);
