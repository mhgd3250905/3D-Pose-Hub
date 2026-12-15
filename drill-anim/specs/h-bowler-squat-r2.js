// Bowler squat. Keep the left sole planted as the right hand crosses the knee.
import old from './h-bowler-squat.js';
import { build, keys, DEG } from './_home-armfix-r1.mjs';
import { add, sub, mul, nrm, TH, SH, UA, FA, bodyX, reach, midJoint, cross, dot, restToWorld, lerp } from './_fb4a-body.mjs';

const squat = keys([[0, 0], [.25, 0], [2.15, 1], [2.95, 1], [5.45, 0]], 6);
const pelvis = t => lerp([.062, .946, .012], [.04, .617, -.161], squat(t));
const tilt = t => 8 * squat(t), hinge = t => 6 + 48 * squat(t);
const hips = t => ({ up: [0, 1, 0], front: [0, 0, 1], rot: [[[0, 0, 1], tilt(t)], [[1, 0, 0], hinge(t)]] });
const axis = t => restToWorld(hips(t), [0, 1, 0]);
const turn = t => 48 * squat(t), sweep = t => 12 * squat(t);
const body = t => bodyX(pelvis(t), hips(t), [[axis(t), turn(t)], [[0, 1, 0], sweep(t)]]);

// Rotate each segment around its own long axis to align both sides of the knee hinge.
function twist(base, lateral, bone, normal) {
  const x = sub(lateral, mul(add(base, bone), dot(bone, lateral) / (1 + dot(base, bone))));
  return Math.atan2(dot(cross(x, normal), bone), dot(x, normal)) / DEG;
}

function leg(side) {
  function point(t) {
    const u = squat(t), hip = body(t).hip(side);
    let ankle, knee;
    if (side === 'left') {
      ankle = [.085, .08435, 0];
      knee = midJoint(hip, ankle, TH, SH, [.303, .45, .85]);
    } else {
      // Fold the trailing leg behind the body before sweeping it across the planted foot.
      knee = add(hip, mul(nrm(lerp([-.13, -1, .08], [.25, -.86, -.49], u)), TH));
      ankle = add(knee, mul(nrm(lerp([0, -.378, -.89], [.645, .162, -.75], u)), SH));
    }
    const th = nrm(sub(knee, hip)), sh = nrm(sub(ankle, knee)), normal = nrm(cross(th, sh));
    const down = [0, -1, 0], lateral = [1, 0, 0];
    const base = restToWorld(hips(t), down), x = restToWorld(hips(t), lateral);
    return {
      ankle, knee, sh, thighTurn: twist(base, x, th, normal), shinTurn: twist(base, x, sh, normal),
      swingAxis: nrm(cross(down, sh)), swing: Math.acos(dot(down, sh)) / DEG,
      footTurn: twist(down, lateral, sh, normal),
    };
  }
  return {
    mode: 'free', frame: 'world', ankle: t => point(t).ankle, pole: t => point(t).knee,
    thighTwist: t => point(t).thighTurn, kneeTwist: t => point(t).shinTurn,
    rot: side === 'left' ? [[[0, 1, 0], 20]] : [
      [[1, 0, 0], t => -10 - 7 * squat(t)],
      [t => point(t).swingAxis, t => point(t).swing], [t => point(t).sh, t => point(t).footTurn],
    ],
  };
}

function arm(side) {
  const low = side === 'right';
  function point(t) {
    const u = squat(t), shoulder = body(t).shoulder(side);
    // Arc in front of the knee, then reach down just beyond the outside edge of the shoe.
    const dir = low ? [-.11 + .70 * u, -1, .21 - .23 * u + .44 * Math.sin(u * Math.PI)]
      : [.14 + .37 * u, -1 + 1.16 * u, .02 - 1.02 * u];
    const wrist = add(shoulder, mul(nrm(dir), reach(UA, FA, 161)));
    const pole = add(shoulder, low ? [-.3 + .3 * u, -.14, -.25 + 1.08 * u] : [.37, .05, -.32]);
    const elbow = midJoint(shoulder, wrist, UA, FA, pole);
    return { wrist, pole, finger: nrm(sub(wrist, elbow)) };
  }
  return {
    mode: 'free', frame: 'world', relax: 0,
    wrist: t => point(t).wrist, pole: t => point(t).pole, finger: t => point(t).finger,
    normal: low ? [.85, .15, -.32] : [-.9, -.2, -.28],
  };
}

const g = build(6, {
  pelvis, hips: { ...hips(0), rot: [[[0, 0, 1], tilt], [[1, 0, 0], hinge]] },
  chest: { waist: [[axis, turn], [[0, 1, 0], sweep]] },
  hands: { left: arm('left'), right: arm('right') }, feet: { left: leg('left'), right: leg('right') },
  constraints: [], solve: { vars: [], reg: {} },
}, { squat });
export default {
  ...old, id: 'h-bowler-squat-r2',
  timeline: { duration: 6, tracks: g.tracks }, pose: { base: g.base, deltas: g.deltas },
  reviewed: false, releaseEligible: false,
};
