import original from './o-stand-quad-vision1.js';
const s=structuredClone(original);
s.id='o-stand-quad-r3';
s.revisionOf=original.id;
s.alignBendPlanes=true;
import {rot,sub,add} from './_home-armfix-r1.mjs';
// Rotate the original clasp with the shoe to reduce ankle extension.
const b=s.pose.base,turn=v=>rot(v,[1,0,0],-12);
b.feet.right.rot[0][1]=-164;
// Reach with a small torso turn. Independent shoulder offsets do
// not propagate to the wrist on the V5 playback rig.
b.chest={waist:[[[0,1,0],-10],[[0,0,1],4]]};
b.pelvis=[0,.9575,.002];
b.constraints=[];b.solve={vars:[],reg:{}};
for(const p of [b,s.pose.deltas.open]){
  const a=p.feet.right.ankle,h=p.hands.right;
  const offset=turn(sub(h.wrist,a));
  if(p===b){a[1]=.851;a[2]=-.205;}
  else{a[1]=.867;a[2]=-.175;}
  h.wrist=add(a,offset);
  h.finger=turn(h.finger);h.normal=turn(h.normal);
}
b.hands.left.upperArmTwist=0;
b.hands.left.elbowTwist=38;
b.hands.right.elbowTwist=93;
s.props[0].back=.647;
export default s;
