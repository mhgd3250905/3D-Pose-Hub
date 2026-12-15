// Alternate heel digs. Keep the original chair, right-first sequence and
// 0.9 s heel holds. Fit the seat and the reach to the measured R3 limbs.
import old from './h-chair-seated-heel-dig.js';
import { build, armDir, armWrist, sg, DEG } from './_home-armfix-r1.mjs';
import { TH, SH, bodyX, reach, win } from './_fb4a-body.mjs';

const x = [1, 0, 0], y = [0, 1, 0];
const pelvis = [0, .5417, .072];
const hips = { up: y, front: [0, 0, 1], rot: [[x, -10]] };
const chest = { waist: [[x, 10]] };
const body = bodyX(pelvis, hips, chest.waist);
const hand = s => ({
  ...old.pose.base.hands[s], wrist: armWrist(s, 5, 11, .482),
  finger: armDir(s, 5, 7), relax: 1,
});

function foot(s) {
  const [hx, hy, hz] = body.hip(s);
  const heading = sg(s) * 3, dx = Math.sin(heading * DEG), dz = Math.cos(heading * DEG);
  // Flat sole first, then heel only. The lifted forefoot stays aligned
  // with the lower leg instead of pointing away as the knee straightens.
  const flat = .08415, heel = .0818;
  const near = Math.sqrt(TH ** 2 - (hy - flat - SH) ** 2);
  const far = Math.sqrt(reach(TH, SH, 174) ** 2 - (hy - heel) ** 2);
  function phase(t) {
    const frame = t * 30 - (s === 'right' ? 0 : 120);
    return Math.max(0, Math.min(48, frame, 123 - frame));
  }
  const extend = t => win(phase(t), 16, 39);
  return {
    mode: 'free', frame: 'world', pole: [hx + .6 * dx, hy + .3, hz + .6 * dz],
    ankle(t) {
      const f = phase(t), d = near + (far - near) * extend(t);
      // Lift before advancing. Finish the swing above the target and
      // leave the last nine frames for a vertical landing.
      const level = flat + .035 * win(f, 12, 21) + (heel - flat - .035) * win(f, 36, 48);
      return [hx + dx * d, level, hz + dz * d];
    },
    rot: [[x, t => -60 * extend(t)], [y, heading]],
  };
}

const g = build(8, {
  ...old.pose.base, pelvis, hips, chest, hands: { left: hand('left'), right: hand('right') },
  feet: { left: foot('left'), right: foot('right') },
}, { dig: old.timeline.tracks.dig });
export default {
  ...old, id: 'h-chair-seated-heel-dig-r2', revisionOf: old.id, breath: 0,
  timeline: { duration: 8, tracks: g.tracks }, pose: { base: g.base, deltas: g.deltas },
  reviewed: false, releaseEligible: false,
};
