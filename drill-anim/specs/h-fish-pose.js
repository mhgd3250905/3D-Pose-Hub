// h-fish-pose 鱼式（肘撑版） (Fish Pose, forearm-supported) · fitness-r14 batch 8 (2026-12-06, sandbox draft, Hark).
// Supine on the mat, both legs long and together (knees straight), toes pointed softly. Palms face down under the buttocks
// (the buttocks rest on the backs of the hands), both elbows on the mat behind the shoulders and the forearms along the mat;
// pressing the elbows down lifts the chest (upper back arched, chest the highest point), the head tips back gently. Quiet 8 s hold.
// Rig limit: head/neck are rigid with the chest in this rig and the V5 opt-in head extension is capped at 30 deg, so the crown
// cannot reach the mat with the chest lifted; the head stays off the mat (the brief's regression "头不着地、只抬胸"), see README.
// Head -X, face up (+Y), body left = -Z (frame of h-supine-cactus-chest / h-supine-scissor-kick); mat top y = 0.006.
// Closed form: pelvis lifted HP deg (trunk up) about world Z, waist extension WE deg; each elbow solved on the plane y = EY so
// |E - shoulder| = UA and |E - wrist| = FA (outer root), the arm pole placed beyond the elbow so the IK keeps it there.
import { build } from '../lib/home-anim.mjs';
import { add, sub, mul, nrm, len, bodyX, reach, TH, SH, UA, FA } from './_fb4a-body.mjs';

const DUR = 8;
const r4 = a => a.map(v => +v.toFixed(5));
export const CAL = { PY: 0.145, HP: 35, WE: 30, WX: -0.04, WZ: 0.11, WY: 0.03, EY: 0.045, KNEE: 178, AY: 0.075, AZ: 0.06, TOE: 20, HEAD: -25 };
const hips = { up: [-1, 0, 0], front: [0, 1, 0], rot: [[[0, 0, 1], -CAL.HP]] };
const P0 = [0, CAL.PY, 0];
const B = bodyX(P0, hips, [[[0, 0, 1], CAL.WE]]);
const sz = s => (s === 'left' ? -1 : 1);                       // body left = -Z
function elbow(S, W, y) {
  const r1 = Math.sqrt(UA * UA - (S[1] - y) ** 2), r2 = Math.sqrt(FA * FA - (W[1] - y) ** 2);
  const c1 = [S[0], S[2]], c2 = [W[0], W[2]], d = Math.hypot(c2[0] - c1[0], c2[1] - c1[1]);
  if (!(d < r1 + r2 && d > Math.abs(r1 - r2))) throw Error('h-fish-pose: elbow out of reach');
  const a = (r1 * r1 - r2 * r2 + d * d) / (2 * d), h = Math.sqrt(r1 * r1 - a * a), ux = (c2[0] - c1[0]) / d, uz = (c2[1] - c1[1]) / d;
  const px = c1[0] + a * ux, pz = c1[1] + a * uz, A = [px + h * uz, y, pz - h * ux], Bq = [px - h * uz, y, pz + h * ux];
  return Math.abs(A[2]) > Math.abs(Bq[2]) ? A : Bq;
}
const ARM = {};
for (const s of ['left', 'right']) {
  const S = B.shoulder(s), W = [CAL.WX, CAL.WY, sz(s) * CAL.WZ], E = elbow(S, W, CAL.EY);
  ARM[s] = { S, W, E, pole: add(E, mul(sub(E, mul(add(S, W), 0.5)), 2)) };
}
export const GEO = ARM;
const hand = s => ({ mode: 'floor', at: [CAL.WX, sz(s) * CAL.WZ], clear: 0.0063, finger: [1, 0], pole: r4(ARM[s].pole) });
const LEG = reach(TH, SH, CAL.KNEE);
const foot = s => {
  const H = B.hip(s), dy = H[1] - CAL.AY, dz = sz(s) * CAL.AZ - H[2];
  const A = [H[0] + Math.sqrt(LEG * LEG - dy * dy - dz * dz), CAL.AY, sz(s) * CAL.AZ];
  return { mode: 'free', frame: 'world', ankle: r4(A), rot: [[[1, 0, 0], -90], [[0, 1, 0], 90], [[0, 0, 1], -CAL.TOE]],
    pole: r4(add(mul(add(H, A), 0.5), [0, 0.6, sz(s) * 0.03])) };
};
const P = build(DUR, {
  pelvis: P0, hips, chest: { waist: [[[0, 0, 1], CAL.WE]] },
  hands: { left: hand('left'), right: hand('right') },
  feet: { left: foot('left'), right: foot('right') },
  constraints: [], solve: { vars: [], reg: {} },
}, { hold: () => 1 });
export default {
  id: 'h-fish-pose', name: '鱼式（肘撑版）', nameEn: 'Fish Pose (Forearm-Supported)',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  v5: { headFlexDeg: CAL.HEAD },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  highlight: { groups: ['chest', 'erectors'], side: 'both', pulseTrack: 'hold', pulseBase: 0.5 },
  camera: { dir: [0.25, 0.35, 1], fit: ['head', 'leftPalm', 'rightPalm', 'leftElbow', 'rightElbow', 'leftToe', 'rightToe', 'pelvis'], pad: 0.14, k: 1, drift: 0, at: 2, fitTimeline: true },
  frame: { mode: 'fit', width: 900, cx: 512, cy: 540 },
  stillAt: 2,
  props: [{ type: 'mat', at: [0.05, 0, 0], size: [1.83, 0.61, 0.006] }],
  keyFrames: [0, 2, 4, 6],
  qa: { pins: [{ c: 'handL', when: 'always' }, { c: 'handR', when: 'always' }],
    straight: [{ j: 'knee.left', min: 172 }, { j: 'knee.right', min: 172 }],
    allowContact: ['shinL|shinR', 'footL|footR'] },
};
