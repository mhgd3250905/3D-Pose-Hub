// h-side-plank-hip-dip 前臂侧桥髋下沉上顶 · antigravity/fitness-b5-anti
// Left-forearm straight-leg side plank on mat: bottom elbow & bottom ankle pinned cleanly on mat top.
// 2 reps / 7 s (3.5 s/rep): neutral straight-line plank (18.5°) -> slow hip dip close above mat (~10°) -> drive hip slightly above neutral (21.5°, top squeeze) -> neutral.
// Closed-form exact kinematics via bodyX + bisect: zero elbow drift, zero bottom-ankle drift, zero floor penetration, top hand on hip.
import { build } from '../lib/home-anim.mjs';
import { perFrame, SHAPES } from '../lib/flare2-r3.mjs';
import { REST, TH, SH, UA, FA, add, sub, mul, len, nrm, ez, reach, bisect, bodyX } from './_fb4a-body.mjs';

const DUR = 7.0;
const ELB_L = [0, 0.050, -0.014];
const SHO_TARGET = [0, 0.050 + UA * 0.99, -0.014];
const STANCE_R = reach(TH, SH, 175.5);

// Neutral side-plank torso angle & bottom ankle fixed on mat (bigger +th drops pelvis lower toward mat; smaller +th presses hips higher!)
const TH_NEUT = 15.0;
const hipsFn = th => ({ up: [1, 0, 0], front: [0, 0, 1], rot: [[[0, 0, 1], th]] });
const waistFn = w => [[[0, 0, 1], w]];

// Analytic pelvis placement putting shoulder('left') squarely above fixed elbow
function pelFor(th, w) {
  const X0 = bodyX([0, 0, 0], hipsFn(th), waistFn(w));
  return sub(SHO_TARGET, X0.shoulder('left'));
}
// Fixed bottom (left) ankle world position on mat edge from neutral straight plank (th=15, w=0)
const P_NEUT = pelFor(TH_NEUT, 0);
const X_NEUT = bodyX(P_NEUT, hipsFn(TH_NEUT), waistFn(0));
const H_L_NEUT = X_NEUT.hip('left');
const ANK_L = [+(H_L_NEUT[0] - Math.cos(TH_NEUT * Math.PI / 180) * STANCE_R).toFixed(5), 0.088, +(H_L_NEUT[2]).toFixed(5)];
const ANK_R_AIM = [ANK_L[0], +(ANK_L[1] + 0.110).toFixed(5), +(ANK_L[2] + 0.010).toFixed(5)];

// Dip depth curve: 0 = neutral (tot 15°, P.y 0.386), -1 = deep hip dip close above mat (tot 46°, P.y 0.168), +1 = high top squeeze (tot 11°, P.y 0.423)
function repScore(t) {
  const lt = t % 3.5;
  if (lt < 0.25 || lt > 3.25) return 0;
  if (lt < 1.25) return -ez((lt - 0.25) / 1.0);          // dip down 1.0 s
  if (lt < 1.55) return -1;                             // bottom hover 0.3 s
  if (lt < 2.35) return -1 + 2 * ez((lt - 1.55) / 0.8); // press up 0.8 s to +1
  if (lt < 2.75) return 1;                              // top squeeze 0.4 s
  return 1 - ez((lt - 2.75) / 0.5);                     // settle back to neutral
}

function poseAt(t) {
  const s = repScore(t);
  // Monotonic total chest tilt (tot = th + w) spans [11°, 42°] on unique root w in [-10, +25] with positive thigh clearance
  const tot = s < 0 ? 15.0 - 27.0 * s : 15.0 - 4.0 * s;
  const w = bisect(ww => {
    const th = tot - ww;
    const P = pelFor(th, ww);
    const Hl = bodyX(P, hipsFn(th), waistFn(ww)).hip('left');
    return len(sub(Hl, ANK_L)) - STANCE_R;
  }, -10, 25, 44);
  const th = tot - w;
  const P = pelFor(th, w);
  const X = bodyX(P, hipsFn(th), waistFn(w));
  const Hr = X.hip('right');
  const ankR = add(Hr, mul(nrm(sub(ANK_R_AIM, Hr)), STANCE_R));
  return { P: P.map(v => +v.toFixed(5)), th: +th.toFixed(4), w: +w.toFixed(4), X, ankR: ankR.map(v => +v.toFixed(5)) };
}

// Top (right) hand resting on top hip (akimbo) in chest/hip space cleanly tracked
function rightHand(t) {
  const { X } = poseAt(t);
  const Hr = X.hip('right');
  const Sr = X.shoulder('right');
  const up = nrm(sub(Sr, X.shoulder('left')));
  const cran = nrm(sub(X.shoulder('right'), Hr));
  const W = add(Hr, add(mul(up, 0.06), mul(cran, 0.14)));
  const pole = add(Sr, add(mul(up, 0.24), [0.16, 0, -0.22]));
  return {
    wrist: W.map(v => +v.toFixed(5)),
    finger: cran.map(v => +v.toFixed(5)),
    normal: up.map(v => +(-v).toFixed(5)),
    pole: pole.map(v => +v.toFixed(5)),
  };
}

const P = build(DUR, {
  pelvis: t => poseAt(t).P,
  hips: { up: [1, 0, 0], front: [0, 0, 1], rot: [[[0, 0, 1], t => poseAt(t).th]] },
  chest: { waist: [[[0, 0, 1], t => poseAt(t).w]] },
  hands: {
    left: {
      mode: 'free', frame: 'world', relax: 0,
      wrist: [0, 0.031, -0.014 + FA],
      finger: [0, 0, 1],
      normal: [0, -1, 0],
      pole: [0, -0.6, -0.4],
    },
    right: {
      mode: 'free', frame: 'world', relax: 0,
      wrist: t => rightHand(t).wrist,
      finger: t => rightHand(t).finger,
      normal: t => rightHand(t).normal,
      pole: t => rightHand(t).pole,
    },
  },
  feet: {
    left: { mode: 'free', frame: 'world', ankle: ANK_L, rot: [], pole: [ANK_L[0], ANK_L[1] + 0.04, 0.7] },
    right: { mode: 'free', frame: 'world', ankle: t => poseAt(t).ankR, rot: [], pole: [ANK_R_AIM[0], ANK_R_AIM[1] + 0.06, 0.7] },
  },
  constraints: [],
  solve: { vars: [], reg: {} },
}, { dip: t => (repScore(t) + 1) / 2 });

const handFlat = perFrame(DUR, () => SHAPES.flat);
const handRelax = perFrame(DUR, () => SHAPES.relax);

export default {
  id: 'h-side-plank-hip-dip',
  name: '前臂侧桥髋下沉上顶',
  nameEn: 'Side Plank Hip Dip',
  sourceBatch: 'fitness-b5-anti',
  modelProfile: 'training-human-v2plus',
  fps: 30,
  size: 1080,
  alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  v5r2: { fps: 30, hands: { left: handFlat, right: handRelax } },
  highlight: { groups: ['obliques', 'hip-abductors'], side: 'left', pulseTrack: 'dip', pulseBase: 0.3 },
  camera: { dir: [0.18, 0.14, 1], fit: ['head', 'leftPalm', 'leftElbow', 'leftToe', 'rightToe', 'pelvis', 'rightShoulder'], pad: 0.18, k: 1.0, drift: 0, at: 1.4, fitTimeline: true },
  frame: { mode: 'fit', width: 900, height: 680, cx: 512, cy: 540 },
  stillAt: 1.4,
  props: [{ type: 'mat', at: [-0.45, 0, 0.05], size: [1.83, 0.61, 0.006], yaw: 0 }],
  keyFrames: [0.15, 1.4, 2.55, 4.9],
  qa: {
    pins: [{ c: 'handL', when: 'always' }, { c: 'footL', when: 'always' }],
    straight: [{ j: 'knee.left', min: 170 }, { j: 'knee.right', min: 170 }],
    allowContact: [],
  },
};
