import original from './h-band-face-pull-lfx1.js';
import { build, UA, FA, DEG, sg, REST, add, mul, sub, norm } from './_home-armfix-r1.mjs';
import { dot, cross } from './_fb3h-body.mjs';

const s = structuredClone(original);
s.id = 'h-band-face-pull-r4';
s.revisionOf = original.id;
const { pull, kn1y } = s.timeline.tracks;
const progress = t => pull[Math.round(t * 30) % pull.length][1];
const body = s.pose.base;
body.pelvis[1] += kn1y[0][1];
// Lift both tie points with the post to eye level.
for (const prop of s.props) {
  if (prop.type === 'bandPost') prop.at[1] += .16;
  if (prop.type === 'band') for (const end of [prop.from, prop.to])
    if (Array.isArray(end)) end[1] += .16;
}
for (const side of ['left', 'right']) {
  const g = sg(side);
  const arm = t => {
    const p = progress(t);
    const S = add(body.pelvis, sub(REST.shoulder(side), REST.pelvis));
    // Open the elbows while drawing the fists in to either side of the face.
    const dir = (az, up) => [g*Math.sin(az*DEG)*Math.cos(up*DEG), Math.sin(up*DEG), Math.cos(az*DEG)*Math.cos(up*DEG)];
    const U = dir(10 + 81*p, 9 - 6*p), F = dir(-6 - 32*p, 11 + 24*p);
    const E = add(S, mul(U, UA)), palm = [-g, 0, 0];
    const wrist = add(E, mul(F, FA));
    // V5 hand rest vectors in the grip frame.
    const x = mul(F, g), y = norm(sub(mul(F, dot(F,palm)), palm)), z = cross(x,y);
    const R = (a,b,c) => add(add(mul(x,a*g),mul(y,b)),mul(z,c));
    return { wrist, poleUp: E, finger: R(.98253144,.05483374,.17783482), normal: R(.06068526,-.99777448,-.02762938) };
  };
  body.hands[side] = { mode: 'free', frame: 'world', relax: 0, upperArmTwist: -30*g, elbowTwist: -65*g,
    wrist: t => arm(t).wrist, poleUp: t => arm(t).poleUp,
    finger: t => arm(t).finger, normal: t => arm(t).normal };
}
const { base, deltas, tracks } = build(s.timeline.duration, body, { pull });
s.pose = { base, deltas };
s.timeline.tracks = tracks;
export default s;
