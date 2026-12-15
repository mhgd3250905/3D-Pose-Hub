// Maintain the prescribed shoulder elevation during IK, with the R3 toe
// hinge counter-rotating against the shoe pitch on the fixed 45 cm seat.
import original from './t-elevated-pike-hold.js';
const spec = structuredClone(original);
spec.id = 't-elevated-pike-hold-r2';
spec.revisionOf = original.id;
spec.solveShoulders = true;
const {base} = spec.pose;
for (const [side,sign] of [['left',1],['right',-1]]) {
  const hand = base.hands[side];
  base.hands[side] = {
    mode:'free', frame:'world', wrist:[0,.02971,sign*.17], relax:0,
    normal:[0,-1,0], finger:[-1,0,.12*sign], poleUp:hand.poleUp,
    upperArmTwist:hand.upperArmTwist, elbowTwist:hand.elbowTwist,
  };
  base.feet[side] = {
    mode:'free', frame:'world', ankle:[1.13,.62165,.10*sign],
    rot:[[[1,0,0],48],[[0,1,0],-90]], pole:[.59,.1,sign*.09],
  };
}
spec.timeline.tracks.hinge = [[0,-48]];
spec.v6 = {forefoot:{left:'hinge',right:'hinge'}};
export default spec;
