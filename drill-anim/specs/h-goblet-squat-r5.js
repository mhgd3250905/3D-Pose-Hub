// Keep the published lfx3 kettlebell grip and timing. Recalculate the
// pelvis from the knee angle so the two feet can stay fixed throughout.
import source from './h-goblet-squat-lfx3.js';
import { REST, TH, SH, sg, add, sub, mul, nrm, cross, rotV, reach } from './_fb4a-body.mjs';

const spec = structuredClone(source);
const { base, deltas } = spec.pose, tracks = spec.timeline.tracks;
const X = [1, 0, 0], Y = [0, 1, 0], Z = [0, 0, 1], rad = Math.PI / 180;
const hipX = REST.hip('left')[0], width = .175, back = .18;
const ankle = [width, .084171, 0], dx = width - hipX;
// At depth the hip and knee project onto the forward axis of the shoe.
// With the thigh five degrees above level, solve the shin and hip heights.
const yaw = Math.atan2(dx, back) / rad;
const forward = rotV(Z, Y, yaw), lateral = rotV(X, Y, yaw);
const slope = 5 * rad, reachZ = TH * Math.cos(slope) - Math.hypot(dx, back);
const rise = Math.sqrt(SH ** 2 - reachZ ** 2);
const lowKnee = add(ankle, add(mul(forward, reachZ), mul(Y, rise)));
const lowHeight = rise + TH * Math.sin(slope);
const bottom = Math.acos((TH ** 2 + SH ** 2 - dx ** 2 - back ** 2 - lowHeight ** 2) / (2 * TH * SH)) / rad;
const top = 171;
const poses = tracks.down.map(([, u], i) => {
  const length = reach(TH, SH, top + (bottom - top) * u);
  const z = .005 - (.005 + back) * u;
  const hip = [hipX, ankle[1] + Math.sqrt(length ** 2 - dx ** 2 - z ** 2), z];
  const offset = rotV(sub(REST.hip('left'), REST.pelvis), X, tracks.k3[i][1]);
  const pelvis = sub(hip, offset);
  const axis = nrm(sub(ankle, hip));
  const center = add(hip, mul(axis, (TH ** 2 - SH ** 2 + length ** 2) / (2 * length)));
  const alongFoot = nrm(cross(axis, lateral)), guide = nrm(sub(lowKnee, center));
  const pole = add(hip, add(mul(alongFoot, 1 - u), mul(guide, u)));
  // lfx3 encodes pelvis Y as k1 + kn1y, Z as k2. Translate both world
  // wrist targets and elbow poles with the new pelvis, keeping the same
  // hand positions relative to the chest and the original finger tracks.
  return { pole, dy: pelvis[1] - tracks.k1[i][1] - tracks.kn1y[i][1], dz: pelvis[2] - tracks.k2[i][1] };
});
const channel = (name, value, delta) => {
  tracks[name] = tracks.down.map(([t], i) => [t, value(poses[i]), 'linear']);
  deltas[name] = delta;
};
for (const [key, unit] of [['dy', [{}, 1]], ['dz', [{}, {}, 1]]]) {
  const shift = { wrist: unit, pole: unit };
  channel(key, pose => pose[key], { pelvis: unit, hands: { left: shift, right: shift } });
}
for (const side of ['left', 'right']) {
  const g = sg(side);
  base.feet[side] = { mode: 'floor', at: [g * width, 0], heading: g * yaw, pitch: 0, lift: .00015, pole: [0, 0, 0] };
  for (let i = 0; i < 3; i++) {
    const unit = [{}, {}, {}];
    unit[i] = 1;
    channel(side + 'Pole' + i, ({ pole }) => i ? pole[i] : g * pole[i], { feet: { [side]: { pole: unit } } });
  }
  // With bend-plane alignment, arm rolls are relative to the elbow plane.
  // Rebalance the roll without changing either hand's world orientation.
  base.hands[side].upperArmTwist = -24 * g;
  base.hands[side].elbowTwist = 10 * g;
}
export default {
  ...spec, id: 'h-goblet-squat-r5', revisionOf: source.id, name: '壶铃高脚杯深蹲',
  alignBendPlanes: true, breath: 0, reviewed: false, releaseEligible: false,
};
