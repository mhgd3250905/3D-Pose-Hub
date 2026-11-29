// Isolated candidate. It never changes the release WASM or the ordinary viewer.
import * as THREE from 'three';
import {ZSTDDecoder} from 'three/addons/libs/zstddec.module.js';
import {createKernel} from './probe.mjs';

async function read(rel) {
  const r=await fetch(new URL(rel,import.meta.url));
  if(!r.ok)throw Error('r7 GPU resource failed '+r.status+' '+rel);
  return r;
}

export async function createR7GPU(rig,{gl,mode='accurate190'}={}){
  if(!['full190','accurate190','hybrid70','hybrid26'].includes(mode))throw Error('Unknown GPU solver '+mode);
  if(!gl)throw Error('An independent or renderer-owned WebGL2 context is required');
  const [meta,compressed,code]=await Promise.all([
    read('../topology.json').then(r=>r.json()),read('../topology.bin').then(r=>r.arrayBuffer()),
    read('inputs.wasm').then(r=>r.arrayBuffer())
  ]);
  const {instance:{exports:w}}=await WebAssembly.instantiate(code);
  const decoder=new ZSTDDecoder();await decoder.init();
  const map=decoder.decode(new Uint8Array(compressed),meta.rawBytes);
  const field=(i,type,n)=>new type(w.memory.buffer,w.field(i),n);
  const topology=(name,type)=>new type(map.buffer,map.byteOffset+meta.directory[name].offset,meta.directory[name].count);
  const descriptors=[['starts',Uint16Array],['edges',Uint16Array],['flags',Uint8Array],['rowId',Uint8Array],
    ['rowMix',Float64Array],['rowDepth',Float64Array],['rowGain',Float64Array],['strip',Float64Array]];
  descriptors.forEach(([name,type],i)=>field(i,type,meta.directory[name].count).set(topology(name,type)));
  const indices=topology('indices',Uint16Array), n=indices.length;
  const g=rig.pants.geometry,mesh=rig.pants,skeleton=mesh.skeleton;
  const rest=field(8,Float32Array,3*n), joint=field(9,Uint8Array,4*n), weight=field(10,Float64Array,4*n);
  const mat=field(11,Float64Array,128*12),pose=field(12,Float64Array,10),result=field(13,Float32Array,3*n);
  const original=g.attributes.position, all=new Float32Array(original.count*3), used=new Set();
  for(let i=0;i<original.count;i++){
    all[3*i]=original.getX(i);all[3*i+1]=original.getY(i);all[3*i+2]=original.getZ(i);
  }
  const attr=new THREE.BufferAttribute(all,3).setUsage(THREE.DynamicDrawUsage);
  attr.r7ControlIndices=indices;g.setAttribute('position',attr);
  const spans=[];
  for(let k=0;k<n;k++){
    const i=indices[k],j=k*3;
    rest[j]=all[3*i];rest[j+1]=all[3*i+1];rest[j+2]=all[3*i+2];
    for(let c=0;c<4;c++){
      const b=g.attributes.skinIndex.getComponent(i,c),v=g.attributes.skinWeight.getComponent(i,c);
      if(v>0)used.add(b);
      joint[4*k+c]=b;weight[4*k+c]=v;
    }
    const tail=spans.at(-1);
    if(tail&&tail.dst+tail.count===3*i)tail.count+=3;else spans.push({src:j,dst:3*i,count:3});
  }
  w.init();
  const kernel=createKernel({NBo:topology('starts',Uint16Array),NBi:topology('edges',Uint16Array)},gl);
  const textures=[0,1,2].map(i=>new Float32Array(w.memory.buffer,w.gpuField(i),128*39*4));
  const l=rig.bones.leftThigh,r=rig.bones.rightThigh;
  const inverse=new THREE.Matrix4(),boneMatrix=new THREE.Matrix4(),q=new THREE.Quaternion();
  const [dl,dr,h,v,d,u]=Array.from({length:6},()=>new THREE.Vector3());
  const hybrid=mode.startsWith('hybrid');
  const stats={backend:'WebGL2-'+mode,ms:0,cpuPrepareMs:0,gpuAndReadbackMs:0,frames:0,s:0,err:null};
  let dirty=false;
  function write(source){
    for(const s of spans)all.set(source.subarray(s.src,s.src+s.count),s.dst);
    attr.needsUpdate=true;
  }
  return {stats,dispose(){kernel.dispose();},update(){
    const started=performance.now();
    try{
      dl.set(0,-1,0).applyQuaternion(l.getWorldQuaternion(q));dr.set(0,-1,0).applyQuaternion(r.getWorldQuaternion(q));
      const theta=Math.acos(Math.min(1,Math.max(-1,dl.dot(dr))))*180/Math.PI;
      const t=Math.min(1,Math.max(0,(theta-50)/40));stats.s=t*t*(3-2*t);stats.frames++;
      if(stats.s<=1e-4){if(dirty)write(rest);dirty=false;stats.gpuAndReadbackMs=0;stats.cpuPrepareMs=0;return;}
      inverse.copy(mesh.matrixWorld).invert();
      l.getWorldPosition(h).applyMatrix4(inverse);r.getWorldPosition(v).applyMatrix4(inverse);
      h.add(v).multiplyScalar(.5);d.copy(dl).add(dr).normalize();u.copy(dl).sub(dr);u.addScaledVector(d,-u.dot(d)).normalize();
      h.toArray(pose,0);d.toArray(pose,3);u.toArray(pose,6);pose[9]=stats.s;
      for(const b of used){
        boneMatrix.multiplyMatrices(mesh.bindMatrixInverse,skeleton.bones[b].matrixWorld).multiply(skeleton.boneInverses[b]).multiply(mesh.bindMatrix);
        const e=boneMatrix.elements;
        for(let c=0;c<4;c++)for(let r=0;r<3;r++)mat[12*b+c*3+r]=e[c*4+r];
      }
      w.gpuPrepare(hybrid?1:0);
      stats.cpuPrepareMs=performance.now()-started;
      const gpuStart=performance.now();
      kernel.uploadPacked(hybrid?null:textures[0],hybrid?null:textures[1],hybrid?textures[1]:null,d);
      kernel.runSync(mode,textures[2]);
      stats.gpuAndReadbackMs=performance.now()-gpuStart;
      w.gpuFinish();write(result);dirty=true;
    }catch(error){stats.err=String(error);throw error;}
    finally{stats.ms=performance.now()-started;}
  }};
}
