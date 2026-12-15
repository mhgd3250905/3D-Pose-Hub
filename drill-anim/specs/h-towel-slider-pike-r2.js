// Straight-arm plank to pike. The grounded forefeet slide with the towel.
// The shoulder and wrist stay stacked as the trunk rotates about the shoulder.
import original from './h-towel-slider-pike.js';
import { build, DEG, keys } from '../lib/home-anim.mjs';
import { bodyX, reach, TH, SH, UA, FA, sub, lerp } from './_fb4a-body.mjs';

const hips = tilt => ({ up: [-1, 0, 0], front: [0, -1, 0], rot: [[[0, 0, 1], tilt]] });
const rest = bodyX([0, 0, 0], hips(0));
const H = rest.hip('left'), S = rest.shoulder('left'), trunk = sub(H, S);
const angle = Math.atan2(trunk[1], trunk[0]) / DEG;
const span = Math.hypot(...trunk.slice(0, 2));
const az = .09, wy = .02975;
const sy = wy + reach(UA, FA, 175);
const leg = Math.sqrt(reach(TH, SH, 175) ** 2 - (az - H[2]) ** 2);
const [mat, towel] = original.props;
const top = towel.size[2];
const toe = [0, -.0640207653, .1457756];
// Compensate for a 0.4 mm change in the skinned toe pad as the heel lowers.
const ankleY = q => top + .02023 + .0004 * (56 - q / DEG) / 28
  + toe[2] * Math.sin(q) - toe[1] * Math.cos(q);
const plank = Math.asin((ankleY(56 * DEG) - sy) / (leg + span)) / DEG;
const lift = keys([[0, 0], [.5, 0], [2.5, 1], [3.5, 1], [5.5, 0]], 6);
function frame(t) {
  const u = lift(t), pitch = lerp(56, 28, u * u);
  const tilt = lerp(plank, 43, u) - angle;
  const pelvis = sub([0, sy, S[2]], bodyX([0, 0, 0], hips(tilt)).shoulder('left'));
  const [hx, hy] = bodyX(pelvis, hips(tilt)).hip('left');
  const ay = ankleY(pitch * DEG);
  const ax = hx + Math.sqrt(leg ** 2 - (hy - ay) ** 2);
  return { pelvis, tilt, pitch, ax, ay, hx };
}
const hand = sign => ({
  mode: 'free', frame: 'world', wrist: [0, wy, sign * S[2]],
  finger: [-1, sign === 1 ? 0 : -.009, 0], normal: [0, -1, 0], relax: 0,
  pole: [.32, .29, sign * .348], elbowTwist: sign * 50,
});
const foot = sign => ({
  mode: 'free', frame: 'world', ankle: t => [frame(t).ax, frame(t).ay, sign * az],
  rot: [[[1, 0, 0], t => frame(t).pitch], [[0, 1, 0], -90]],
  pole: t => [frame(t).hx - .1, -.35, sign * .086],
});
const motion = build(6, {
  pelvis: t => frame(t).pelvis, hips: hips(t => frame(t).tilt),
  hands: { left: hand(1), right: hand(-1) },
  feet: { left: foot(1), right: foot(-1) },
  constraints: [], solve: { vars: [], reg: {} },
}, { hipU: lift, hinge: t => -frame(t).pitch });

// Anchor to the toe joint in each foot's local coordinates. props.js puts
// the mat's top face at fixY, so its bottom is flush with the ground.
const follow = ['leftFoot', 'rightFoot'].map(bone => ({ bone, offset: toe }));
export default {
  ...original, id: 'h-towel-slider-pike-r2', revisionOf: original.id, alignBendPlanes: true,
  timeline: { duration: 6, tracks: motion.tracks }, pose: { base: motion.base, deltas: motion.deltas },
  v6: { forefoot: { left: 'hinge', right: 'hinge' } },
  props: [mat, { ...towel, follow, offset: [-.018, 0, 0], fixY: top }],
  reviewed: false, releaseEligible: false, userAccepted: false,
};
