import original from './n-prone-hip-ext.js';
const s=structuredClone(original);
s.id='n-prone-hip-ext-r2';
s.revisionOf=original.id;
s.alignBendPlanes=true;
s.v5={...s.v5,segmentedSpine:true,segmentedSpineAnchor:'chest'};
const {hands,feet}=s.pose.base;

feet.left.poleLow[2]=.6;
feet.left.ankle=[.083,.097,.1135];
hands.left.elbowTwist=55;
hands.right.elbowTwist=-55;
for(const row of s.timeline.tracks.k0)row[1]=0;
for(const row of s.timeline.tracks.k1)row[1]=7;
for(const row of s.timeline.tracks.k5)row[1]=-90;
import {leg} from './_home-armfix-r1.mjs';
for(const [i,[,u]] of s.timeline.tracks.lift.entries()){
 const {ankle,knee}=leg('right',12.25-9*u,90);
 for(let j=0;j<3;j++){
  s.timeline.tracks['k'+(2+j)][i][1]=ankle[j];
  s.timeline.tracks['k'+(6+j)][i][1]=knee[j];
 }
}
export default s;
