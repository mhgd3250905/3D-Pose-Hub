import original from './h-band-pull-apart-lfx2.js';
import { build, UA, FA, DEG, sg, REST, add, mul, sub, norm } from './_home-armfix-r1.mjs';
import { dot, cross } from './_fb3h-body.mjs';

const s = structuredClone(original);
s.id = 'h-band-pull-apart-r4';
s.revisionOf = original.id;
const { pull, kn1y } = s.timeline.tracks;
const progress = t => pull[Math.round(t * 30) % pull.length][1];
const body = s.pose.base;
body.pelvis[1] += kn1y[0][1];
const shift = t => [0, -.004 * progress(t), -.012 * progress(t)];
body.shoulders.shift = shift;
for (const side of ['left', 'right']) {
  const g = sg(side);
  const arm = t => {
    const p = progress(t);
    const S = add(body.pelvis, sub(REST.shoulder(side), REST.pelvis));
    // Sweep both arms horizontally, retaining ten degrees of elbow flexion.
    const dir = az => [g*Math.sin(az*DEG), 0, Math.cos(az*DEG)];
    const U = dir(17 + 63*p), F = dir(7 + 63*p);
    const E = add(add(S, shift(t)), mul(U, UA)), palm = [0, -1, 0];
    const wrist = add(E, mul(F, FA));
    // V5 hand rest vectors in the grip frame.
    const x = mul(F, g), y = norm(sub(mul(F, dot(F,palm)), palm)), z = cross(x,y);
    const R = (a,b,c) => add(add(mul(x,a*g),mul(y,b)),mul(z,c));
    return { wrist, poleUp: E, finger: R(.98253144,.05483374,.17783482), normal: R(.06068526,-.99777448,-.02762938) };
  };
  body.hands[side] = { mode: 'free', frame: 'world', relax: 0, upperArmTwist: -14*g,
    wrist: t => arm(t).wrist, poleUp: t => arm(t).poleUp,
    finger: t => arm(t).finger, normal: t => arm(t).normal };
}
const { base, deltas, tracks } = build(s.timeline.duration, body, { pull });
s.pose = { base, deltas };
s.timeline.tracks = tracks;
export default s;
