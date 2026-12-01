// t-crab-reach 蟹式单手过头伸展 (crab reach: reverse tabletop, one arm reaches over the head) · b-boy r1 batch 4 (2026-12-01), backlog,
// not in any App. Standard: tools/neck-relief-r1/standards/t-crab-reach.md.
// From the top of the reverse tabletop (h-tabletop-r4, the production revision: hands behind the hips, fingers to the feet, shins
// vertical, hips level with the knees), the hips push a little higher, one hand leaves the mat and the straight arm sweeps up and over
// the head, the chest opens toward the ceiling; hold, sweep back, plant, then the other side. Opens the front of the shoulder and the
// hip flexors and trains the supporting shoulder in extension (back-support transitions, chair and backspin entries).
// 12 s loop: right arm 0.5-2.0 s up and over, hold to 4.5 s, back and planted by 6.0 s; left arm 6.5-12 s the same.
// Built on h-tabletop-r4 (arm rolls of its ROM fix kept); its lift track is held at the top. The reaching hand blends from its floor pin
// to a free chest-frame target (plant / free / w); while it is off the mat the solver supports the body on the other hand and the feet.
// Head -X, chest up (+Y), body left -Z.
import base from './h-tabletop-r4.js';
import { build, keys } from '../lib/home-anim.mjs';
import { track } from '../lib/ss-geo.mjs';
import { STATUS } from '../lib/neck-relief-r1.mjs';
const s = structuredClone(base);
const DUR = 12;
s.id = 't-crab-reach'; s.name = '蟹式单手过头伸展'; s.nameEn = 'Crab Reach';
s.modelProfile = 'training-human-v2plus'; s.fps = 30; s.size = 1080; s.alignClavicles = false;
s.v2plus = { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' };
s.v5 = { scapulaShift: true };
// reach weights: the hand leaves the mat (w 0 -> 1) in the first 0.15 s of the sweep and lands in the last 0.15 s
const W = (t0) => keys([[0, 0], [t0, 0], [t0 + 0.15, 1], [t0 + 3.85, 1], [t0 + 4.0, 0]], DUR);
const reachR = W(0.5), reachL = W(6.5);
// sweep parameter u: 0 at the mat, 1 over the head (up 0.5 -> 2.0 s, back 3.0 -> 4.5 s after t0 - 0.0)
const U = (t0) => keys([[0, 0], [t0, 0], [t0 + 1.5, 1], [t0 + 2.5, 1], [t0 + 4.0, 0]], DUR);
const uR = U(0.5), uL = U(6.5);
const lift = () => 1;
// Round 3: the wrist travels on a sphere about the shoulder (rest chest frame: +Y head, +Z = ceiling here, -Z = floor, +X body left):
// from the planted wrist (measured at the tabletop top, 0.4845 m from the shoulder, behind it toward the floor) out to the side,
// up to the ceiling and over toward the head, so the arm stays straight. Rounds 1-2 blended straight from the floor pin to the end
// target (the chord passed near the shoulder: elbow 98-107 deg, then 45 deg with a sideways arc).
const SH = { left: [0.1879, 1.3702, -0.0042], right: [-0.1879, 1.3702, -0.0042] };
const PLANT = { left: [0.2, 1.2654, -0.4771], right: [-0.2, 1.2654, -0.4771] };
const AR = 0.48;
const n3 = v => { const l = Math.hypot(...v); return v.map(c => c / l); };
const slerp = (a, b, k) => { const d = Math.max(-1, Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2])), th = Math.acos(d);
  if (th < 1e-6) return a; const sa = Math.sin((1 - k) * th) / Math.sin(th), sb = Math.sin(k * th) / Math.sin(th); return a.map((x, i) => x * sa + b[i] * sb); };
const PATH = side => { const sx = side === 'left' ? 1 : -1, d0 = n3(PLANT[side].map((x, i) => x - SH[side][i]));
  return [d0, n3([sx, -0.1, -0.15]), n3([sx * 0.45, 0.15, 0.88]), n3([-sx * 0.12, 0.72, 0.68])]; };
const along = (P, u) => { const n = P.length - 1, x = Math.min(n - 1e-9, Math.max(0, u * n)), i = Math.floor(x); return n3(slerp(P[i], P[i + 1], x - i)); };
const free = (side, uf) => { const P = PATH(side), L0 = Math.hypot(...PLANT[side].map((x, i) => x - SH[side][i])), sx = side === 'left' ? 1 : -1;
  const at = t => { const u = uf(t), d = along(P, u), L = L0 + (AR - L0) * Math.min(1, u * 3); return { d, w: SH[side].map((c, i) => +(c + d[i] * L).toFixed(4)), u }; };
  // hand: from the planted hand (fingers toward the feet, palm to the floor) to fingers along the arm, palm toward the midline
  const F0 = [0, -1, 0], N0 = [0, 0, -1];
  const fin = t => { const { d, u } = at(t), k = Math.min(1, u / 0.35); return n3(F0.map((x, i) => x + (d[i] - x) * k)); };
  const nrm = t => { const { u } = at(t), k = Math.min(1, u / 0.35), f = fin(t), N1 = [-sx, 0, 0], n = n3(N0.map((x, i) => x + (N1[i] - x) * k)), dp = n[0] * f[0] + n[1] * f[1] + n[2] * f[2];
    return n3(n.map((x, i) => x - dp * f[i])); };
  return { mode: 'free', frame: 'chest', wrist: t => at(t).w, finger: t => fin(t).map(c => +c.toFixed(4)), normal: t => nrm(t).map(c => +c.toFixed(4)),
    poleUp: [sx * 0.5, 1.2, -0.3] }; };
const UF = { left: uL, right: uR }, HD = {};
for (const side of ['left', 'right']) { const h = s.pose.base.hands[side], { upperArmTwist, elbowTwist, ...plant } = h;
  HD[side] = { plant, free: free(side, UF[side]), w: 0, upperArmTwist, elbowTwist }; }
// function leaves (the free-hand path) become per-frame tracks (home-anim build), merged below
const H = build(DUR, { hands: HD });
s.pose.base.hands = H.base.hands;
s.timeline = { duration: DUR, tracks: { lift: track(DUR, lift), reachR: track(DUR, reachR), reachL: track(DUR, reachL), ...H.tracks } };
// hips 4 cm higher while a hand is up (constraint 4 = pelvis height; h-tabletop lift sets it to 0.47)
s.pose.deltas = { ...s.pose.deltas, ...H.deltas,
  reachR: { hands: { right: { w: 1 } }, constraints: [{}, {}, {}, {}, { value: 0.23 }] },
  reachL: { hands: { left: { w: 1 } }, constraints: [{}, {}, {}, {}, { value: 0.23 }] } };
s.highlight = { groups: ['chest', 'deltoids'], side: 'both', pulseTrack: 'reachR', pulseBase: 0.3 };
s.camera = { ...s.camera, at: 3.0, drift: 0, fitTimeline: true };
s.stillAt = 3.0; s.keyFrames = [0.3, 3.0, 9.0];
s.qa = { pins: [{ c: 'footR', when: 'always' }, { c: 'footL', when: 'always' }, { c: 'handR', when: 'params.reachR<0.001' }, { c: 'handL', when: 'params.reachL<0.001' }],
  straight: [], allowContact: ['thighL|shinL', 'thighR|shinR'] };
s.neckRelief = { ...STATUS, batch: 4, series: 'bboy' };
export default s;
