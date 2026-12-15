import original from './h-toy-soldier-kick.js';
import { armOf } from './_fb11h-raise.mjs';

const spec = structuredClone(original);
spec.id = 'h-toy-soldier-kick-r2';
spec.revisionOf = original.id;
spec.alignBendPlanes = true;
const T = spec.timeline.tracks;
const rad = Math.PI/180;
const {sin,cos,sqrt} = Math;
for (const [side,g] of [['left',1],['right',-1]]) {
  spec.pose.base.hands[side].elbowTwist=0;
  spec.pose.deltas[side+'Roll']={hands:{[side]:{elbowTwist:1}}};
  T[side+'Roll']=T.kickR.map(([t,r],i)=>{
    const l=T.kickL[i][1];
    return [t,g*(-7.88+2.92*(g>0?r:l)-.78*(g>0?l:r)),'linear'];
  });
}
for (let i=0; i<T.effort.length; i++) {
  const R=T.kickR[i][1], L=T.kickL[i][1];
  const set=(k,v)=>{T['k'+k][i][1]=v;};
  const x=.065*((1-L)**5-(1-R)**5);
  const y=.0842+.04759+sqrt(.8257**2-(.013457-Math.abs(x))**2-.004532**2);
  set(0,x); set(1,y); set(3,0); set(4,0);
  for (const [side,g,h,k,kick,up] of [['left',1,5,29,L,R],['right',-1,17,37,R,L]]) {
    const phi=(14+95*up-22*kick)*rad, ab=(10-27*up+7*kick)*rad;
    const a=[g*sin(ab),-cos(phi)*cos(ab),sin(phi)*cos(ab)];
    const arm=armOf(side,a,[0,sin(phi),cos(phi)],[-g,0,0],6,[x+g*.187907,y+.406722,-.012425]);
    [...arm.W,...arm.finger,...arm.normal,...arm.pole].forEach((v,j)=>set(h+j,v));

    // Carry the ankle along a continuous arc from the exact planted position.
    const ax=g*.095*(1-kick)+x*kick;
    const theta=.00549+(127.5*rad-.00549)*kick;
    const radius=sqrt(.8257**2-(ax-x-g*.081543)**2);
    const clearance=.0017*(1-Math.exp(-kick/.002))*Math.exp(-kick/.05);
    const ay=y-.04759-radius*cos(theta)+clearance, az=-.004532+radius*sin(theta);
    set(k,ax); set(k+1,kick ? ay : .0842); set(k+2,kick ? az : 0);
    // Small left/right difference accounts for the two relaxed fingertip meshes.
    set(k+3,-(g>0 ? 132.52 : 132.78)*kick*Math.min(1,kick/.12));
    set(k+5,ax); set(k+6,ay+.55*sin(theta)); set(k+7,az+.55*cos(theta));
  }
}
export default spec;
