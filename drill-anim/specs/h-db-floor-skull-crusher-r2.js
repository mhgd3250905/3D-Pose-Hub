// Keep the original equipment, framing, and six-second elbow-extension cycle.
import original from './h-db-floor-skull-crusher.js';
import supported from './h-db-floor-fly-lfx1.js';
import { build, sg, REST, UA, FA } from './_home-armfix-r1.mjs';
import { DEG } from '../lib/ss-geo.mjs';
import { ez, add, sub, mul, nrm, dot, cross } from './_fb4a-body.mjs';
import { gripPose, G } from '../lib/grip.mjs';

const duration = original.timeline.duration;
function phase(t) {
  if (t < .30) return 0;
  if (t < 2.20) return ez((t - .30) / 1.90);
  if (t < 2.85) return 1;
  if (t < 4.75) return 1 - ez((t - 2.85) / 1.90);
  return 0;
}

function hand(side) {
  // Cancel the 3.34° tilt of the supported supine position.
  const chestTilt = -3.339396313 * DEG;
  const upper = [0, Math.sin(chestTilt), Math.cos(chestTilt)];
  const spread = 18 * DEG;
  const reach = [sg(side) * Math.sin(spread), Math.cos(chestTilt) * Math.cos(spread),
    -Math.sin(chestTilt) * Math.cos(spread)];
  const elbow = add(REST.shoulder(side), mul(upper, UA));

  // Orient the closed hand by the rig's forearm axis and palmar plane.
  const bindFore = nrm([sg(side) * .2271506, -.0123047, .0160119]);
  const bindPalm = nrm(sub([0, -1, 0], mul(bindFore, -bindFore[1])));
  const bindThumb = cross(bindFore, bindPalm);
  const inward = [-sg(side), 0, 0];
  const grasp = G[side];
  const flex = t => (6 + 119 * phase(t)) * DEG;
  const pose = t => {
    const angle = flex(t);
    const fore = add(mul(upper, Math.cos(angle)), mul(reach, Math.sin(angle)));
    const palm = nrm(sub(inward, mul(fore, dot(inward, fore))));
    const thumb = cross(fore, palm);
    const orient = v => add(add(mul(fore, dot(v, bindFore)),
      mul(palm, dot(v, bindPalm))), mul(thumb, dot(v, bindThumb)));
    return {
      ...gripPose(side, elbow, orient(grasp.a), mul(orient(grasp.pal), -1)),
      wrist: add(elbow, mul(fore, FA)),
    };
  };
  return {
    mode: 'free',
    frame: 'chest',
    relax: 0,
    poleUp: elbow,
    wrist: t => pose(t).wrist,
    finger: t => pose(t).finger,
    normal: t => pose(t).normal,
    elbowTwist: t => sg(side) * (Math.atan2(Math.cos(flex(t)) * Math.sin(spread),
      Math.cos(spread)) / DEG - 6.9),
  };
}

const pose = build(duration, {
  ...original.pose.base,
  pelvis: supported.pose.base.pelvis,
  hips: supported.pose.base.hips,
  chest: supported.pose.base.chest,
  hands: { left: hand('left'), right: hand('right') },
}, { press: t => 1 - phase(t) });

export default {
  ...original,
  id:'h-db-floor-skull-crusher-r2',revisionOf:original.id,
  alignBendPlanes: true,
  v5: { ...original.v5, segmentedSpine: true, segmentedSpineAnchor: 'chest' },
  timeline: { ...original.timeline, tracks: pose.tracks },
  pose: { base: pose.base, deltas: pose.deltas },
};
