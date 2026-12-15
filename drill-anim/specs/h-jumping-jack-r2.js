// Five complete jacks. One 24-frame transfer in each direction.
// The feet spread or close only while both forefeet are off the floor.
import source from './h-jumping-jack.js';
import { build, DEG } from './_home-armfix-r1.mjs';
import { REST, TH, SH, UA, FA, sg, add, sub, mul, dot, nrm, len, cross, reach, bodyX, rotV, win, lerp } from './_fb4a-body.mjs';

const { duration } = source.timeline;
const X = [1,0,0], Y = [0,1,0], Z = [0,0,1];
const hipX = REST.hip('left')[0], take = 8, land = 16;
const open = i => win(i,8,16) - win(i,32,40);
const footAt = i => {
  const f = i % 24, w = open(i);
  const angle = f <= take ? 17 * (Math.max(0,f-3)/5)**4
    : f >= land ? 15 * (Math.max(0,21-f)/5)**4 : lerp(17,15,win(f,take,land));
  const heading = lerp(5,23,w), pitch = angle * DEG;
  const fore = rotV(Z,Y,heading);
  // Track the fixed toe pad as the ankle rolls over it.
  const pivot = .1457756*(1-Math.cos(pitch)) + .0640208*Math.sin(pitch);
  const y = .02014 + .00048*Math.sin(Math.PI*angle/62)
    + .1457756*Math.sin(pitch) + .0640208*Math.cos(pitch);
  const ankle = add([lerp(.098,.275,w),y,0],mul(fore,pivot));
  const toe = -angle + 12*Math.sin(Math.PI*win(f,take,land));
  return {ankle,heading,angle,toe};
};
const zAt = i => -.072 + .057*(win(i%24,3,take)-win(i%24,land,20)) - .028*open(i);
function height(i,knee) {
  const {ankle:[x,y,z]}=footAt(i);
  return y+Math.sqrt(reach(TH,SH,knee)**2-(x-hipX)**2-(z-zAt(i))**2);
}
// Take off slightly more flexed in the wide stance.
const start = i => 162 - 14*open(i);
const end = i => 149 - 4*open(i);
function cubic(u, a, b, dt, va, vb) {
  return lerp(a, b, u * u * (3 - 2 * u)) + dt * u * (1 - u) * (va * (1 - u) - vb * u);
}

// Match the push and absorption velocities to the flight trajectory.
function sample(i) {
  const f = i % 24, base = i-f, t = (f-take)/30, flight = (land-take)/30;
  const a = start(base+take), b = end(base+land);
  const h0 = height(base+take,a), h1 = height(base+land,b);
  const v0 = (h1-h0)/flight + 4.905*flight;
  const v1 = v0 - 9.81*flight;
  const y = f<take ? cubic(Math.max(0,(f-3)/5),height(base,136-2*open(base)),h0,5/30,0,v0)
    : f>land ? cubic(Math.min(1,(f-land)/4),h1,height(base+24,136-2*open(base+24)),4/30,v1,0)
    : h0+t*(v0-4.905*t);
  const {ankle,heading,angle,toe} = footAt(i);
  if (f>take && f<land) {
    const k = f<=12 ? lerp(a,168,win(f,take,12)) : lerp(168,b,win(f,12,land));
    ankle[1] += y-height(i,k);
  }
  const hip = [hipX,y,zAt(i)],tilt=6-5*(win(f,3,take)-win(f,land,20));
  const pelvis = sub(hip, rotV(sub(REST.hip('left'), REST.pelvis), X, tilt));
  const shoulder = bodyX(pelvis, { up: Y, front: Z, rot: [[X, tilt]] }).shoulder('left');
  const leg = sub(ankle, hip), L = len(leg), axis = nrm(leg);
  const lateral = rotV(X, Y, heading);
  const across = nrm(sub(lateral, mul(axis, dot(axis, lateral))));
  const along = (TH ** 2 - SH ** 2 + L ** 2) / (2 * L);
  const radius = Math.sqrt(TH ** 2 - along ** 2);
  const steer = dot(sub(ankle, add(hip, mul(axis, along))), lateral) / (radius * dot(lateral, across));
  // Align loaded knees with the shoe. Interpolate the plane while
  // airborne so it does not swing abruptly as the knee straightens.
  const c = f>take && f<land ? lerp(.055,.45,open(i)) : Math.max(-.15, Math.min(.45, steer));
  const direction = add(mul(across, c), mul(cross(axis, across), Math.sqrt(1 - c ** 2)));
  const knee = add(add(hip, mul(axis, along)), mul(direction, radius));
  const sweep = (10+164*(win(i,1,19)-win(i,25,43)))*DEG;
  const finger = nrm([Math.sin(sweep), -Math.cos(sweep), .045]);
  const normal = [-Math.cos(sweep), -Math.sin(sweep), 0];
  const elbow = add(shoulder, [.22 * Math.cos(sweep), .22 * Math.sin(sweep), -1]);
  const wrist = add(shoulder, mul(finger, reach(UA, FA, 173)));
  return { pelvis, tilt, ankle, knee, angle, heading, toe, wrist, finger, normal, elbow };
}

const poses = Array.from({ length: 48 }, (_, i) => sample(i));
const at = t => poses[Math.round(t * 30) % poses.length];
const hands = {}, feet = {};
for (const side of ['left', 'right']) {
  const g = sg(side);
  const mirror = key => t => {
    const [x, y, z] = at(t)[key];
    return [g * x, y, z];
  };
  feet[side] = {
    mode: 'free', frame: 'world', ankle: mirror('ankle'), pole: mirror('knee'),
    rot: [[X, t => at(t).angle], [Y, t => g * at(t).heading]],
  };
  hands[side] = {
    mode: 'free', frame: 'world', relax: 0,
    wrist: mirror('wrist'), pole: mirror('elbow'),
    finger: mirror('finger'), normal: mirror('normal'), elbowTwist: -18 * g,
  };
}
const motion = build(duration, {
  pelvis: t => at(t).pelvis, hips: { up: Y, front: Z, rot: [[X, t => at(t).tilt]] },
  chest: { waist: [] }, hands, feet,
  constraints: [], solve: { vars: [], reg: {} },
}, { open: t => open(Math.round(t * 30) % 48), hinge: t => at(t).toe });
export default {
  ...source, id: 'h-jumping-jack-r2', revisionOf: source.id,
  alignBendPlanes: true, breath: 0,
  timeline: { duration, tracks: motion.tracks },
  pose: { base: motion.base, deltas: motion.deltas },
  v6: { forefoot: { left: 'hinge', right: 'hinge' } },

  reviewed: false, releaseEligible: false,
};
