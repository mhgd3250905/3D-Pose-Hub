// Prone frog heel lift. Two 3.5 s repetitions, V6 heel and forehead contacts.
import old from './h-prone-frog-heel-lift.js';
import { build, keys, DEG, sg } from './_home-armfix-r1.mjs';
import { add, sub, mul, nrm, TH, SH, bodyX, cross, dot } from './_fb4a-body.mjs';

const lift = keys([[0, 0], [.3, 0], [1.3, 1], [2.3, 1], [3.5, 0]], 3.5);
const tilt = 4.6, pelvis = [-.45, .12885, 0];
const hips = { up: [1, 0, 0], front: [0, -1, 0], rot: [[[0, 0, 1], tilt]] };
const body = bodyX(pelvis, hips);
const down = [-Math.cos(tilt * DEG), -Math.sin(tilt * DEG), 0];

// Signed turn about a posed bone, from the rig's shortest swing to the knee plane.
function twist(axis, lateral, bone, normal) {
  const x = sub(lateral, mul(add(axis, bone), dot(bone, lateral) / (1 + dot(axis, bone))));
  return Math.atan2(dot(cross(x, normal), bone), dot(x, normal)) / DEG;
}

function leg(side) {
  const sign = -sg(side), hip = body.hip(side);
  function point(t) {
    const p = lift(t), e = (-10.1 + 8.5 * p) * DEG, spread = 29 * DEG;
    const knee = add(hip, [
      -Math.cos(spread) * Math.cos(e) * TH, Math.sin(e) * TH,
      sign * Math.sin(spread) * Math.cos(e) * TH,
    ]);
    // Match the inside heel edges as the shins pivot. The toes stay clear.
    const dz = sign * (.08885 + .0018 * p) - knee[2], dx = -.13;
    const ankle = add(knee, [dx, Math.sqrt(SH ** 2 - dz ** 2 - dx ** 2), dz]);
    const thigh = nrm(sub(knee, hip)), shin = nrm(sub(ankle, knee)), normal = nrm(cross(thigh, shin));
    const base = [0, -1, 0];
    return {
      knee, ankle, shin,
      thighTurn: twist(down, [0, 0, -1], thigh, normal),
      shinTurn: twist(down, [0, 0, -1], shin, normal),
      swingAxis: nrm(cross(base, shin)), swing: Math.acos(dot(base, shin)) / DEG,
      turn: twist(base, [1, 0, 0], shin, normal),
    };
  }
  return {
    mode: 'free', frame: 'world', ankle: t => point(t).ankle, pole: t => point(t).knee,
    thighTwist: t => point(t).thighTurn, kneeTwist: t => point(t).shinTurn,
    // Plantarflex in the shin frame. Both toes point diagonally up and back.
    rot: [
      [[1, 0, 0], 48], [t => point(t).swingAxis, t => point(t).swing],
      [t => point(t).shin, t => point(t).turn], [[0, 1, 0], sign * 10.5],
    ],
  };
}

function arm(side, wristY, poleY) {
  const sign = -sg(side);
  return {
    mode: 'free', frame: 'world', wrist: [.205, wristY, sign * .07],
    finger: [.1045, 0, -sign * .9945], normal: [0, -1, 0], pole: [.15, poleY, sign * .3],
  };
}

const g = build(7, {
  pelvis, hips,
  hands: { left: arm('left', .030, .0564), right: arm('right', .068, .045) },
  feet: { left: leg('left'), right: leg('right') },
  constraints: [], solve: { vars: [], reg: {} },
}, { lift });
export default {
  ...old, id: 'h-prone-frog-heel-lift-r2',
  timeline: { duration: 7, tracks: g.tracks }, pose: { base: g.base, deltas: g.deltas },
  v5: { headFlexDeg: -26.7 }, reviewed: false, releaseEligible: false,
};
