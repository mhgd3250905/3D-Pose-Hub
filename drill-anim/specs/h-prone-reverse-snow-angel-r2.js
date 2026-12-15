import original from './h-prone-reverse-snow-angel.js';
const s=structuredClone(original);
s.id='h-prone-reverse-snow-angel-r2';
s.revisionOf=original.id;
s.alignBendPlanes=true;
s.v5={...s.v5,segmentedSpine:true,segmentedSpineAnchor:'chest'};
const {hands,feet}=s.pose.base;
const t=s.timeline.tracks;
// Keep knees facing the mat and the insteps grounded.
s.pose.base.pelvis[1]=.1364;
for(const [side,g] of [['left',1],['right',-1]]){
 const foot=feet[side];
 delete foot.pole;
 foot.ankle=[g*.083,.0985,.109];
 foot.poleLow=[g*.083,.5,.6];
 foot.rot=[[[0,0,1],-80]];
}
import {REST,add,sub,mul,nrm,dot,cross,bisect,bodyX} from './_fb3h-body.mjs';
// Extend the sweep past the original wide Y and keep the palms just above the mat.
t.sweep.forEach(([,u],i)=>{
 const body=bodyX(s.pose.base.pelvis,s.pose.base.hips,[[[0,0,1],t.k0[i][1]]]);
 for(const [side,g,k] of [['left',1,1],['right',-1,13]]){
  const a=(172-155*u)*Math.PI/180;
  const dir=e=>[g*Math.sin(a)*Math.cos(e),Math.cos(a)*Math.cos(e),-Math.sin(e)];
  const S=REST.shoulder(side),w=e=>add(S,mul(dir(e),.4838));
  const e=bisect(e=>body.up(w(e))[1]-.058-.04*t.lift[i][1],-1.35,1.35);
  const d=dir(e),n=nrm(sub([0,0,1],mul(d,d[2])));
  const pole=add(add(S,mul(d,.25)),add(mul(n,-.25),mul(cross(d,n),g*.13)));
  [...w(e),...d,...n,...pole].forEach((v,j)=>t['k'+(k+j)][i][1]=v);
 }
});
hands.left.elbowTwist=-71.9;
hands.right.elbowTwist=71.9;
export default s;
