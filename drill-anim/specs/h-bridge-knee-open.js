// h-bridge-knee-open 臀桥开合膝 · antigravity/fitness-b6-anti
// Supine on mat, feet hip-width flat, palms flat beside body. Lift hips cleanly into straight bridge line -> hold height while knees abduct outward ~30 deg & close twice (feet planted!) -> lower hips cleanly (8.0 s).
import { build } from '../lib/home-anim.mjs';
import { perFrame, SHAPES } from '../lib/flare2-r3.mjs';
import { ez, lerp, sg } from './_fb4a-body.mjs';

const DUR = 8.0;
const FX = 0.40, FZ = 0.115, SX = -0.47, LW = 0.1412, LC = 0.3294, D2R = Math.PI / 180;
const topGeo = (() => {
  const py = 0.283, sy = 0.142, b = 9;
  const a = Math.asin(Math.max(-1, Math.min(1, (py - sy - LC * Math.sin(b * D2R)) / LW))) / D2R;
  return { a, b, px: SX + LW * Math.cos(a * D2R) + LC * Math.cos(b * D2R), py };
})();
const lowGeo = { a: 2.0, b: 1.5, px: -0.02, py: 0.132 };

// 0..1.2 lift -> 1.2..6.6 bridge hold (2 knee open/close reps) -> 6.6..7.8 lower -> 7.8..8.0 rest
function liftU(t) {
  if (t < 0.2 || t > 7.8) return 0;
  if (t < 1.2) return ez((t - 0.2) / 1.0);
  if (t < 6.6) return 1;
  return 1 - ez((t - 6.6) / 1.2);
}
// Two clean open-close cycles during hold (1.5..3.9 and 4.1..6.5)
function openU(t) {
  for (const s0 of [1.5, 4.1]) {
    if (t >= s0 && t <= s0 + 2.2) {
      const lt = t - s0;
      if (lt < 0.9) return ez(lt / 0.9);
      if (lt < 1.3) return 1;
      return 1 - ez((lt - 1.3) / 0.9);
    }
  }
  return 0;
}

const pelAt = t => {
  const l = liftU(t);
  return [+lerp(lowGeo.px, topGeo.px, l).toFixed(5), +lerp(lowGeo.py, topGeo.py, l).toFixed(5), 0];
};
const hipsAt = t => ({
  up: [-1, 0, 0], front: [0, 1, 0],
  rot: [[[0, 0, 1], t => +lerp(lowGeo.a, topGeo.a, liftU(t)).toFixed(3)]],
});
const waistAt = t => [[[0, 0, 1], t => +lerp(lowGeo.b - lowGeo.a, topGeo.b - topGeo.a, liftU(t)).toFixed(3)]];

const floorHand = (z, x = 0.0) => ({ mode: 'floor', at: [x, z], finger: [1, Math.sign(z) * 0.06], pole: [-0.25, 0.20, Math.sign(z) * 0.85] });

const foot = s => {
  const sd = sg(s); // left = +1 (world -Z), right = -1 (world +Z)
  return {
    mode: 'floor',
    at: [FX, -sd * FZ],
    heading: 90,
    pitch: 0,
    roll: t => +(-sd * 12 * openU(t)).toFixed(2), // gentle outer edge roll while sole stays pinned on mat!
    pole: t => [FX - 0.06, 0.56, -sd * (FZ + 0.25 * openU(t))], // world pole: knees abduct ~30 deg outward cleanly!
  };
};

const P = build(DUR, {
  pelvis: pelAt,
  hips: hipsAt(0),
  chest: { waist: waistAt(0) },
  hands: { right: floorHand(0.245, 0.005), left: floorHand(-0.245) },
  feet: { left: foot('left'), right: foot('right') },
  constraints: [],
  solve: { vars: [], reg: {} },
}, { work: t => Math.max(liftU(t) * 0.4, openU(t)) });

const handFlat = perFrame(DUR, () => SHAPES.flat);

export default {
  id: 'h-bridge-knee-open',
  name: '臀桥开合膝',
  nameEn: 'Glute Bridge Knee Abduction',
  sourceBatch: 'fitness-b6-anti',
  modelProfile: 'training-human-v2plus',
  fps: 30,
  size: 1080,
  alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  v5r2: { fps: 30, hands: { left: handFlat, right: handFlat } },
  highlight: { groups: ['glute-med', 'glute-max', 'hip-abductors'], side: 'both', pulseTrack: 'work', pulseBase: 0.35 },
  camera: { dir: [0.65, 0.45, 1], fit: ['head', 'leftPalm', 'rightPalm', 'leftToe', 'rightToe', 'pelvis', 'leftKnee', 'rightKnee'], pad: 0.14, k: 0.9, drift: 0, at: 2.6, fitTimeline: true },
  frame: { mode: 'fit', width: 880, height: 700, cx: 512, cy: 530 },
  stillAt: 2.6,
  props: [{ type: 'mat', at: [-0.22, 0, 0], size: [1.83, 0.61, 0.006] }],
  keyFrames: [0.1, 1.3, 2.6, 5.2],
  qa: {
    pins: [{ c: 'handL', when: 'always' }, { c: 'handR', when: 'always' }, { c: 'footL', when: 'always' }, { c: 'footR', when: 'always' }],
    allowContact: ['upperArmL|torso', 'upperArmR|torso', 'forearmL|torso', 'forearmR|torso'],
  },
};
