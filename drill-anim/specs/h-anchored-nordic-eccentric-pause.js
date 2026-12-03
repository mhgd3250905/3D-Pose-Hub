// An unsupported deep pause precedes the palm-assisted reset on a separate cushion.
import base from './h-floor-nordic-hand-reset-vision1.js';
import { keys } from '../lib/home-anim.mjs';
import { track } from '../lib/ss-geo.mjs';

const duration = 10.5;
const pauseStart = 5.1;
const pauseEnd = 5.9;
const sourceTime = keys([
  [0, 0], [0.65, 0.6], [pauseStart, 3.4], [pauseEnd, 3.4],
  [6.4, 4], [6.85, 4.5], [8.0, 5.5], [9.55, 6.8], [10, 7.4], [duration, 7.4],
], duration);
const sourceDuration = base.timeline.duration;
const cushionTop = 0.065;
const clamp01 = n => Math.max(0, Math.min(1, n));
const smooth = n => {
  const p = clamp01(n);
  return p * p * (3 - 2 * p);
};
// The two visible V5 palm surfaces sit 20.5/21.3 mm above their zero-height source catch.
const cushionLift = (side, t) => (side === 'left' ? 0.045088 : 0.044259)
  * smooth((t - 2.35) / 0.95) * (1 - smooth((t - 5.5) / 0.75));

function sampleSource(rows, t) {
  const k = Math.min(rows.length - 2, Math.floor(t * base.fps));
  const before = rows[k];
  const after = rows[k + 1] ?? [sourceDuration, rows[0][1]];
  const weight = clamp01((t - before[0]) / (after[0] - before[0]));
  return before[1] + (after[1] - before[1]) * weight;
}
const wristsY = new Map(Object.entries(base.pose.deltas).flatMap(([name, delta]) => {
  const side = ['left', 'right'].find(side => delta.hands?.[side]?.wrist?.[1] === 1);
  return side ? [[name, side]] : [];
}));
// V5 knee-surface contact calibration in millimetres; the heel-rail anchors stay fixed.
const kneeSurfaceMm = [
  [0, -5.102], [0.65, -5.102], [1.25, -5.111], [1.75, -5.181],
  [2.25, -5.199], [2.65, -4.997], [3, -4.522], [3.35, -3.582],
  [3.7, -2.667], [4.05, -1.736], [4.4, -1.024], [4.75, -0.751],
  [5.1, -0.681], [5.9, -0.681], [6.15, -0.031], [6.4, 0.233],
  [6.65, 0.101], [6.85, 0.637], [7, 0.672], [7.2, -0.242],
  [7.4, -3.019], [7.6, -5.418], [7.8, -6.324], [8, -6.42],
  [8.16, -6.429], [8.32, -6.579], [8.48, -7.027], [8.64, -7.493],
  [8.8, -7.378], [8.95, -6.456], [9.1, -5.585], [9.25, -5.12],
  [9.4, -5.023], [9.55, -5.023], [10.4, -5.102],
];
function kneeSurfaceAdjustment(t) {
  const next = kneeSurfaceMm.findIndex(([time]) => time > t);
  if (next < 0) return kneeSurfaceMm.at(-1)[1] / 1000;
  const [time, height] = kneeSurfaceMm[next - 1];
  const [end, finalHeight] = kneeSurfaceMm[next];
  return (height + (finalHeight - height) * (t - time) / (end - time)) / 1000;
}
const kneeTracks = new Set(Object.entries(base.pose.deltas).flatMap(([name, delta]) => {
  const vertical = delta.pelvis?.[1] === 1 || ['left', 'right'].some(side => delta.feet?.[side]?.pole?.[1] === 1);
  return vertical ? [name] : [];
}));
const tracks = Object.fromEntries(Object.entries(base.timeline.tracks).map(([name, rows]) => {
  return [name, track(duration, time => {
    const oldTime = sourceTime(time);
    return sampleSource(rows, oldTime)
      + (wristsY.has(name) ? cushionLift(wristsY.get(name), oldTime) : 0)
      + (kneeTracks.has(name) ? kneeSurfaceAdjustment(time) : 0);
  })];
}));
tracks.deepPause = track(duration, t => t >= pauseStart && t <= pauseEnd ? 1 : 0);

// The fixed padded rail retains its original centre, diameter and span below the sofa.
const originalMat = base.props.find(prop => prop.type === 'mat');
const kneelingMat = { ...originalMat, at: [originalMat.at[0], 0.0013, originalMat.at[2]] };
const heelRail = base.props.find(prop => prop.type === 'foamRoller');
const box = (at, size, base, rimK = 0.2) => ({ type: 'wall', at, size, base, rimK });
const wallFrontZ = -0.745;
const sofa = [
  // Broad frame, continuous apron and back. The feet pass through the open centre below it.
  box([0, 0, wallFrontZ], [1.055, 0.642, 0.028], '#bdc7c7'),
  box([0, 0.264, -0.390], [1.02, 0.059, 0.352], '#746a63'),
  box([0, 0.323, -0.689], [1.01, 0.313, 0.053], '#776b64'),
  ...[-1, 1].flatMap(side => [
    box([side * 0.442, 0, -0.431], [0.145, 0.264, 0.311], '#73665e'),
    box([side * 0.453, 0.323, -0.394], [0.119, 0.148, 0.348], '#98877c'),
    box([side * 0.210, 0.323, -0.384], [0.415, 0.067, 0.304], '#b7a599'),
    box([side * 0.210, 0.390, -0.632], [0.415, 0.226, 0.104], '#ad9a8d'),
  ]),
];
const railBracketFront = heelRail.at[2] + 0.015;
const railBracketY = heelRail.at[1];
const railMountZ = wallFrontZ + 0.014;
const wallBrackets = [-0.239, 0.239].flatMap(x => [
  box([x, railBracketY - 0.07, railMountZ], [0.084, 0.14, 0.014], '#788789'),
  box([x, railBracketY - 0.02, railBracketFront], [0.032, 0.04, railBracketFront - railMountZ], '#657276'),
]);
const support = [kneelingMat, ...sofa, ...wallBrackets, heelRail];
export const cushion = { type: 'wall', at: [0, 0, 0.93], size: [0.76, cushionTop, 0.35], base: '#69817a' };
export { kneelingMat, pauseStart, pauseEnd };

export default {
  ...base,
  id: 'h-anchored-nordic-eccentric-pause',
  name: '进阶北欧挺（低位停顿）',
  nameEn: 'Anchored Nordic Low Pause',
  revisionOf: undefined,
  timeline: { duration, tracks },
  props: [...support, cushion],
  camera: { ...base.camera, dir: [1, 0.22, 0.26], pad: 0.26, k: 0.87, at: 5.5 },
  stillAt: 5.5,
  keyFrames: [0, 0.65, 2.8, pauseStart, 5.5, pauseEnd, 6.4, 7.45, 9.55],
};
