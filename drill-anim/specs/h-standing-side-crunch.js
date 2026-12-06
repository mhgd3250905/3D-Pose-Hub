// h-standing-side-crunch 站姿侧屈提膝 (Standing Side Crunch) · fitness-r14 batch 5 (2026-12-06, sandbox draft, Hark).
// Stand tall, hands behind the head with the elbows wide. Lift the RIGHT knee up and
// out to the side (hip flexed ~95 deg, turned out ~75 deg, knee bent ~105) while the trunk bends sideways to the right so the RIGHT
// elbow comes down toward the right knee (same side, no twist), short squeeze, lower to standing. All reps on one side, then the
// other (the app mirrors the spec for the left side). Differs from h-standing-knee-to-elbow, which twists the opposite elbow across.
// Loop 6 s = two reps of 3 s: stand 0-0.3, lift and bend 0.3-1.3, hold 1.3-1.7, lower 1.7-2.7, stand 2.7-3.0.
// Facing +Z, head +Y, body left +X. Left (stance) foot is a floor foot; the right foot is a free world foot from the leg angles.
import { build } from '../lib/home-anim.mjs';
import { REST, TH, SH, sg, add, sub, mul, ez, reach, rotV, bodyX } from './_fb4a-body.mjs';

const DUR = 6.0, REP = 3.0;
const repU = t => { const x = ((t % REP) + REP) % REP;
  if (x < 0.3 || x > 2.7) return 0; if (x < 1.3) return ez((x - 0.3) / 1.0); if (x < 1.7) return 1; return 1 - ez((x - 1.7) / 1.0); };
const u = repU;
const ANKLE_Y = 0.0842, FX = 0.095;
const STANCE_R = reach(TH, SH, 176);
const PY0 = REST.pelvis[1] - (REST.hip('left')[1] - (ANKLE_Y + STANCE_R));
// weight shifts 3 cm over the left (stance) foot; pelvis height solved so the stance knee stays at 176 deg under the hip hike
// (round 1: a fixed height let the hike drop the left hip and bent the stance knee to 160)
const pelAt = t => { const w = u(t), x = 0.03 * w, H0 = bodyX([x, 0, 0], hipsAt(t), []).hip('left');
  const dx = FX - H0[0], dz = -H0[2]; return [x, ANKLE_Y + Math.sqrt(STANCE_R * STANCE_R - dx * dx - dz * dz) - H0[1], 0]; };
// pelvis: right hip hikes 10 deg (rotation about +Z by -10); trunk: side bend to the right, +52 about +Z at the waist (net ~42 deg)
// (round 2: net 34 deg with flex 84 / open 40 left the right elbow far above the knee)
const hipsAt = t => ({ up: [0, 1, 0], front: [0, 0, 1], rot: [[[0, 0, 1], -10 * u(t)]] });
const hipsDesc = { up: [0, 1, 0], front: [0, 0, 1], rot: [[[0, 0, 1], t => -10 * u(t)]] };
const waistDesc = [[[0, 0, 1], t => 52 * u(t)], [[1, 0, 0], t => 12 * u(t)]];
// round 1: flex 62 kept the knee near crotch height
// round 4: knee turned out 60 deg still sat 26 cm in front of the elbow; 75 deg plus a little more forward crunch closes it
const FLEX = 95, ABD = 75, KNEE = 105;
function liftedLeg(t) {
  const w = u(t), X = bodyX(pelAt(t), hipsAt(t), []), H = X.hip('right');
  const flex = 4 + FLEX * w, bend = 4 + KNEE * w, abd = ABD * w;
  const fR = flex * Math.PI / 180, kR = (flex - bend) * Math.PI / 180;
  let K = add(H, mul([0, -Math.cos(fR), Math.sin(fR)], TH));
  let A = add(K, mul([0, -Math.cos(kR), Math.sin(kR)], SH));
  // open the flexed thigh out to the right (-X) about the vertical axis (round 3: about +Z it only tilted the shin, knee stayed in front)
  const out = v => add(H, rotV(sub(v, H), [0, 1, 0], -abd));
  K = out(K); A = out(A);
  const pole = add(K, rotV([0, 0.20, 0.35], [0, 1, 0], -abd));
  return { ankle: A.map(v => +v.toFixed(5)), pole: pole.map(v => +v.toFixed(5)) };
}
// hands behind the head, fingertips toward each other, elbows wide and open through the bend
// (round 1: the h-standing-knee-to-elbow temple hands covered the face from the front)
const earHand = side => ({
  mode: 'free', frame: 'chest', relax: 0,
  wrist: [sg(side) * 0.115, 1.585, -0.075],
  finger: [-sg(side) * 0.85, 0.45, -0.1],
  normal: [-sg(side) * 0.3, 0, 0.95],
  poleUp: [sg(side) * 0.62, 1.46, -0.04],
});
const P = build(DUR, {
  pelvis: pelAt,
  hips: hipsDesc,
  chest: { waist: waistDesc },
  hands: { left: earHand('left'), right: earHand('right') },
  feet: {
    left: { mode: 'floor', at: [FX, 0], heading: 4, pitch: 0, poleLow: [0.11, 0.5, 1] },
    right: { mode: 'free', frame: 'world', ankle: t => liftedLeg(t).ankle,
      rot: [[[1, 0, 0], t => 20 * u(t)], [[0, 1, 0], t => -4 - (ABD - 4) * u(t)]], pole: t => liftedLeg(t).pole },
  },
  constraints: [], solve: { vars: [], reg: {} },
}, { effort: u });
export default {
  id: 'h-standing-side-crunch', name: '站姿侧屈提膝', nameEn: 'Standing Side Crunch',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  highlight: { groups: ['obliques', 'hip-abductors', 'hip-flexors'], side: 'right', pulseTrack: 'effort', pulseBase: 0.3 },
  camera: { dir: [0.15, 0.15, 1], fit: ['head', 'leftToe', 'rightToe', 'leftElbow', 'rightElbow', 'leftKnee', 'rightKnee', 'pelvis'], pad: 0.14, k: 1.0, drift: 0, at: 1.5, fitTimeline: true },
  frame: { mode: 'fit', width: 760, height: 820, cx: 512, cy: 520 },
  stillAt: 1.5, props: [],
  keyFrames: [0.1, 1.5, 3.1, 4.5],
  qa: { pins: [{ c: 'footL', window: [0, 6] }], straight: [], allowContact: [] },
};
