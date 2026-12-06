import { build, keys, lerp, rot, sg, REST, TH, SH, DEG } from './_home-armfix-r1.mjs';

const duration = 8;
const loadingRight = keys([[0, 0], [1.5, 1], [2.3, 1], [3.8, 0]], duration);
const loadingLeft = keys([[0, 0], [4, 0], [5.5, 1], [6.3, 1], [7.8, 0]], duration);
const depth = time => loadingRight(time) + loadingLeft(time);
const sideDepth = (side, time) => side === 'left' ? loadingRight(time) : loadingLeft(time);
const stance = 0.470;
const turnOut = 24;
const hipPitch = time => lerp(14, 28, depth(time));
const topY = 0.850;
const bottomY = 0.506;
const topZ = -0.075;
const bottomZ = -0.118;
const heel = { y: -0.0824, z: -0.0456 };
const footPitch = (side, time) => -48 * sideDepth(side, time);
const leftHip = REST.hip('left').map((n, i) => n - REST.pelvis[i]);

function footPoint(side, time) {
  const pitch = footPitch(side, time) * DEG;
  const heading = sg(side) * turnOut * DEG;
  const shift = heel.z - (heel.y * Math.sin(pitch) + heel.z * Math.cos(pitch));
  return [sg(side) * stance + shift * Math.sin(heading), shift * Math.cos(heading)];
}

function ankleHeight(side, time) {
  const pitch = footPitch(side, time) * DEG;
  return -(heel.y * Math.cos(pitch) - heel.z * Math.sin(pitch)) + 0.00162;
}

const hipStart = rot(leftHip, [1, 0, 0], hipPitch(0));
const neutralReach2 = (stance - hipStart[0]) ** 2 + (ankleHeight('left', 0) - topY - hipStart[1]) ** 2
  + (topZ + hipStart[2]) ** 2;
const longLegReach2 = TH ** 2 + SH ** 2 - 2 * TH * SH * Math.cos(174.5 * DEG);

function pelvis(time) {
  const p = depth(time);
  const y = lerp(topY, bottomY, p);
  const z = lerp(topZ, bottomZ, p);
  if (p === 0) return [0, y, z];
  const side = loadingRight(time) > 0 ? 'left' : 'right';
  const [footX, footZ] = footPoint(side, time);
  const offset = rot(leftHip, [1, 0, 0], hipPitch(time));
  const dY = ankleHeight(side, time) - y - offset[1];
  const dZ = footZ - z - offset[2];
  const lateral = Math.sqrt(lerp(neutralReach2, longLegReach2, p) - dY ** 2 - dZ ** 2);
  return [footX - sg(side) * (offset[0] + lateral), y, z];
}

const table = {
  type: 'chair', at: [0, 0, 0.555], yaw: 0, height: 0.810,
  width: 0.686, depth: 0.480, back: 0, colour: '#52483f', padColour: '#a4876d',
};
const hand = side => ({
  mode: 'free', frame: 'world', relax: 0,
  wrist: [sg(side) * 0.184, table.height + 0.030, 0.260],
  finger: [0, 0, 1], normal: [0, -1, 0],
  pole: [sg(side) * 0.715, 1.085, 0.455],
});
const foot = side => ({
  mode: 'floor', at: time => footPoint(side, time), heading: sg(side) * turnOut,
  pitch: time => footPitch(side, time),
  floor: time => 0.00022 * Math.sin(sideDepth(side, time) * Math.PI / 2),
  pole: time => [sg(side) * (stance + lerp(0.45, 0.205, sideDepth(side === 'left' ? 'right' : 'left', time))), 0.52, 0.60],
});

const feet = { left: foot('left'), right: foot('right') };
const move = build(duration, {
  pelvis,
  hips: { up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], hipPitch]] },
  chest: {
    body: [[[0, 0, 1], time => 19 * (loadingLeft(time) - loadingRight(time))]],
    waist: [[[1, 0, 0], time => -3 * depth(time)]],
  },
  hands: { left: hand('left'), right: hand('right') },
  feet,
}, { depth, loadingRight, loadingLeft });

// Sample the heel coordinates and toe pitch at identical times without
// independent rounding so the lifted sole rotates about one fixed point.
for (const [name, delta] of Object.entries(move.deltas)) {
  for (const side of ['left', 'right']) {
    const change = delta.feet?.[side];
    if (!change || (!change.at && !change.pitch && !change.floor)) continue;
    const axis = change.at?.indexOf(1);
    move.tracks[name] = move.tracks[name].map((_, frame) => {
      const time = frame / 30;
      const value = change.at ? feet[side].at(time)[axis]
        : change.pitch ? feet[side].pitch(time) : feet[side].floor(time);
      return [time, value, 'linear'];
    });
  }
}

const fit = ['head', 'pelvis', 'leftPalm', 'rightPalm', 'leftToe', 'rightToe', 'leftKnee', 'rightKnee'];
export default {
  id: 'h-table-assisted-cossack-squat',
  name: '扶桌哥萨克蹲',
  nameEn: 'Table-Assisted Cossack Squat',
  sourceBatch: 'fitness-r14-r14j', fps: 30, size: 1080, alignClavicles: false, breath: 0,
  v5: { segmentedSpine: true, segmentedSpineAnchor: 'chest' },
  timeline: { duration, tracks: move.tracks },
  pose: { base: move.base, deltas: move.deltas },
  props: [table],
  highlight: { groups: ['adductors', 'quadriceps', 'glute-max'], side: 'both', pulseTrack: 'depth', pulseBase: 0.30 },
  camera: { dir: [-1, 0.28, 0.47], fit, pad: 0.17, fitTimeline: true, at: 1.9 },
  frame: { mode: 'fit', width: 910, height: 840, cx: 516, cy: 516 },
  stillAt: 1.9, keyFrames: [0, 1.9, 4, 5.9],
  qa: {
    pins: [{ c: 'handL', when: 'always' }, { c: 'handR', when: 'always' },
      { c: 'footL', when: 'params.loadingRight<0.001' }, { c: 'footR', when: 'params.loadingLeft<0.001' }],
    straight: [{ j: 'knee.left', min: 168, when: 'params.loadingRight>0.02' },
      { j: 'knee.right', min: 168, when: 'params.loadingLeft>0.02' }],
    allowContact: ['palmL|table', 'palmR|table', 'footL|floor', 'footR|floor'],
  },
};
