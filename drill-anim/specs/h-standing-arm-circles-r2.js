import original from './h-standing-arm-circles.js';
import { armOf } from './_fb11h-raise.mjs';

const spec = structuredClone(original);
spec.id = 'h-standing-arm-circles-r2';
spec.revisionOf = original.id;
spec.alignBendPlanes = true;
const T = spec.timeline.tracks;
for (let i=0; i<T.k0.length; i++) {
  for (const [side,g,k] of [['left',1,0],['right',-1,9]]) {
    const read=j=>T['k'+(k+j)][i][1];
    // As the straight arm sweeps the cone, compensate for the roll between
    // the forward elbow plane and the downward-facing palm.
    const v=[read(3),read(4),read(5)];
    const dir=v.map(x=>x/Math.hypot(...v));
    if (!i) {
      spec.pose.base.hands[side].elbowTwist=0;
      spec.pose.deltas[side+'Roll']={hands:{[side]:{elbowTwist:1}}};
      T[side+'Roll']=[];
    }
    const roll=-6.9-Math.atan2(dir[1]*dir[2],Math.abs(dir[0]))*180/Math.PI;
    T[side+'Roll'].push([T.k0[i][0],g*roll,'linear']);
    const arm=armOf(side,dir,[0,0,1],[read(6),read(7),read(8)],6);
    [...arm.W,...arm.finger,...arm.normal].forEach((v,j)=>{T['k'+(k+j)][i][1]=v;});
    spec.pose.base.hands[side].poleUp=[g*.187907,1.370247,-.5];
  }
}
export default spec;

