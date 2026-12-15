import original from './o-standing-glute-squeeze.js';

const spec = structuredClone(original);
spec.id = 'o-standing-glute-squeeze-r2';
spec.revisionOf = original.id;
spec.alignBendPlanes = true;
for (const [side,g] of [['left',1],['right',-1]]) {
  const hand=spec.pose.base.hands[side];
  delete hand.touch;
  hand.palmAt=[g*(g>0 ? .150 : .149),.99,.02];
  hand.elbowTwist=-24*g;
  hand.poleUp=[g*.45,1.15,-.53];
  hand.finger=[-g*.1,-.58,.815];
}
export default spec;
