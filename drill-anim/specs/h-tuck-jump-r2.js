// Three two-second demonstrations. The palms move over the raised knees
// and open away again, keeping both knees free for a soft landing.
import source from './h-tuck-jump.js';
import { build } from '../lib/home-anim.mjs';
import { REST, TH, SH, UA, FA, sg, add, sub, mul, len, nrm, dot, cross, lerp, win, bodyX, rotV, reach, midJoint, slerpV } from './_fb3h-body.mjs';

const x = [1, 0, 0], up = [0, 1, 0], front = [0, 0, 1], rad = Math.PI / 180;
const hipX = REST.hip('left')[0], yaw = 6;
const dip = 18, take = 26, peak = 34, land = 42, absorb = 50;
const tuck = i => win(i, take, peak) - win(i, peak, land);
const bend = i => win(i, 5, dip) - win(i, dip, take) + win(i, land, absorb) - win(i, absorb, 58);

// Roll about the V6 forefoot. The toes flatten while loaded and the
// bend releases after departure, then returns before touchdown.
function foot(i) {
  const pitch = i < take ? 25 * (Math.max(i - take + 5, 0) / 5) ** 5 :
    i > land ? 25 * (Math.max(land + 5 - i, 0) / 5) ** 5 : lerp(25, 14, tuck(i));
  const angle = pitch * rad;
  const pad = .02014 + .00048 * Math.sin(Math.PI * pitch / 62);
  const dz = .1457756 * (1 - Math.cos(angle)) + .0640208 * Math.sin(angle);
  const y = pad + .1457756 * Math.sin(angle) + .0640208 * Math.cos(angle);
  const ankle = add([.1, y, 0], mul(rotV(front, up, yaw), dz));
  const toe = -pitch * (1 - win(i, take, take + 4) + win(i, land - 4, land));
  return { ankle, pitch, toe };
}

const hipZ = i => -.014 - .12 * bend(i);
function groundHeight(i, knee) {
  const { ankle: A } = foot(i);
  return A[1] + Math.sqrt(reach(TH, SH, knee) ** 2 - (A[0] - hipX) ** 2 - (A[2] - hipZ(i)) ** 2);
}
const y0 = groundHeight(take, 145), time = (land - take) / 30;
function height(i) {
  if (i <= dip) return groundHeight(i, lerp(171, 103, bend(i)));
  if (i < take) return groundHeight(i, lerp(103, 145, ((i - dip) / (take - dip)) ** 3));
  if (i <= land) {
    // Follow a ballistic arc, allowing the hips to sit lower relative
    // to the centre of mass as both legs rise in front of the body.
    const t = (i - take) / 30;
    return y0 + 4.905 * t * (time - t) - .074 * tuck(i);
  }
  if (i < absorb) return groundHeight(i, lerp(101, 145, ((absorb - i) / (absorb - land)) ** 3));
  return groundHeight(i, lerp(171, 101, bend(i)));
}

function groundKnee(H, A) {
  const span = sub(A, H), L = len(span), axis = nrm(span);
  const d = (TH * TH - SH * SH + L * L) / (2 * L);
  const edge = rotV(x, up, yaw), radius = Math.sqrt(TH * TH - d * d);
  const across = nrm(sub(edge, mul(axis, dot(edge, axis))));
  const c = Math.min(.16, Math.max(-.16, dot(edge, axis) * (L - d) / (radius * dot(edge, across))));
  const guide = add(mul(across, c), mul(cross(axis, across), Math.sqrt(1 - c * c)));
  return add(add(H, mul(axis, d)), mul(guide, radius));
}

// The two feet leave and return to the same spot with matching pitch
// and knee flexion. Interpolate directions to preserve segment lengths.
const departure = [hipX, y0, hipZ(take)], launch = foot(take).ankle;
const start = groundKnee(departure, launch);
const thigh = 107 * rad, shin = (107 + 64 - 180) * rad;
const thighDir = nrm([.063 / Math.sqrt(TH * TH - .063 ** 2), -Math.cos(thigh), Math.sin(thigh)]);
const shinDir = nrm([-.05, -Math.cos(shin), Math.sin(shin)]);

function sample(i) {
  const w = tuck(i), d = bend(i), tilt = 4 + 21 * d + w;
  const hip = [hipX, height(i), hipZ(i) - .070 * w];
  const pelvis = sub(hip, rotV(sub(REST.hip('left'), REST.pelvis), x, tilt));
  const shoulder = bodyX(pelvis, { up, front, rot: [[x, tilt]] }).shoulder('left');
  const f = foot(i);
  let ankle = f.ankle, knee;
  if (i > take && i < land) {
    knee = add(hip, mul(slerpV(sub(start, departure), thighDir, w), TH));
    ankle = add(knee, mul(slerpV(sub(launch, start), shinDir, w), SH));
  } else knee = groundKnee(hip, ankle);

  // Spread the forward swing over the drive and early flight. During
  // the tuck the elbows soften, with both palms just above the knees.
  const sweep = 6 - 40 * win(i, 5, dip) + 108 * win(i, dip, take + 3)
    - 25 * win(i, peak + 4, land + 2) - 43 * win(i, land + 2, 58);
  const angle = sweep * rad, roll = lerp(60, 40, w) * rad;
  const swing = add(shoulder, mul(nrm([lerp(.14, .25, d), -Math.cos(angle), Math.sin(angle)]), reach(UA, FA, 166)));
  const wrist = lerp(swing, [.16, hip[1] + .215, hip[2] + .311], w);
  wrist[1] -= .15 * w * (1 - w);
  const pole = add(shoulder, [Math.cos(roll), -Math.sin(angle) * Math.sin(roll), -Math.cos(angle) * Math.sin(roll)]);
  const elbow = midJoint(shoulder, wrist, UA, FA, pole);
  const finger = nrm(lerp(nrm(sub(wrist, elbow)), [-.26, -.24, .935], w));
  const alpha = 90 * w * rad;
  const normal = [-Math.cos(alpha), -Math.sin(alpha) * Math.sin(angle), -Math.sin(alpha) * Math.cos(angle)];
  return { tilt, pelvis, ankle, knee, pitch: f.pitch, toe: f.toe, wrist, pole, finger, normal, w };
}

const cycle = Array.from({ length: 60 }, (_, i) => sample(i));
const at = t => cycle[Math.round(t * 30) % cycle.length];
const hands = {}, feet = {};
for (const side of ['left', 'right']) {
  const sign = sg(side);
  const mirror = key => t => {
    const [dx, dy, dz] = at(t)[key];
    return [sign * dx, dy, dz];
  };
  feet[side] = {
    mode: 'free', frame: 'world', ankle: mirror('ankle'), pole: mirror('knee'),
    rot: [[x, t => at(t).pitch], [up, sign * yaw]],
  };
  hands[side] = {
    mode: 'free', frame: 'world', relax: 0,
    wrist: mirror('wrist'), pole: mirror('pole'), finger: mirror('finger'), normal: mirror('normal'),
  };
}
const { duration } = source.timeline;
const motion = build(duration, {
  pelvis: t => at(t).pelvis, hips: { up, front, rot: [[x, t => at(t).tilt]] },
  chest: { waist: [] }, hands, feet, constraints: [], solve: { vars: [], reg: {} },
}, { jump: t => at(t).w, hinge: t => at(t).toe });

export default {
  ...source, id: 'h-tuck-jump-r2', revisionOf: source.id,
  alignBendPlanes: true, breath: 0,
  timeline: { duration, tracks: motion.tracks },
  pose: { base: motion.base, deltas: motion.deltas },
  v6: { forefoot: { left: 'hinge', right: 'hinge' } },
  stillAt: peak / 30, keyFrames: [.2, .6, peak / 30, land / 30, absorb / 30],
  camera: { ...source.camera, at: peak / 30 },
};
