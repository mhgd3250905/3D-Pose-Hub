// h-dolphin-pose 海豚式 (Dolphin Pose) · fitness-r14 batch 11 (2026-12-06, sandbox draft, Hark).
// Forearms flat and parallel on the mat (elbows shoulder-width, palms down, fingers forward), on the balls of the feet with
// both knees straight, hips pushed high into an inverted V; the chest presses back toward the thighs. Quiet 8 s hold: one still
// pose (last frame = first frame). Head points -X, body faces the floor, body left = +Z (frame of h-forearm-plank); floor y = 0.
// Closed form: trunk (pelvis up) points TR deg below horizontal toward the head; the upper arm hangs from the shoulder tilted
// BETA deg from vertical toward the head (elbow slightly in front of the shoulder), elbow joint at EY above the floor, forearm flat
// along -X; the body is placed so the elbows land there; each ankle sits LEG = reach(TH, SH, KNEE) from its hip at height AY.
import { build } from '../lib/home-anim.mjs';
import { add, sub, mul, bodyX, reach, TH, SH, UA, FA } from './_fb4a-body.mjs';

const DUR = 8, D = Math.PI / 180;
const r4 = a => a.map(v => +v.toFixed(5));
export const CAL = { TR: 58, WAIST: -20, BETA: 0, EZ: 0.188, EY: 0.059, WY: 0.039, KNEE: 177, AY: 0.203, PITCH: 36, FZ: 0.09 };
const LEG = reach(TH, SH, CAL.KNEE);
const up = [-Math.cos(CAL.TR * D), -Math.sin(CAL.TR * D), 0], front = [Math.sin(CAL.TR * D), -Math.cos(CAL.TR * D), 0];
const hips = { up: r4(up), front: r4(front), rot: [] };
const waist = [[[0, 0, 1], CAL.WAIST]];
const B0 = bodyX([0, 0, 0], hips, waist);
const SR0 = B0.shoulder('right'), SL0 = B0.shoulder('left');
const dz = CAL.EZ - Math.abs(SL0[2] - SR0[2]) / 2, hU = Math.sqrt(UA * UA - dz * dz);
const sy = CAL.EY + hU * Math.cos(CAL.BETA * D), sx = hU * Math.sin(CAL.BETA * D);   // shoulder joint above/behind its elbow (elbow x = 0)
export const P0 = r4(sub([0, 0, 0], [(SL0[0] + SR0[0]) / 2 - sx, (SL0[1] + SR0[1]) / 2 - sy, (SL0[2] + SR0[2]) / 2]));
const B = bodyX(P0, hips, waist);
const sz = s => (s === 'left' ? 1 : -1);
const arm = s => { const S = B.shoulder(s), E = [0, CAL.EY, sz(s) * CAL.EZ], dy = CAL.WY - CAL.EY;
  return { S, E, W: [-Math.sqrt(FA * FA - dy * dy), CAL.WY, sz(s) * CAL.EZ] }; };
const leg = s => { const H = B.hip(s), dyl = H[1] - CAL.AY; return { H, A: [H[0] + Math.sqrt(LEG * LEG - dyl * dyl), CAL.AY, sz(s) * CAL.FZ] }; };
export const ARM = { left: arm('left'), right: arm('right') }, LEGS = { left: leg('left'), right: leg('right') };
const hand = s => ({ mode: 'free', frame: 'world', relax: 0, wrist: r4(ARM[s].W), finger: [-1, 0, 0], normal: [0, -1, 0], pole: r4(add(ARM[s].E, [0.05, -0.3, sz(s) * 0.02])) });
const foot = s => ({ mode: 'free', frame: 'world', ankle: r4(LEGS[s].A), rot: [[[0, 1, 0], -90], [[0, 0, 1], CAL.PITCH]], pole: r4(add(mul(add(LEGS[s].H, LEGS[s].A), 0.5), [0, 0.6, 0])) });
const P = build(DUR, {
  pelvis: P0, hips, chest: { waist },
  hands: { left: hand('left'), right: hand('right') },
  feet: { left: foot('left'), right: foot('right') },
  constraints: [], solve: { vars: [], reg: {} },
}, { hold: () => 1 });
export default {
  id: 'h-dolphin-pose', name: '海豚式', nameEn: 'Dolphin Pose',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  highlight: { groups: ['deltoids', 'hamstrings'], side: 'both', pulseTrack: 'hold', pulseBase: 0.5 },
  camera: { dir: [-0.25, 0.15, 1], fit: ['head', 'leftPalm', 'rightPalm', 'leftToe', 'rightToe', 'pelvis', 'leftElbow', 'rightElbow'], pad: 0.12, k: 1, drift: 0, at: 2, fitTimeline: true },
  frame: { mode: 'fit', width: 900, cx: 512, cy: 520 },
  stillAt: 2,
  props: [{ type: 'mat', at: [0.45, 0, 0], size: [1.83, 0.61, 0.006] }],
  keyFrames: [0, 2, 4, 6],
  qa: {
    pins: [{ c: 'handR', when: 'always' }, { c: 'handL', when: 'always' }, { c: 'footR', when: 'always' }, { c: 'footL', when: 'always' }],
    straight: [{ j: 'knee.right', min: 172 }, { j: 'knee.left', min: 172 }],
    allowContact: [],
  },
};
