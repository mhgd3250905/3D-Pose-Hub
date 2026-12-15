// Keep the shoulder blades on the mat during the bridge. The old constraints
// followed the head joint while driving the hips, leaving the shoulders over
// 4 cm above the surface at peak. The palms keep their original anchors.
import original from './glute-max-A-straight-line.js';

const s = structuredClone(original);
s.id = 'glute-max-A-straight-line-r2';
const { base, deltas } = s.pose;
const z = [0, 0, 1];

// Keep the original hip turn and free-leg arc. In this driver the waist
// pivot is only 122 mm from the pelvis. Counter-rotate about that pivot to
// hold the upper trunk near 11 degrees as the pelvis rises. The V5/V6
// adapter fits the intermediate spine bones between those two anchors.
base.chest = { body: [[z, -27]], waist: [[z, 38.6]] };
deltas.lift.chest = { body: [[z, 18]], waist: [[z, -36.9]] };
s.v5 = { ...s.v5, headFlexDeg: 19 };

// Solve vertical position from shoulder contact and fore-aft position
// from the pinned palms; keep the neck free of load.
base.constraints = [
  { type: 'joint', joint: 'shoulderCenter', axis: [0, 1, 0], value: .103, weight: 2 },
  ...base.constraints.filter(c => c.type === 'reach'),
];
deltas.lift.constraints = [{ value: .096 }];
export default s;
