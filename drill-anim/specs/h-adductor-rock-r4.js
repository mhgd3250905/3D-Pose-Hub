// Quadruped rock-back. Keep both palms, the left knee and forefoot,
// and the whole right shoe planted throughout the two original rocks.
import original from './h-adductor-rock-r2.js';
import { TH, SH, UA, FA, REST, DEG, add, sub, mul, norm, restToWorld, rot, build } from './_home-armfix-r1.mjs';

const x = [1, 0, 0], y = [0, 1, 0], z = [0, 0, 1];
const dot = (a, b) => a.reduce((sum, v, i) => sum + v * b[i], 0);
const cross = (a, b) => a.map((_, i) => a[(i + 1) % 3] * b[(i + 2) % 3] - a[(i + 2) % 3] * b[(i + 1) % 3]);
const rock = original.timeline.tracks.rock;
// The whole shoe stays level. Aim the toes diagonally forward toward the
// hands and the knee in the same quadrant to reduce lateral ankle flexion.
const heading = 128;
const lateral = rot(x, y, heading), toes = rot(z, y, heading);
const tuck = 73, arc = 22, knee = [-.51, .0565, -.081543];
const height = .0201 + .0640207653 * Math.cos(tuck * DEG) + .1457756 * Math.sin(tuck * DEG);
const left = [knee[0] - Math.sqrt(SH ** 2 - (height - knee[1]) ** 2), height, knee[2]];

// Align the planted shoe with the midpoint of the hip arc. Both ends
// then have the same reach, with a small margin below full extension.
const ankleY = .0841, dy = ankleY - knee[1], dx = -dy * Math.tan(arc * DEG / 2);
const span2 = TH ** 2 + SH ** 2 - 2 * TH * SH * Math.cos(176.2 * DEG);
const right = [knee[0] + dx, ankleY, .081543 + Math.sqrt(span2 - dx ** 2 - (TH - dy) ** 2)];
const hand = sign => ({
  mode: 'free', frame: 'world', wrist: [0, .0303, sign * .19],
  finger: x, normal: [0, -1, 0], pole: [-.3, .23, sign * .31], relax: 0,
});

// Roll each bone around its own length so that the knee hinge is normal
// to the plane through the hip, ankle and knee. Blend the projected toe and
// transverse shoe directions without forcing the thigh past the planted foot.
function rightLeg(hips, hip) {
  const d = sub(right, hip), length = Math.hypot(...d), axis = norm(d);
  const along = (TH ** 2 - SH ** 2 + length ** 2) / (2 * length);
  const aimed = norm(cross(toes, axis));
  const aligned = norm(sub(lateral, mul(axis, dot(axis, lateral))));
  const normal = norm(add(mul(aimed, .4), mul(aligned, .6)));
  const forward = cross(axis, normal);
  const middle = add(add(hip, mul(axis, along)), mul(forward, Math.sqrt(TH ** 2 - along ** 2)));
  const ref = restToWorld(hips, x);
  const turn = (dir, bind) => {
    const start = restToWorld(hips, norm(bind)), swing = cross(start, dir);
    const side = add(add(ref, cross(swing, ref)),
      mul(cross(swing, cross(swing, ref)), 1 / (1 + dot(start, dir))));
    return Math.atan2(dot(cross(side, normal), dir), dot(side, normal)) / DEG;
  };
  return {
    pole: add(hip, forward),
    thighTwist: turn(norm(sub(middle, hip)), [-.001029, -.999995, .002965]),
    kneeTwist: turn(norm(sub(right, middle)), [-.002093, -.998097, -.061633]),
  };
}

function sample(u) {
  const angle = arc * u * DEG;
  const hip = add(knee, [-TH * Math.sin(angle), TH * Math.cos(angle), 0]);
  const shoulder = sub(REST.shoulder('left'), REST.hip('left'));
  const offset = [shoulder[1], -shoulder[2], -shoulder[0]];
  // Use the current shoulder, wrist and hip offsets for the reach solve.
  const target = hand(-1).wrist;
  let lo = -10, hi = 12;
  for (let i = 0; i < 28; i++) {
    const m = (lo + hi) / 2;
    const reach = Math.hypot(...sub(add(hip, rot(offset, z, m)), target));
    if (reach > UA + FA - .00065) hi = m;
    else lo = m;
  }
  const pitch = (lo + hi) / 2;
  const hips = { up: x, front: [0, -1, 0], rot: [[z, pitch]] };
  const pelvis = sub(hip, restToWorld(hips, sub(REST.hip('left'), REST.pelvis)));
  return { pelvis, pitch, ...rightLeg(hips, [hip[0], hip[1], .081543]) };
}

const cycle = rock.map(([, amount]) => sample(amount));
const at = t => cycle[Math.round(t * 30) % cycle.length];
const controls = build(8, {
  pelvis: t => at(t).pelvis,
  hips: { up: x, front: [0, -1, 0], rot: [[z, t => at(t).pitch]] },
  chest: original.pose.base.chest,
  hands: { left: hand(-1), right: hand(1) },
  feet: {
    left: { mode: 'free', frame: 'world', ankle: left, pole: knee, rot: [[x, tuck], [y, 90]] },
    right: {
      mode: 'free', frame: 'world', ankle: right, pole: t => at(t).pole, rot: [[y, heading]],
      thighTwist: t => at(t).thighTwist, kneeTwist: t => at(t).kneeTwist,
    },
  },
}, { rock, tuckL: () => -tuck });

export default {
  ...original, id: 'h-adductor-rock-r4', fps: 30, breath: 0,
  v6: { forefoot: { left: 'tuckL' } },
  pose: { base: controls.base, deltas: controls.deltas },
  timeline: { duration: 8, tracks: controls.tracks },
  props: [{ type: 'mat', at: [-.4, 0, .275], size: [1.6, 1.2, .006] }],
};
