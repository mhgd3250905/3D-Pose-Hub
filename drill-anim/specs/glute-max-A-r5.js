// Single-leg bridge, with the right leg carried by the hips as in r4.
// Keep the two original 1.6 s holds and the moving leg's 7.5 to 36.5 degree
// arc. The separate straight-line variation holds that leg at 45 degrees.
import previous from './glute-max-A-r4.js';

const s = structuredClone(previous);
s.id = 'glute-max-A-r5';
s.revisionOf = previous.id;
const { base, deltas: { lift } } = s.pose;
const z = [0, 0, 1];

// Fix the upper trunk at 10.23 degrees throughout. The waist targets are
// absolute at both ends of the lift. Anchor the shoulder blades instead of
// pulling down on the head, keeping the pelvis level with no lumbar overshoot.
base.chest = { body: [[z, -21.3]], waist: [[z, 31.53]] };
lift.chest = { body: [[z, 25]], waist: [[z, -43.77]] };
s.v5 = { ...s.v5, headFlexDeg: 19 };
base.constraints = [
  { type: 'joint', joint: 'shoulderCenter', axis: [0, 1, 0], value: .0973, weight: 2 },
  ...base.constraints.filter(c => c.type === 'reach'),
];
delete lift.constraints;

// Keep r4's upper arm roll of +/-60 degrees and both wrist anchors in XZ.
// The V6 driver applies the forearm roll independently of the upper arm.
// These targets give about 20 degrees across the elbow and 27 at the wrist.
base.hands.left.clear = .0049;
base.hands.right.clear = .0042;
base.hands.left.elbowTwist = 74;
base.hands.right.elbowTwist = -74;

// Bring the planted foot closer to the hips so the shin is more upright.
// Keep the left knee over the shoe's forward line as the pelvis rotates.
base.feet.left = {
  mode: 'free', frame: 'world', ankle: [.43, .08435, -.12], rot: [[[0, 1, 0], 90]],
  pole: [.18, .70, -.132], kneeTwist: -5.8,
};
lift.feet = { left: { pole: [.18, .70, -.119] } };

s.reviewed = false;
s.releaseEligible = false;
export default s;
