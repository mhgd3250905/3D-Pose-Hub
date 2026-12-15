// V6 toe hinge: anchor the forefoot on the floor as the rear foot rotates.
// The v3 authoring shoe is one rigid piece. Its virtual toe is not the V6
// support point, so derive the ankle and pelvis from the actual hinge.
import original from './h-calf-raise-kn1.js';

const s = structuredClone(original);
s.id = 'h-calf-raise-v6r1';
const t = s.timeline.tracks;
const d = s.pose.deltas;
const rad = Math.PI / 180;
const leg = 0.8257415163; // hip-to-ankle distance at rest, including the original slight knee bend
const toeZ = 0.1457756, toeY = -0.0640207653, hingeHeight = 0.02;
t.ankleHeight = [];
t.ankleDepth = [];
t.hinge = [];
for (const [i, [time, pitch, easing]] of t.k6.entries()) {
  if (pitch !== t.k9[i][1] || pitch < 0 || pitch > 30.001) throw Error('Unexpected calf raise pitch');
  const p = pitch * rad, tilt = t.k3[i][1] * rad;
  // Millimetre-scale V6 sole deformation and toe-pad travel compensation.
  const y = hingeHeight - toeY * Math.cos(p) + toeZ * Math.sin(p) + 0.00065 * pitch / 30;
  const z = toeZ * (1 - Math.cos(p)) - toeY * Math.sin(p) + 0.00117 * pitch / 30;
  const hipY = -0.0475906 * Math.cos(tilt) + 0.0045322 * Math.sin(tilt);
  const hipZ = -0.0475906 * Math.sin(tilt) - 0.0045322 * Math.cos(tilt);
  const pelvis = y + Math.sqrt(leg ** 2 - (0.1 - 0.081543) ** 2 - (t.k2[i][1] + hipZ - z) ** 2) - hipY;
  t.kn1y[i][1] = +(pelvis - t.k1[i][1]).toFixed(8);
  t.ankleHeight.push([time, +y.toFixed(8), easing]);
  t.ankleDepth.push([time, +z.toFixed(8), easing]);
  t.hinge.push([time, -pitch, easing]);
}
for (const [side, sign, pitchKey] of [['left', 1, 'k6'], ['right', -1, 'k9']]) {
  const {poleLow} = s.pose.base.feet[side];
  s.pose.base.feet[side] = {mode:'free', frame:'world', ankle:[sign * 0.1, 0, 0], rot:[[[1,0,0],0]], poleLow};
  d[pitchKey] = {feet:{[side]:{rot:[[{},1]]}}};
}
for (const k of ['k4','k5','k7','k8']) { delete t[k]; delete d[k]; }
d.ankleHeight = {feet:{left:{ankle:[{},1]},right:{ankle:[{},1]}}};
d.ankleDepth = {feet:{left:{ankle:[{},{},1]},right:{ankle:[{},{},1]}}};
s.v6 = {forefoot:{left:'hinge',right:'hinge'}};
export default s;
