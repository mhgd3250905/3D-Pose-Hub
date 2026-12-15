// Static front-shin stretch (fix-r1), separate from the released alternating hip switch.
// On armfix-r2 the old ankle spacing closed the knees to 76 and 70 degrees.
// Keep the foot orientations, and place each ankle one
// bent leg away from its hip. The poles keep the shins low in both poses.
import stretch from './s-9090-r7.js';
import { sampleTrack } from './_draft-native8-r1.mjs';

const spec = structuredClone(stretch);
spec.id = 's-9090-stretch-r8';
spec.name = '90/90 坐姿拉胯';
spec.nameEn = '90/90 Hip Stretch';
const { base, deltas: { open } } = spec.pose;
Object.assign(base.feet.right, {
  ankle: [0.34, 0.0687, 0.45], pole: [-0.3, -0.017, 1], thighTwist: 132, kneeTwist: 40,
});
Object.assign(base.feet.left, {
  ankle: [0.482, 0.0646, -0.462], pole: [1, 0.016, 0], thighTwist: 38, kneeTwist: -51,
});
// These are rolls about the bones after IK. Keep the fronts of both bones
// facing the plane of flexion as the pelvis moves over the planted feet.
open.feet = {
  right: { pole: [-0.3, -0.022, 1], thighTwist: 142, kneeTwist: 14 },
  left: { pole: [1, 0.011, 0], thighTwist: 15, kneeTwist: -64 },
};

// Pitching the yawed pelvis around world X alone lifts the side hip. Compensate
// its roll and undo that rotation before the original chest rotations. Opposite
// linear keys cancel at every phase, preserving the original trunk orientation.
for (const [pose, y, roll] of [[base, 0.1468, -2.8], [open, 0.1425, -16.8]]) {
  pose.pelvis[1] = y;
  pose.hips.rot.push([[0, 0, 1], roll]);
  pose.chest.waist.unshift([[0, 0, 1], -roll]);
}

// Rest the left palm on the sloping front of the side thigh. A horizontal
// palm here would force the wrist past 90 degrees during the forward lean.
// Keep the smoothed lateral track. Ease the height between the two surfaces.
Object.assign(base.hands.left, {
  wrist: [0, 0, -0.012], finger: [-0.3, -0.65, 0.7], normal: [0, -0.7, -0.65],
});
const { tracks, duration } = spec.timeline;
delete tracks.hlw2;
delete spec.pose.deltas.hlw2;
for (const key of tracks.hlw1) {
  const m = sampleTrack(tracks.open, duration, key[0]);
  key[1] = +(0.217 - 0.026 * m * m * (3 - 2 * m)).toFixed(6);
}

// The old palm solver tracked a different thigh surface. Follow the new
// thigh with the same smooth open phase and unchanged palm orientation.
delete base.hands.right.touch;
delete base.hands.right.palmAt;
base.hands.right.wrist = [-0.11, 0.184, 0.175];
open.hands.right = { wrist: [-0.086, 0.179, 0.215] };
spec.qa.touch = [];

// The original 0.61 m wide mat ends inside the side foot's contact area.
spec.props = [{ type: 'mat', at: [0.198, 0, 0.077], size: [1.6, 1.2, 0.006], yaw: 35.4 }];
// The default spine fit uses the previous frame. Use the explicit lower spine
// so replaying the resting pose after the forward lean starts at the same twist.
spec.v5 = { ...spec.v5, segmentedSpine: true, segmentedSpineAnchor: 'chest' };
export default spec;
