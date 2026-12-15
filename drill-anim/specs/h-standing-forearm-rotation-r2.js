import original from './h-standing-forearm-rotation-kn1.js';
const s=structuredClone(original);
s.id='h-standing-forearm-rotation-r2';
s.revisionOf=original.id;
s.alignBendPlanes=true;
// Preserve the two holds while turning the palm fully up and down.
s.pose.base.hands.left.elbowTwist=-48.3;
const t=s.timeline.tracks;
for(const [i,key] of t.k3.entries()){
 const angle=key[1]*1.3;
 t.k0[i][1]=Math.cos(angle*Math.PI/180);
 t.k1[i][1]=Math.sin(angle*Math.PI/180);
 key[1]=angle+20.3;
}
export default s;
