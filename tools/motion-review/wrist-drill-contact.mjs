// Project supported vertices against the actual seat, legs and resisting hand.
// Run from the checkout with a dense V5/V6 file, optionally followed by frame indices.
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {pathToFileURL} from 'node:url';
import path from 'node:path';
const url=f=>pathToFileURL(path.resolve(f)).href;
const T=await import(url('node_modules/three/build/three.module.js'));
const {Vector3:V,Quaternion:Q}=T;
export async function v5(gripping=true){
  globalThis.self??=globalThis;globalThis.window??={};
  const {GLTFLoader}=await import(url('node_modules/three/examples/jsm/loaders/GLTFLoader.js'));
  const {MeshoptDecoder}=await import(url('node_modules/three/examples/jsm/libs/meshopt_decoder.module.js'));
  const {installWristFix}=await import(url('tools/v5/runtime/wristfix-r2.js'));
  const data=fs.readFileSync('tools/v5/runtime/model/coach-v3r3-wristfix.glb');
  const {scene:root}=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(
    data.buffer.slice(data.byteOffset,data.byteOffset+data.byteLength),'');
  const bones={},geo=[],skinned=[];
  root.updateMatrixWorld(true);
  root.traverse(o=>{
    if(o.isBone)bones[o.name]=o;
    if(!o.isSkinnedMesh)return;
    skinned.push(o);
    const {skinIndex:si,skinWeight:sw}=o.geometry.attributes;
    const parts=Array.from({length:si.count},(_,i)=>{
      let k=0;
      for(let j=1;j<4;j++)if(sw.getComponent(i,j)>sw.getComponent(i,k))k=j;
      return o.skeleton.bones[si.getComponent(i,k)].name;
    });
    geo.push({parts,mesh:o});
  });
  const src=fs.readFileSync('tools/v5/runtime/v5-hub.js','utf8');
  const parents=new Function(src.slice(src.indexOf('const PARENT ='),src.indexOf('export const NAMES'))+';return PARENT')();
  for(const [n,p] of Object.entries(parents))if(bones[n])bones[p].attach(bones[n]);
  for(const b of Object.values(bones))b.quaternion.identity();
  root.updateMatrixWorld(true);
  const wrap=new Function('THREE',src.slice(src.indexOf('const GRIP ='),src.indexOf('function installGrip2'))+';return installGrip')(T);
  if(gripping)wrap({side:'right',dumbbell:false},{bones,skinned});
  const wrist=installWristFix({bones,renderer:{render(){}}});
  return {geo,apply(f){
    for(const [k,q] of Object.entries(f.Q)){
      if(!bones[k]||k.endsWith('Toe'))continue;
      const b=bones[k],p=parents[k];
      b.position.fromArray(f.J[k]);b.quaternion.fromArray(q).normalize();
      if(p){
        const iq=new Q(...f.Q[p]).normalize().invert();
        b.position.sub(new V(...f.J[p])).applyQuaternion(iq);
        b.quaternion.premultiply(iq);
      }
    }
    root.updateMatrixWorld(true);wrist.update();root.updateMatrixWorld(true);
  }};
}
export function gap(points,triangles){
  points.sort((a,b)=>a.x-b.x);
  let min=Infinity;
  for(const [a,b,c] of triangles){
    const lo=Math.min(a.x,b.x,c.x),hi=Math.max(a.x,b.x,c.x);
    if(!points.length||lo>points.at(-1).x||hi<points[0].x)continue;
    const end=Math.max(a.z,b.z,c.z),start=Math.min(a.z,b.z,c.z);
    const ux=b.x-a.x,uz=b.z-a.z,vx=c.x-a.x,vz=c.z-a.z,det=ux*vz-uz*vx;
    if(Math.abs(det)<1e-12)continue;
    let i=0,r=points.length;
    while(i<r){const m=(i+r)>>1;if(points[m].x<lo)i=m+1;else r=m;}
    for(;i<points.length&&points[i].x<=hi;i++){
      const p=points[i];
      if(p.z<start||p.z>end)continue;
      const x=p.x-a.x,z=p.z-a.z,u=(x*vz-z*vx)/det,v=(ux*z-uz*x)/det;
      if(u>=0&&v>=0&&u+v<=1)min=Math.min(min,p.y-a.y-u*(b.y-a.y)-v*(c.y-a.y));
    }
  }
  return 1000*min;
}
export async function probe(mode,rig){
  const db=mode==='v5';
  const {geo,apply}=rig??(db?await v5():await (await import(url('tools/motion-review/surface.mjs'))).setup());
  return (f,props)=>{
    apply(f);
    const [seat,table]=props;
    const curl=db&&seat.type==='bench'&&(!table||table.type==='gripHand');
    const arm=[],hands=[],legs=[],palm=[];
    const inv=new Q(...f.Q.leftHand).normalize().invert();
    const centre=new V(...f.J.leftHand).applyQuaternion(inv);
    let sit=Infinity,tableGap=Infinity,overhang=Infinity;
    for(const {parts,mesh} of geo){
      const lower=[],right=[];
      for(let i=0;i<parts.length;i++){
        const k=parts[i];
        if(!/Hand|Thigh|HipBlend|Shin|Knee|Patella|pelvis|rightForearm|WristBend/.test(k))continue;
        const p=mesh.getVertexPosition(i,new V()).applyMatrix4(mesh.matrixWorld);
        if(/Thigh|HipBlend|Shin|Knee|Patella|pelvis/.test(k)){
          if(Math.abs(p.z-seat.at[2])<(curl?(seat.width??.29):db?seat.depth:.29)/2 && Math.abs(p.x-seat.at[0])<(db&&!curl?seat.width:seat.length)/2)
            sit=Math.min(sit,p.y-seat.height);
          if(p.y>.44)lower[i]=p;
        }
        if(k.startsWith('rightForearm')){
          if(db&&!curl){
            if(p.z<=table.at[2]&&p.z>=table.at[2]-table.size[2]&&Math.abs(p.x-table.at[0])<=table.size[0]/2)
              tableGap=Math.min(tableGap,p.y-table.at[1]-table.size[1]);
          }else arm.push(p);
        }
        if(k==='leftHand')hands.push(db?p:p.applyQuaternion(inv));
        if(k==='rightHand'){
          if(db)overhang=Math.min(overhang,p.z-(curl?f.J.rightShin[2]:table.at[2]));
          else right[i]=p.applyQuaternion(inv);
        }
      }
      const idx=mesh.geometry.index.array;
      for(let i=0;i<idx.length;i+=3){
        const a=idx[i],b=idx[i+1],c=idx[i+2];
        if(lower[a]&&lower[b]&&lower[c])legs.push([lower[a],lower[b],lower[c]]);
        if(right[a]&&right[b]&&right[c])palm.push([right[a],right[b],right[c]]);
      }
    }
    return [sit*1000,db&&!curl?tableGap*1000:gap(arm,legs),gap(hands,db?legs:palm),...(db?[overhang*1000]:
      [gap(hands.filter(p=>p.x-centre.x>.033&&p.x-centre.x<.099&&Math.abs(p.z-centre.z)<.032),palm)])].map(x=>+x.toFixed(3));
  }
}
if(import.meta.url===url(process.argv[1])){
 const raw=fs.readFileSync(process.argv[2]),rec=JSON.parse(raw),check=await probe(rec.mode);
 const seen=new Map(),selection=process.argv.slice(3).map(Number);
 const rows=(selection.length?selection.map(i=>rec.frames[i]):rec.frames).map(f=>{
   const key=JSON.stringify([f.J,f.Q]);
   if(!seen.has(key))seen.set(key,check(f,rec.props));
   return seen.get(key);
 });
 const bounds=rows[0].map((_,i)=>[Math.min(...rows.map(r=>r[i])),Math.max(...rows.map(r=>r[i]))]);
 console.log(JSON.stringify({source:createHash('sha256').update(raw).digest('hex'),frames:rows.length,bounds,...(selection.length?{rows}:{})}));
}
