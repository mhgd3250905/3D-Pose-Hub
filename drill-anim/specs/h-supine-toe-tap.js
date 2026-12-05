// h-supine-toe-tap 仰卧屈膝交替点地 · antigravity/fitness-b6-anti
// Supine on mat, lower back flat on mat, arms long beside body palms down. Both legs hold 90 deg tabletop (thigh vertical, shin horizontal).
// Alternating (8 s): right leg keeps fixed 90° knee & hinges at hip smoothly down to tap mat lightly -> returns to tabletop; left leg repeats (2-2).
import { build } from '../lib/home-anim.mjs';
import { perFrame, SHAPES } from '../lib/flare2-r3.mjs';
import { TH, SH, ez, sg, add, bodyX } from './_fb4a-body.mjs';

const DUR = 8.0;
const pelPos = [-0.02, 0.145, 0];
const hipsFixed = { up: [-1, 0, 0], front: [0, 1, 0], rot: [[[0, 0, 1], 1.5]] };
const waistFixed = [[[0, 0, 1], 0]];
const X0 = bodyX(pelPos, hipsFixed, waistFixed);

function tapCurve(t, start) {
  const lt = t - start;
  if (lt < 0.2 || lt > 3.6) return 0;
  if (lt < 1.6) return ez((lt - 0.2) / 1.4);
  if (lt < 2.0) return 1;
  return 1 - ez((lt - 2.0) / 1.6);
}
const rU = t => tapCurve(t, 0.1);
const lU = t => tapCurve(t, 4.1);

// Pivot rigid 90-degree bent leg cleanly around hip H by angle theta (0 = tabletop, 50 deg = heel/toe touches mat cleanly ~0.094 m ankle height)
function legAt(side, uFn) {
  const H = X0.hip(side);
  const TH_MAX = 46 * Math.PI / 180;
  return {
    ankle: t => {
      const th = TH_MAX * uFn(t);
      const ax = H[0] + TH * Math.sin(th) + SH * Math.cos(th);
      const ay = H[1] + TH * Math.cos(th) - SH * Math.sin(th);
      return [+ax.toFixed(5), +ay.toFixed(5), +H[2].toFixed(5)];
    },
    rot: [[[0, 1, 0], 90], [[1, 0, 0], t => +(-6 - 14 * uFn(t)).toFixed(2)]],
    pole: t => {
      const th = TH_MAX * uFn(t);
      const kx = H[0] + (TH + 0.18) * Math.sin(th);
      const ky = H[1] + (TH + 0.18) * Math.cos(th);
      return [+kx.toFixed(4), +ky.toFixed(4), +H[2].toFixed(4)];
    },
  };
}

const floorHand = (z, x = 0.0) => ({ mode: 'floor', at: [x, z], finger: [1, Math.sign(z) * 0.06], pole: [-0.25, 0.20, Math.sign(z) * 0.85] });

const lLeg = legAt('left', lU), rLeg = legAt('right', rU);

const P = build(DUR, {
  pelvis: pelPos,
  hips: hipsFixed,
  chest: { waist: waistFixed },
  hands: { right: floorHand(0.245, 0.005), left: floorHand(-0.245) },
  feet: {
    left: { mode: 'free', frame: 'world', ankle: lLeg.ankle, rot: lLeg.rot, pole: lLeg.pole },
    right: { mode: 'free', frame: 'world', ankle: rLeg.ankle, rot: rLeg.rot, pole: rLeg.pole },
  },
  constraints: [],
  solve: { vars: [], reg: {} },
}, { tap: t => Math.max(rU(t), lU(t)) });

const handFlat = perFrame(DUR, () => SHAPES.flat);

export default {
  id: 'h-supine-toe-tap',
  name: '仰卧屈膝交替点地',
  nameEn: 'Supine Alternating Toe Taps',
  sourceBatch: 'fitness-b6-anti',
  modelProfile: 'training-human-v2plus',
  fps: 30,
  size: 1080,
  alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  v5r2: { fps: 30, hands: { left: handFlat, right: handFlat } },
  highlight: { groups: ['abs', 'hip-flexors'], side: 'both', pulseTrack: 'tap', pulseBase: 0.35 },
  camera: { dir: [0.4, 0.42, 1], fit: ['head', 'leftPalm', 'rightPalm', 'leftToe', 'rightToe', 'pelvis', 'leftKnee', 'rightKnee'], pad: 0.14, k: 0.9, drift: 0, at: 1.8, fitTimeline: true },
  frame: { mode: 'fit', width: 880, height: 700, cx: 512, cy: 530 },
  stillAt: 1.8,
  props: [{ type: 'mat', at: [-0.22, 0, 0], size: [1.83, 0.61, 0.006] }],
  keyFrames: [0.1, 1.8, 4.0, 5.8],
  qa: {
    pins: [{ c: 'handL', when: 'always' }, { c: 'handR', when: 'always' }],
    allowContact: ['upperArmL|torso', 'upperArmR|torso', 'forearmL|torso', 'forearmR|torso'],
  },
};
