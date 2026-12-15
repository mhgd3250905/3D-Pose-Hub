import original from './s-kneel-hipflex-r2.js';
const s=structuredClone(original);
s.id='s-kneel-hipflex-r3';
s.revisionOf=original.id;
s.alignBendPlanes=true;

// The back knee and instep support the lunge, with both hands moving with the waist.
const b=s.pose.base;
b.constraints[0].at[1]=.057;
b.feet.right={mode:'free',frame:'world',ankle:[-.12,.0847,.47],rot:[[[0,1,0],-3]],pole:[-.16,.45,1]};
b.feet.left.ankle[1]=.0507;
b.feet.left.rot[0][1]=155;
for (const [side,g] of [['left',1],['right',-1]]){
  b.hands[side]={mode:'free',frame:'hips',relax:0,
    wrist:[g*(g > 0 ? .2155 : .232),1.045,g > 0 ? .005 : -.026],finger:[-g*.35,-.75,.55],normal:[-g,0,0],
    pole:[g*.42,1.2,-.18]};
}
b.hands.left.elbowTwist=-50.2;
b.hands.right.elbowTwist=47.5;
s.pose.deltas.open.hands={left:{elbowTwist:-43},right:{elbowTwist:41}};
export default s;
