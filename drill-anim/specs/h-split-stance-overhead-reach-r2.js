import original from './h-split-stance-overhead-reach.js';
import { armOf } from './_fb11h-raise.mjs';

const spec = structuredClone(original);
spec.id = 'h-split-stance-overhead-reach-r2';
spec.revisionOf = original.id;
spec.alignBendPlanes = true;
const T = spec.timeline.tracks;
for (let i=0; i<T.lift.length; i++) {
  const phi=(4+166*T.lift[i][1])*Math.PI/180, ab=8*Math.PI/180;
  for (const [side,g,k] of [['left',1,3],['right',-1,15]]) {
    const a=[g*Math.sin(ab),-Math.cos(phi)*Math.cos(ab),Math.sin(phi)*Math.cos(ab)];
    const arm=armOf(side,a,[0,Math.sin(phi),Math.cos(phi)],[-g,0,0],6);
    [...arm.W,...arm.finger,...arm.normal,...arm.pole].forEach((v,j)=>{T['k'+(k+j)][i][1]=v;});
  }
}
const ease = x => .5-.5*Math.cos(Math.PI*Math.max(0,Math.min(1,x)));
for (const [side,g,k] of [['left',1,27],['right',-1,32]]) {
  spec.pose.base.hands[side].elbowTwist=-7.7*g;
  for (let i=0;i<T.lift.length;i++) {
    const j=i%160, lead=i<160 ? 1 : -1;
    const advancing=lead!==g;
    const u=(j-(advancing ? 114 : 135))/18;
    const arc=Math.sin(Math.PI*Math.max(0,Math.min(1,u)));
    const travel=ease((u-.08)/.84);
    const back=advancing ? 1-travel : travel;
    // Both soles meet the floor before the former lead foot leaves.
    const set=(key,value)=>{T['k'+key][i][1]=value;};
    // V6 shoe edges leave about 11 cm of lateral clearance.
    set(k,g*.103);
    set(k+1,.196-.456*back);
    set(k+2,g*(5+2*back));
    set(k+3,25*back);
    set(k+4,.0003+.06*arc);
    if (side==='left') {
      const transfer=ease((j-126)/15);
      set(0,lead*(1-2*transfer)*(.018+.048*(ease((j-107)/10)-ease((j-150)/9))));
      set(2,-.043+.228*(ease((j-114)/18)-ease((j-135)/18)));
    }
  }
}
export default spec;
