// t-tabletop-leg-raise 桌面后撑单腿上举 (Reverse Tabletop Single-Leg Raise) · fitness-b1 (2026-12-04, sandbox draft).
// Reverse tabletop of h-tabletop-r4 held the whole loop (hands behind the hips, fingers to the feet, arms straight; hips up so
// shoulders-hips-knees are level, shins vertical). Keeping the hips level, one foot peels off the mat: the knee first draws up over
// the hip (thigh vertical, knee ~90), then the knee extends until the straight leg points at the ceiling; hold, bend the knee back
// in and set the foot down where it was. Right, then left. Neck neutral (eyes to the ceiling / slightly toward the knees).
// Frame of h-tabletop (head -X, chest up +Y, body left -Z). The trunk is the solved table pose of h-tabletop-r4 (lift = 1 held);
// both feet are fixed ankle targets (the planted one never moves), the raised ankle follows a hip-relative path (two-link IK in
// the sagittal plane for the foot angle, true leg length 0.835 m: straight-leg target at 0.832 m).
// Loop 10 s, tempo 2-1-2 per leg: 0.3 s table, 2 s up, 1 s hold, 1.7 s down; left the same from 5.3 s.
import base from './h-tabletop-r4.js';
import { keys } from '../lib/home-anim.mjs';
import { track } from '../lib/ss-geo.mjs';
const CHEST = -30;
const DUR = 10, D2R = Math.PI / 180, TH = 0.41, SH = 0.425, LEGMAX = 0.832;
const hip = s => [0.413, 0.459, s * 0.082];           // solved hip joints of the held table (s = +1 right / +Z, -1 left)
const A0 = s => [0.86, 0.084, s * 0.11];             // planted ankle (h-tabletop feet)
const up = (t0) => keys([[0, 0], [t0, 0], [t0 + 1.0, 1], [t0 + 2.0, 2], [t0 + 3.0, 2], [t0 + 3.9, 1], [t0 + 4.7, 0]], DUR);
const phR = up(0.3), phL = up(5.3);
// ankle path, hip-relative in the sagittal (x, y) plane: 0 = planted, 1 = knee over the hip (thigh vertical, knee ~90), 2 = straight leg up
const P1 = [0.40, 0.36], P2 = [LEGMAX * Math.cos(80 * D2R), LEGMAX * Math.sin(80 * D2R)];
const lerp2 = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
const rel = (s, ph) => { const H = hip(s), a = A0(s), p0 = [a[0] - H[0], a[1] - H[1]]; return ph <= 1 ? lerp2(p0, P1, ph) : lerp2(P1, P2, ph - 1); };
const ankleAt = (s, ph) => { const H = hip(s), r = rel(s, ph), z = A0(s)[2] + (H[2] - A0(s)[2]) * Math.min(1, ph); return [+(H[0] + r[0]).toFixed(4), +(H[1] + r[1]).toFixed(4), +z.toFixed(4)]; };
// knee on the chest side (+Y) of the hip->ankle line; foot angle follows the shin (neutral ankle)
const shinDeg = (s, ph) => { const [x, y] = rel(s, ph), d = Math.min(TH + SH - 1e-4, Math.hypot(x, y));
  const a = Math.atan2(y, x), b = Math.acos((TH * TH + d * d - SH * SH) / (2 * TH * d)), k = [TH * Math.cos(a + b), TH * Math.sin(a + b)];
  return Math.atan2(y - k[1], x - k[0]) / D2R; };
const rest = { R: shinDeg(1, 0), L: shinDeg(-1, 0) };
const foot = (s, ph) => ({ mode: 'free', frame: 'world', ankle: t => ankleAt(s, ph(t)),
  rot: [[[0, 1, 0], 90], [[0, 0, 1], t => +(shinDeg(s, ph(t)) - rest[s > 0 ? 'R' : 'L']).toFixed(3)]],
  poleLow: t => { const k = Math.min(1, ph(t)); return [s > 0 ? -0.08 : 0.08, +(-0.6 + 1.4 * k).toFixed(4), +(0.8 - 0.2 * k).toFixed(4)]; } });
// poleLow is body-local (x = body left, y = toward the head, z = chest side): planted, the knee sits toward the feet and up;
// in the tuck it points toward the head and up (perpendicular to the hip->ankle line both times, so the knee stays over its own hip)
const spec = structuredClone(base);
spec.id = 't-tabletop-leg-raise'; spec.name = '桌面后撑单腿上举'; spec.nameEn = 'Reverse Tabletop Single-Leg Raise';
spec.modelProfile = 'training-human-v2plus'; spec.fps = 30; spec.size = 1080;
spec.v2plus = { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' };
// function leaves -> per-frame tracks (same scheme as lib/home-anim build())
const tracks = { lift: track(DUR, () => 1), raiseR: track(DUR, t => Math.min(1, phR(t))), raiseL: track(DUR, t => Math.min(1, phL(t))) };
const deltas = { lift: spec.pose.deltas.lift };
let n = 0;
const fnLeaf = (f) => { const k = 'f' + (n++); tracks[k] = track(DUR, f); return k; };
const feet = {}, footDeltas = {};
for (const [side, s, ph] of [['right', 1, phR], ['left', -1, phL]]) {
  const F = foot(s, ph);
  feet[side] = { mode: 'free', frame: 'world', ankle: [0, 0, 0], rot: [[[0, 1, 0], 90], [[0, 0, 1], 0]], poleLow: [0, 0, 0] };
  for (let i = 0; i < 3; i++) { const k = fnLeaf(t => F.poleLow(t)[i]); const a = [{}, {}, {}]; a[i] = 1; deltas[k] = { feet: { [side]: { poleLow: a } } }; }
  for (let i = 0; i < 3; i++) { const k = fnLeaf(t => F.ankle(t)[i]); const a = [{}, {}, {}]; a[i] = 1; deltas[k] = { feet: { [side]: { ankle: a } } }; }
  const kr = fnLeaf(t => F.rot[1][1](t)); deltas[kr] = { feet: { [side]: { rot: [{}, [{}, 1]] } } };
}
spec.pose.base.feet = feet;
for (const c of spec.pose.base.constraints) if (c.type === 'reach' && c.limb.endsWith('Leg')) c.weight = 1;
// hips stay level and still while a foot leaves the mat (without this the solver let the pelvis sag ~5 cm at lift-off)
spec.pose.base.constraints.find(c => c.joint === 'pelvis').weight = 5;
spec.pose.base.constraints.push({ type: 'joint', joint: 'pelvis', axis: [1, 0, 0], value: 0.366, weight: 5 });
// the knee-angle reach constraints (index 2 right, 3 left) only while that foot is planted
deltas.raiseR = { constraints: [{}, {}, { weight: 0 }, {}, {}] };
deltas.raiseL = { constraints: [{}, {}, {}, { weight: 0 }, {}] };
spec.timeline = { duration: DUR, tracks };
spec.pose.deltas = deltas;
spec.highlight = { groups: ['glute-max', 'hamstrings', 'deltoids'], side: 'both', pulseTrack: 'raiseR', pulseBase: 0.3 };
spec.camera = { dir: [-0.35, 0.3, 1], fit: ['head', 'leftPalm', 'rightPalm', 'leftToe', 'rightToe', 'pelvis', 'leftShoulder', 'rightShoulder', 'leftKnee', 'rightKnee'], pad: 0.12, k: 0.9, drift: 0, at: 2.8, fitTimeline: true };
spec.keyFrames = [0.2, 1.3, 2.8, 4.2];
spec.stillAt = 2.8;
delete spec.shadow;
// neck neutral: the hub head is rigid with the (extended) chest, so the chin tipped back; flex it toward the knees (as erectors-A)
spec.v5 = { ...(spec.v5 ?? {}), headFlexDeg: 30 };
// r2 (Hark review: chin still tipped back, headFlexDeg already at its 30 limit): a little upper-back flexion (chest curls toward the
// knees, ribs down) so the head comes to neutral with the trunk, eyes to the ceiling
spec.pose.base.chest = { waist: [[[0, 0, 1], CHEST]] };
spec.qa = { pins: [{ c: 'handR', when: 'always' }, { c: 'handL', when: 'always' }], straight: [{ j: 'elbow.right', min: 168 }, { j: 'elbow.left', min: 168 }], allowContact: [] };
export default spec;
