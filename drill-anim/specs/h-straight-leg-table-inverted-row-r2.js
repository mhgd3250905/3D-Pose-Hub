import original from './h-straight-leg-table-inverted-row.js';
const s=structuredClone(original);
s.id='h-straight-leg-table-inverted-row-r2';
s.revisionOf=original.id;
s.alignBendPlanes=true;
import {gripPoseFixed} from '../../tools/action-completion-v3-r2/fixed-bar-grip-r1.mjs';
const b=s.pose.base;
for(const [side,g] of [['right',-1],['left',1]]){
 Object.assign(b.hands[side],gripPoseFixed(side,[g*.221,.77,-.02],[-g,0,0],[0,.33513,-.94217]));
 b.hands[side].elbowTwist=g*52;
 b.feet[side].pitch=-55;
 b.feet[side].at[1]=.987;
}
export default s;
