import original from './h-side-plank-reach-through-straight.js';
const s=structuredClone(original);
s.id='h-side-plank-reach-through-straight-r2';
s.revisionOf=original.id;
s.alignBendPlanes=true;
const {hands,feet}=s.pose.base;
const t=s.timeline.tracks;
// Place the supporting palm under the shoulder with a small forward offset.
feet.left.ankle[1]+=.002;
hands.left.wrist[0]=.046;
hands.left.pole=[-.3,.24,-.012];
hands.left.wrist[1]=.0323;
hands.left.elbowTwist=76;
import {cross,add,mul} from './_fb3h-body.mjs';
hands.right.elbowTwist=71.4;
t.thread.forEach((_,i)=>{
 const f=[12,13,14].map(k=>t['k'+k][i][1]);
 const n=[15,16,17].map(k=>t['k'+k][i][1]);
 const a=-.45;
 const palm=add(mul(n,Math.cos(a)),mul(cross(f,n),Math.sin(a)));
 palm.forEach((v,j)=>t['k'+(15+j)][i][1]=v);
});
export default s;
