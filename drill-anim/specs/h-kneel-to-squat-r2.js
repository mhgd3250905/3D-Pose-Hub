// One outward-and-back cycle. Preserve the lead-foot convention and the
// 10-second timing. Drive the V6 forefoot separately so the shoe can bend
// under the ankle without putting the kneecap below the mat.
import original from './h-kneel-to-squat.js';
import { build, armWrist, armDir } from './_home-armfix-r1.mjs';
import { TH, SH, REST, sg, add, sub, mul, nrm, dot, cross, midJoint, ez, lerp, restToWorld } from './_fb4a-body.mjs';

const rad = Math.PI / 180;
const x = [1, 0, 0], z = [0, 0, 1];
const ankleY = p => .020 + .0640207653 * Math.cos(p * rad) + .1457756 * Math.sin(p * rad);
const kneeX = .081543, kneeY = .058;
const rear = -Math.sqrt(SH ** 2 - (ankleY(80) - kneeY) ** 2);

// The hip offsets are measured on armfix. Recover the axial roll from
// the plane of the two bones rather than aiming the kneecap at the camera.
function legRoll(hips, sign, H, K, F) {
  const a = nrm(sub(K, H)), b = nrm(sub(F, K));
  const normal = nrm(cross(a, b));
  const ref = restToWorld(hips, x);
  const turn = (axis, bind) => {
    const start = restToWorld(hips, nrm(bind));
    const swing = cross(start, axis);
    const side = add(add(ref, cross(swing, ref)),
      mul(cross(swing, cross(swing, ref)), 1 / (1 + dot(start, axis))));
    return Math.atan2(dot(cross(side, normal), axis), dot(side, normal)) / rad;
  };
  return [turn(a, [sign * .001029, -.999995, .002965]), turn(b, [sign * .002093, -.998097, -.061633])];
}

function sample(t) {
  const frame = 30 * Math.min(t, 10 - t);
  const phase = (start, end) => ez((frame - start) / (end - start));
  const a = phase(24, 73), b = phase(92, 124);
  const shift = phase(71, 102), sink = phase(112, 132);
  const lift = Math.sin(Math.PI * a);
  const tilt = 3 + 9 * lift + 2 * a + 28 * shift + 3 * sink, roll = -6 * lift;
  const hips = { up: [0, 1, 0], front: [0, 0, 1], rot: [[x, tilt], [z, roll]] };
  const hip = s => restToWorld(hips, sub(REST.hip(s), REST.pelvis));
  // Keep the left knee planted during the first step. Shift over the front
  // foot before swinging the back foot forward, then settle into the squat.
  const dx = .055 * lift, dz = .035 * a - .02 * lift;
  const kneel = sub([kneeX + dx, kneeY + Math.sqrt(TH ** 2 - dx ** 2 - dz ** 2), dz], hip('left'));
  const pelvis = lerp(lerp(kneel, [-.110, .63, .251], shift), [0, .450, .215], sink);
  function leg(side) {
    const front = side === 'right', sign = sg(side), u = front ? a : b;
    const H = add(pelvis, hip(side)), arc = Math.sin(Math.PI * u);
    const pitch = 80 * (1 - u) + 12 * arc;
    const ankle = [sign * (lerp(kneeX, .165, u) + .035 * arc),
      ankleY(pitch) + .060 * arc, lerp(rear, .355, u)];
    const d = sub(ankle, H);
    const guide = nrm(add(nrm([0, d[2], -d[1]]), [sign * (.08 + .14 * u + .13 * sink), 0, 0]));
    const planted = sub([sign * kneeX, kneeY, 0], H);
    const pole = add(H, mul(lerp(planted, mul(guide, .35), front ? ez(a / .15) : ez(shift / .3)), 3));
    const K = midJoint(H, ankle, TH, SH, pole);
    const [thighTwist, kneeTwist] = legRoll(hips, sign, H, K, ankle);
    return { ankle, pitch, heading: 18 * u * sign, pole, thighTwist, kneeTwist, hinge: 10 * arc - pitch };
  }
  return { pelvis, tilt, roll, shift, arm: 62 + tilt + 10 * a + 14 * sink, left: leg('left'), right: leg('right') };
}
const cycle = Array.from({ length: 300 }, (_, i) => sample(i / 30));
const at = t => cycle[Math.round(t * 30) % 300];
const foot = s => ({
  mode: 'free', frame: 'world', ankle: t => at(t)[s].ankle,
  rot: [[x, t => at(t)[s].pitch], [[0,1,0], t => at(t)[s].heading]],
  pole: t => at(t)[s].pole, thighTwist: t => at(t)[s].thighTwist, kneeTwist: t => at(t)[s].kneeTwist,
});
const hand = s => ({
  ...original.pose.base.hands[s],
  wrist: t => armWrist(s, at(t).arm, 4, .4855, .02),
  finger: t => armDir(s, at(t).arm, 4),
  upperArmTwist: -sg(s) * 65, elbowTwist: -sg(s) * 65,
});
const controls = build(10, {
  pelvis: t => at(t).pelvis,
  hips: { up: [0,1,0], front: [0,0,1], rot: [[x, t => at(t).tilt], [z, t => at(t).roll]] },
  chest: { waist: [[x, t => -4 * at(t).shift], [z, t => -at(t).roll]] },
  hands: { left: hand('left'), right: hand('right') },
  feet: { left: foot('left'), right: foot('right') },
}, { phase: original.timeline.tracks.phase, tuckL: t => at(t).left.hinge, tuckR: t => at(t).right.hinge });
export default {
  ...original, id: 'h-kneel-to-squat-r2',
  timeline: { duration: 10, tracks: controls.tracks },
  pose: { base: controls.base, deltas: controls.deltas },
  v6: { forefoot: { left: 'tuckL', right: 'tuckR' } },
};
