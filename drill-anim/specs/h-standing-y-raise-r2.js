import original from './h-standing-y-raise.js';
import { armOf } from './_fb11h-raise.mjs';

const spec = structuredClone(original);
spec.id = 'h-standing-y-raise-r2';
spec.revisionOf = original.id;
spec.alignBendPlanes = true;
const T = spec.timeline.tracks;
const rad = Math.PI/180;
for (let i=0; i<T.raise.length; i++) {
  const r=T.raise[i][1], phi=(10+147*r)*rad, ab=(14+22*r)*rad;
  for (const [side,g,k] of [['left',1,0],['right',-1,12]]) {
    const a=[g*Math.sin(ab),-Math.cos(phi)*Math.cos(ab),Math.sin(phi)*Math.cos(ab)];
    const arm=armOf(side,a,[0,Math.sin(phi),Math.cos(phi)],[-g,0,0],6);
    [...arm.W,...arm.finger,...arm.normal,...arm.pole].forEach((v,j)=>{T['k'+(k+j)][i][1]=v;});
    if (!i) {
      spec.pose.base.hands[side].elbowTwist=0;
      spec.pose.deltas[side+'Roll']={hands:{[side]:{elbowTwist:1}}};
      T[side+'Roll']=T.raise.map(([t,u])=>[t,-g*(8.3+2.8*u),'linear']);
    }
  }
}
export default spec;

