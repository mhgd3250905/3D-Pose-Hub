import original from './h-wall-palm-lift-rr5-kn1.js';
const s=structuredClone(original);
s.id='h-wall-palm-lift-r2';
s.revisionOf=original.id;
s.alignBendPlanes=true;
// Rotate around the R3 distal pad instead of sliding the hand down the wall.
// The small Y correction follows the rounded end of the middle finger.
s.pose.base.hands.right.elbowTwist=-21.8;
const T=s.timeline.tracks;
for(let i=0;i<T.stretch.length;i++){
  const u=T.stretch[i][1];
  const a=(7.5+24.5*u)*Math.PI/180;
  const d=Math.sin(a),c=Math.cos(a);
  T.k7[i][1]=c;T.k8[i][1]=d;
  T.k9[i][1]=.10453;T.k10[i][1]=-.99452*d;T.k11[i][1]=.99452*c;
  T.k4[i][1]=1.678-.147*c+.018*d-.003*u;
  T.k5[i][1]=.46-.147*d-.018*c;
}
s.pose.base.hands.left.elbowTwist=-48.3;
export default s;
