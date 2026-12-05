// h-reverse-lunge-knee-drive 后撤弓步接提膝 · antigravity/fitness-b5-anti
// Standing -> step back into reverse lunge (knee hovers above mat) -> drive up on straight standing leg (no jump!) into high knee drive.
// 2 alternating reps (8 s: right leg lunge/drive 0..4 s with left planted flat, left leg lunge/drive 4..8 s with right planted flat).
import { build } from '../lib/home-anim.mjs';
import { perFrame, SHAPES } from '../lib/flare2-r3.mjs';
import { REST, TH, SH, UA, FA, sg, add, sub, mul, nrm, ez, reach, rotV, bodyX, lerp } from './_fb4a-body.mjs';

const DUR = 8.0;
const ANKLE_Y = 0.0842;
const STAND_R = reach(TH, SH, 173);
const PY_STAND = REST.pelvis[1] - (REST.hip('left')[1] - (ANKLE_Y + STAND_R));
const FX = 0.10;

// Per-4s half-cycle phase curves:
// 0.0..0.2 stand -> 0.2..1.5 lunge down -> 1.5..1.9 hold lunge -> 1.9..3.0 rise into knee drive -> 3.0..3.3 hold drive -> 3.3..4.0 step down stand
function phase(t) {
  const rep = t < 4.0 ? 'right' : 'left';
  const lt = t % 4.0;
  let lunge = 0, drive = 0, stepBack = 0, stepLift = 0;
  if (lt >= 0.2 && lt < 1.1) {
    stepBack = ez((lt - 0.2) / 0.9);
    stepLift = Math.sin(Math.PI * (lt - 0.2) / 0.9);
  } else if (lt >= 1.1 && lt < 1.95) {
    stepBack = 1;
  } else if (lt >= 1.95 && lt < 2.85) {
    stepBack = 1 - ez((lt - 1.95) / 0.9);
  }

  if (lt >= 0.5 && lt < 1.5) lunge = ez((lt - 0.5) / 1.0);
  else if (lt >= 1.5 && lt < 1.9) lunge = 1;
  else if (lt >= 1.9 && lt < 2.6) lunge = 1 - ez((lt - 1.9) / 0.7);

  if (lt >= 2.25 && lt < 3.05) drive = ez((lt - 2.25) / 0.8);
  else if (lt >= 3.05 && lt < 3.35) drive = 1;
  else if (lt >= 3.35 && lt < 3.95) drive = 1 - ez((lt - 3.35) / 0.6);

  return { rep, lt, lunge, drive, stepBack, stepLift };
}

function pelAt(t) {
  const { stepBack, lunge } = phase(t);
  const py = PY_STAND - 0.05 * stepBack - 0.345 * lunge;
  const pz = -0.22 * stepBack - 0.02 * lunge;
  return [0, +py.toFixed(5), +pz.toFixed(5)];
}
const hipsAt = t => {
  const { stepBack, lunge, drive } = phase(t);
  return { up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], 4 + 8 * lunge - 4 * drive + 4 * stepBack]] };
};
const waistAt = t => [[[1, 0, 0], 4 * phase(t).lunge]];

const toeDz = p => -0.075 * Math.sin(p * Math.PI / 180) + 0.16 * Math.cos(p * Math.PI / 180);

function footDesc(side) {
  return {
    mode: 'floor',
    at: t => {
      const { rep, lunge, stepBack, drive } = phase(t);
      const x = sg(side) * FX;
      if (rep !== side) return [x, 0.0];
      // Moving foot: sweeps smoothly back (-0.64 m) for lunge -> forward (+0.34 m) for high knee drive
      const pit = 46 * ez(stepBack / 0.85) + 14 * lunge;
      const zToeBack = -0.64 + toeDz(46);
      const zBack = zToeBack - toeDz(pit);
      const z = zBack * stepBack + 0.34 * drive;
      return [x, +z.toFixed(4)];
    },
    heading: sg(side) * 3,
    pitch: t => {
      const { rep, lunge, stepBack, drive } = phase(t);
      if (rep !== side) return 0;
      return +(46 * ez(stepBack / 0.85) + 14 * lunge - 12 * drive).toFixed(2);
    },
    lift: t => {
      const { rep, stepLift, drive } = phase(t);
      if (rep !== side) return 0;
      // High knee drive raises ankle cleanly ~0.44 m off floor while step back/down adds gentle arc
      return +(0.05 * stepLift + 0.43 * drive).toFixed(4);
    },
    poleLow: t => {
      const { rep, drive } = phase(t);
      if (rep === side) return [sg(side) * 0.16, +(0.52 + 0.55 * drive).toFixed(4), 1.0];
      return [sg(side) * 0.18, 0.52, 1.0];
    },
  };
}

// Athletic runner arms: comfortable open elbow >= 92 deg across stand, back-swing, lunge, and front knee-drive punch
function armAt(armSide, t) {
  const { rep, lunge, drive } = phase(t);
  const X = bodyX(pelAt(t), hipsAt(t), waistAt(t));
  const S = X.shoulder(armSide);
  const sy = sg(armSide);
  const isOppositeToMoving = armSide !== rep;
  const fwdScore = isOppositeToMoving ? (0.85 * drive - 0.55 * lunge) : (0.65 * lunge - 0.55 * drive);
  const active = Math.max(lunge, drive);
  const elbowRel = [sy * 0.08, -0.23 + 0.05 * Math.abs(fwdScore), 0.18 * fwdScore];
  const E = add(S, mul(nrm(elbowRel), UA));
  const foreRel = [0, -0.08 + 0.26 * Math.max(0, fwdScore) + 0.06 * active, 0.22 + 0.04 * fwdScore];
  const W = add(E, mul(nrm(foreRel), FA));
  const finger = nrm(sub(W, E));
  const pole = add(E, [sy * 0.06, -0.08, -0.18]);
  return { wrist: W.map(v => +v.toFixed(5)), finger: finger.map(v => +v.toFixed(5)), pole: pole.map(v => +v.toFixed(5)) };
}

const armHand = s => ({
  mode: 'free', frame: 'world', relax: 0,
  wrist: t => armAt(s, t).wrist,
  finger: t => armAt(s, t).finger,
  normal: [-sg(s), 0, 0],
  pole: t => armAt(s, t).pole,
});

const P = build(DUR, {
  pelvis: pelAt,
  hips: { up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], t => 4 + 8 * phase(t).lunge - 4 * phase(t).drive + 4 * phase(t).stepBack]] },
  chest: { waist: [[[1, 0, 0], t => 4 * phase(t).lunge]] },
  hands: { left: armHand('left'), right: armHand('right') },
  feet: { left: footDesc('left'), right: footDesc('right') },
  constraints: [],
  solve: { vars: [], reg: {} },
}, { work: t => Math.max(phase(t).lunge, phase(t).drive) });

const handRelax = perFrame(DUR, () => SHAPES.relax);

export default {
  id: 'h-reverse-lunge-knee-drive',
  name: '后撤弓步接提膝',
  nameEn: 'Reverse Lunge to Knee Drive',
  sourceBatch: 'fitness-b5-anti',
  modelProfile: 'training-human-v2plus',
  fps: 30,
  size: 1080,
  alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  v5r2: { fps: 30, hands: { left: handRelax, right: handRelax } },
  highlight: { groups: ['quadriceps', 'glute-max', 'hip-flexors'], side: 'both', pulseTrack: 'work', pulseBase: 0.3 },
  camera: { dir: [1, 0.16, 0.35], fit: ['head', 'leftToe', 'rightToe', 'pelvis', 'leftKnee', 'rightKnee', 'leftElbow', 'rightElbow'], pad: 0.14, k: 1.0, drift: 0, at: 1.7, fitTimeline: true },
  frame: { mode: 'fit', width: 900, height: 800, cx: 512, cy: 520 },
  stillAt: 3.15,
  props: [{ type: 'mat', at: [0, 0, -0.2], size: [1.83, 0.61, 0.006], yaw: 90 }],
  keyFrames: [0.1, 1.7, 3.15, 5.7],
  qa: {
    pins: [{ c: 'footL', when: 't<3.9' }, { c: 'footR', when: 't>4.1' }],
    straight: [{ j: 'knee.left', min: 170, when: 't>2.9&&t<3.4' }],
    allowContact: [],
  },
};
