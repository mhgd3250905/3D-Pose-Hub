// h-forearm-plank-knee-tap 前臂平板交替点膝 · antigravity/fitness-b6-anti
// Forearm plank: hips & trunk rock steady. Right knee bends cleanly downward to tap mat lightly (left leg locked straight) -> right extends back straight -> left knee taps -> left extends (1-1-1-1, 6 s).
import { build } from '../lib/home-anim.mjs';
import { perFrame, SHAPES } from '../lib/flare2-r3.mjs';
import { TH, SH, ez, sg, add, mul, nrm, lerp } from './_fb4a-body.mjs';
import { PLANK_TH, PLANK_ANK_X, FOOT_Z, PLANK_LEG, ANK_Y_FLOOR, plankRoot, plankHand } from './_fb6a-plank.mjs';

const DUR = 6.0;
const base = plankRoot(PLANK_TH, 0, 0);

// Half cycles: 0..3s right knee tap (0.2->1.2 tap, 1.2->1.7 hold, 1.7->2.7 return); 3..6s left knee tap
function tapCurve(t, start) {
  const lt = t - start;
  if (lt < 0.15 || lt > 2.65) return 0;
  if (lt < 1.05) return ez((lt - 0.15) / 0.90);
  if (lt < 1.65) return 1;
  return 1 - ez((lt - 1.65) / 1.00);
}
const rTap = t => tapCurve(t, 0.1);
const lTap = t => tapCurve(t, 3.1);

function footTap(side, uFn) {
  const sx = sg(side);
  const H = base.X.hip(side);
  const ankPlank = [+(H[0] + Math.sqrt(Math.max(0.01, PLANK_LEG * PLANK_LEG - (H[1] - 0.240) ** 2))).toFixed(4), 0.240, sx * FOOT_Z];
  // Knee dips down to kiss mat lightly (~56 mm center -> positive skinned clearance above mat top 0.006 m)
  const kneeTapPt = [H[0] + TH * 0.92, 0.056, H[2]];
  const thighTap = nrm([kneeTapPt[0] - H[0], kneeTapPt[1] - H[1], kneeTapPt[2] - H[2]]);
  const shinTap = nrm([0.55, 0.84, 0]);
  const ankTap = add(H, add(mul(thighTap, TH), mul(shinTap, SH)));

  return {
    mode: 'free', frame: 'world',
    ankle: t => {
      const u = uFn(t);
      return [
        +lerp(ankPlank[0], ankTap[0], u).toFixed(5),
        +lerp(ankPlank[1], ankTap[1], u).toFixed(5),
        +lerp(ankPlank[2], ankTap[2], u).toFixed(5),
      ];
    },
    // Positive Z rotation in -90Y frame pitches -X toes downward to floor at straight plank (heel up!) & eases as shin lifts
    rot: [[[0, 1, 0], -90], [[0, 0, 1], t => +(66 - 35 * uFn(t)).toFixed(2)]],
    pole: t => {
      const u = uFn(t);
      return [
        +lerp(H[0] + TH * 0.85, kneeTapPt[0], u).toFixed(4),
        +lerp(0.28, kneeTapPt[1], u).toFixed(4),
        +(sx * FOOT_Z).toFixed(4),
      ];
    },
  };
}

const P = build(DUR, {
  pelvis: [+base.P[0].toFixed(5), +base.P[1].toFixed(5), +base.P[2].toFixed(5)],
  hips: { up: [-1, 0, 0], front: [0, -1, 0], rot: [[[0, 0, 1], PLANK_TH]] },
  chest: { waist: [[[0, 0, 1], 0]] },
  hands: { left: plankHand('left'), right: plankHand('right') },
  feet: { left: footTap('left', lTap), right: footTap('right', rTap) },
  constraints: [],
  solve: { vars: [], reg: {} },
}, { tap: t => Math.max(rTap(t), lTap(t)) });

const handFlat = perFrame(DUR, () => SHAPES.flat);

export default {
  id: 'h-forearm-plank-knee-tap',
  name: '前臂平板交替点膝',
  nameEn: 'Forearm Plank Alternating Knee Taps',
  sourceBatch: 'fitness-b6-anti',
  modelProfile: 'training-human-v2plus',
  fps: 30,
  size: 1080,
  alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  v5r2: { fps: 30, hands: { left: handFlat, right: handFlat } },
  highlight: { groups: ['abs', 'quadriceps', 'hip-flexors'], side: 'both', pulseTrack: 'tap', pulseBase: 0.35 },
  camera: { dir: [-0.45, 0.32, 1], fit: ['head', 'leftPalm', 'rightPalm', 'leftToe', 'rightToe', 'pelvis', 'leftKnee', 'rightKnee'], pad: 0.14, k: 0.9, drift: 0, at: 1.4, fitTimeline: true },
  frame: { mode: 'fit', width: 900, height: 680, cx: 512, cy: 530 },
  stillAt: 1.4,
  props: [{ type: 'mat', at: [0.55, 0, 0], size: [1.83, 0.61, 0.006] }],
  keyFrames: [0.05, 1.4, 2.9, 4.4],
  qa: {
    pins: [{ c: 'handL', when: 'always' }, { c: 'handR', when: 'always' }, { c: 'footL', when: 't<2.9' }, { c: 'footR', when: 't>3.1' }],
    straight: [{ j: 'knee.left', min: 170, when: 't<2.9' }, { j: 'knee.right', min: 170, when: 't>3.1' }],
    allowContact: [],
  },
};
