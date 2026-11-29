// Build fixed-index shading data from the exact AF dev R5 mesh and its toon normals.
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {resolve,join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {zstdCompressSync,constants} from 'node:zlib';
import {Matrix4,Vector3} from 'three';
import {loadAFModel,prepareRig,installToon} from '../../af-dev-r5-r1/runtime/index.mjs';

const base=process.argv[2] ? resolve(process.argv[2]) : fileURLToPath(new URL('./',import.meta.url));
await mkdir(base,{recursive:true});
const root=await loadAFModel({readBytes:readFile});
const rig=prepareRig(root);
const look=await installToon({rig,readBytes:readFile});
const roles=['skin','shirt','pants','sock','hand','laces','upper','sole'];
const pieces=[], chunks=[];
let total=0;
const v=new Vector3(),norm=new Vector3(),tmp=new Vector3(),dir=new Vector3();
const sat=x=>Math.max(0,Math.min(1,x));
const bell=(x,c,w)=>Math.exp(-(((x-c)/w)**2));
for(const [k,mesh] of rig.meshes.entries()){
  const role=roles[k],g=mesh.geometry,p=g.attributes.position,n=p.count,tn=g.attributes.toonN,shape=g.attributes.normal;
  const sk=mesh.skeleton,j=sk.bones.findIndex(b=>b.name==='pelvis');
  const matrix=new Matrix4().copy(sk.bones[j].matrixWorld).multiply(sk.boneInverses[j]).multiply(mesh.bindMatrix);
  // Welding only the offline adjacency graph keeps the original render indices intact.
  const map=new Map(),ids=new Int32Array(n),sample=[],pts=[],ns=[];
  for(let i=0;i<n;i++){
    v.fromBufferAttribute(p,i).applyMatrix4(matrix);
    const key=v.toArray().map(x=>Math.round(x*1e5)).join(',');
    if(!map.has(key)){
      map.set(key,pts.length);pts.push(v.clone());ns.push(new Vector3());sample.push(i);
    }
    const id=map.get(key);ids[i]=id;ns[id].add(tmp.fromBufferAttribute(tn,i));
  }
  for(const nrm of ns)nrm.normalize();
  const neighbors=pts.map(()=>new Set()),edgeCounts=new Map(),ix=g.index.array,length=pts.length;
  for(let t=0;t<ix.length;t+=3){
    for(let s=0;s<3;s++){
      const a=ids[ix[t+s]],b=ids[ix[t+(s+1)%3]];
      if(a===b)continue;
      neighbors[a].add(b);neighbors[b].add(a);
      const key=Math.min(a,b)*length+Math.max(a,b);
      edgeCounts.set(key,(edgeCounts.get(key)??0)+1);
    }
  }
  // Distances start on true garment boundaries and stop 22 mm into the cloth.
  const border=new Uint8Array(length),dist=new Float32Array(length).fill(.022),previous=new Int32Array(length).fill(-1);
  const queue=[];
  if(role==='shirt'||role==='pants'){
    for(const [key,frequency] of edgeCounts)if(frequency===1){
      for(const id of [Math.floor(key/length),key%length]){
        if(!border[id]){border[id]=1;dist[id]=0;queue.push(id);}
      }
    }
    for(let head=0;head<queue.length;head++){
      const id=queue[head];
      for(const nb of neighbors[id]){
        const d=dist[id]+pts[id].distanceTo(pts[nb]);
        if(d<dist[nb]-1e-7){dist[nb]=d;previous[nb]=id;queue.push(nb);}
      }
    }
  }
  // Diffuse the frozen toon normal. The per-vertex joint mask limits its use to folds.
  let low=ns.map(a=>a.clone()),out=ns.map(()=>new Vector3());
  if(['shirt','pants','skin'].includes(role))for(let pass=0;pass<24;pass++){
    for(let i=0;i<length;i++){
      const dst=out[i].set(0,0,0);
      for(const other of neighbors[i])dst.add(low[other]);
      dst.addScaledVector(low[i],neighbors[i].size||1).normalize();
    }
    [out,low]=[low,out];
  }
  const feature=new Uint8Array(n*4),delta=new Int8Array(n*3);
  let boundaryCount=0,modified=0;
  for(let i=0;i<n;i++){
    const id=ids[i],pt=pts[id],x=Math.abs(pt.x),y=pt.y;
    const original=tmp.fromBufferAttribute(tn,i).clone(),meshNormal=norm.fromBufferAttribute(shape,i).normalize();
    let crease=0;
    for(const other of neighbors[id])crease+=Math.max(0,1-meshNormal.dot(v.fromBufferAttribute(shape,sample[other]).normalize()));
    crease=sat(Math.sqrt(2*crease/Math.max(1,neighbors[id].size))/.48);
    const joint=role==='pants'?Math.max(bell(y,.53,.115),bell(y,.89,.14)):
      role==='shirt'?Math.max(bell(x,.185,.105)*bell(y,1.33,.105),.48*bell(y,1.015,.06)):
      role==='skin'?bell(x,.443,.105)*bell(y,1.35,.09):0;
    const target=original.clone().lerp(low[id],.82*joint);
    if(role==='hand')target.lerp(meshNormal,.28);
    if(role==='upper')target.lerp(meshNormal,.19);
    const d=dist[id];
    if((role==='shirt'||role==='pants')&&d<.009){
      dir.set(0,0,0);
      if(previous[id]>=0)dir.copy(pt).sub(pts[previous[id]]);
      else for(const nb of neighbors[id])if(!border[nb])dir.add(v.copy(pts[nb]).sub(pt).normalize());
      dir.addScaledVector(original,-dir.dot(original)).normalize();
      target.addScaledVector(dir,-.31*(1-d/.009)**2);
      boundaryCount++;
    }
    target.normalize().sub(original);
    for(let c=0;c<3;c++)delta[i*3+c]=Math.max(-127,Math.min(127,Math.round(target.getComponent(c)*127/.50)));
    if(delta[3*i]||delta[3*i+1]||delta[3*i+2])modified++;
    feature[4*i]=Math.round(255*crease);feature[4*i+1]=Math.round(255*sat(d/.022));
    feature[4*i+2]=Math.round(255*joint);feature[4*i+3]=Math.round(255*sat(.5+.5*meshNormal.y));
  }
  pieces.push({role,vertices:n,triangles:g.index.count/3,offset:total,bevelVertices:boundaryCount,adjustedNormals:modified});
  chunks.push(Buffer.from(feature.buffer),Buffer.from(delta.buffer));total+=n*7;
}
look.dispose();
const raw=Buffer.concat(chunks),z=zstdCompressSync(raw,{params:{[constants.ZSTD_c_compressionLevel]:12}});
await writeFile(join(base,'candidate-r6.surface.zst'),z);
const digest=data=>createHash('sha256').update(data).digest('hex');
const table={format:'posehub.r6-surface/1',sourceModelSha256:'3f57e05305df4e04dcbf2cb5b44a30020eea6001943083d8e51a21fc865f5c77',bytes:z.byteLength,sha256:digest(z),decodedBytes:raw.byteLength,decodedSha256:digest(raw),meshes:pieces};
await writeFile(join(base,'surface-layout.mjs'),'// Generated by build-candidate.mjs.\nexport default '+JSON.stringify(table,null,2)+';\n');
console.log(JSON.stringify(table));
