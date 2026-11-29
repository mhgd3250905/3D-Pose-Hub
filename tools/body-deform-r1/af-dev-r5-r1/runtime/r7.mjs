import * as THREE from 'three';
import {ZSTDDecoder} from 'three/addons/libs/zstddec.module.js';

const fields = [
  ['starts',Uint16Array],['edges',Uint16Array],['flags',Uint8Array],['rowId',Uint8Array],
  ['rowMix',Float64Array],['rowDepth',Float64Array],['rowGain',Float64Array],['strip',Float64Array]
];
const caches = new WeakMap();
/** Share immutable topology and compiled WASM, while each actor owns its instance and heap. */
export function loadR7Resources(source) {
  let cache=caches.get(source.readBytes);
  if(!cache){cache=new Map();caches.set(source.readBytes,cache);}
  const key=source.root.href;
  if(!cache.has(key))cache.set(key,readR7Resources(source).catch(error=>{cache.delete(key);throw error;}));
  return cache.get(key);
}
async function readR7Resources(source) {
  const [wasm, meta, compressed] = await Promise.all([
    source.verified('solver'), source.verified('topologyManifest'), source.verified('topology')
  ]);
  const map=JSON.parse(new TextDecoder().decode(meta));
  if (map.format !== 'posehub.r7-map/1' || map.vertices !== 4909) throw Error('Unsupported r7 topology');
  const decoder=new ZSTDDecoder();
  await decoder.init();
  const data=decoder.decode(compressed,map.rawBytes);
  if(data.byteLength!==map.rawBytes) throw Error('Truncated r7 topology');
  const code=await WebAssembly.compile(wasm);
  return {map,data,code};
}

export async function createR7(rig,{map,data,code}) {
  const {exports:wasm}=await WebAssembly.instantiate(code);
  const mem=wasm.memory.buffer;
  const N=map.vertices, mesh=rig.pants, g=mesh.geometry, sk=mesh.skeleton;
  const view=(key,ctor,size)=>new ctor(mem,wasm.field(key),size);
  const raw=(key,ctor)=>new ctor(data.buffer,data.byteOffset+map.directory[key].offset,map.directory[key].count);
  fields.forEach(([key,ctor],i)=>view(i,ctor,map.directory[key].count).set(raw(key,ctor)));
  const indices=raw('indices',Uint16Array);
  const bind=view(8,Float32Array,3*N), joints=view(9,Uint8Array,4*N), weights=view(10,Float64Array,4*N);
  const matrices=view(11,Float64Array,128*12), pose=view(12,Float64Array,10), result=view(13,Float32Array,3*N);
  if (g.attributes.position.count!==39501 || sk.bones.length>128) throw Error('r7 bind topology mismatch');
  const source=g.attributes.position, all=new Float32Array(source.count*3);
  for (let i=0;i<source.count;i++){
    all[i*3]=source.getX(i);all[i*3+1]=source.getY(i);all[i*3+2]=source.getZ(i);
  }
  const attr=new THREE.BufferAttribute(all,3).setUsage(THREE.DynamicDrawUsage);
  attr.r7ControlIndices=indices;
  g.setAttribute('position',attr);
  const used=new Set();
  for(let k=0;k<N;k++){
    const i=indices[k];
    bind[k*3]=all[i*3];bind[k*3+1]=all[i*3+1];bind[k*3+2]=all[i*3+2];
    for(let j=0;j<4;j++){
      const b=g.attributes.skinIndex.getComponent(i,j), w=g.attributes.skinWeight.getComponent(i,j);
      joints[4*k+j]=b;weights[4*k+j]=w;
      if(w>0)used.add(b);
    }
  }
  wasm.init();
  const spans=[];
  for(let k=0;k<N;k++){
    const i=indices[k];
    const last=spans.at(-1);
    if(last && i===last.id+last.length){last.length++;continue;}
    spans.push({id:i,start:k,length:1});
  }
  function write(from){
    for(const {id,start,length} of spans) all.set(from.subarray(start*3,(start+length)*3),id*3);
    attr.needsUpdate=true;
  }
  const mat=new THREE.Matrix4(),inv=new THREE.Matrix4(), q=new THREE.Quaternion();
  const left=rig.bones.leftThigh,right=rig.bones.rightThigh;
  const dl=new THREE.Vector3(),dr=new THREE.Vector3(),h=new THREE.Vector3(),v=new THREE.Vector3(),d=new THREE.Vector3(),u=new THREE.Vector3();
  let dirty=false;
  const stats={backend:'wasm-simd128-cpu',ms:0,s:0,frames:0,vertices:N,wasmBytes:mem.byteLength};
  return {stats,reset(){write(bind);dirty=false;},update(){
    const t0=performance.now();
    try{
      dl.set(0,-1,0).applyQuaternion(left.getWorldQuaternion(q));
      dr.set(0,-1,0).applyQuaternion(right.getWorldQuaternion(q));
      const angle=Math.acos(Math.max(-1,Math.min(1,dl.dot(dr))))*180/Math.PI;
      const a=Math.max(0,Math.min(1,(angle-50)/40));
      stats.s=a*a*(3-2*a);stats.frames++;
      if(stats.s<=1e-4){
        if(dirty)write(bind);
        dirty=false;
        return;
      }
      inv.copy(mesh.matrixWorld).invert();
      left.getWorldPosition(h).applyMatrix4(inv);right.getWorldPosition(v).applyMatrix4(inv);
      h.add(v).multiplyScalar(.5);d.copy(dl).add(dr).normalize();
      u.copy(dl).sub(dr);u.addScaledVector(d,-u.dot(d)).normalize();
      h.toArray(pose,0);d.toArray(pose,3);u.toArray(pose,6);pose[9]=stats.s;
      for(const b of used){
        mat.multiplyMatrices(mesh.bindMatrixInverse,sk.bones[b].matrixWorld)
          .multiply(sk.boneInverses[b]).multiply(mesh.bindMatrix);
        const e=mat.elements;
        for(let c=0;c<4;c++) for(let r=0;r<3;r++) matrices[12*b+3*c+r]=e[c*4+r];
      }
      wasm.solve();
      write(result);
      dirty=true;
    }catch(error){stats.err=String(error);throw error;}
    finally{stats.ms=performance.now()-t0;}
  }};
}
