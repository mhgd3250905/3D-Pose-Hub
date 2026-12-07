// h-chair-straight-leg-bridge 脚跟搭椅直腿臀桥 (straight-leg bridge, heels on a chair) · fitness-r14 batch 8 (qua, 2026-12-06, branch qua/fitness-r14).
// Supine on the mat, both heels on the front of a chair seat (toes up), knees straight (>= 172 deg), arms long on the mat with the palms
// pinned. Pressing the heels down, the hips rise until shoulders, hips and ankles make one line; hold 1 s at the top; lower slowly until the
// glutes just touch the mat, then go again. 2 reps x 4.0 s = 8 s: still 0.2, up 1.0, hold 1.0, down 1.5, touch 0.3.
// Built like w-feet-on-chair-bridge (same frame, mat, chair, floor-pinned hands and their r2 arm roll, solver px/py on the shoulder / head /
// pelvis height constraints) with the heels moved out along the seat so the legs are straight: both legs carry a reach constraint at
// KNEE deg, so the hips travel on the arc the straight legs allow (pelvis rotated by 'lift' up to ALPHA, the chest bent back a little).
// No arm reach constraints (unlike w-feet-on-chair-bridge): shoulders-to-ankles gets ~4 cm longer from the bottom to the straight line,
// so the shoulders slide a little toward the head and the floor-pinned arms bend slightly instead of the knees.
// Head points -X, face up (+Y), body left = -Z.
const H = 0.45, AX = 0.73, AZ = 0.10, ALPHA = 18, KNEE = 175, CX = 0.93, HX = -0.45, HZ = 0.655;
const rep = s => [[s + 0.2, 0], [s + 1.2, 1], [s + 2.2, 1], [s + 3.7, 0]];
// arm roll from w-feet-on-chair-bridge-r2 (elbow-twist-r1, same floor-pinned hands): left upperArmTwist 110 / elbowTwist 125 - 30, right -70 / -15,
// round 2: arms out low to the sides (hands HZ out, HX toward the feet) so the ~5 cm shoulder slide barely changes the elbow; elbowTwist
// then minus the V5 elbow twist read on this pose in probes (L 119, R -77); elbow poles out to the side.
// round 3: at the bottom the whole body hovered ~19 mm (pelvis 0.129, upper back and glutes both off the mat): the pelvis height target is
// now 0.110 at weight 3 (the shoulder 0.086 / head 0.118 targets lowered at the bottom and handed back to 0.095 / 0.134 by the lift delta)
// and the pelvis tipped -0.5 deg so the glutes, not the shoulder blades, touch first (probe: glutes 0.2-0.8 mm, upper back above);
// camera k 1.0 + rightPalm in the fit (round-2 mp4 cut the head at the left edge).
export default {
  id: 'h-chair-straight-leg-bridge', name: '脚跟搭椅直腿臀桥', nameEn: 'Straight-Leg Bridge with Heels on a Chair',
  sourceBatch: 'fitness-r14',
  timeline: { duration: 8, tracks: { lift: [[0, 0], ...rep(0), ...rep(4)] } },
  pose: {
    base: {
      pelvis: [0.0, 0.115, 0],
      hips: { up: [-1, 0, 0], front: [0, 1, 0], rot: [[[0, 0, 1], -0.5]] },
      chest: { waist: [[[0, 0, 1], 0]] },
      hands: {
        right: { mode: 'floor', at: [HX, HZ], finger: [0.1, 1], poleUp: [-0.35, 0.25, 0.7], upperArmTwist: -70, elbowTwist: -77 },
        left: { mode: 'floor', at: [HX, -HZ], finger: [0.1, -1], poleUp: [0.35, 0.25, 0.7], upperArmTwist: 110, elbowTwist: 119 },
      },
      feet: {
        left: { mode: 'floor', floor: H, at: [AX, -AZ], heading: 90, pitch: -38, poleLow: [0.12, 0.9, 0.2] },
        right: { mode: 'floor', floor: H, at: [AX, AZ], heading: 90, pitch: -38, poleLow: [-0.12, 0.9, 0.2] },
      },
      constraints: [
        { type: 'joint', joint: 'shoulderCenter', axis: [0, 1, 0], value: 0.086, weight: 0.5 },
        { type: 'joint', joint: 'head', axis: [0, 1, 0], value: 0.118, weight: 2 },
        { type: 'joint', joint: 'shoulderCenter', axis: [1, 0, 0], value: -0.47, weight: 0.1 },
        { type: 'joint', joint: 'pelvis', axis: [0, 1, 0], value: 0.110, weight: 3 },
        { type: 'reach', limb: 'rightLeg', angle: KNEE, weight: 3 }, { type: 'reach', limb: 'leftLeg', angle: KNEE, weight: 3 },
      ],
      solve: { vars: ['px', 'py'], reg: { px: 3, py: 0.5 } },
    },
    deltas: { lift: { hips: { rot: [[[0, 0, 1], ALPHA]] }, chest: { waist: [[[0, 0, 1], -ALPHA * 0.3]] }, constraints: [{ value: 0.095 }, { value: 0.134 }, {}, { weight: 0 }] } },
  },
  highlight: { groups: ['glute-max', 'hamstrings'], side: 'both', pulseTrack: 'lift', pulseBase: 0.3 },
  camera: { dir: [0.1, 0.2, 1], fit: ['head', 'leftToe', 'rightToe', 'pelvis', 'leftKnee', 'rightKnee', 'leftPalm', 'rightPalm'], pad: 0.16, k: 1.0, drift: 0, at: 1.7 },
  frame: { mode: 'fit', width: 780, cx: 500, cy: 560 },
  stillAt: 1.7,
  shadow: { joints: [], blobs: [], bands: [] },
  props: [
    { type: 'mat', at: [-0.2, 0, 0], size: [1.4, 0.61, 0.006] },
    { type: 'chair', at: [CX, 0, 0], yaw: -90, height: H, width: 0.44, depth: 0.42 },
  ],
  keyFrames: [0.1, 0.7, 1.7, 3.0],
  qa: {
    pins: [{ c: 'handR', when: 'always' }, { c: 'handL', when: 'always' }, { c: 'footR', when: 'always' }, { c: 'footL', when: 'always' }],
    straight: [],
    allowContact: ['handR|thighR', 'handL|thighL', 'forearmR|torso', 'forearmL|torso', 'upperArmR|torso', 'upperArmL|torso'],
  },
  status: { reviewed: false, releaseEligible: false, qaStatus: 'sandbox-preview-awaiting-render-and-user-review' },
};
