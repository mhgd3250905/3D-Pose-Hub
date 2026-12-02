// vid-c-wgs-p4-wrong-pelvis 世界最伟大拉伸 P4 错误示范「骨盆跟着胸口一起翻」(video clip library r6, 2026-12-02; tools/vid-library-r6;
// hark-qua EP.04 brief, 开哥定稿). A COPY of drill-anim/specs/vid-c-worlds-greatest-stretch.js (v11, c3767d0a / RENDER 8b1f066; that
// file is not touched) with ONE change, only for t in (5.2, 8.4) s (P3 -> P4, P4 hold, P4 arm-down):
//   wrong P4: the PELVIS rolls to the right with the chest - the whole pelvis turns WRONG.RHO deg about its own long (spine) axis
//   through the left hip joint (left ankle slides WRONG.LFDX toward the hip as the foot rolls; the hips sink HDROP (solved so the raised right hand is exactly as high as v11's) so the back leg still reaches the foot rolled onto its
//   outer edge), right hip up; the thorax turns only WRONG.TWW deg relative to the pelvis (v11: 88 deg with the pelvis at 0), so chest and pelvis face the
//   same way; the trunk pitch is re-solved as in v11 so the left arm stays straight on the planted left palm; right arm still to the
//   ceiling; the back (left) foot rolls onto its outer edge (floor mode roll / heading WRONG.LF*), the front (right) foot stays planted
//   where v11 has it. The body ends up nearly side-lying on the left hand and the outer edge of the left foot.
// Every frame with t <= 5.2 s or t >= 8.4 s is v11 value for value (same timeline, camera, keyFrames, head / fingers); the roll eases in over
// 5.2-6.3 s (v11 up to 5.2 s) and HDROP is solved, so the fitTimeline camera box (and so the camera) is v11's. The library clips (tools/vid-library-r6/clips.json)
// use only master frames 81..234 (P2 -> P3 -> P4 hold), played forward then backward.
// ---- original v11 header ----
// vid-c-worlds-greatest-stretch 世界最伟大拉伸（右腿在前）(video clip library r5, 2026-12-01; tools/vid-library-r5; hark-qua brief).
// Not a training action: a video-library master, one loop rendered from two cameras (q34 / side) with the same spec, so both are
// identical frame by frame. Right leg in front only (no left side).
//   P1 high plank: arms straight, wrists ~under the shoulders (shoulders 2 cm ahead, see FX), body in one line.
//   P2 deep lunge: right foot steps to the OUTSIDE of the right hand, sole flat, right shin ~vertical (knee over the ankle); left leg
//      straight back, knee off the floor, toes tucked; hips down to about right-knee height; both palms flat. Hold 1 s.
//   P3 elbow sink: left palm stays, the right hand leaves the floor and the right elbow sinks along the inside of the right foot toward the
//      inner ankle (no floor contact), right knee pressed slightly out. Hold 1 s.
//   P4 rotate / reach: the chest opens to the right, right arm straight to the ceiling, both arms ~one vertical line, head follows the
//      right hand; the turn comes from the thorax (pelvis keeps facing the floor); left palm flat, left arm straight. Hold 1.5 s.
//   P5 rock back (v10, plan D): both palms drawn back beside the front foot (inner side), fingertips level with its toe tip; hips back,
//      left knee down on the mat, right knee straight, right heel down / toes up, flat back (no waist flexion), shoulders up, neck in
//      line with the spine, eyes on the floor ahead. Hold 1 s. Then back through P2 to P1; frame 360 == frame 0 (12 s loop).
//   v11 return P5 -> P2: one hand at a time, never both off the mat (right palm back to its P1 spot first, then the left).
//   Timeline (s): P1 0-0.4 | step 0.4-1.7 | P2 1.7-2.7 | ->P3 2.7-3.7 | P3 3.7-4.7 | ->P4 4.7-6.3 | P4 6.3-7.8 | ->P5 7.8-9.0 (WD) |
//   P5 9.0-10.0 | ->P2 10.0-11.0 (WD, v11) | ->P1 11.0-12.0 (v11; v10 10.7-11.8 + P1 hold 11.8-12, same path). Every move is
//   cosine-eased (slow in / slow out).
// Frame (serratus-A / t-high-plank-back-kick): head -X, body faces the floor, body left = +Z, floor y = 0 (mat top).
//
// How it is built: every pose value is computed HERE per frame (build() turns each function leaf into an exact per-frame track) from
// a copy of the hub engine's own rigid-body maths (drill-anim/page/engine.js body(): pelvis basis + hips rot, waist rotation in world
// axes about the posed waist point; hub rest joints / bone lengths measured on this model in the sandbox), so no in-page solver runs
// (solve.vars = []) and nothing drifts between frames:
//   - pelvis: mid-hip point + tilt per key pose; P2 / P5 hip positions are solved here so the left leg is straight (176 deg) and,
//     in P2, the right knee sits over the right ankle; in P5 so the left knee rests on the mat and the right leg is straight;
//   - trunk: chest.waist = [pitch about world Z, twist about the axis waist -> LEFT shoulder]. The pitch is solved each frame so the
//     left arm (both arms while both palms are down) is exactly 177 deg straight from the planted wrist; the twist turns the thorax
//     about the planted left shoulder, so the left arm stays straight and over its hand while the chest rolls down (P3) or opens to the
//     ceiling (P4); the pelvis orientation is not part of it (pelvis keeps facing the floor). V5 spreads the pelvis->torso turn over its
//     two spine segments (tools/v5/runtime/v5-hub.js fitSpine), i.e. a segmented thoracic / lumbar rotation; no rig change.
//   - hands: both are free WORLD hands (an explicit "planted-hand IK" for this action only). Planted = the hub floor-hand pose
//     (fingers forward, palm down) with the wrist 2 mm lower and the fingers turned 9 deg in (see LW / FIN). In the air the right arm
//     is driven by explicit upper-arm / forearm directions from the solved right shoulder (the elbow is passed as the IK pole, so it
//     lands exactly where computed): P3 elbow toward the inner ankle, P4 straight up (via a waypoint in front of the knee), lift-off /
//     landing on a small arc, never longer than the arm.
//   - feet: left = hub floor mode pivoting on the toe tip (contact point fixed); right = free world foot (plank toes-tucked pose <->
//     flat lunge foot <-> heel-down toes-up), planted values from the hub floor-foot contact table measured in the sandbox.
// Per-action switches only (no shared code changed): v5.scapulaShift off, v5r2 head / fingers (tools/flare2-moves-r3/v5/v5r2-ext.js).
import { build, r4 } from '../lib/home-anim.mjs';
import { rot } from '../lib/ss-geo.mjs';
import { perFrame, mix } from '../lib/flare2-r2.mjs';

export const DUR = 12;
// ---- hub rest joints (training-human-v3 armfix rig as loaded by the vid recipes; E.R, sandbox 2026-12-01) and lengths (E.L)
const R = {
  pelvis: [0, 0.96332867, 0.0082285], waist: [0, 1.08534518, 0.00450109],
  leftShoulder: [0.1879072, 1.37005047, -0.0041962], rightShoulder: [-0.1879072, 1.37005027, -0.0041962],
  leftHip: [0.081543, 0.91573807, 0.0036963], rightHip: [-0.081543, 0.91573807, 0.0036963],
};
const UA = 0.25678053, FA = 0.22804645, TH = 0.40974002, SH = 0.41677254;
const reach = (a, b, deg) => Math.sqrt(a * a + b * b - 2 * a * b * Math.cos(deg * Math.PI / 180));
const ARM = reach(UA, FA, 177), LEG = reach(TH, SH, 176);
// ---- vector helpers
const add = (a, b) => a.map((x, i) => x + b[i]), sub = (a, b) => a.map((x, i) => x - b[i]), mul = (a, k) => a.map(x => x * k);
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len = a => Math.hypot(...a), nrm = a => mul(a, 1 / len(a));
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const lerp = (a, b, s) => Array.isArray(a) ? a.map((x, i) => x + (b[i] - x) * s) : a + (b - a) * s;
const slerpV = (a, b, s) => { a = nrm(a); b = nrm(b); const c = Math.min(1, Math.max(-1, dot(a, b))), w = Math.acos(c);
  if (w < 1e-6) return a; const k = Math.sin(w); return nrm(add(mul(a, Math.sin((1 - s) * w) / k), mul(b, Math.sin(s * w) / k))); };
const bisect = (f, a, b, n = 60) => { let fa = f(a); if ((fa > 0) === (f(b) > 0)) throw Error('bisect: no sign change in [' + a + ', ' + b + ']'); for (let i = 0; i < n; i++) { const m = (a + b) / 2, fm = f(m); if ((fm > 0) === (fa > 0)) { a = m; fa = fm; } else b = m; } return (a + b) / 2; };
// ---- engine body(): pelvis basis (up -X, front -Y => rest X->+Z, Y->-X, Z->-Y) then hips.rot = [[Z, tau]]
const basis = v => [-v[1], -v[2], v[0]];
const HIPS_UP = [-1, 0, 0], HIPS_FRONT = [0, -1, 0];
const pelvisRot = (tau, v) => rot(basis(v), [0, 0, 1], tau);
const MIDHIP_OFF = sub(lerp(R.leftHip, R.rightHip, 0.5), R.pelvis);
const pelvisFromMidHip = (H, tau) => sub(H, pelvisRot(tau, MIDHIP_OFF));
const low = (P, tau, src) => add(P, pelvisRot(tau, sub(src, R.pelvis)));
// upper body: point carried by the chest for waist rotation list [[Z, pitch], [axis, twist]] (world axes about the posed waist)
function upper(P, tau, pitch, axis, twist, src) {
  const W = low(P, tau, R.waist); let d = pelvisRot(tau, sub(src, R.waist));
  d = rot(d, [0, 0, 1], pitch); if (twist) d = rot(d, axis, twist); return add(W, d);
}
// ---- fixed contacts
// planted wrists: the hub floor-hand pose (wrist 31.0 mm up for a flat palm) lowered 2 mm, because the V5 palm drawn on that pose
// floats 2.6-4 mm over the mat (sandbox v2 check); fingers turned 9 deg inward, so the V5 middle finger (13.7 deg turned out on the
// hub floor pose) points ~5 deg out of straight ahead
const LW = [0, 0.0290, 0.19], RW = [0, 0.0290, -0.19], FIN = 9;
const FING = s => [-Math.cos(FIN * Math.PI / 180), 0, (s === 'left' ? -1 : 1) * Math.sin(FIN * Math.PI / 180)];
// plank feet 2 cm further back than serratus-A (1.23 instead of 1.21): the P1 shoulders sit 2 cm ahead of the wrists (arms 2.5 deg
// off vertical). 4 cm (shoulders exactly over the wrists) moves the lunge foot - and so the P5 hips - back so far that the palms can
// no longer reach the floor with straight arms in P5 (sandbox v3: both wrists clamped, palms 7-9 mm above the mat).
const FX = 1.23, LEFT_TOE_CONTACT_X = FX - 0.0257;               // plank left foot (floor at x FX, pitch 64) toe-tip contact
// hub floor-foot table (heading -90): pitch -> [ankle height, contact x offset from the ankle]
const FOOT = [[-30, 0.0947, -0.0035], [-25, 0.0946, 0.0042], [-20, 0.0938, 0.0119], [-15, 0.0923, 0.019], [-10, 0.0901, 0.0249], [-5, 0.0873, 0.0265],
  [0, 0.0840, 0.0280], [55, 0.2322, -0.0619], [60, 0.2367, -0.0418], [64, 0.2391, -0.0257], [70, 0.2405, -0.0012]];
const footAt = p => { for (let i = 0; i < FOOT.length - 1; i++) { const [a, ya, xa] = FOOT[i], [b, yb, xb] = FOOT[i + 1];
  if (p >= a && p <= b) { const s = (p - a) / (b - a); return [ya + (yb - ya) * s, xa + (xb - xa) * s]; } } throw Error('foot pitch ' + p); };
// left foot: floor mode, pivot on the toe tip (pitch 55..70): ankle x so the tip contact stays at LEFT_TOE_CONTACT_X
const leftAnkle = p => [LEFT_TOE_CONTACT_X - footAt(p)[1], footAt(p)[0], 0.10];
// right foot planted: heading HR; for pitch <= 0 the heel contact (x offset table, rotated by the heading) is the pivot
const HR = -95, FWD = [Math.sin(HR * Math.PI / 180), 0, Math.cos(HR * Math.PI / 180)];
const RF_PLANK = { ankle: [FX, 0.2391, -0.10], heading: -90, pitch: 64 };

// ---- key poses
// P1 plank: the published serratus-A / t-high-plank plank on this body (hips at mid-hip [0.402, 0.411], pelvis tilt -12.1)
const K1 = { H: [0.4020 + FX - 1.21, 0.4109, 0], tau: -12.1, lp: 64 };
// P2 lunge: hips at y 0.47; x solved so the left leg (toe tip fixed, pitch 60) is 176 deg; right ankle placed so the vertical
// right shin's knee is TH from the right hip (knee over the ankle)
const P2Y = 0.47, P2LP = 60, RZ = -0.35;
const p2x = bisect(x => len(sub(leftAnkle(P2LP), [x, P2Y, 0.0815])) - LEG, 0.2, 0.9);
const RA2 = (() => { const hip = [p2x, P2Y, -0.0815], kneeY = 0.0840 + SH; const dz = RZ - hip[2], dy = kneeY - hip[1];
  const dx = Math.sqrt(TH * TH - dz * dz - dy * dy); return [p2x - dx, 0.0840, RZ]; })();
const HEEL = add(RA2, mul(FWD, -footAt(0)[1]));   // heel contact of the flat right foot (fixed through P2..P5)
const rightAnkleHeel = p => { const [y, dx] = footAt(p); const a = sub(HEEL, mul(FWD, -dx)); return [a[0], y, a[2]]; };
const K2 = { H: [p2x, P2Y, 0], tau: -24, lp: P2LP };
// P5 rock back: left foot pitch 64 (toe tip fixed), left knee on the mat (knee joint KNEE_Y up), right heel pivot pitch -25,
// right leg straight (176 deg): solve the left thigh angle phi (from vertical, + = hips forward toward the head)
// P5Z = trunk lane (z of the hips and shoulders centre; v8 had 0.10 with the palms on their P1 spots, plan D 0.0 with the palms drawn
// back by the foot, see PD); the left knee is under the left hip.
const KNEE_Y = 0.033, P5RP = -25;
// v10 plan D (2026-12-01, qua final): P5 palms drawn back beside the front (right) foot, fingertips ~level with its toe tip; shoulders
// higher, flat back (no waist flexion: chest pitch vs pelvis = PITCH5, the pelvis tilt tau5 is solved so the arms just reach), neck in
// line with the spine, eyes on the floor ahead. Both palms stay on the INNER side of the front foot (see SELFCHECK-R5 v10): the
// straight front leg has to run beside the trunk (under it the belly would sit in the thigh), so a right hand outside the foot would
// put the right arm across the leg.
//   XH5: wrist x; the V5 middle fingertip is 0.159 m ahead of the planted wrist and the P5 right toe tip (toes up) at x -0.070
//   (sandbox v10 contact.tip), so XH5 = 0.089 puts the fingertips level with the toe tip. ZR5: right palm just inside the foot.
//   P5Z: trunk lane (hips and shoulders centre, z); the hands are symmetric about it, so both arms are equally long.
export const PD = { XH5: 0.089, ZR5: -0.20, P5Z: 0.0, PITCH5: 0, HEAD5: -18 };
const P5Z = PD.P5Z;
export const RW5 = [PD.XH5, 0.0290, PD.ZR5], LW5 = [PD.XH5, 0.0290, 2 * P5Z - PD.ZR5];
const LA5 = leftAnkle(64);
const K5knee = (() => { const dy = LA5[1] - KNEE_Y, dz = P5Z + 0.0815 - LA5[2]; return [LA5[0] - Math.sqrt(SH * SH - dy * dy - dz * dz), KNEE_Y, P5Z + 0.0815]; })();
const hip5 = phi => add(K5knee, mul([-Math.sin(phi * Math.PI / 180), Math.cos(phi * Math.PI / 180), 0], TH));   // left hip
export const KR5 = 176;   // P5 right knee (deg)
const phi5 = bisect(phi => { const h = hip5(phi); return len(sub(rightAnkleHeel(P5RP), [h[0], h[1], P5Z - 0.0815])) - reach(TH, SH, KR5); }, -30, 40);
const K5H = [hip5(phi5)[0], hip5(phi5)[1], P5Z];
// tau5: pelvis tilt at which the trunk (chest pitch PITCH5 vs the pelvis, i.e. no waist flexion) is the highest one that still reaches
// both P5 palms with straight arms (the pitch solve below returns PITCH5 there)
const armPitchAt = (H, tau, tgts) => { const P = pelvisFromMidHip(H, tau);
  return pitchSolve(pt => Math.max(...tgts.map(([src, W]) => len(sub(upper(P, tau, pt, [1, 0, 0], 0, src), W)))) - ARM); };
const TGT5 = [[R.leftShoulder, LW5], [R.rightShoulder, RW5]];
export const TAU5 = bisect(tau => armPitchAt(K5H, tau, TGT5) - PD.PITCH5, -30, 40);
const K5 = { H: K5H, tau: TAU5, lp: 64 };

// ---- timeline: u = pose index (0 P1, 1 P2, 2 P3, 3 P4, 4 P5, 5 P2', 6 P1'), cosine-eased between keys (slow in, slow out)
const UK = [[0, 0], [0.4, 0], [1.7, 1], [2.7, 1], [3.7, 2], [4.7, 2], [6.3, 3], [7.8, 3], [9.0, 4], [10.0, 4], [11.0, 5], [12, 6]];
export function phase(t) {
  t = ((t % DUR) + DUR) % DUR;
  for (let i = 0; i < UK.length - 1; i++) { const [ta, ua] = UK[i], [tb, ub] = UK[i + 1];
    if (t >= ta && t < tb) { if (ua === ub) return { seg: ua, e: 0, hold: true }; const s = (t - ta) / (tb - ta); return { seg: ua, e: (1 - Math.cos(Math.PI * s)) / 2, s, hold: false }; } }
  return { seg: 6, e: 0, hold: true };
}
// per-pose scalars: [P1, P2, P3, P4, P5, P2', P1']
const POSE = i => [0, 1, 2, 3, 4, 1, 0][i];
const at = (vals, t) => { const p = phase(t); const a = vals[POSE(p.seg)], b = p.hold ? a : vals[POSE(p.seg + 1)]; return lerp(a, b, p.e); };
const KP = [K1, K2, K2, K2, K5];
export const TW3 = -30, TW4 = 88;           // thorax twist about waist->left shoulder (deg; + = chest opens to the right / ceiling)
const TWIST = [0, 0, TW3, TW4, 0];
// ---- v10 plan D window 7.8-11.0 s (P4 -> P5 -> P2'; v11 return 10.0-11.0; P1-P4 are v8 frame for frame). Schedule WD (s):
//   tw / down  the chest turns back (twist 88 -> 0) while the right arm swings down onto RW5 (landing at down[1]); its direction
//              passes through RW5 + DWAY (up and out to the right: a path through a point ahead of the spot swept the arm across the
//              face, v10 c3 head <-> upper arm 2.8 mm);
//   back       hips K2 -> K5 (right leg straightens, left knee onto the mat, right foot rolls onto the heel with them); KO swings the
//              bending knee further out (sine over the hip move) so the shin passes outside the right arm;
//   hops       [side, from, to, t0, t1, height, air]: a hop = the palm leaves the mat on a sine arc, cosine-eased position, its
//              straight-line target stays in the trunk solve; air = a free flight (v11: its straight-line target 'line' also stays in
//              the solve; v10 left it out) on a Bezier through the
//              mid-point + FWAY, elbow bending toward FPOLE (up / back / in, away from the leg);
//   P5 hold 9.0-10.0; fwd = hips K5 -> K2 (foot flat again) 10.0-10.8; P2' at 11.0.
// Order (sandbox v10): the left palm moves back only after the right one has landed on RW5 and forward only while the right arm is in
// the air, so the trunk never sinks while the right palm is on RW5 (a lower trunk with the right palm by the foot put the right upper
// arm onto the shin: v10 c1, mesh up to 19.5 mm); the right palm comes off RW5 in a free flight.
// v11 return, one hand at a time (v10 had ~0.4 s with both palms off the mat): the right palm flies RW5 -> RW over 10.0-10.55 while
// the left stays on LW5; the flight's straight-line target (WD hop 'line') stays in the trunk solve, so the trunk follows the
// landing smoothly (left out of the solve the pitch jumped ~1.8 deg at the touch-down); the right palm settles (both palms down ~0.15 s), then the
// left hops LW5 -> LW over 10.7-11.0 while the right holds RW. P2' at 11.0, then P2' -> P1 over 11.0-12.0 (the v10 path, 1.0 s instead of 1.1).
const WD = { a0: 7.8, d1: 11.0, tw: [7.8, 8.4], down: [7.8, 8.4], DWAY: [0.0, 0.2, -0.2], RLAND: 'RW5', back: [7.8, 9.0], fwd: [10.0, 10.8],
  KO: 0.35, FWAY: [-0.10, 0.15, 0.0], FPOLE: [0.25, 0.2, 0.25],
  hops: [['L', 'LW', 'LW5', 8.45, 8.8, 0.05, 0], ['R', 'RW5', 'RW', 10.0, 10.55, 0, 1], ['L', 'LW5', 'LW', 10.7, 11.0, 0.05, 0]] };
const SPOT = { LW, RW, LW5, RW5 };
const inD = t => { t = ((t % DUR) + DUR) % DUR; return t >= WD.a0 && t < WD.d1; };
const ez = (t, a, b) => { const s = Math.min(1, Math.max(0, (t - a) / (b - a))); return (1 - Math.cos(Math.PI * s)) / 2; };
function handOf(side, t) {   // {tgt, lift, air} for a palm on / moving between spots, null = right arm still coming down;
  // air = 1: a free flight (not a support, left out of the trunk solve), else a hop (straight-line target kept in the solve)
  if (side === 'R' && t < WD.down[1]) return null;
  let spot = side === 'L' ? 'LW' : WD.RLAND;
  for (const [sd, A, B, t0, t1, hh, air] of WD.hops) { if (sd !== side) continue;
    if (t >= t1) { spot = B; continue; }
    if (t >= t0) { const e = ez(t, t0, t1), s2 = (t - t0) / (t1 - t0), tgt = lerp(SPOT[A], SPOT[B], e);
      if (air && WD.FWAY) {   // free flight: quadratic Bezier through mid-point + FWAY (up and in, clear of the rising knee)
        const M = add(lerp(SPOT[A], SPOT[B], 0.5), WD.FWAY), C = sub(mul(M, 2), mul(add(SPOT[A], SPOT[B]), 0.5));
        const W = add(add(mul(SPOT[A], (1 - e) ** 2), mul(C, 2 * e * (1 - e))), mul(SPOT[B], e * e)); return { tgt: W, line: tgt, lift: 0, air, s: s2 }; }
      return { tgt, lift: hh * Math.sin(Math.PI * s2), air }; }
    break; }
  return { tgt: SPOT[spot], lift: 0, air: 0 };
}
function handPlan(t) { t = ((t % DUR) + DUR) % DUR; return { L: handOf('L', t), R: handOf('R', t) }; }
const hipE = t => { t = ((t % DUR) + DUR) % DUR; return t < 9.5 ? ez(t, WD.back[0], WD.back[1]) : 1 - ez(t, WD.fwd[0], WD.fwd[1]); };   // 0 = K2, 1 = K5
export const planD = { WD, handPlan, hipE };
const twistAt = t => inD(t) ? TW4 * (1 - ez(((t % DUR) + DUR) % DUR, WD.tw[0], WD.tw[1])) : at(TWIST, t);
// ---- r6 wrong P4. w = how far into the wrong P4: 0 for t <= 5.2 and t >= 8.4 (v11 frames), eased in over 5.2-6.3,
// 1 in the hold, and back to 0 with the chest turn over 7.8-8.4 (WD.tw) - so the master loop stays continuous.
//   RHO pelvis roll (deg, + = right hip up), (HDROP below = how far the rolled hips sink, solved), TWW thorax-vs-pelvis twist in P4 (deg), LF* back-foot floor pose in P4 (deg; LFDX = the ankle slides that far toward the hip as the foot rolls from the tucked toes onto its
//   outer edge, m; it also keeps the rolled foot's toe inside v11's fit box),
//   HEAD4 head [flex, lat, rot] in P4 (v11: [-12, 0, -52]).
export const WRONG = /*KNOBS*/{ RHO: 85, TWW: 8, LFPITCH: 60, LFROLL: 85, LFHEAD: 0, LFDX: 0.045, HEAD4: [-30, 0, -52] }/*KNOBS*/;
const W0 = 5.2;   // the wrong roll starts here (v11 up to 5.2 s: its fit-box extreme rightPalm x at the 5.2 s camera sample stays v11's)
const wrongW = t => { t = ((t % DUR) + DUR) % DUR; if (t <= W0 || t >= WD.tw[1]) return 0; if (t < 6.3) return ez(t, W0, 6.3); if (t < 7.8) return 1; return 1 - ez(t, WD.tw[0], WD.tw[1]); };
const twistW = (t, w = wrongW(t)) => w ? lerp(twistAt(t), WRONG.TWW, w) : twistAt(t);
// the rolled pelvis: rotation G (axis = pelvis long axis, sign so + lifts the right hip) after the v11 pelvis rotation, about the
// left hip joint
const spineAxis = tau => { const a = nrm(pelvisRot(tau, [0, 1, 0])); return a; };
const rollOf = (H, tau, rho, drop = 0) => {
  if (!rho) return { rho: 0, A: [1, 0, 0], prot: v => pelvisRot(tau, v), P: pelvisFromMidHip(H, tau) };
  let A = spineAxis(tau); if (rot([0, 0, -1], A, 90)[1] < 0) A = mul(A, -1);
  const P0 = pelvisFromMidHip(H, tau), LH = low(P0, tau, R.leftHip), G = v => rot(v, A, rho);
  const prot = v => G(pelvisRot(tau, v)), Hr = add(add(LH, G(sub(H, LH))), [0, -drop, 0]);
  return { rho, A, prot, P: sub(Hr, prot(MIDHIP_OFF)) }; };
const lowR = (q, src) => add(q.P, q.prot(sub(src, R.pelvis)));
function upperR(q, pitch, axis, twist, src) { const W = lowR(q, R.waist); let d = q.prot(sub(src, R.waist));
  d = rot(d, [0, 0, 1], pitch); if (twist) d = rot(d, axis, twist); return add(W, d); }
// r6 back foot: v11 floor foot (heading -90, pitch lp, roll 0) blended toward WRONG.LF* with w (ankle z unchanged, x slides WRONG.LFDX, see feet.left.at)
// (LFROLL = the whole back foot turned about the back leg's axis, ankle -> hip, sign so + turns the toes to the right (-Z), i.e. the
// foot goes onto its outer edge with the rolled pelvis; handed to floor mode as YXZ Euler, the page re-seats it on the floor)
const leftFootW = t => { const w = wrongW(t), q = pose(t), lp = +q.lp.toFixed(4); if (!w) return [-90, lp, 0];
  const p = lerp(lp, WRONG.LFPITCH, w), a = leftAnkle(lp), hip = q.low(R.leftHip); let ax = nrm(sub(hip, a));
  const Q0 = v => rot(rot(v, [1, 0, 0], p), [0, 1, 0], -90 + WRONG.LFHEAD * w);
  const toe = Q0([0, 0, 1]); if (rot(toe, ax, 10)[2] > toe[2]) ax = mul(ax, -1);
  const M = [[1, 0, 0], [0, 1, 0], [0, 0, 1]].map(e => rot(Q0(e), ax, WRONG.LFROLL * w)), m = (i, j) => M[j][i], D = 180 / Math.PI;
  const x = Math.asin(Math.max(-1, Math.min(1, -m(1, 2)))), y = Math.atan2(m(0, 2), m(2, 2)), z = Math.atan2(m(1, 0), m(1, 1));
  return [+(y * D).toFixed(4), +(x * D).toFixed(4), +(z * D).toFixed(4)]; };

// trunk pitch: the FIRST pitch (scanning from an upright trunk toward more flexion) at which the left arm is exactly ARM long, i.e.
// the highest trunk that still reaches the planted hand with a straight arm; if no pitch reaches (P5 hips far back: the distance
// curve's minimum sits a few mm above ARM), the pitch of the closest approach. Both are continuous in t.
function pitchSolve(f) {
  let prev = f(-40), pp = -40, best = { pt: -40, d: prev };
  for (let pt = -39.5; pt <= 100; pt += 0.5) { const d = f(pt); if (d < best.d) best = { pt, d };
    if (prev > 0 && d <= 0) return bisect(f, pp, pt); prev = d; pp = pt; }
  let a = best.pt - 0.5, b = best.pt + 0.5; for (let i = 0; i < 50; i++) { const m1 = a + (b - a) / 3, m2 = b - (b - a) / 3; if (f(m1) < f(m2)) b = m2; else a = m1; }
  return (a + b) / 2;
}
export const pose = (t, wo, dropO) => {
  const p = phase(t);
  let H = at(KP.map(k => k.H), t), tau = at(KP.map(k => k.tau), t), lp = at(KP.map(k => k.lp), t);
  if (inD(t)) { const e = hipE(t); H = lerp(K2.H, K5.H, e); tau = lerp(K2.tau, K5.tau, e); lp = lerp(K2.lp, K5.lp, e); }
  // (the hips stay on their straight P1 <-> P2 path while the right foot swings: lifting them over-stretched the straight left leg)
  const swing = (p.seg === 0 || p.seg === 5) && !p.hold ? Math.sin(Math.PI * p.e) : 0;
  const Hs = H;
  const w = wo ?? wrongW(t), RO = rollOf(Hs, tau, WRONG.RHO * w, (w ? (dropO ?? HDROP) * w : 0)), P = RO.P;
  const twist = twistW(t, w);
  // pitch: left arm exactly ARM from the planted left wrist (twist about the left shoulder does not move it)
  const LSof = pitch => upperR(RO, pitch, [1, 0, 0], 0, R.leftShoulder);
  const RSof = pitch => upperR(RO, pitch, [1, 0, 0], 0, R.rightShoulder);
  // both palms down (no twist): the longer of the two arms decides (P5's shifted hips make them differ by a few mm)
  const both = twist === 0;
  const hp = inD(t) ? handPlan(t) : null;
  const pitch = hp ? pitchSolve(pt => Math.max(len(sub(LSof(pt), hp.L.tgt)), hp.R ? len(sub(RSof(pt), hp.R.air ? hp.R.line : hp.R.tgt)) : 0) - ARM)
    : pitchSolve(pt => Math.max(len(sub(LSof(pt), LW)), both ? len(sub(RSof(pt), RW)) : 0) - ARM);
  const LS = LSof(pitch), Wst = lowR(RO, R.waist), axis = nrm(sub(LS, Wst));
  // twist sign: + opens the chest to the right (right shoulder up); rotation by -twist about the axis toward the head/left
  const tw = -twist;
  const RS = upperR(RO, pitch, axis, tw, R.rightShoulder);
  return { p, P, tau, pitch, axis, tw, LS, RS, lp, Hs, swing, rho: RO.rho, A: RO.A, up: src => upperR(RO, pitch, axis, tw, src), low: src => lowR(RO, src) };
};
// ---- right arm (free world hand)
const elbowOf = (S, W, pole) => { const u = sub(W, S); let d = Math.min(len(u), UA + FA - 1e-6); const un = nrm(u);
  const ap = (UA * UA - FA * FA + d * d) / (2 * d), h = Math.sqrt(Math.max(0, UA * UA - ap * ap)); let n = sub(pole, S); n = nrm(sub(n, mul(un, dot(n, un))));
  return add(add(S, mul(un, ap)), mul(n, h)); };
// planted arm: chest-frame pole like serratus-A ([-0.30, 0.95, 0.10] rest, carried by the chest)
// HDROP solved: the hips sink just so far that the raised right shoulder (so the right hand) in the wrong P4 is exactly as high as in
// v11's P4 - v11's highest fit point (rightPalm, P4 hold) - so the fitTimeline camera box, and so the camera, are v11's
// (0.4 mm under v11: during the 5.2-6.3 s ease the hand passes ~0.4 mm higher than at the hold; tuned so the fit box top = v11 to < 0.01 mm)
export const HDROP = bisect(d => pose(7.0, 1, d).RS[1] - (pose(7.0, 0).RS[1] - 0.000398), 0, 0.25);
const plantPole = q => q.up(add(R.rightShoulder, [-0.30, 0.95 - 1.37, 0.10]));
const plantDirs = q => { const E = elbowOf(q.RS, RW, plantPole(q)); return { u: nrm(sub(E, q.RS)), v: nrm(sub(RW, E)) }; };
// P3: upper arm from the right shoulder toward the inner side of the right ankle; forearm forward along the floor, a little down / in
const AIN = add(RA2, [-0.045, 0.02, 0.08]);
const P3V = nrm([-1, -0.12, 0.22]);
const UP = [0, 1, 0];
const q3 = pose(4.2), q5 = pose(9.5), q2 = pose(2.2);
const U3 = nrm(sub(AIN, q3.RS));
const D5 = plantDirs(q5), D2 = plantDirs(q2);
export const ARMKEY = { U3, P3V, D2, D5 };
// hand orientation (world finger / palm normal): planted fingers -X palm down; P3 relaxed along the forearm, palm in/down;
// P4 fingers up, palm toward the head side (-X)
const HF = { plant: [FING('right'), [0, -1, 0]], p3: [P3V, nrm([0.1, -0.75, 0.66])], p4: [UP, [-1, 0, 0]] };
const perp = (a, ax) => { ax = nrm(ax); return sub(a, mul(ax, dot(a, ax))); };
const bendOf = (S, E, W) => nrm(perp(sub(E, S), sub(W, S)));
const B2 = bendOf(q2.RS, add(q2.RS, mul(D2.u, UA)), RW), B5 = bendOf(q5.RS, add(q5.RS, mul(D5.u, UA)), RW);
const B3 = nrm(perp(sub(P3V, U3), U3));   // P3 elbow bend direction (forearm side of the upper arm)
const B4 = [1, 0, 0];                     // P4 straight arm: elbow would fold toward the feet (palm faces the head side)
const bez = (A, M, B, e) => { const C = sub(mul(M, 2), mul(add(A, B), 0.5)); return nrm(add(add(mul(A, (1 - e) ** 2), mul(C, 2 * e * (1 - e))), mul(B, e * e))); };
const UM = nrm([-0.72, 0.24, -0.64]), VM = nrm([-0.2, 0.95, -0.2]), BM = nrm(perp(sub(VM, UM), UM));   // P3->P4 waypoint (elbow forward of the knee)
const qLand = pose(WD.down[1]), RL = SPOT[WD.RLAND], DL = (() => { const E = elbowOf(qLand.RS, RL, plantPole(qLand)); return { u: nrm(sub(E, qLand.RS)), v: nrm(sub(RL, E)) }; })();
const BL = bendOf(qLand.RS, add(qLand.RS, mul(DL.u, UA)), RL);
export function rightArm(t) {
  const q = pose(t), p = q.p;
  if (inD(t)) {
    const hp = handPlan(t);
    if (hp.R) { const W = add(hp.R.tgt, [0, hp.R.lift, 0]);
      // free flight: the elbow bends up / back / inward (WD.FPOLE from the shoulder), away from the right leg; blended in and out
      const pole = hp.R.air ? lerp(plantPole(q), add(q.RS, WD.FPOLE), Math.sqrt(Math.sin(Math.PI * hp.R.s))) : plantPole(q);
      return { wrist: W, pole, finger: HF.plant[0], normal: HF.plant[1], k: hp.R.air ? 'air' : hp.R.lift > 0 ? 'hop' : 'plant' }; }
    // down from the ceiling onto RLAND (landing at WD.down[1]), direction through (spot + DWAY); elbow bend direction turns from the
    // P4 one to the planted one
    const tt = ((t % DUR) + DUR) % DUR, e = ez(tt, WD.down[0], WD.down[1]);
    const hf = [slerpV(HF.p4[0], HF.plant[0], e), slerpV(HF.p4[1], HF.plant[1], e)], b = slerpV(B4, BL, e);
    // direction shoulder -> wrist: normalised Bezier from straight up through (spot + DWAY) onto the spot; length from the straight
    // arm to the shoulder-spot distance (the arm swings down nearly straight, as v8, instead of folding past the shoulder)
    const dEnd = sub(RL, q.RS), dir = bez(UP, nrm(sub(add(RL, WD.DWAY), qLand.RS)), nrm(dEnd), e);
    let W = add(q.RS, mul(dir, lerp(UA + FA - 0.00015, len(dEnd), e)));
    { const d = sub(W, q.RS), L = len(d), Lmax = UA + FA - 0.00015; if (L > Lmax) W = add(q.RS, mul(d, Lmax / L)); }
    const E = elbowOf(q.RS, W, add(q.RS, mul(nrm(perp(b, sub(W, q.RS))), 0.3)));
    return { wrist: W, pole: add(E, mul(nrm(perp(b, sub(W, q.RS))), 0.1)), finger: hf[0], normal: hf[1], k: 'down', E };
  }
  let u, v, hf, b, k = 'plant';
  const sl = (a, c) => slerpV(a, c, p.e), sl2 = (a, c) => [slerpV(a[0], c[0], p.e), slerpV(a[1], c[1], p.e)];
  if (p.seg === 1 && !p.hold) { u = sl(D2.u, U3); v = sl(D2.v, P3V); hf = sl2(HF.plant, HF.p3); b = sl(B2, B3); k = 'lift'; }
  else if (p.seg === 2 && p.hold) { u = U3; v = P3V; hf = HF.p3; b = B3; k = 'p3'; }
  else if (p.seg === 2) {
    // P3 -> P4 through a waypoint: the elbow first comes forward / up IN FRONT of the right knee (the direct arc swept the arm through
    // the knee and thigh, sandbox v4: -37 mm), then the arm straightens to the ceiling as the chest finishes opening. Smooth path:
    // normalised quadratic Bezier through the waypoint at mid-segment (no stop at the waypoint).
    u = bez(U3, UM, UP, p.e); v = bez(P3V, VM, UP, p.e); hf = sl2(HF.p3, HF.p4); b = bez(B3, BM, B4, p.e); k = 'reach'; }
  else if (p.seg === 3 && p.hold) { u = UP; v = UP; hf = HF.p4; b = B4; k = 'p4'; }
  else if (p.seg === 3) { u = sl(UP, D5.u); v = sl(UP, D5.v); hf = sl2(HF.p4, HF.plant); b = sl(B4, B5); k = 'down'; }
  if (k === 'plant') return { wrist: RW, pole: plantPole(q), finger: HF.plant[0], normal: HF.plant[1], k };
  let E = add(q.RS, mul(u, UA)), W = add(E, mul(v, FA));
  // a straight arm is placed 0.15 mm short of full length (= elbow ~177 deg; at full length the IK reports a wrist clamp every frame,
  // and 1 mm short already bends the elbow to 172.6 deg)
  if (dot(u, v) > 0.9995) { W = add(q.RS, mul(u, UA + FA - 0.00015)); E = add(q.RS, mul(u, UA)); }
  // leaving / reaching the floor: the hand rises off its spot first (arc), so the fingers never brush the mat
  if (k === 'lift' || k === 'down') { W[1] += 0.07 * Math.sin(Math.PI * p.e);
    const d = sub(W, q.RS), L = len(d), Lmax = UA + FA - 0.00015; if (L > Lmax) W = add(q.RS, mul(d, Lmax / L)); }   // never past arm length
  return { wrist: W, pole: add(E, mul(nrm(perp(b, sub(W, q.RS))), 0.1)), finger: hf[0], normal: hf[1], k, E };
}
// ---- right foot (free world)
export function rightFoot(t) {
  const p = phase(t);
  const plank = RF_PLANK, flat = { ankle: rightAnkleHeel(0), heading: HR, pitch: 0 }, back = { ankle: rightAnkleHeel(P5RP), heading: HR, pitch: P5RP };
  const F = [plank, flat, flat, flat, back, flat, plank];
  const a = F[p.seg], b = p.hold ? a : F[p.seg + 1];
  if (inD(t)) { const pt = P5RP * hipE(t); return { ankle: rightAnkleHeel(pt), heading: HR, pitch: pt }; }   // plan D: rolls with the hips
  if (!p.hold && (p.seg === 3 || p.seg === 4)) { const pt = lerp(a.pitch, b.pitch, p.e); return { ankle: rightAnkleHeel(pt), heading: HR, pitch: pt }; }
  // swing (seg 0 forward, seg 5 back): ankle on a raised arc, the foot turns from toes-tucked to flat; toe clearance kept by lifting
  const e = p.e, ank = lerp(a.ankle, b.ankle, e);
  if (!p.hold && (p.seg === 0 || p.seg === 5)) ank[1] += 0.11 * Math.sin(Math.PI * e);
  return { ankle: ank, heading: lerp(a.heading, b.heading, e), pitch: lerp(a.pitch, b.pitch, e) };
}
// right knee pole: over / slightly outside the knee (P3 presses the knee out)
export function rightKneePole(t) { const f = rightFoot(t), q = pose(t), p = q.p, hip = q.low(R.rightHip);
  let out = at([0.0, 0.0, 0.06, 0.03, 0.0], t);
  // plan D: while the knee bends / straightens the knee swings further out (KO, sine over the hip move) so the shin passes outside
  // the right arm planted on RW5
  if (inD(t)) { const e = hipE(t), tt = ((t % DUR) + DUR) % DUR; out = (tt < 9.5 ? 0.03 * (1 - e) : 0) + WD.KO * Math.sin(Math.PI * e); }
  const planted = add(lerp(hip, f.ankle, 0.5), [-0.25, 0.25, -0.18 - out]);
  if (p.hold || !(p.seg === 0 || p.seg === 5)) return planted;
  // swing: the knee drives forward / up under the body and a little out (passes outside the right arm)
  const sw = add(hip, [-0.45, 0.05, -0.2]), k = Math.sin(Math.PI * p.e);
  return lerp(planted, sw, k);
}
// ---- head (v5r2 [flex, lat, rot] deg in the torso frame) and fingers
const HEAD = [[0, 0, 0], [-22, 0, 0], [-12, 0, -14], [-12, 0, -52], [PD.HEAD5, 0, 0]];   // P5 = plan D (v10)
const SPREAD = [0, 0, 0, 14, 0, 0, 0, 3, 0, 0, 0, 11, 0, 0, 0, 20, 0, -22, 0];   // t-high-plank-back-kick planted hand
const RH = [SPREAD, SPREAD, mix({ relax: 0.75 }), mix({ relax: 0.15 }), SPREAD];

// left palm: v8 fixed on LW; plan D window: LW5 in P5 with hops (see handPlan)
const leftWrist = t => { if (!inD(t)) return LW; const L = handPlan(t).L; return add(L.tgt, [0, L.lift, 0]); };

const P = build(DUR, {
  pelvis: t => r4(pose(t).P),
  hips: { up: HIPS_UP, front: HIPS_FRONT, rot: [[[0, 0, 1], t => +pose(t).tau.toFixed(4)], [t => r4(pose(t).A), t => +pose(t).rho.toFixed(4)]] },
  chest: { waist: [[[0, 0, 1], t => +pose(t).pitch.toFixed(4)], [t => r4(pose(t).axis), t => +pose(t).tw.toFixed(4)]] },
  hands: {
    left: { mode: 'free', frame: 'world', relax: 0, wrist: t => r4(leftWrist(t)), finger: FING('left'), normal: [0, -1, 0], poleUp: [0.30, 0.95, 0.10] },
    right: { mode: 'free', frame: 'world', relax: 0, wrist: t => r4(rightArm(t).wrist), finger: t => r4(rightArm(t).finger), normal: t => r4(rightArm(t).normal), pole: t => r4(rightArm(t).pole) },
  },
  feet: {
    left: { mode: 'floor', at: [t => +(leftAnkle(pose(t).lp)[0] - WRONG.LFDX * wrongW(t)).toFixed(5), 0.10], heading: t => leftFootW(t)[0], pitch: t => leftFootW(t)[1], roll: t => leftFootW(t)[2] },
    right: { mode: 'free', frame: 'world', ankle: t => r4(rightFoot(t).ankle),
      rot: [[[1, 0, 0], t => +rightFoot(t).pitch.toFixed(4)], [[0, 1, 0], t => +rightFoot(t).heading.toFixed(4)]], pole: t => r4(rightKneePole(t)) },
  },
  constraints: [],
  solve: { vars: [], reg: {} },
}, {});

const headV = t => at(HEAD, t), headAt = t => { const w = wrongW(t); return w ? lerp(headV(t), WRONG.HEAD4, w) : headV(t); }; const handAt = t => at(RH, t);
export default {
  id: 'vid-c-wgs-p4-wrong-pelvis', name: '世界最伟大拉伸 P4 错误示范：骨盆跟着翻（右腿在前）', nameEn: "World's Greatest Stretch P4 wrong: pelvis rolls with the chest",
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  v5: { scapulaShift: false },
  v5r2: { fps: 30, head: perFrame(DUR, t => headAt(t).map(x => +x.toFixed(2))),
    hands: { left: perFrame(DUR, () => SPREAD), right: perFrame(DUR, t => handAt(t).map(x => +x.toFixed(2))) } },
  highlight: { groups: ['hip-flexors'], side: 'left', pulseAt: [2.2, 7.0, 9.5], pulseWidth: 0.8, pulseBase: 0.3 },
  camera: { dir: [-0.7, 0.35, -0.7], fit: ['head', 'leftPalm', 'rightPalm', 'leftToe', 'rightToe', 'pelvis', 'leftShoulder', 'rightShoulder', 'rightWrist'], pad: 0.12, k: 1, drift: 0, at: 7.0, fitTimeline: true },
  frame: { mode: 'fit', width: 800, cx: 512, cy: 520 },
  stillAt: 7.0,
  shadow: { joints: [], blobs: [], bands: [] },
  props: [{ type: 'mat', at: [0.47, 0, -0.06], size: [1.83, 0.75, 0.006] }],
  keyFrames: [0.25, 2.2, 4.2, 7.0, 9.5],
  qa: { pins: [{ c: 'handL', when: 'always' }, { c: 'footL', when: 'always' }], allowContact: ['torso|thighR'] },
  vid: { library: 'vid-library-r6', wrongOf: 'vid-c-worlds-greatest-stretch', status: 'draft-sample', reviewed: false, releaseEligible: false,
    keyPoses: { P1: 0.25, P2: 2.2, P3: 4.2, P4: 7.0, P5: 9.5 } },
};
