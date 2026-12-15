// node tools/motion-review/tree-contact.mjs <original dense> <revised dense>
// Static hold only. Replay every unique pose on the pinned, corrected V6 skin.
import fs from 'node:fs';
import { setup } from './surface.mjs';
import { Triangle, Box3, Ray, Vector3 } from 'three';
const {apply,geo}=await setup();

function stability(foot,j) {
 // Orthogonal projection onto the convex hull of the sole within 1 mm of the floor.
 // Vary a simplified upper-body fraction for sensitivity. This is a geometric
 // plausibility check, not force-plate data or a measured centre of mass.
 const points=foot.map(p=>[p.x,p.z]).sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
 const cross=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
 function chain(ls){
    const h=[];
    for(const p of ls){
       while(h.length>1&&cross(h.at(-2),h.at(-1),p)<=0)h.pop();
       h.push(p);
    }
    return h.slice(0,-1);
 }
 const hull=[...chain(points),...chain(points.reverse())];
 if(hull.length<3)throw Error('No broad sole contact');
 function margin(p){
    return Math.min(...hull.map((a,i)=>{
       const b=hull[(i+1)%hull.length];
       return 1000*cross(a,b,p)/Math.hypot(b[0]-a[0],b[1]-a[1]);
    }));
 }
 const weighted=[.6,.7,.8].map(k=>{
   const proxy=[0,2].map(i=>{
     const upper=(j.pelvis[i]+j.torso[i])/2;
     const legs=['left','right'].map(s=>(j[s+'Thigh'][i]+2*j[s+'Shin'][i]+j[s+'Foot'][i])/4);
     return k*upper+(1-k)*(legs[0]+legs[1])/2;
   });
   return +margin(proxy).toFixed(2);
 });
 return {pelvisMargin:+margin([j.pelvis[0],j.pelvis[2]]).toFixed(2),proxyMargins:weighted};
}


const domains=Array.from({length:3},()=>({pts:[],box:new Box3(),tri:[]}));
const v3=()=>new Vector3();
for (const {mesh,parts} of geo) {
 const group=parts.map(n=>/right(Foot|Toe)/.test(n)?0:/left(Shin|Thigh)/.test(n)?1:/left(Foot|Toe)/.test(n)?2:-1);
 const pts=parts.map((name,i)=>{
   const g=group[i];if(g<0)return null;
   const p=Object.assign(v3(),{name,g,i,mesh});domains[g].pts.push(p);return p;
 });
 const ix=mesh.geometry.index.array;
 for(let i=0;i<ix.length;i+=3){
    const a=pts[ix[i]],b=pts[ix[i+1]],c=pts[ix[i+2]];
    if(a&&b&&c&&a.g===b.g&&a.g===c.g)domains[a.g].tri.push({a,b,c,t:new Triangle(a,b,c),box:new Box3()});
 }
}
function measure(f){
 apply(f);
 for(const D of domains){
    D.box.makeEmpty();
    for(const p of D.pts){p.mesh.getVertexPosition(p.i,p).applyMatrix4(p.mesh.matrixWorld);D.box.expandByPoint(p)}
    for(const {a,b,c,box} of D.tri)box.setFromPoints([a,b,c]);
 }
 const [R,L,S]=domains;
 const mm=p=>p.toArray().map(x=>+(x*1000).toFixed(3));
 let closest=Infinity,best=[],hits=0;
 const point=v3(),dir=v3(),ray=new Ray(),A=v3(),B=v3(),C=v3(),D=v3();
 function sample(a,b,dist=a.distanceToSquared(b)){
   if(dist<closest){closest=dist;best=[mm(a),mm(b)]}
 }
 closest=.015**2;
 for(const x of R.tri){
   const box=x.box.clone().expandByScalar(Math.sqrt(closest)+1e-8);if(!L.box.intersectsBox(box))continue;
   for(const y of L.tri)if(box.intersectsBox(y.box)&&x.box.clone().expandByScalar(Math.sqrt(closest)+1e-8).intersectsBox(y.box)){
     const V=[x.a,x.b,x.c],W=[y.a,y.b,y.c];
     for(const p of V)sample(p,y.t.closestPointToPoint(p,point));
     for(const p of W)sample(x.t.closestPointToPoint(p,point),p);
     for(const [src,t] of [[V,y],[W,x]])for(let i=0;i<3;i++){
       const start=src[i],end=src[(i+1)%3]; ray.set(start,dir.subVectors(end,start).normalize());
       if(ray.intersectTriangle(t.a,t.b,t.c,false,point)&&point.distanceToSquared(start)<=end.distanceToSquared(start))hits++;
     }
     for(let i=0;i<3;i++)for(let j=0;j<3;j++){
       const a=V[i],b=W[j];
       A.subVectors(V[(i+1)%3],a); B.subVectors(W[(j+1)%3],b);
       C.subVectors(a,b);
       const aa=A.lengthSq(),bb=B.lengthSq(),ab=A.dot(B),ac=A.dot(C),bc=B.dot(C),det=aa*bb-ab*ab;
       if(det<1e-20)continue;
       const t=(ab*bc-bb*ac)/det,u=(aa*bc-ab*ac)/det;
       if(t>0&&t<1&&u>0&&u<1)sample(C.copy(a).addScaledVector(A,t),D.copy(b).addScaledVector(B,u));
     }
   }
 }
 let sole=S.pts.filter(p=>p.y<.001);
 const bounds=new Box3().setFromPoints(sole);
 if(!best.length)throw Error('Gap exceeds the 15 mm contact search');
 return {hits,gap:hits?0:Math.sqrt(closest)*1000,best,...stability(sole,f.J),support:[mm(bounds.min),mm(bounds.max)],highestShoe:mm(R.box.max),knee:mm(v3().fromArray(f.J.leftShin))};
}

if(process.argv.length!==4)throw Error('Expected original and revised tree pose files');
for (const [index,file] of process.argv.slice(2).entries()){
 const record=JSON.parse(fs.readFileSync(file));
 const frames=record.frames??record;
 if(frames.length!==241||new Set(frames.map(f=>JSON.stringify([f.J,f.Q]))).size!==1)throw Error('Expected a still 8 second hold');
 const result=measure(frames[0]);
 console.log(JSON.stringify({file,...result}));
 if(result.hits||result.gap>3)throw Error('Sole/calf');
 if(index===1){
    if(result.gap>.3||result.pelvisMargin<10||Math.min(...result.proxyMargins)<5||
       result.knee[1]-result.best[1][1]<145||result.knee[1]-result.highestShoe[1]<50)throw Error('Revised pose');
 }
}
