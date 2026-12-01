import singleLegBridge from './glute-max-A-r4.js';

// The planted-leg geometry and wrist alignment come from the single-leg
// bridge. Both feet now stay on the mat for the full ascent and descent.
const spec = structuredClone(singleLegBridge);
spec.id = 'o-floor-glute-bridge';
spec.name = '双腿地面臀桥';
spec.nameEn = 'Floor Glute Bridge';
const feet = spec.pose.base.feet;
feet.right = {
  ...structuredClone(feet.left), at: [feet.left.at[0], -feet.left.at[1]],
  poleLow: [-feet.left.poleLow[0], feet.left.poleLow[1], feet.left.poleLow[2]],
};
for (const side of ['left', 'right']) {
  spec.pose.base.hands[side].clear = 0.0067;
  feet[side].floor = 0.006;
}
// At the bottom, settle the back of the head and hips onto the same mat as
// the feet. As the pelvis rises, the upper back becomes the trunk support.
const head = spec.pose.base.constraints.find(c => c.joint === 'head');
const pelvis = spec.pose.base.constraints.find(c => c.joint === 'pelvis');
Object.assign(head, { value: 0.102, weight: 3 });
Object.assign(pelvis, { value: 0.131, weight: 1.5 });
spec.pose.base.chest.waist[0][1] = 1.2;
spec.pose.deltas.lift.constraints[spec.pose.base.constraints.indexOf(head)] = { value: 0.131, weight: 1 };
const rep = start => [[start + 0.30, 0], [start + 1.50, 1], [start + 2.50, 1], [start + 3.80, 0]];
spec.timeline.tracks.lift = [[0, 0], ...rep(0), ...rep(4)];
spec.qa = {
  pins: ['handR', 'handL', 'footR', 'footL'].map(c => ({ c, when: 'always' })),
  allowContact: singleLegBridge.qa.allowContact,
};
spec.highlight = { groups: ['glute-max', 'hamstrings'], side: 'both', pulseTrack: 'lift', pulseBase: 0.3 };
spec.camera = { dir: [0.18, 0.31, 1], fit: ['head', 'pelvis', 'leftKnee', 'rightKnee', 'leftToe',
  'rightToe', 'leftPalm', 'rightPalm'], pad: 0.13, k: 1, drift: 0, at: 2 };
spec.keyFrames = [0.1, 0.9, 2, 3.25, 4];
spec.stillAt = 2;
export default spec;
