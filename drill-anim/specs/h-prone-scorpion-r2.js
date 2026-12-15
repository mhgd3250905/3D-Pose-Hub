import original from './h-prone-scorpion.js';
const s=structuredClone(original);
s.id='h-prone-scorpion-r2';
s.revisionOf=original.id;
s.alignBendPlanes=true;
s.v5={...s.v5,segmentedSpine:true,segmentedSpineAnchor:'chest'};
import {bodyX,sub,add,mul,len,TH,SH,qAxis,qMul,qToAxisDeg} from './_fb3h-body.mjs';
const t=j=>s.timeline.tracks['k'+j];
for(let i=0;i<t(0).length;i++){
 const val=j=>t(j)[i][1],pt=j=>[val(j),val(j+1),val(j+2)];
 const u=Math.abs(val(3))/55;
 const rise=.013*u*u;
 t(1)[i][1]+=rise;
 const hips={...s.pose.base.hips,rot:[[[1,0,0],val(3)]]};
 const b=bodyX(pt(0),hips,[]);
 for(const [side,k] of [['left',6],['right',16]]){
  const moving=side===(i<165?'right':'left');
  if(moving){
   t(k+1)[i][1]+=rise*Math.sin(Math.PI*u);
   // Ease the foot out of full plantar flexion while the heel crosses the back.
   const turn=Math.min(1,u/.36)*Math.min(1,(1-u)/.13)*48;
   const [a,deg]=qToAxisDeg(qMul(qAxis(pt(k+3),val(k+6)),qAxis([1,0,0],-turn)));
   a.forEach((x,j)=>t(k+3+j)[i][1]=x);
   t(k+6)[i][1]=deg;
  }
  const hip=b.hip(side),d=sub(pt(k),hip);
  if(len(d)>TH+SH-.0006){
   const ankle=add(hip,mul(d,(TH+SH-.0006)/len(d)));
   ankle.forEach((x,j)=>t(k+j)[i][1]=x);
  }
 }
}
// Match forearm rotation to the palm while keeping the elbow hinge stable.
const roll={"left":[[0,5.5],[18,4.9],[53,-1.7],[69,-2.8],[107,-2.3],[143,4.4],[158,5.5],[184,4.8],[225,-2.4],[265,-2.7],[280,-1.1],[311,4.8],[330,5.5]],"right":[[0,-5.5],[19,-4.8],[52,1.5],[68,2.7],[105,2.4],[147,-4.9],[176,-5.5],[189,-4],[218,1.7],[234,2.8],[271,2.4],[310,-4.6],[330,-5.5]]};
for(const side of ['left','right']){
 s.pose.base.hands[side].elbowTwist=0;
 const key=side+'ForearmRoll';
 s.pose.deltas[key]={hands:{[side]:{elbowTwist:1}}};
 s.timeline.tracks[key]=roll[side].map(([f,value])=>[f/30,value,'linear']);
}
export default s;
