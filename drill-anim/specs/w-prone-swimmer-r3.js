import original from './w-prone-swimmer-r2.js';
const s=structuredClone(original);
s.id='w-prone-swimmer-r3';
s.revisionOf=original.id;
s.alignBendPlanes=true;
s.v5={...s.v5,segmentedSpine:true,segmentedSpineAnchor:'chest'};
const {hands,feet}=s.pose.base;
const t=s.timeline.tracks;

s.pose.base.pelvis[1]=.1364;
for(const [side,g] of [['left',1],['right',-1]]){
 const foot=feet[side];
 foot.ankle=[g*.083,.0985,.109];
 foot.poleLow=[g*.083,.5,.6];
 hands[side].elbowTwist=0;
}
import {REST,add,sub,mul,nrm,dot,cross,bisect,bodyX} from './_fb3h-body.mjs';
const body=bodyX(s.pose.base.pelvis,s.pose.base.hips,s.pose.base.chest.waist);
const S=REST.shoulder('left');
t.sw.forEach(([,u],i)=>{
 const a=(22+146*u)*Math.PI/180,p=Math.PI*u;
 const dir=e=>[Math.sin(a)*Math.cos(e),Math.cos(a)*Math.cos(e),-Math.sin(e)];
 const w=e=>add(S,mul(dir(e),.4838));
 const e=bisect(e=>body.up(w(e))[1]-.133,-1.35,1.35);
 const d=dir(e),n=add(mul(nrm(sub([0,0,1],mul(d,d[2]))),Math.cos(p)),mul([-Math.cos(a),Math.sin(a),0],Math.sin(p)));
 const pole=add(add(S,mul(d,.25)),mul(cross(d,n),.25));
 for(const [key,v] of [['w',w(e)],['f',d],['n',n],['pole',pole]])v.forEach((x,j)=>t[key+'xyz'[j]][i][1]=x);
});
hands.left.elbowTwist=-9.33;
hands.right.elbowTwist=9.33;
export default s;
