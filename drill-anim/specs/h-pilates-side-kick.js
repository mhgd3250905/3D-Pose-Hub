// h-pilates-side-kick 侧卧前后摆腿 · antigravity/fitness-b6-anti
// Standard upright right-side lying (shoulders stacked, hips stacked, pelvis & chest facing straight +Z without rolling toward mat):
// bottom (right) elbow bends forward on mat with right hand cradling right temple/head; top (left) palm presses mat in front of chest;
// both straight legs pike slightly forward (+20 deg). Top left leg lifts -> kicks fwd +68 deg (dorsiflex, hold 0.5 s) -> sweeps back -20 deg (point toe) -> returns & stacks (6.0 s).
import { build } from '../lib/home-anim.mjs';
import { perFrame, SHAPES } from '../lib/flare2-r3.mjs';
import { REST, TH, SH, UA, FA, ez, lerp, reach, add, sub, bodyX } from './_fb4a-body.mjs';

const DUR = 6.0;
const STANCE_R = reach(TH, SH, 175.5);
// Standard vertical side-lying: head -> -X, chest/pelvis facing straight +Z (ZERO rotX), body left -> +Y.
// Gentle lateral angle (-12 deg pelvis, -2 deg waist) keeps both right hip (hr.y=0.095) and right shoulder (sr.y=0.097) comfortably on mat while shoulders/hips stay stacked vertically.
const hipsFixed = { up: [-1, 0, 0], front: [0, 0, 1], rot: [[[0, 0, 1], -12]] };
const waistFixed = [[[0, 0, 1], -2]];
const Xraw = bodyX([0, 0, 0], hipsFixed, waistFixed);
const pelPos = [0.32, +(0.095 - Xraw.hip('right')[1]).toFixed(5), 0];
const X0 = bodyX(pelPos, hipsFixed, waistFixed);
const ShR = X0.shoulder('right'), ShL = X0.shoulder('left'), Hd0 = X0.up(REST.head);

// Bottom (right) arm bent on mat, hand cradling right temple/cheek cleanly off the mat
const WR_R = [+(Hd0[0] - 0.065).toFixed(5), +(Hd0[1] - 0.090).toFixed(5), +(Hd0[2] + 0.015).toFixed(5)];
const POLE_R = [+(ShR[0] - 0.35).toFixed(5), 0.19, +(ShR[2] + 0.18).toFixed(5)];

// Bottom right leg slightly piked forward ~20 deg resting cleanly on outer edge of mat
const Hr0 = X0.hip('right'), Hl0 = X0.hip('left');
const PIKE_A = 20 * Math.PI / 180;
const ANK_R_DX = Math.sqrt(Math.max(0.01, STANCE_R * STANCE_R - (Hr0[1] - 0.088) ** 2 - (STANCE_R * Math.sin(PIKE_A)) ** 2));
const ANK_R = [+(Hr0[0] + ANK_R_DX).toFixed(5), 0.088, +(Hr0[2] + STANCE_R * Math.sin(PIKE_A)).toFixed(5)];

// Left (top) leg kick schedule (6.0 s):
// 0..0.4 stacked (lift=0, ang=20°) -> 0.4..0.9 lift to hip height (lift=1) -> 0.9..2.4 kick fwd to +68° -> 2.4..2.9 hold ->
// 2.9..4.4 sweep back to -20° -> 4.4..5.4 return middle +20° -> 5.4..6.0 lower stacked (lift=0)
function topLegState(t) {
  let lift = 0, ang = 20, footFlex = 0; // footFlex: + = dorsiflex (hook foot), - = plantarflex (point toe)
  if (t < 0.4) lift = 0;
  else if (t < 0.9) lift = ez((t - 0.4) / 0.5);
  else if (t < 5.4) lift = 1;
  else lift = 1 - ez((t - 5.4) / 0.6);

  if (t >= 0.9 && t < 2.4) { const u = ez((t - 0.9) / 1.5); ang = 20 + 48 * u; footFlex = 14 * u; }
  else if (t >= 2.4 && t < 2.9) { ang = 68; footFlex = 14; }
  else if (t >= 2.9 && t < 4.4) { const u = ez((t - 2.9) / 1.5); ang = 68 - 88 * u; footFlex = 14 - 36 * u; }
  else if (t >= 4.4 && t < 5.4) { const u = ez((t - 4.4) / 1.0); ang = -20 + 40 * u; footFlex = -22 * (1 - u); }
  else if (t >= 5.4) { ang = 20; footFlex = 0; }
  return { lift, ang, footFlex };
}

function topAnkle(t) {
  const { lift, ang } = topLegState(t);
  const r = ang * Math.PI / 180;
  const dy = lerp(-0.052, 0.0, lift); // hip height Hl0[1] when active vs stacked cleanly above right ankle with clearance
  const planarR = Math.sqrt(Math.max(0.01, STANCE_R * STANCE_R - dy * dy));
  return [
    +(Hl0[0] + planarR * Math.cos(r)).toFixed(5),
    +(Hl0[1] + dy).toFixed(5),
    +(Hl0[2] + planarR * Math.sin(r)).toFixed(5),
  ];
}

// Left stabilizing hand planted gently on mat in front of chest within comfortable reach (ShL[2] == 0 in upright side-lying)
const CHEST_HAND = {
  mode: 'floor',
  at: [+(ShL[0] + 0.05).toFixed(4), 0.16],
  finger: [0.45, 0.89],
  pole: [+(ShL[0] - 0.15).toFixed(4), 0.25, 0.15],
};

const P = build(DUR, {
  pelvis: pelPos,
  hips: hipsFixed,
  chest: { waist: waistFixed },
  hands: {
    right: { mode: 'free', frame: 'world', relax: 0, wrist: WR_R, finger: [-0.08, 0.72, -0.68], normal: [0.35, 0.72, 0.60], pole: POLE_R },
    left: CHEST_HAND,
  },
  feet: {
    right: { mode: 'free', frame: 'world', ankle: ANK_R, rot: [[[1, 0, 0], -6]], pole: [ANK_R[0] - 0.2, ANK_R[1] + 0.04, 0.8] },
    left: {
      mode: 'free', frame: 'world',
      ankle: topAnkle,
      rot: [[[0, 1, 0], t => +(-topLegState(t).ang).toFixed(2)], [[1, 0, 0], t => +topLegState(t).footFlex.toFixed(2)]],
      pole: t => { const a = topAnkle(t); return [+((a[0] + Hl0[0]) * 0.5).toFixed(4), +(a[1] + 0.08).toFixed(4), +(a[2] + 0.7).toFixed(4)]; },
    },
  },
  constraints: [],
  solve: { vars: [], reg: {} },
}, { kick: t => topLegState(t).ang / 68 });

const handFlat = perFrame(DUR, () => SHAPES.flat);

export default {
  id: 'h-pilates-side-kick',
  name: '侧卧前后摆腿',
  nameEn: 'Pilates Side Kick Forward and Back',
  sourceBatch: 'fitness-b6-anti',
  modelProfile: 'training-human-v2plus',
  fps: 30,
  size: 1080,
  alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  v5r2: { fps: 30, hands: { left: handFlat, right: handFlat } },
  highlight: { groups: ['hip-flexors', 'glute-max', 'hip-abductors'], side: 'left', pulseTrack: 'kick', pulseBase: 0.3 },
  camera: { dir: [0.15, 0.35, 1], fit: ['head', 'rightPalm', 'leftPalm', 'rightElbow', 'leftToe', 'rightToe', 'pelvis'], pad: 0.14, k: 0.9, drift: 0, at: 2.5, fitTimeline: true },
  frame: { mode: 'fit', width: 900, height: 700, cx: 512, cy: 530 },
  stillAt: 2.5,
  props: [{ type: 'mat', at: [0.45, 0, 0.08], size: [1.83, 0.61, 0.006] }],
  keyFrames: [0.1, 2.5, 4.4, 5.8],
  qa: {
    pins: [{ c: 'handR', when: 'always' }, { c: 'handL', when: 'always' }, { c: 'footR', when: 'always' }],
    straight: [{ j: 'knee.left', min: 170 }, { j: 'knee.right', min: 170 }],
    allowContact: [],
  },
};
