import original from './h-reverse-warrior.js';
import { REST,sub,rotV } from './_fb4a-body.mjs';
const s=structuredClone(original);
s.id='h-reverse-warrior-r3';
s.revisionOf=original.id;
s.alignBendPlanes=true;
const {feet,hands}=s.pose.base;
hands.right.elbowTwist=0;
hands.left.elbowTwist=0;
feet.right.heading=39;
feet.right.pole=[1.33,.49,.55];
// Shorten the stance and lift the pelvis along the straight back leg.
const shift=.019;
feet.right.at[0]+=shift;
const hip=sub(REST.hip('right'),REST.pelvis);
const t=i=>s.timeline.tracks['k'+i];
for(let j=0;j<t(0).length;j++){
 const v=i=>t(i)[j][1], u=v(3)/6;
 const dx=shift*(1-u)/2;
 const off=rotV(hip,[0,0,1],v(3));
 const x=v(0)+off[0]+dx-feet.right.at[0];
 const dy=.084+Math.sqrt(.8252**2-x*x)-off[1]-v(1);
 for(const k of [0,5,14,17,26]){
  t(k)[j][1]+=dx;
  t(k+1)[j][1]+=dy;
 }
 t(17)[j][1]+=.028*u+.046*u**4;
 t(18)[j][1]-=.005*u**5;
 t(20)[j][1]-=.24*u;
 t(21)[j][1]+=.09*u;
 t(22)[j][1]+=.23*u;
 t(25)[j][1]+=.45*u;
 t(26)[j][1]+=.225*u;
 t(28)[j][1]+=.155*u;
}
// Open the low end of the arm sweep so the fingertips clear the wide stance.
for(let j=0;j<t(3).length;j++){
 const a=7*(1-t(3)[j][1]/6)**4;
 const w=[5,6,7].map(k=>t(k)[j][1]);
 const f=[8,9,10].map(k=>t(k)[j][1]);
 const shoulder=w.map((v,i)=>v-.484*f[i]);
 for(const k of [5,8,11,14]){
  const pivot=k===5||k===14?shoulder:[0,0,0];
  const r=rotV([0,1,2].map(i=>t(k+i)[j][1]-pivot[i]),[0,0,1],a);
  r.forEach((v,i)=>t(k+i)[j][1]=v+pivot[i]);
 }
}
// Match forearm rotation to the palm while keeping the elbow hinge stable.
const roll={"left":[[0,-9.3],[34,-10.5],[51,-9.1],[129,-9.1],[146,-10.5],[180,-9.3]],"right":[[0,9.3],[14,9],[23,4.6],[31,-4.7],[40,-21.1],[44,-27.3],[47,-30.3],[51,-31.7],[131,-31.4],[134,-29.4],[137,-25.9],[149,-4.7],[157,4.6],[166,9],[180,9.3]]};
for(const side of ['left','right']){
 s.pose.base.hands[side].elbowTwist=0;
 const key=side+'ForearmRoll';
 s.pose.deltas[key]={hands:{[side]:{elbowTwist:1}}};
 s.timeline.tracks[key]=roll[side].map(([f,value])=>[f/30,value,'linear']);
}
export default s;
