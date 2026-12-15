// Slow mountain climber, V6 forefoot contact. Preserve the r8 cadence and shot.
import old from './h-mountain-climber-r8.js';
import { build, keys, DEG, sg } from './_home-armfix-r1.mjs';
import { add, sub, mul, nrm, TH, SH, bodyX, reach, midJoint, cross, dot } from './_fb4a-body.mjs';

const duration = 8, angle = 12.6, pitch = 64, ankleY = .17934, shoulderY = .5132;
const hips = { up: [-1, 0, 0], front: [0, -1, 0], rot: [[[0, 0, 1], -angle]] };
const center = bodyX([0, 0, 0], hips).shoulder('left');
const pelvis = [-center[0], shoulderY - center[1], 0], body = bodyX(pelvis, hips);
const drive = keys([[0, 0], [.3, 0], [1.6, 1], [2.2, 1], [3.5, 0]], 4);
const uR = t => t < 4 ? drive(t) : 0, uL = t => t < 4 ? 0 : drive(t - 4);

// Match the knee plane after the rig's shortest swing from the pelvis frame.
const axis = [Math.cos(angle * DEG), -Math.sin(angle * DEG), 0];
function twist(v, normal) {
  const lateral = sub([0, 0, 1], mul(add(axis, v), v[2] / (1 + dot(axis, v))));
  return Math.atan2(dot(cross(lateral, normal), v), dot(lateral, normal)) / DEG;
}

function leg(side, progress) {
  const sign = sg(side), hip = body.hip(side);
  const dy = ankleY - hip[1], dz = sign * .10 - hip[2];
  const start = [hip[0] + Math.sqrt(reach(TH, SH, 174) ** 2 - dy ** 2 - dz ** 2), ankleY, sign * .10];
  const pole = midJoint(hip, start, TH, SH, [hip[0], -.8, hip[2]]);
  const initK = Math.atan2(hip[1] - pole[1], pole[0] - hip[0]) / DEG;
  const initS = Math.atan2(start[1] - pole[1], start[0] - pole[0]) / DEG;
  function point(t) {
    // A shallow outward arc at the lowest part of the stride clears the patella.
    // The torso and load-bearing side stay fixed throughout the exchange.
    const a = progress(t), h = initK + (119 - initK) * a;
    const arc = Math.exp(-.5 * ((h - 87) / 27) ** 2) * (1 - Math.exp(-a * 12));
    const z = pole[2] + sign * (.196 * arc + .033 * a) - hip[2];
    const d = Math.sqrt(TH ** 2 - z ** 2);
    const knee = add(hip, [d * Math.cos(h * DEG), -d * Math.sin(h * DEG), z]);
    const b = initS + (26 - initS) * Math.sin(.5 * Math.PI * Math.min(1, a / .375)) - 5 * a;
    const offset = start[2] - pole[2] - sign * (.11 * arc + .027 * a);
    const sh = Math.sqrt(SH ** 2 - offset ** 2);
    const ankle = add(knee, [sh * Math.cos(b * DEG), sh * Math.sin(b * DEG), offset]);
    const thigh = nrm(sub(knee, hip)), shin = nrm(sub(ankle, knee)), normal = nrm(cross(thigh, shin));
    // The forefoot starts flat and unfolds as the ankle lifts off the floor.
    const q = Math.min(1, a / .55), w = q * q * (3 - 2 * q);
    return {
      knee, ankle, shin, th: twist(thigh, normal), sh: twist(shin, normal),
      foot: pitch + b - initS + w * (1 + (h - initK) * .21), toe: -pitch * (1 - w),
    };
  }
  return {
    foot: {
      mode: 'free', frame: 'world', ankle: t => point(t).ankle, pole: t => point(t).knee,
      thighTwist: t => point(t).th, kneeTwist: t => point(t).sh,
      rot: [[[1, 0, 0], t => point(t).foot], [[0, 1, 0], -90], [t => point(t).shin, t => point(t).sh]],
    },
    toe: t => point(t).toe,
  };
}

const arm = sign => ({
  mode: 'free', frame: 'world', wrist: [0, .02975, .165 * sign],
  finger: [-1, 0, -sign * .12], normal: [0, -1, 0], pole: [.41, .22, sign * .28], relax: 0,
});
const r = leg('right', uR), l = leg('left', uL);
const g = build(duration, {
  pelvis, hips, hands: { left: arm(1), right: arm(-1) }, feet: { left: l.foot, right: r.foot },
  constraints: [], solve: { vars: [], reg: {} },
}, { uR, uL, drive, hingeL: l.toe, hingeR: r.toe });
const spec = {
  ...old, id: 'h-mountain-climber-r9', timeline: { duration, tracks: g.tracks },
  pose: { base: g.base, deltas: g.deltas }, v6: { forefoot: { left: 'hingeL', right: 'hingeR' } },
  qaStatus: 'candidate-pending-visual-review', reviewed: false, releaseEligible: false,
};
// The old airborne-foot adapter expects the r8 ankle targets. This pose drives both joints directly.
delete spec.actionCorrective;
delete spec.templateAdaptation;
export default spec;
