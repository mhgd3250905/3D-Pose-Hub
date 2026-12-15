import original from './h-side-plank-crunch.js';
const s=structuredClone(original);
s.id='h-side-plank-crunch-r3';
s.revisionOf=original.id;
s.alignBendPlanes=true;
const {hands,feet}=s.pose.base;
const t=s.timeline.tracks;
// Keep fingers aligned with the solved forearm as the elbow comes down.
import {UA,FA,add,sub,mul,nrm,dot,cross} from './_fb3h-body.mjs';
const h=hands.right;
h.finger=[0,0,0]; h.normal=[0,0,0];
for(const key of ['finger','normal'])for(let j=0;j<3;j++){
 const k=key+j;
 t[k]=[];
 s.pose.deltas[k]={hands:{right:{[key]:[0,1,2].map(d=>+(j===d))}}};
}
t.c.forEach(([time,u],i)=>{
 const S=[-.1879,1.3702,-.0042],W=[0,1,2].map(k=>t['k'+k][i][1]);
 const v=sub(W,S),r=Math.hypot(...v),d=nrm(v);
 const p=[-.08,-.34,.32],n=nrm(sub(p,mul(d,dot(p,d))));
 const l=(UA*UA-FA*FA+r*r)/(2*r);
 const E=add(add(S,mul(d,l)),mul(n,Math.sqrt(UA*UA-l*l)));
 const f=nrm(sub(W,E)),m=nrm(cross(d,n));
 for(let j=0;j<3;j++){
  t['k'+(3+j)][i][1]=E[j]+.25*n[j];
  t['finger'+j].push([time,f[j],'linear']);
  t['normal'+j].push([time,m[j],'linear']);
 }
 t.k6[i][1]=9.1;
 t.k8[i][1]+=.10*u*u;
});
hands.left.elbowTwist=80.7;
hands.right.elbowTwist=0;
s.pose.base.constraints[0].at[1]+=.007;
export default s;
