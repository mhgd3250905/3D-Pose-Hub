// t-wall-leg-arc-swing 面墙画弧摆腿 (facing-wall high crescent leg arc, right leg; the App mirrors it for the left)
// · Flare 练前热身 r4 (2026-11-27, branch codex/flare-warmup-r4). Standard: tools/flare-warmup-r4/standards/t-wall-leg-arc-swing.md.
// 开哥 2026-11-27 22:00：面对墙站立、双手扶墙、上身前倾、核心收紧；每侧 8 次；唤醒内收肌、臀中肌。动画做右腿，App 镜像左腿。
// 开哥 2026-11-27 23:22 看 c9c872e 样片：弧线太低（脚只在地面附近摆）。改成高位大弧（类似新月踢 / 外摆腿）：右脚先直腿向身体左前上方
// 抬起（越过左腿前方），再画一条弧线从左前上方经过前方扫到右侧高抬腿，然后控制落回。每次一个完整弧，节奏有控制。
// Frame of h-wall-calf / adductors-C: facing +Z (the wall), head +Y, body left = +X. The pelvis stays square and upright (hips frame =
// rest orientation); the trunk leans toward the wall from the waist (WL deg); both palms flat on the wall near shoulder height,
// shoulder-width, arms almost straight (elbows ~170). The wall is as far as straight arms reach (WZ): a straight leg + pointed foot
// (~1 m) is longer than the arm reach, so straight in front the leg cannot reach hip height without hitting the wall; the arc is
// therefore highest at the two ends (left-front and right side) and dips a little where it passes in front (the arc leaves the
// wall plane), each point as high as the wall clearance (DW) and the V5 ROM hip limits (adduction ADDMAX, abduction ABDMAX) allow.
// Standing LEFT leg: foot flat under the left hip, knee straight (solver: pelvis height py so the left leg reaches 177 deg).
// Swinging RIGHT leg: knee straight (~174 deg), a rigid leg on a cone about the hub v3 rest right hip: direction = angle E from
// straight down + azimuth AZ (0 = forward +Z, + = toward the body right -X, 180 = straight back). One rep (4 s), phase p:
//   p 0..1 rise: from hanging (E ~2) straight-leg up and across to the LEFT-FRONT high start (AZA, E(AZA)) in front of the left leg;
//   p 1..2 sweep: azimuth AZA -> AZB (right side) along the high arc E(az);
//   p 2..3 lower: controlled straight down at the right side back to hanging.
// The foot turns with the leg and points (绷脚背, plantar flexion PF) as the leg leaves the floor. Loop 8 s = 2 reps:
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
// phase p -> [az, E, yaw] (az, E in the pelvis frame; yaw = pelvis turn, + = left): rise (the pelvis opens to the left by YAW_A so the
// left-front start clears the wall), sweep (the pelvis turns through square to the right by YAW_B, so the high end lies out to the
// right side while the hip stays inside its abduction limit), lower (straight down, the pelvis back to square)
const pathAt = p => {
  if (p <= 1) { const u = Math.max(0, p), az = AZA * Math.pow(u, 0.6), yaw = YAW_A * sm(u); return [az, softMin([E_REST + (EA - E_REST) * u, eHigh(az, yaw)]), yaw]; }
  if (p <= 2) { const v = p - 1, az = AZA + (AZB - AZA) * v, yaw = YAW_A + (YAW_B - YAW_A) * sm(v); return [az, eHigh(az, yaw), yaw]; }
  const u = Math.min(1, p - 2); return [AZB, EB + (E_REST - EB) * u, YAW_B * (1 - sm(u))];
};
const cache = new Map(); const at = t => { const k = Math.round(t * 3000); if (!cache.has(k)) cache.set(k, pathAt(ph(t))); return cache.get(k); };
const ankle = t => { const [az, e] = at(t), d = dirOf(az, e); return r4(HIP_R.map((x, i) => x + LEG * d[i])); };
const pfAt = t => pfOf(at(t)[1]);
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
