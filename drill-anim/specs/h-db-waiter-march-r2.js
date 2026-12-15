// Preserve the V5 grip, shoulder, pelvis and two-second phases. At takeoff
// the old path first straightened the knee and dragged the toe forwards.
// Rotate the actual standing thigh and shin into the high-knee position.
import prior, { CAL, probe } from './h-db-waiter-march.js';
import { build, r4 } from './_home-armfix-r1.mjs';
import { REST, TH, SH, UA, sg, add, sub, mul, slerpV, midJoint } from './_fb3h-body.mjs';

const spec = structuredClone(prior);
spec.id = 'h-db-waiter-march-r2';
const pelvis = t => r4(probe.pelvisOf(t));
function leg(side) {
  const sign = sg(side);
  const offset = sub(REST.hip(side), REST.pelvis);
  const spot = probe.ankleOf(side, 0);
  const initialHip = add(pelvis(0), offset);
  const pole = t => [pelvis(t)[0] + sign * 0.12, initialHip[1] + 0.1, 0.9];
  const initialKnee = midJoint(initialHip, spot, TH, SH, pole(0));
  function pose(t) {
    const m = probe.liftOf(side, t), hip = add(pelvis(t), offset);
    const knee = m === 0 ? midJoint(hip, spot, TH, SH, pole(t))
      : add(hip, mul(slerpV(sub(initialKnee, initialHip), [0, 0, 1], m), TH));
    const ankle = m === 0 ? spot
      : add(knee, mul(slerpV(sub(spot, initialKnee), [0, -1, 0], m), SH));
    return { ankle, pole: sub(sub(mul(knee, 3), hip), ankle) };
  }
  return {
    mode: 'free', frame: 'world', ankle: t => pose(t).ankle, pole: t => pose(t).pole,
    rot: [[[1, 0, 0], t => +(CAL.TOE * probe.liftOf(side, t)).toFixed(3)]],
  };
}

// Point the elbow slightly forward and outward. Align both bones with that
// bend so the hand no longer needs a 172-degree twist relative to the forearm.
Object.assign(spec.pose.base.hands.right, {
  poleUp: r4(add(REST.shoulder('right'), [-0.26, UA, 0.15])),
  upperArmTwist: 123, elbowTwist: 118,
});
const { leftLift, rightLift, lift } = spec.timeline.tracks;
const motion = build(spec.timeline.duration, {
  ...spec.pose.base, pelvis, feet: { left: leg('left'), right: leg('right') },
}, { leftLift, rightLift, lift });
spec.pose = { base: motion.base, deltas: motion.deltas };
spec.timeline.tracks = motion.tracks;
export default spec;
