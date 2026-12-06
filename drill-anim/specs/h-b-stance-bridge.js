// h-b-stance-bridge 错步臀桥 (B-Stance Glute Bridge / Staggered-Stance Glute Bridge) · antigravity/fitness-r14-anti
// Reuses o-floor-glute-bridge supine mat base (head -X, body front +Y, body left -Z, body right +Z; 8.0 s / 240 frames, 2 reps, f239 == f0).
// Unilateral (startingSide: right, App mirrors for left):
//   - Working leg (right, near camera): whole foot planted flat on the mat under the knee (x = 0.52, z = +0.12, pitch = 0 deg), driving the bridge.
//   - Assist leg (left, far side): stepped forward half a step (x = 0.76, z = -0.12) with ONLY the heel resting on the mat and forefoot/toes lifted (pitch = -26 deg).
//   - Pelvis lifts smoothly until shoulder, hip, and working knee form one straight line (1.0 s peak hold at t = 1.5..2.5 s and 5.5..6.5 s), then lowers back to the mat.
//   - Arms rest cleanly on the mat slightly outside the hips (flat palms via v5r2.hands) with positive clearance from thighs and torso.
import base from './o-floor-glute-bridge.js';

const DUR = 8.0;
const spec = structuredClone(base);

spec.id = 'h-b-stance-bridge';
spec.name = '错步臀桥';
spec.nameEn = 'B-Stance Glute Bridge';
spec.sourceBatch = 'fitness-r14-anti';

// Working right foot: full flat sole on mat under knee (pitch = 0)
spec.pose.base.feet.right = {
  ...spec.pose.base.feet.right,
  at: [0.52, 0.12],
  heading: 90,
  pitch: 0,
  floor: 0.006,
};

// Assist left foot: staggered half-step forward (+24 cm along +X) with heel-only contact and forefoot clearly dorsiflexed up (pitch = -26 deg)
spec.pose.base.feet.left = {
  ...spec.pose.base.feet.left,
  at: [0.76, -0.12],
  heading: 90,
  pitch: -26,
  floor: 0.006,
  poleLow: [0.12, 0.60, 0.60],
};

// Gently abduct both flat palms slightly outward so arms clear thighs & torso cleanly with zero clipping
for (const side of ['left', 'right']) {
  const sgn = side === 'left' ? -1 : 1;
  const h = spec.pose.base.hands[side];
  if (h && Array.isArray(h.at)) {
    h.at = [h.at[0], sgn * (Math.abs(h.at[1]) + 0.045)];
  }
}

// Flat relaxed palms resting on mat via v5r2.hands
const perFrame = (dur, fn) => Array.from({ length: Math.round(dur * 30) }, (_, i) => fn(i / 30));
const FLAT_PALM = [0, 0, 0, 5, 0, 0, 0, 2, 0, 0, 0, 4, 0, 0, 0, 8, 0, -8, 0];
spec.v5r2 = {
  fps: 30,
  hands: { left: perFrame(DUR, () => FLAT_PALM), right: perFrame(DUR, () => FLAT_PALM) },
};

// Highlight working right glute + hamstring (unilateral startingSide: right)
spec.highlight = { groups: ['glute-max', 'hamstrings'], side: 'right', pulseTrack: 'lift', pulseBase: 0.30 };

// Extended mat accommodates the forward-staggered assist heel/foot cleanly
spec.props = [{ type: 'mat', at: [0.06, 0, 0], size: [1.90, 0.70, 0.006] }];

// Static 3/4 view from +X/+Y/+Z clearly shows both the flat working right foot and the forward heel-only assist left foot
spec.camera = {
  dir: [0.30, 0.34, 1.0],
  fit: ['head', 'pelvis', 'leftKnee', 'rightKnee', 'leftToe', 'rightToe', 'leftPalm', 'rightPalm'],
  pad: 0.14,
  k: 1.0,
  drift: 0,
  at: 2.0,
  fitTimeline: true,
};
spec.keyFrames = [0.0, 0.9, 2.0, 7.9667];
spec.stillAt = 2.0;

// Real mat contacts only (feet & palms planted flat on mat)
spec.qa = {
  pins: ['handR', 'handL', 'footR', 'footL'].map(c => ({ c, when: 'always' })),
  allowContact: ['footL|floor', 'footR|floor', 'handL|floor', 'handR|floor'],
};
spec.status = { reviewed: false, releaseEligible: false, qaStatus: 'sandbox-preview-awaiting-render-and-user-review' };

export default spec;
