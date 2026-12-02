// t-wall-leg-arc-swing 面墙画弧摆腿 (facing-wall high crescent leg arc, right leg; the App mirrors it for the left)
// · Flare 练前热身 r4 (2026-11-27, branch codex/flare-warmup-r4). Standard: tools/flare-warmup-r4/standards/t-wall-leg-arc-swing.md.
// 开哥 2026-11-27 22:00：面对墙站立、双手扶墙、上身前倾、核心收紧；每侧 8 次；唤醒内收肌、臀中肌。动画做右腿，App 镜像左腿。
// 开哥 2026-11-27 23:22 看 c9c872e 样片：弧线太低（脚只在地面附近摆）。改成高位大弧（类似新月踢 / 外摆腿）：右脚先直腿向身体左前上方
// 抬起（越过左腿前方），再画一条弧线从左前上方经过前方扫到右侧高抬腿，然后控制落回。每次一个完整弧，节奏有控制。
// Frame of h-wall-calf / adductors-C: facing +Z (the wall), head +Y, body left = +X. The pelvis stays square and upright (hips frame =
// rest orientation); the trunk leans toward the wall from the waist (WL deg); both palms flat on the wall near shoulder height,
// shoulder-width, arms almost straight (elbows ~170). The wall is as far as straight arms reach (WZ): a straight leg + pointed foot
// (~1 m) is longer than the arm reach, so straight in front the leg cannot reach hip height without hitting the wall; the arc is
// therefore highest at the two ends (left-front and right side), each as high as the wall clearance and the V5 ROM hip limits
// (adduction ADDMAX, abduction ABDMAX) allow. c630af2 kept every point of the sweep at that limit, so the foot dropped down the wall
// at the left, ran low along the wall and jumped up at the right (corners); r5 swings it low under the hips on one circle instead.
// 开哥 2026-11-29 02:55 看 c630af2 样片：腿从左侧抬起来，画弧线再到右侧抬起来，应该是比较圆润的弧线；后半程是个不够圆润的角弧线 → r5。
// Standing LEFT leg: foot flat under the left hip, knee straight (solver: pelvis height py so the left leg reaches 177 deg).
// Swinging RIGHT leg: knee straight (~174 deg), a rigid leg on a cone about the hub v3 rest right hip: direction = angle E from
// straight down + azimuth AZ (0 = forward +Z, + = toward the body right -X, 180 = straight back). The two high ends are kept from
// c630af2 (approved): left-front start (AZA, E(AZA)) with the pelvis turned left YAW_A, right-side end (AZB, E(AZB)) with the pelvis
// turned right YAW_B, each as high as the wall clearance and the V5 ROM allow (eHigh). Between them the leg swings along one circle
// (r5, see pathAt). One rep (4 s), phase p: 0..1 rise to the start, 1..2 sweep, 2..3 lower (details at pathAt).
// The foot turns with the leg and points (绷脚背, plantar flexion PF; a little less at the bottom of the arc). Loop 8 s = 2 reps:
// 0.3 s still, 0.9 s rise, 0.1 s at the start, 1.2 s sweep, 0.2 s at the right side, 1.0 s lower, 0.3 s still.
import { build, keys, r4 } from '../lib/home-anim.mjs';
const DUR = 8, REP = 4;
const AZA = -30, AZB = 55, EMAX = 86, ADDMAX = 30, ABDMAX = 56, E_REST = 2, PF = 55, YAW_A = 30, YAW_B = -25;
const WL = 60, WZ = 0.748, MARG = 0.058, HY = 1.17, HXW = 0.2, FXL = 0.1, PX = 0.02;
const D2R = Math.PI / 180;
const rep = [[0, 0], [0.3, 0], [1.2, 1], [1.3, 1], [2.5, 2], [2.7, 2], [3.7, 3]];
const phRep = keys(rep, REP);   // keys() would ease 3 -> 0 after the last key: hanging at 3.7..4 is held at 3 (pose 3 = pose 0)
const ph = t => { const tt = ((t % REP) + REP) % REP; return tt >= 3.7 ? 3 : phRep(tt); };
// pulse (highlight + cover frame = its maximum): peak at the high left-front start of the sweep
const pulse = keys([[0, 0], [0.3, 0], [1.3, 1], [2.5, 0.6], [3.7, 0], [4, 0], [4.3, 0], [5.3, 1], [6.5, 0.6], [7.7, 0]], DUR);
const sm = x => { const k = Math.min(1, Math.max(0, x)); return k * k * (3 - 2 * k); };
const HIP_R = [-0.0815, 0.9157, 0.0037], LEG = 0.8255;   // v3 rig rest right hip; hip -> ankle for a ~174 deg knee
const TOE = [0, -0.055, 0.19];   // rest-foot toe tip (shoe) relative to the ankle, for the wall clearance model
const dirOf = (az, e) => { const a = az * D2R, b = e * D2R; return [-Math.sin(a) * Math.sin(b), -Math.cos(b), Math.cos(a) * Math.sin(b)]; };
const rotv = (v, ax, a) => { const n = Math.hypot(...ax); if (n < 1e-9) return v; const k = ax.map(x => x / n), c = Math.cos(a), s = Math.sin(a), d = k[0] * v[0] + k[1] * v[1] + k[2] * v[2];
  const cr = [k[1] * v[2] - k[2] * v[1], k[2] * v[0] - k[0] * v[2], k[0] * v[1] - k[1] * v[0]]; return v.map((x, i) => x * c + cr[i] * s + k[i] * d * (1 - c)); };
const pfOf = e => PF * sm((e - 20) / 25);   // pointed foot (绷脚背) once the foot is off the floor
// world z (toward the wall) of the ankle / toe for a leg at (az, e) in the pelvis frame with the pelvis turned left by yaw (deg)
const reachZ = (az, e, yaw) => { const d = dirOf(az, e), a = HIP_R.map((x, i) => x + LEG * d[i]);
  const t = rotv(rotv(TOE, [1, 0, 0], pfOf(e) * D2R), [-d[2], 0, d[0]], e * D2R), p = a.map((x, i) => x + t[i]), y = yaw * D2R;
  return Math.max(-a[0] * Math.sin(y) + a[2] * Math.cos(y), -p[0] * Math.sin(y) + p[2] * Math.cos(y)); };
const wallCap = (az, yaw) => { let lo = 0, hi = 90; for (let i = 0; i < 30; i++) { const m = (lo + hi) / 2; let ok = true;
  for (let k = 1; k <= 6; k++) if (reachZ(az, m * k / 6, yaw) > WZ - MARG) { ok = false; break; } if (ok) lo = m; else hi = m; } return lo; };
const romCap = (lim, f) => (f <= Math.sin(lim * D2R) ? 90 : Math.asin(Math.sin(lim * D2R) / f) / D2R);
// highest E: soft minimum of EMAX, the wall clearance and the V5 ROM hip caps (adduction / abduction, pelvis frame)
const softMin = xs => -2 * Math.log(xs.reduce((a, x) => a + Math.exp(-x / 2), 0));
const eHigh = (az, yaw) => { const s = Math.sin(az * D2R); return softMin([EMAX, wallCap(az, yaw), s < 0 ? romCap(ADDMAX, -s) : 90, s > 0 ? romCap(ABDMAX, s) : 90]); };
const EA = eHigh(AZA, YAW_A), EB = eHigh(AZB, YAW_B);
// r5 (开哥 2026-11-29 02:55 看 c630af2 样片：后半程是个角弧线，不够圆润 —— 脚从左前上方先贴墙下落、再沿墙低位横移、再拐上右侧): the sweep
// is now ONE round crescent / pendulum swing. In the WORLD frame (pelvis yaw applied) the leg direction runs along the circle on the
// unit sphere through three directions: the approved left-front high start A = (AZA, EA, yaw YAW_A), a low point B under / just in
// front of the hips (world azimuth AZ_LOW, E_LOW from straight down: the foot swings low past the front of the standing foot) and the
// approved right-side high end C = (AZB, EB, yaw YAW_B). A circle on the sphere = the foot (ankle) moves on a circular arc in space
// (the hip itself only shifts ~4 cm as the pelvis turns), so the direction of travel turns evenly: no corner, no dwell low on the
// left. The eased phase keys still stop the leg only at the two high ends (A, C); the speed is highest at the bottom.
//   p 0..1 rise: from hanging, forward-up onto the circle near B and along it up to A (the same arc the sweep then comes back down);
//   p 1..2 sweep: A -> B -> C along the circle;
//   p 2..3 lower: back down along the circle from C, easing off it into hanging before B (no hook back at the bottom).
// Pelvis yaw follows the position on the arc (YAW_A at A, 0 at B, YAW_B at C; monotone Hermite); the pointed foot stays pointed
// along the arc and relaxes a little (PF - PF_DIP) at the bottom so the toes clear the floor.
const AZ_LOW = 5, E_LOW = 25, PF_DIP = 25, W_LIFT = 0.6, U_LAG = 0.2, K_LOWER = 0.8, YAW_LOW = 10, YAW_K = 2.0;
const vsub = (a, b) => a.map((x, i) => x - b[i]), vdot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const vcross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const vunit = a => { const n = Math.hypot(...a); return a.map(x => x / n); };
const yawV = (v, yaw) => rotv(v, [0, 1, 0], yaw * D2R);   // pelvis turn about the vertical (+ = left, as hips.rot)
const DA = yawV(dirOf(AZA, EA), YAW_A), DC = yawV(dirOf(AZB, EB), YAW_B), DB = dirOf(AZ_LOW, E_LOW), HANG = dirOf(0, E_REST);
const CN = vunit(vcross(vsub(DB, DA), vsub(DC, DA))), CC = CN.map(x => x * vdot(CN, DA)), CR = Math.hypot(...vsub(DA, CC));
const CU = vunit(vsub(DA, CC)), CV = vcross(CN, CU);
const angOn = w => { const q = vsub(w, CC); let a = Math.atan2(vdot(q, CV), vdot(q, CU)); return a < 0 ? a + 2 * Math.PI : a; };
const TC = angOn(DC), SB = angOn(DB) / TC;   // A at 0, B at SB (between), C at 1
const circ = s => { const th = s * TC; return CC.map((c, i) => c + CR * (Math.cos(th) * CU[i] + Math.sin(th) * CV[i])); };
const herm = (p0, p1, m0, m1, x) => { const x2 = x * x, x3 = x2 * x; return (2 * x3 - 3 * x2 + 1) * p0 + (x3 - 2 * x2 + x) * m0 + (-2 * x3 + 3 * x2) * p1 + (x3 - x2) * m1; };
const yawOf = s => { const m = YAW_K * (YAW_B - YAW_A); return s <= SB ? herm(YAW_A, YAW_LOW, 0, m * SB, s / SB) : herm(YAW_LOW, YAW_B, m * (1 - SB), 0, (s - SB) / (1 - SB)); };
const pfS = s => PF - PF_DIP * Math.sin(Math.PI * s) ** 2;
const clip01 = x => Math.min(1, Math.max(0, x));
// world leg direction + pelvis yaw -> [az, E] in the pelvis frame (as dirOf)
const toPelvis = (dw, yaw) => { const d = yawV(dw, -yaw), e = Math.acos(Math.max(-1, Math.min(1, -d[1]))) / D2R;
  return [Math.hypot(d[0], d[2]) > 1e-9 ? Math.atan2(-d[0], d[2]) / D2R : 0, e]; };
const onArc = (s, w) => { const dw = vunit(HANG.map((h, i) => (1 - w) * h + w * circ(s)[i])), yaw = yawOf(s) * w; return [...toPelvis(dw, yaw), yaw, w * pfS(s)]; };
// phase p -> [az, E, yaw, pf] (az, E in the pelvis frame; yaw = pelvis turn, + = left; pf = plantar flexion, deg)
const pathAt = p => {
  if (p <= 1) { const u = Math.max(0, p), x = clip01((u - U_LAG) / (1 - U_LAG)); return onArc(SB * (1 - x * x), sm(u / W_LIFT)); }
  if (p <= 2) return onArc(p - 1, 1);
  const u = Math.min(1, p - 2), x = clip01(u / (1 - U_LAG)); return onArc(1 - K_LOWER * (1 - SB) * (1 - (1 - x) ** 2), sm((1 - u) / W_LIFT));
};
const cache = new Map(); const at = t => { const k = Math.round(t * 3000); if (!cache.has(k)) cache.set(k, pathAt(ph(t))); return cache.get(k); };
const ankle = t => { const [az, e] = at(t), d = dirOf(az, e); return r4(HIP_R.map((x, i) => x + LEG * d[i])); };
const pfAt = t => at(t)[3];
const footAxis = t => { const [az, e] = at(t), d = dirOf(az, e); const ax = [-d[2], 0, d[0]]; const n = Math.hypot(...ax); return n < 1e-6 ? [1, 0, 0] : r4(ax.map(x => x / n)); };
const yawAt = t => at(t)[2];
const wallHand = s => ({ mode: 'free', frame: 'world', wrist: [(s === 'left' ? 1 : -1) * HXW, HY, WZ - 0.030], finger: [0, 1, 0], normal: [0, 0, 1], poleUp: [(s === 'left' ? 1 : -1) * 0.55, 0.9, -0.15] });
const P = build(DUR, {
  pelvis: [PX, 0.95, 0],
  hips: { up: [0, 1, 0], front: [0, 0, 1], rot: [[[0, 1, 0], yawAt]] },
  chest: { waist: [[[0, 1, 0], t => -yawAt(t)], [[1, 0, 0], WL]] },   // shoulders stay square to the wall
  hands: { left: wallHand('left'), right: wallHand('right') },
  feet: {
    left: { mode: 'floor', at: [FXL, 0.0], heading: 0, pitch: 0, poleLow: [0.15, 0.55, 1] },
    right: { mode: 'free', frame: 'hips', ankle, rot: [[[1, 0, 0], pfAt], [t => footAxis(t), t => at(t)[1]]], poleLow: [-0.15, 0.5, 1] },
  },
  constraints: [{ type: 'reach', limb: 'leftLeg', angle: 177, weight: 10 }],
  solve: { vars: ['py'], reg: { py: 0.01 }, iters: 40 },
}, { swing: pulse });
export default {
  id: 't-wall-leg-arc-swing', name: '面墙画弧摆腿', nameEn: 'Facing-Wall High Crescent Leg Arc',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  highlight: { groups: ['adductors', 'glute-med'], side: 'right', pulseTrack: 'swing', pulseBase: 0.35 },
  camera: { dir: [0.75, 0.75, -0.9], fit: ['head', 'leftToe', 'rightToe', 'pelvis', 'leftPalm', 'rightPalm', 'rightAnkle', 'leftAnkle'], pad: 0.14, k: 1, drift: 0, at: 1.3, fitTimeline: true },
  frame: { mode: 'fit', width: 820, height: 820, cx: 512, cy: 515 },
  stillAt: 1.3,
  shadow: { joints: ['leftToe', 'leftAnkle', 'pelvis'], blobs: [], bands: [] },
  props: [{ type: 'wall', at: [0, 0, WZ], yaw: 180, size: [2.0, 2.2, 0.12] }],
  keyFrames: [0.1, 1.3, 1.75, 2.6],
  qa: { pins: [{ c: 'handL', when: 'always' }, { c: 'handR', when: 'always' }, { c: 'footL', when: 'always' }],
    straight: [{ j: 'knee.left', min: 170 }, { j: 'knee.right', min: 168 }], allowContact: [] },
  flareWarmup: { version: 'r4', status: 'draft-awaiting-user-review', reviewed: false, releaseEligible: false },
};
