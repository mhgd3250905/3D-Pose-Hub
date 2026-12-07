// h-standing-back-extension 站姿双手扶腰后仰 (Standing Back Extension, hands on the lower back) · fitness-r14 batch 10 (2026-12-06, sandbox draft, Hark).
// Stand tall, feet hip-width (ankles 17 cm apart), knees straight throughout, the heels of both palms resting on the lower back on
// either side of the spine (fingers pointing down, elbows back). Push the hips a little forward, lift the chest and lean the upper
// back back a little; the head goes with the trunk (no extra head tilt: the rig's head is rigid with the chest). Hold 2 s, come
// back up to standing. One rep = back 1.5 s, hold 2.0 s, up 1.5 s (rep_hold, as h-cobra); loop 10 s = two reps.
// Closed form: pelvis pushed forward FZ*u and tilted back TP*u about world X, trunk extended W*u at the waist; the pelvis height is
// solved so each hip sits LEG = reach(TH, SH, KNEE) from its fixed ankle (knees stay straight). Palms are placed in the hips frame
// (rigid with the pelvis, below the waist joint) so they stay on the lower back through the lean. Frame: +Z front, +X = body left.
import { build } from '../lib/home-anim.mjs';
import { add, sub, mul, len, bisect, ez, clamp01, bodyX, restToWorld, reach, sg, TH, SH, REST } from './_fb4a-body.mjs';

const REP = 5, DUR = 2 * REP;
const r4 = a => a.map(v => +v.toFixed(5));
export const CAL = { FZ: 0.05, TP: 0, W: -26, KNEE: 176, AX: 0.085, ANK_Y: 0.084,
  PALM: [0.095, 1.065, -0.075], FING: [-0.45, -0.9, -0.15], DZ: 0.002, BUMP: 0.006, NRM: [-0.2, 0, 1], POLE: [0.3, 0.05, -1] };
const LEG = reach(TH, SH, CAL.KNEE);
export const uOf = t => { const x = ((t % REP) + REP) % REP; return x < 1.5 ? ez(x / 1.5) : x < 3.5 ? 1 : 1 - ez((x - 3.5) / 1.5); };
const hipsOf = u => ({ up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], CAL.TP * u]] });
const AL = [CAL.AX, CAL.ANK_Y, 0];
const hipOff = u => restToWorld(hipsOf(u), sub(REST.hip('left'), REST.pelvis));
// pelvis (x = 0): hip z = AL z + FZ*u, hip y so that |hip - ankle| = LEG
export function pelvisOf(u) {
  const o = hipOff(u), hz = CAL.FZ * u, dx = o[0] - AL[0];
  const hy = AL[1] + Math.sqrt(LEG * LEG - dx * dx - hz * hz);
  return [0, hy - o[1], hz - o[2]];
}
// the lower-back skin under the palm shifts as the trunk extends: the palm follows it (DZ*u, plus BUMP mid-way) to stay on the skin
const hand = s => ({ mode: 'free', frame: 'hips', relax: 0, palmAt: t => r4([sg(s) * CAL.PALM[0], CAL.PALM[1], CAL.PALM[2] + CAL.DZ * uOf(t) + CAL.BUMP * 4 * uOf(t) * (1 - uOf(t))]),
  finger: [sg(s) * CAL.FING[0], CAL.FING[1], CAL.FING[2]], normal: [sg(s) * CAL.NRM[0], CAL.NRM[1], CAL.NRM[2]],
  poleUp: [sg(s) * CAL.POLE[0], CAL.POLE[1], CAL.POLE[2]] });
const P = build(DUR, {
  pelvis: t => r4(pelvisOf(uOf(t))),
  hips: { up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], t => +(CAL.TP * uOf(t)).toFixed(4)]] },
  chest: { waist: [[[1, 0, 0], t => +(CAL.W * uOf(t)).toFixed(4)]] },
  hands: { left: hand('left'), right: hand('right') },
  feet: Object.fromEntries(['left', 'right'].map(s => [s, { mode: 'free', frame: 'world', ankle: r4([sg(s) * CAL.AX, CAL.ANK_Y, 0]),
    rot: [[[0, 1, 0], sg(s) * 4]], pole: r4([sg(s) * 0.12, 0.5, 0.9]) }])),
  constraints: [], solve: { vars: [], reg: {} },
}, { arch: uOf });
export default {
  id: 'h-standing-back-extension', name: '站姿双手扶腰后仰', nameEn: 'Standing Back Extension',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  highlight: { groups: ['erectors', 'glute-max'], side: 'both', pulseTrack: 'arch', pulseBase: 0.35 },
  camera: { dir: [1, 0.15, 0.35], fit: ['head', 'leftElbow', 'rightElbow', 'leftToe', 'rightToe', 'pelvis', 'leftAnkle', 'rightAnkle'], pad: 0.14, k: 1, drift: 0, at: 2.5, fitTimeline: true },
  frame: { mode: 'fit', width: 820, cx: 512, cy: 520 },
  stillAt: 2.5, props: [],
  keyFrames: [0, 1.5, 2.5, 3.5],
  qa: { pins: [{ c: 'footR', when: 'always' }, { c: 'footL', when: 'always' }], straight: [], allowContact: ['handL|torso', 'handR|torso', 'forearmL|torso', 'forearmR|torso'] },
};
