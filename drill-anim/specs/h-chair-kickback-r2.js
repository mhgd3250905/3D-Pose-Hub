// Touch down alongside the support shoe, then extend the hip without
// changing the stance leg, the torso incline or the two kick intervals.
import original from './h-chair-kickback-gc1-kn1.js';
import { build, DEG } from './_home-armfix-r1.mjs';
import { bodyX, TH, SH, reach } from './_fb4a-body.mjs';

const base = original.pose.base, tracks = original.timeline.tracks;
const pelvis = [...base.pelvis];
pelvis[1] += tracks.kn1y[0][1];
const hip = bodyX(pelvis,base.hips).hip('right');
const start = .084021, back = original.props[0];
const home = Math.acos((hip[1] - start) / (TH + SH));
const cycle = tracks.kick.map(([,u]) => {
  // A small knee bend at touchdown increases gradually during extension.
  const len = reach(TH, SH, 180 - 2 * home / DEG - (25.74 - 2 * home / DEG) * u);
  const angle = 38.62 * u * DEG;
  return [hip[0], hip[1] - len * Math.cos(angle), hip[2] - len * Math.sin(angle)];
});
const at = t => Math.round(t * 30) % cycle.length;
const post = sign => ({
  mode: 'free', frame: 'world', relax: 0,
  palmAt: [sign * (back.width / 2 - .027), back.height + .42 + .00335, back.at[2] - back.depth / 2 + .03],
  finger: [0,-.15,1], normal: [0,-1,.1], poleUp: [sign * .7,.4,-.6],
});
const p = build(8, {
  ...base, pelvis, hands: {left: post(1), right: post(-1)},
  feet: {
    left: base.feet.left,
    right: { mode: 'free', frame: 'world', ankle: t => cycle[at(t)],
      rot: [[[1,0,0], t => 25 * tracks.kick[at(t)][1] ** 2]], pole: [hip[0],.5,1] },
  },
}, {kick:tracks.kick});
export default {
  ...original, id: 'h-chair-kickback-r2', revisionOf: original.id, fps: 30,
  pose: {base:p.base, deltas:p.deltas}, timeline: {duration:8, tracks:p.tracks},
  reviewed:false, releaseEligible:false,
};
