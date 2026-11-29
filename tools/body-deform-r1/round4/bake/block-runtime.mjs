import * as THREE from 'three';
import {reconstruct} from './block-codec.mjs';
import {ZSTDDecoder} from 'three/addons/libs/zstddec.module.js';
import {applySample} from '../../rig.mjs';

const digest=async a=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',a)),
                                x=>x.toString(16).padStart(2,'0')).join('');
const decoder=new ZSTDDecoder();

function baseTriples(attr) {
  const out=new Float32Array(attr.count*3);
  for(let v=0;v<attr.count;v++){
    const i=3*v;out[i]=attr.getX(v);out[i+1]=attr.getY(v);out[i+2]=attr.getZ(v);
  }
  return out;
}

async function verifiedBytes(ref, readBytes) {
  const source=await readBytes(ref.file);
  const data=source instanceof Uint8Array?source:new Uint8Array(source);
  if(data.length!==ref.bytes || await digest(data)!==ref.sha256) throw Error('Invalid baked data: '+ref.file);
  return data;
}

async function clothDecoder(ids,base) {
  const local={kind:'main',dispose(){},decode(bytes,chunk){
    const raw=decoder.decode(bytes,chunk.rawBytes);
    if(raw.byteLength!==chunk.rawBytes)throw Error('Invalid expanded cloth block');
    return reconstruct(raw,chunk.count,ids,base);
  }};
  if(typeof Worker==='undefined')return local;
  let worker;
  const pending=new Map();
  let sequence=0;
  const dispose=()=>{
    worker?.terminate();
    for(const request of pending.values())request.reject(Error('Baked block worker closed'));
    pending.clear();
  };
  try{
    worker=new Worker(new URL('./block-worker.mjs',import.meta.url),{type:'module'});
    worker.onmessage=({data})=>{
      const request=pending.get(data.id);
      if(!request)return;
      pending.delete(data.id);
      if(data.error)request.reject(Error(data.error));else request.resolve(data.result);
    };
    worker.onerror=dispose;
    const send=(data,transfer=[])=>new Promise((resolve,reject)=>{
      const id=++sequence;
      pending.set(id,{resolve,reject});worker.postMessage({...data,id},transfer);
    });
    await send({setup:true,ids,base,decoderUrl:import.meta.resolve('three/addons/libs/zstddec.module.js')});
    return {kind:'worker',dispose,decode(bytes,chunk){
      // readBytes can be backed by a shared disk/HTTP cache. Transfer a local
      // owned copy so preparing one player cannot detach a sibling's cache.
      const compressed=Uint8Array.from(bytes);
      return send({compressed,count:chunk.count,rawBytes:chunk.rawBytes},[compressed.buffer]);
    }};
  }catch(e){
    dispose();
    return local;
  }
}

export async function createBakedBlocks(rig,track,manifest,readBytes) {
  if(manifest.format!=='posehub.af-blocks/2' || manifest.normalPredictor!=='truncate-double' ||
      track.id!==manifest.trackId || track.fps!==manifest.fps || track.frames.length!==manifest.frames ||
      await digest(new TextEncoder().encode(JSON.stringify(track)))!==manifest.trackContentSha256)
    throw Error('Baked file does not match the source motion');
  const g=rig.pants.geometry, n=manifest.vertices;
  if(g.attributes.position.count!==n)throw Error('Baked pants vertex count mismatch');
  const ids=[], spans=[];
  for(const [start,count] of manifest.ranges){
    if(start<0 || count<1 || start+count>n || (ids.length && start<=ids.at(-1)))throw Error('Invalid baked vertex range');
    spans.push({src:ids.length*3,dst:start*3,length:count*3});
    for(let j=0;j<count;j++)ids.push(start+j);
  }
  if(ids.length!==manifest.changedVertices)throw Error('Baked vertex set mismatch');
  const base={},dest={};
  for(const name of ['position','normal','toonN']){
    const values=baseTriples(g.attributes[name]);
    if(await digest(values)!==manifest.baseSha256[name])throw Error('Baked bind does not match '+name);
    const isShort=name!=='normal';
    base[name]=isShort?Int16Array.from(values,x=>Math.round(x*32767)):values;
    dest[name]=new THREE.BufferAttribute(base[name].slice(),3,isShort).setUsage(THREE.DynamicDrawUsage);
  }
  for(const [name,attr] of Object.entries(dest))g.setAttribute(name,attr);
  await decoder.init();
  const helperData=decoder.decode(await verifiedBytes(manifest.helperFile,readBytes),manifest.helperFile.rawBytes);
  const outputs=new Float32Array(helperData.buffer,helperData.byteOffset,helperData.byteLength/4);
  const helpers=manifest.helperNames.map(name=>{
    const b=rig.bones[name];if(!b?.isBone)throw Error('Missing baked helper: '+name);return b;
  });
  const stride=10*helpers.length;
  if(outputs.length!==stride*manifest.frames)throw Error('Incomplete baked helper samples');
  const frameChunk=[];
  for(const chunk of manifest.chunks){
    if(chunk.first!==frameChunk.length || chunk.count<1)throw Error('Broken baked block directory');
    for(let n=0;n<chunk.count;n++)frameChunk.push(chunk);
  }
  if(frameChunk.length!==manifest.frames)throw Error('Incomplete baked coverage');
  const resolve=frame=>{
    if(!Number.isInteger(frame)||frame<0||frame>=frameChunk.length)throw RangeError('Invalid source frame');
    return frameChunk[frame];
  };
  const cache=new Map();
  const codec=await clothDecoder(ids,base);
  let current=-1;
  return {manifest,decoderKind:codec.kind,dispose(){cache.clear();codec.dispose();},get frame(){return current;},prepare(frame){
    const chunk=resolve(frame);
    if(!cache.has(chunk.first)){
      const entry={data:null,promise:null};
      entry.promise=verifiedBytes(chunk,readBytes).then(bytes=>codec.decode(bytes,chunk))
        .then(data=>{entry.data=data;})
        .catch(err=>{if(cache.get(chunk.first)===entry)cache.delete(chunk.first);throw err;});
      cache.set(chunk.first,entry);
    }
    return cache.get(chunk.first).promise;
  },releaseExcept(firstFrames){
    const keep=new Set(firstFrames);
    for(const first of cache.keys())if(!keep.has(first))cache.delete(first);
  },advance(frame){
    const chunk=resolve(frame);
    if(current===frame)return;
    const data=cache.get(chunk.first)?.data;
    if(!data)throw Error('Call await prepare(frame) before advancing a baked block');
    const row=frame*stride;
    for(let j=0;j<helpers.length;j++){
      const b=helpers[j],i=row+j*10;
      b.position.fromArray(outputs,i);b.quaternion.fromArray(outputs,i+3);b.scale.fromArray(outputs,i+7);
    }
    applySample(rig,track.frames[frame]);
    const offset=(frame-chunk.first)*ids.length*3;
    for(const key of ['position','normal','toonN']){
      const attr=dest[key],from=data[key];
      for(const s of spans)attr.array.set(from.subarray(offset+s.src,offset+s.src+s.length),s.dst);
      attr.needsUpdate=true;
    }
    current=frame;
  }};
}
