import original from './t-crab-reach.js';
const s=structuredClone(original);
s.id='t-crab-reach-r3';
s.revisionOf=original.id;
s.alignBendPlanes=true;
const p=s.pose.base,t=s.timeline.tracks;
import {build} from '../lib/home-anim.mjs';
const U=(time,g)=>{const u=Math.min(1,Math.max(0,Math.min(time-(g>0?.5:6.5),(g>0?4.5:10.5)-time)/1.5));return u*u*(3-2*u)};
const roll=time=>U(time,1)-U(time,-1);
const arms={};
for(const [side,g] of [['left',-1],['right',1]]){
 const vec=(time,k)=>{
  const u=U(time,g),r=Math.abs(roll(time)),a=Math.PI*u,b=1.08*u*u;
  const x=.072*(1-u),z=.025*(1-u),y=-Math.sqrt(1-x*x-z*z);
  const turn=([X,Y,Z])=>{
   const m=Y*Math.cos(a)+g*Z*Math.sin(a);
   return [X*Math.cos(b)-m*Math.sin(b),X*Math.sin(b)+m*Math.cos(b),Z*Math.cos(a)-g*Y*Math.sin(a)];
  };
  if(u===0)return [[0,.031,.2*g],[1,0,0],[0,-1,0],[-.42,.22,.2*g]][k];
  const d=turn([x,y,g*z]),h=[-.03488,.514+.04*r+.039*u-.039*(r-u),g*(.18789-.011*u)];
  const e=Math.max(0,Math.min(1,(u-.26)/.36))*Math.PI/2;
  if(k===1)return turn([Math.cos(e),-Math.sin(e),0]);
  if(k===2)return turn([-Math.sin(e),-Math.cos(e),0]);
  const v=k===0?d:turn([-.85,-.5,0]);
  return h.map((x,j)=>x+v[j]*(.4844-.001*u));
 };
 arms[side]={mode:'free',frame:'world',wrist:t=>vec(t,0),finger:t=>vec(t,1),normal:t=>vec(t,2),pole:t=>vec(t,3)};
}
const data=build(12,{
 pelvis:[.37,time=>.47+.04*Math.abs(roll(time)),0],
 hips:{up:[-1,0,0],front:[0,1,0],rot:[[[0,0,1],-7.9]]},
 chest:{waist:[[[1,0,0],time=>-12*roll(time)]]},
 hands:arms,feet:p.feet
},{reachR:time=>U(time,1),reachL:time=>U(time,-1)});
s.pose={base:data.base,deltas:data.deltas};s.timeline.tracks=data.tracks;
const rollData={"left":[[0,74],[195,74],[196,75.4],[210,75.6],[216,79.2],[221,81.5],[222,81.5],[240,81],[289,81.5],[295,78.7],[300,75.6],[314,75.4],[315,74],[360,74]],"right":[[0,-74],[15,-74],[16,-75.4],[30,-75.6],[36,-79.2],[41,-81.5],[42,-81.5],[60,-81],[109,-81.5],[115,-78.7],[120,-75.6],[134,-75.4],[135,-74],[360,-74]]}; 
for(const side of ['left','right']){
 s.pose.base.hands[side].elbowTwist=0; const key=side+'ForearmRoll';
 s.pose.deltas[key]={hands:{[side]:{elbowTwist:1}}};
 s.timeline.tracks[key]=rollData[side].map(([i,v])=>[i/30,v,'linear']);
}



// The head extension uses positive yaw for the left side, negative for the right.
s.v5r2={fps:30,head:Array.from({length:360},(_,i)=>{
 const r=roll(i/30),u=Math.abs(r);
 return [14+18*Math.sin(Math.PI*u)-60*u*u,0,-Math.sign(r)*(46*u+32*Math.sin(Math.PI*u))];
})};
export default s;

