// One slow pass out and back. Contact offsets fitted to the current mesh.
import { build, keys } from '../lib/home-anim.mjs';
import { perFrame } from '../lib/flare2-r2.mjs';
import { MAT, roller, STATUS } from '../lib/foam-roller-r1.mjs';
import { seatedFigure4, norm, r4 } from '../lib/foam-roller-place-r1.mjs';
const DUR = 12, TH = 60, RHO = 5, U0 = -0.05, U1 = 0.05, WY = 0.037, REACH = 0.479;
const u=keys([[0,U0],[.25,U0],[5.75,U1],[6.25,U1],[11.75,U0]],DUR);
const CT = [[-0.05, -0.043], [-0.0375, -0.0435], [-0.025, -0.0433], [-0.0125, -0.043], [0, -0.0413], [0.0125, -0.0387], [0.025, -0.0367], [0.0375, -0.0358], [0.05, -0.0351]];
const CORR = v => { if (v <= CT[0][0]) return CT[0][1]; for (let i = 0; i < CT.length - 1; i++) if (v <= CT[i + 1][0]) return CT[i][1] + (CT[i + 1][1] - CT[i][1]) * (v - CT[i][0]) / (CT[i + 1][0] - CT[i][0]); return CT[CT.length - 1][1]; };
const FX = seatedFigure4({ th: TH, rho: RHO, u: 0, lift: CORR(0), FR: [0, 0.086, 0.11] }).P[0] + 0.56, FR = [FX, 0.086, 0.11];
const pose = t => seatedFigure4({ th: TH, rho: RHO, u: u(t), lift: CORR(u(t))+.008, FR });
const MID = seatedFigure4({ th: TH, rho: RHO, u: 0, lift: CORR(0), FR });
export const handAt = side => { const S = MID.S[side], drop = S[1] - WY, h = Math.sqrt(Math.max(0, REACH ** 2 - drop ** 2)), d = [0, 0, side === 'left' ? -1 : 1];
  const o = HAND_FIT[side]; return [+(S[0] + d[0] * h + o[0]).toFixed(4), +(S[2] + d[2] * h + o[1]).toFixed(4)]; };
const HAND_FIT = { left: [0.0325, 0.020], right: [0.0375, -0.038] };
const floorHand = side => ({ mode: 'floor', at: handAt(side), finger: [1, 0], pole: [-.85,.18,side==='right'?.45:-.45],
  elbowTwist:0 });
const P = build(DUR, {
  pelvis: t => r4(pose(t).P),
  hips: { up: t => r4(pose(t).hips.up), front: t => r4(pose(t).hips.front), rot: [] },
  chest: { waist: [[[0, 0, 1], 0]] },
  // shoulders pressed down away from the ears (as t-roll-hamstrings, 1.5 cm here: the 2 cm of round 9 bent the elbows to 144 deg)
  shoulders: { shift: [0, -0.015, 0] },
  hands: { left: floorHand('left'), right: floorHand('right') },
  feet: {
    left: { mode: 'free', frame: 'world', ankle: t => r4(pose(t).footL.ankle.map((v,i)=>i===1?v-.003:v)), rot: [[t => r4(pose(t).footL.rot[0]), t => +pose(t).footL.rot[1].toFixed(3)]], pole: t => r4(pose(t).footL.pole) },
    right: { mode: 'floor', at: [FR[0], FR[2]], heading: 90, pitch: 0, lift: .002, pole: t => r4(pose(t).poleR) },
  },
  constraints: [],
  solve: { vars: [], reg: {} },
}, { roll: t => (u(t) - U0) / (U1 - U0) });
const rolls={"left":[[0,36.13],[170,37.1],[360,36.13]],"right":[[0,-50.19],[170,-50.87],[360,-50.19]]};
for(const side of ['left','right']){
 const key=side+'Twist';
 P.deltas[key]={hands:{[side]:{elbowTwist:1}}};
 P.tracks[key]=rolls[side].map(([i,v])=>[i/30,v,'linear']);
}
export default {
  id: 't-roll-glutes-r2', revisionOf: 't-roll-glutes', alignBendPlanes:true, name: '泡沫轴滚压臀部', nameEn: 'Foam Roller Glutes',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  v5: { scapulaShift: true },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  // chin tucked, eyes toward the knees: with the head in line with the trunk leaning back 60 deg, the face would point 60 deg above
  // the horizon (head tipped back)
  v5r2: { fps: 30, head: perFrame(DUR, () => [50, 0, 0]) },
  highlight: { groups: ['glute-max'], side: 'left', pulseTrack: 'roll', pulseBase: 0.4 },
  camera: { dir: [0.35, 0.35, -1], fit: ['head', 'leftPalm', 'rightPalm', 'leftToe', 'rightToe', 'pelvis', 'leftKnee', 'rightKnee'], pad: 0.12, k: 0.8, drift: 0, at: 3.0, fitTimeline: true },
  frame: { mode: 'fit', width: 880, cx: 512, cy: 540 },
  stillAt: 3.0,
  shadow: { joints: ['pelvis', 'leftPalm', 'rightPalm', 'rightAnkle'], blobs: [], bands: [] },
  props: [{ type: 'mat', at: [0.2, 0, 0], size: [1.83, 0.98, MAT] }, roller([0, MAT + 0.075, 0], 90)],
  keyFrames: [0.2, 3.0, 5.8],
  qa: { pins: [{ c: 'handR', when: 'always' }, { c: 'handL', when: 'always' }, { c: 'footR', when: 'always' }], straight: [],
    allowContact: ['shinL|thighR', 'footL|thighR', 'footL|shinR'] },
  foamRoller: { ...STATUS },
};






