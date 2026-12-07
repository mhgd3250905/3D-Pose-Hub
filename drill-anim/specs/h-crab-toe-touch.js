// h-crab-toe-touch 蟹式对侧手摸脚 (Crab Toe Touch) · fitness-b7 (2026-12-04, sandbox draft).
// Reverse tabletop of h-tabletop-r4 (hands behind the hips, fingers to the feet, arms straight, hips level with the knees).
// Side A: the RIGHT foot leaves the mat and the leg kicks up straight toward the ceiling (a little past vertical, toward the midline)
// while the LEFT hand leaves the mat at the same moment and reaches across to the raised shin/ankle; the chest curls up a little and
// turns toward the support hand so the reaching shoulder comes off the floor. Brief hold (palm on the shin), then hand and foot go
// back to where they were together. Side B mirrors it (left leg, right hand). Support hand and support foot never move.
// Frame of h-tabletop (head -X, chest up +Y, body left -Z). Raised ankle: polar path about the hip in the sagittal plane (angle from
// the planted -41 deg to +TOP deg, length from the planted 0.59 m to the straight 0.832 m, extended in the first 45 % of the lift).
// The reaching palm is a free WORLD target (palmAt) on the raised leg line, offset to the hand side, palm facing the shin.
// Loop 10 s, tempo 2-0.5-2 per side: 0.4 s table, 2 s up, 0.5 s hold, 2 s down (side B from 5.4 s).
import base from './h-tabletop-r4.js';
import { build, keys } from '../lib/home-anim.mjs';
const DUR = 10, D2R = Math.PI / 180, TH = 0.41, SH = 0.425, LEGMAX = 0.832, TOP = 101, CURL = 26, TWIST = 20, DH = 0.60;
const ss = u => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u));
const HIP = (s, u = 0) => [0.414, 0.476 + 0.022 * Math.min(1, u * 4), s * 0.082];   // solved hip joints of the held table (s = +1 right / +Z, -1 left)
const A0 = s => [0.86, 0.084, s * 0.11];      // planted ankle (h-tabletop feet)
const ZT = s => -s * 0.02;                     // raised ankle z (toward the midline)
// phase u per side: 0 planted, 1 top
const U = t0 => keys([[0, 0], [t0, 0], [t0 + 2.0, 1], [t0 + 2.5, 1], [t0 + 4.5, 0]], DUR);
const uA = U(0.4), uB = U(5.4);
const uLeg = { right: uA, left: uB }, uHand = { left: uA, right: uB };
const p0 = s => { const H = HIP(s), a = A0(s); return [a[0] - H[0], a[1] - H[1]]; };
const ang0 = Math.atan2(p0(1)[1], p0(1)[0]) / D2R, len0 = Math.hypot(...p0(1));
const rel = u => { const a = (ang0 + (TOP - ang0) * ss(u)) * D2R, l = len0 + (LEGMAX - len0) * ss(u / 0.45); return [l * Math.cos(a), l * Math.sin(a)]; };
const ankleAt = (s, u) => { const H = HIP(s, u), r = rel(u), z = A0(s)[2] + (ZT(s) - A0(s)[2]) * ss(u); return [+(H[0] + r[0]).toFixed(4), +(H[1] + r[1]).toFixed(4), +z.toFixed(4)]; };
const shinDeg = u => { const [x, y] = rel(u), d = Math.min(TH + SH - 1e-4, Math.hypot(x, y));
  const a = Math.atan2(y, x), b = Math.acos(Math.min(1, (TH * TH + d * d - SH * SH) / (2 * TH * d))), k = [TH * Math.cos(a + b), TH * Math.sin(a + b)];
  return Math.atan2(y - k[1], x - k[0]) / D2R; };
const rest = shinDeg(0);
const sgn = side => (side === 'right' ? 1 : -1);
const foot = side => { const s = sgn(side), uf = uLeg[side];
  return { mode: 'free', frame: 'world', ankle: t => ankleAt(s, uf(t)),
    rot: [[[0, 1, 0], 90], [[0, 0, 1], t => +(shinDeg(uf(t)) - rest).toFixed(3)]],
    poleLow: t => { const k = Math.min(1, uf(t) * 2); return [s > 0 ? -0.08 : 0.08, +(-0.6 + 1.4 * k).toFixed(4), +(0.8 - 0.2 * k).toFixed(4)]; } }; };
// reaching hand (side h) touches the leg of the other side
const n3 = v => { const l = Math.hypot(...v); return v.map(c => c / l); };
const lerp = (a, b, k) => a.map((x, i) => x + (b[i] - x) * k);
const PALM0 = h => [0.068, 0.012, sgn(h) * 0.2];
const touch = (h, u) => { const ls = -sgn(h), H = HIP(ls, u), A = ankleAt(ls, u), d = n3(A.map((x, i) => x - H[i]));
  const P = H.map((x, i) => x + d[i] * DH); return [P[0] - 0.015, P[1], P[2] + sgn(h) * 0.057]; };
const handFree = h => { const uf = uHand[h];
  // the palm swings about the shoulder (direction slerped, length blended) so the arm stays long on the way up and down
  const S = [-0.01, 0.57, sgn(h) * 0.17];
  const pos = t => { const k = ss(uf(t)), a = PALM0(h).map((x, i) => x - S[i]), b = touch(h, 1).map((x, i) => x - S[i]);
    const la = Math.hypot(...a), lb = Math.hypot(...b), da = n3(a), db = n3(b), th = Math.acos(Math.min(1, da[0] * db[0] + da[1] * db[1] + da[2] * db[2]));
    const d = th < 1e-6 ? da : da.map((x, i) => (x * Math.sin((1 - k) * th) + db[i] * Math.sin(k * th)) / Math.sin(th)), L = la + (lb - la) * k;
    const e = n3([d[0], d[1] + 0.45 * Math.sin(Math.PI * k), d[2]]);   // swing up and over the trunk, not along it
    return S.map((x, i) => +(x + e[i] * L).toFixed(4)); };
  const legDir = t => { const ls = -sgn(h), H = HIP(ls, 1), A = ankleAt(ls, 1); return n3(A.map((x, i) => x - H[i])); };
  return { mode: 'free', frame: 'world', palmAt: pos,
    finger: t => n3(lerp([1, 0, 0], legDir(t), ss(uf(t)))).map(c => +c.toFixed(4)),
    normal: t => { const k = ss(uf(t)), f = n3(lerp([1, 0, 0], legDir(t), k)), n = n3(lerp([0, -1, 0], [0, 0, -sgn(h)], k)), dp = n[0] * f[0] + n[1] * f[1] + n[2] * f[2];
      return n3(n.map((x, i) => x - dp * f[i])).map(c => +c.toFixed(4)); },
    poleUp: [sgn(h) * 0.5, 1.0, -0.2] }; };
const s = structuredClone(base);
s.id = 'h-crab-toe-touch'; s.name = '蟹式对侧手摸脚'; s.nameEn = 'Crab Toe Touch';
s.modelProfile = 'training-human-v2plus'; s.fps = 30; s.size = 1080; s.alignClavicles = false;
s.v2plus = { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' };
// hand leaves the mat in the first 0.15 s of the lift and lands in the last 0.15 s
const W = t0 => keys([[0, 0], [t0, 0], [t0 + 0.15, 1], [t0 + 4.35, 1], [t0 + 4.5, 0]], DUR);
const HD = {};
for (const side of ['left', 'right']) { const hb = s.pose.base.hands[side], { upperArmTwist, elbowTwist, ...plant } = hb;
  HD[side] = { plant, free: handFree(side), w: side === 'left' ? W(0.4) : W(5.4), upperArmTwist, elbowTwist }; }
const rch = t => Math.max(uA(t), uB(t)), tw = t => uA(t) - uB(t);
const B = build(DUR, { hands: HD, feet: { right: foot('right'), left: foot('left') },
  chest: { waist: [[[0, 0, 1], t => -30 - CURL * ss(rch(t))], [[1, 0, 0], t => TWIST * tw(t)]] } },
  { lift: () => 1, reachA: t => Math.min(1, uA(t) * 4), reachB: t => Math.min(1, uB(t) * 4) });
s.pose.base.hands = B.base.hands; s.pose.base.feet = B.base.feet; s.pose.base.chest = B.base.chest;
for (const c of s.pose.base.constraints) if (c.type === 'reach' && c.limb.endsWith('Leg')) c.weight = 1;
s.pose.base.constraints.find(c => c.joint === 'pelvis').weight = 5;
s.pose.base.constraints.push({ type: 'joint', joint: 'pelvis', axis: [1, 0, 0], value: 0.366, weight: 5 });
// constraints: 0 rightArm, 1 leftArm, 2 rightLeg, 3 leftLeg, 4 pelvis y, 5 pelvis x. Side A frees the right leg + left arm.
s.timeline = { duration: DUR, tracks: B.tracks };
s.pose.deltas = { lift: base.pose.deltas.lift, ...B.deltas,
  reachA: { constraints: [{}, { weight: 0 }, { weight: 0 }, {}, { value: 0.21 }] },
  reachB: { constraints: [{ weight: 0 }, {}, {}, { weight: 0 }, { value: 0.21 }] } };
s.highlight = { groups: ['abs', 'obliques'], side: 'both', pulseTrack: 'reachA', pulseBase: 0.3 };
s.camera = { dir: [0.75, 0.4, 0.75], fit: ['head', 'leftPalm', 'rightPalm', 'leftToe', 'rightToe', 'pelvis', 'leftShoulder', 'rightShoulder', 'leftKnee', 'rightKnee'], pad: 0.1, k: 0.9, drift: 0, at: 2.6, fitTimeline: true };
s.keyFrames = [0.2, 1.4, 2.6, 7.6]; s.stillAt = 2.6;
delete s.shadow;
s.v5 = { ...(s.v5 ?? {}), headFlexDeg: 30 };
s.qa = { pins: [{ c: 'handR', when: 'params.reachB<0.001' }, { c: 'handL', when: 'params.reachA<0.001' }],
  straight: [], allowContact: ['handL|shinR', 'handR|shinL', 'forearmL|shinR', 'forearmR|shinL'] };
export default s;
