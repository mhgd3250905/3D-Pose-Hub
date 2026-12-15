import original from './o-bicycle-crunch.js';
const s=structuredClone(original);
s.id='o-bicycle-crunch-r2';
s.revisionOf=original.id;
s.alignBendPlanes=true;
const p=s.pose.base,t=s.timeline.tracks;
p.pelvis[1]=.1185;
import {leg} from './_home-armfix-r1.mjs';
for(const [side,g,k] of [['left',1,9],['right',-1,16]]){
 const h=p.hands[side];
 h.wrist=[g*.145,1.51,.049];
 h.finger=[-g*.28,.86,-.42];
 t.k0.forEach(([time],i)=>{
  const phase=Math.PI*time/2+(g<0?Math.PI:0);
  const hip=64+46*Math.sin(phase),knee=65+47*Math.sin(phase-.34);
  const {ankle,knee:pole}=leg(side,hip,knee);
  [...ankle,...pole,hip-knee-20].forEach((v,j)=>t['k'+(k+j)][i][1]=v);
 });
}
const rollData={"left":[[0,-30.9],[60,-30.9],[79,-12.1],[85,-8.5],[90,-7.5],[95,-8.5],[101,-12.1],[120,-30.9],[180,-30.9],[185,-26.3],[195,-15.7],[200,-11.3],[206,-8.1],[212,-7.7],[217,-9.4],[222,-12.9],[240,-30.9]],"right":[[0,30.9],[19,12.1],[25,8.5],[30,7.5],[35,8.5],[41,12.1],[60,30.9],[120,30.9],[139,12.1],[145,8.5],[150,7.5],[155,8.5],[161,12.1],[180,30.9],[240,30.9]]}; 
for(const side of ['left','right']){
 s.pose.base.hands[side].elbowTwist??=0; const key=side+'ForearmRoll';
 s.pose.deltas[key]={hands:{[side]:{elbowTwist:1}}};
 s.timeline.tracks[key]=rollData[side].map(([i,v])=>[i/30,v,'linear']);
}
export default s;


