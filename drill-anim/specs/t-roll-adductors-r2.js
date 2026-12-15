// One slow pass out and back. Contact offsets fitted to the current mesh.
import { build, keys } from '../lib/home-anim.mjs';
import { MAT, roller, STATUS } from '../lib/foam-roller-r1.mjs';
import { proneFrog, poleAt, norm, sub, r4 } from '../lib/foam-roller-place-r1.mjs';
const DUR = 12, D_GROIN = 0.17, D_KNEE = 0.284;
const d=keys([[0,D_KNEE],[.25,D_KNEE],[5.75,D_GROIN],[6.25,D_GROIN],[11.75,D_KNEE]],DUR);
const CT = [[0.14, 0.0298], [0.16, 0.0287], [0.18, 0.0274], [0.2, 0.0253], [0.22, 0.0229], [0.24, 0.0205], [0.26, 0.0183], [0.28, 0.0169]];
const corr = v => { if (v <= CT[0][0]) return CT[0][1]; for (let i = 0; i < CT.length - 1; i++) if (v <= CT[i + 1][0]) return CT[i][1] + (CT[i + 1][1] - CT[i][1]) * (v - CT[i][0]) / (CT[i + 1][0] - CT[i][0]); return CT[CT.length - 1][1]; };
function adjust(v){
 const x=(v-.17)/.114;
 return (-1.42-19*x+49*x*x-24*x*x*x)/1000;
}
const F = proneFrog({ phi: 18.5, beta: 10, ankleY: 0.122, shinOut: 0.29, toeR: [0, -0.3, -1], py0: 0.165, dMid: 0.235, leftAnkleY: 0.153, leftKneeY: 0.058, leftToeDown: 55, corr:v=>corr(v)-.020+adjust(v) });
const pose = t => F.at(d(t));
const p0 = F.at(0.235), RX = +(p0.HR[0] + p0.u[0] * 0.235 - 0.22).toFixed(4), RZ = +F.rz.toFixed(4);
const hand = side => ({ mode: 'free', frame: 'world', wrist: r4(F.W0[side]), finger: r4(norm(sub(F.W0[side], F.E0[side]))), normal: [0, -1, 0], elbowTwist:0,
  pole: t => r4(poleAt(F.E0[side], pose(t).S[side], F.W0[side])) });
const foot = side => { const k = side === 'left' ? 'footL' : 'footR';
  return { mode: 'free', frame: 'world', ankle: t => r4(pose(t)[k].ankle), rot: [[t => r4(pose(t)[k].rot[0]), t => +pose(t)[k].rot[1].toFixed(3)]], pole: t => r4(pose(t)[k].pole) }; };
const P = build(DUR, {
  pelvis: t => r4(pose(t).P),
  hips: { up: r4(F.M[1]), front: r4(F.M[2]), rot: [] },
  chest: { waist: [[[0, 0, 1], 0]] },
  hands: { left: hand('left'), right: hand('right') },
  feet: { left: foot('left'), right: foot('right') },
  constraints: [],
  solve: { vars: [], reg: {} },
}, { roll: t => (d(t) - D_GROIN) / (D_KNEE - D_GROIN) });
const rolls={"left":[[0,88.89],[18,88.65],[36,87.18],[58,83.94],[105,74.93],[123,72.11],[145,69.88],[171,68.92],[201,69.14],[228,71.04],[252,74.4],[297,83.06],[318,86.44],[339,88.49],[360,88.89]],"right":[[0,-69.75],[18,-69.98],[37,-71.53],[60,-74.98],[105,-83.64],[122,-86.35],[147,-88.89],[171,-89.73],[203,-89.43],[225,-87.89],[251,-84.34],[295,-75.87],[316,-72.43],[339,-70.14],[360,-69.75]]};
for(const side of ['left','right']){
 const key=side+'Twist';
 P.deltas[key]={hands:{[side]:{elbowTwist:1}}};
 P.tracks[key]=rolls[side].map(([i,v])=>[i/30,v,'linear']);
}
export default {
  id: 't-roll-adductors-r2', revisionOf: 't-roll-adductors', alignBendPlanes:true, name: '泡沫轴滚压大腿内侧', nameEn: 'Foam Roller Adductors',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  highlight: { groups: ['adductors'], side: 'right', pulseTrack: 'roll', pulseBase: 0.4 },
  // from above, on the frog-leg side and toward the feet, so the thigh is seen crossing the roller (round 9 looked along the thigh)
  camera: { dir: [0.55, 0.9, -0.75], fit: ['head', 'leftPalm', 'rightPalm', 'leftToe', 'rightToe', 'pelvis', 'leftElbow', 'rightElbow', 'rightKnee'], pad: 0.12, k: 0.8, drift: 0, at: 3.0, fitTimeline: true },
  frame: { mode: 'fit', width: 900, cx: 512, cy: 540 },
  stillAt: 3.0,
  shadow: { joints: ['rightElbow', 'leftElbow', 'pelvis', 'rightKnee'], blobs: [], bands: [] },
  props: [{ type: 'mat', at: [0.1, 0, -0.27], size: [1.95, 1.18, MAT] }, roller([RX, MAT + 0.075, RZ], 0)],
  keyFrames: [0.2, 3.0, 5.8],
  qa: { pins: [{ c: 'handR', when: 'always' }, { c: 'handL', when: 'always' }], straight: [],
    allowContact: ['upperArmR|torso', 'upperArmL|torso'] },
  foamRoller: { ...STATUS },
};






