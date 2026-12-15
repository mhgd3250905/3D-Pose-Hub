// Straight-arm chair support. Keep both chairs, their rear stops, the
// original 42 mm scapular motion and the 4.6-second suspended hold.
import old from './t-chair-support-hold-vision1.js';

const spec = structuredClone(old);
spec.id = 't-chair-support-hold-vision2';
spec.revisionOf = old.id;
// Solve the arms from their depressed shoulder positions. The wrists remain
// fixed on the seats throughout the lift, without a second reach clamp.
spec.solveShoulders = true;
spec.alignBendPlanes = true;
const base = spec.pose.base;
for (const [side, sign] of [['left',1],['right',-1]]) {
  // Keep the 58 cm support width. Turn the forearms into the palms and
  // put the V6 palm surfaces just above the two 45 cm seats.
  base.hands[side] = {
    mode:'free', frame:'world', wrist:[sign*.29,.47978,-.022],
    finger:[sign*.08,sign===1 ? 0 : -.004,1], normal:[0,-1,0], relax:0,
    poleUp:[sign*.35,.4,-1], upperArmTwist:sign*9, elbowTwist:sign*63,
  };
  // Toe touch only at rest. Let the heels clear the wall and keep the
  // shins in the knee bend plane while the feet lift 35 mm together.
  Object.assign(base.feet[side],{
    at:[sign*.094,-.12], heading:sign, poleLow:[sign*.09,.6,1.2], lift:.0004,
  });
  spec.pose.deltas.press.feet[side].lift = .0354;
}
spec.reviewed = false;
spec.releaseEligible = false;
export default spec;
