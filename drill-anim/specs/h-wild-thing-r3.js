import original from './h-wild-thing.js';
const s=structuredClone(original);
s.id='h-wild-thing-r3';
s.revisionOf=original.id;
s.alignBendPlanes=true;

import {qAxis,qRot} from './_fb3h-body.mjs';
const t=k=>s.timeline.tracks['k'+k];
for(let i=0;i<t(0).length;i++){
 // Keep the rolling sole at mat height while retaining the support leg length.
 const u=Math.max(0,Math.min(15,(Math.min(i,270-i)-45)/3)),a=Math.floor(u);
 const dy=[0,.35,.8,.85,0,-2,-4.6,-7.4,-10,-11.6,-11.5,-10,-7.8,-4.8,-2.4,-1.7,-1.7];
 const h=(dy[a]+(dy[a+1]-dy[a])*(u-a))/1000;
 // Keep the landing heel clear of the ground when weight shifts onto it.
 t(34)[i][1]+=.0008*(1-Math.cos(Math.PI*u/15))/2;
 const hip=qRot(qAxis([3,4,5].map(j=>t(j)[i][1]),t(6)[i][1]),[.04759,.00453,.081543]);
 const x=t(23)[i][1]-t(0)[i][1]-hip[0], y=t(24)[i][1]-t(1)[i][1]-hip[1];
 t(23)[i][1]+=Math.sqrt(x*x-2*y*h-h*h)-x;
 t(24)[i][1]+=h;
 for(const k of [23,33]){
  const v=j=>t(k+j)[i][1];
  const forward=qRot(qAxis([v(3),v(4),v(5)],v(6)),[0,0,1]);
  for(let j=0;j<3;j++)t(k+7+j)[i][1]=v(j)+.4*forward[j];
 }
}
const roll={"left":[[0,6.6],[46,7.1],[57,3.9],[60,4],[63,5.8],[65,8.2],[74,26.1],[78,32.2],[83,35.9],[90,37],[184,36.7],[189,34.8],[193,30.9],[196,26.1],[204,9.8],[207,5.8],[210,4],[213,3.9],[224,7.1],[270,6.6]],"right":[[0,-9.1],[45,-9.1],[54,-14.1],[57,-11.6],[59,-7.2],[63,4.5],[64,6.4],[66,7.4],[71,2],[79,-10.7],[82,-13.3],[86,-14.3],[185,-14.2],[188,-13.3],[191,-10.7],[199,2],[204,7.4],[206,6.4],[207,4.5],[211,-7.2],[213,-11.6],[216,-14.1],[225,-9.1],[270,-9.1]]};
for(const side of ['left','right']){
 const key=side+'Roll';
 s.pose.base.hands[side].elbowTwist=0;
 s.pose.deltas[key]={hands:{[side]:{elbowTwist:1}}};
 s.timeline.tracks[key]=roll[side].map(([i,v])=>[i/30,v,'linear']);
}
export default s;
