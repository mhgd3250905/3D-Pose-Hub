// t-high-plank-back-kick 宽分腿平板直腿上抬 (wide-leg straight-arm plank, alternating straight-leg lift toward the ceiling; id kept, was 高平板侧后方直腿高踢)
// · Flare 练前热身 r4 (2026-11-27, branch codex/flare-warmup-r4). Standard: tools/flare-warmup-r4/standards/t-high-plank-back-kick.md.
// 开哥 2026-11-27 22:00：俯卧撑顶端姿势保持（双臂伸直，不做俯卧撑），手指张开推地、沉肩、上背微拱（肩胛前推），双脚略宽于肩、脚尖点地；
// 双手一直撑地。一条腿膝伸直、绷脚背，向后上方并稍偏外侧抬起，抬到比臀部稍高，顶点停约 0.5 秒，控制放回；左右交替；允许骨盆小幅
// 转动但不塌腰；节奏有控制的快速，不要爆发甩。每侧 6–8 次。
// Body = t-pushup-plus top (serratus-A frame: head -X, body faces the floor, body left = +Z; hands flat under the shoulders, arms
// locked, shoulder blades protracted = shoulders.shift +20 mm drawn by V5 v5.scapulaShift, held the whole loop: no push-up, no
// scapular pumping). Legs split wide (ankles +-FZ, each leg ~40 deg out), toes on the mat. Fingers spread flat on the mat (V5 v5r2 hands).
// Kick: the working foot is a WORLD-frame free foot that sits exactly on its planted pose (the floor pose of the toes-down foot,
// heading -90 -+ FH / pitch 64, measured on this body in the sandbox) between kicks, and during a kick travels on an exact arc about the
// measured hip: hip extension straight up KE deg in the split position (no extra turn out), knee straight, the foot plantar-flexed (pointed) as it rises. The kicking
// leg's legAlign (rigid plank line) is released during its kick; its reach (straight knee) stays. A small pelvis roll toward the
// kicking side is allowed (h1). Loop 8 s = right kick (0-4 s) + left kick (4-8 s): each 0.35 s still, 0.75 s up, 0.5 s hold at the
// top, 1.0 s controlled lower, 1.4 s still on both feet.
// 开哥 2026-11-27 23:43 看 c9c872e 样片：改成宽分腿平板——下半身双腿先大幅张开（每条腿外展约 40°，双脚明显宽于肩），踢腿在张开的位置上
// 直腿往上抬（朝天花板的髋后伸，转轴 = 水平、垂直于张开的腿），不再是窄站距往后上方踢；双手一直撑地，顶点停约 0.5 秒，控制放回，左右交替。
// The planted feet sit at [FX, +-FZ] with the foot turned out with the leg (heading -90 -+ FH); ANK / HIP below were re-measured on
// this body with both feet planted (MEASURE = true). The mat is widened to 1.5 m so the split feet stay on it. Known: with the free feet
// the plank re-solves the pelvis ~3 mm toward the head, so the hub reports 'ankle clamped to the real leg length' (sub-mm, posErr 0) on
// every frame next to the wrist clamp of the protracted top (both reference items; pulling the ankles 2 / 6 mm in did not remove it).
import { build, keys, sg, r4 } from '../lib/home-anim.mjs';
import { rotAbout } from '../lib/ss-geo.mjs';
import { perFrame } from '../lib/flare2-r3.mjs';
import base from './serratus-A.js';
const DUR = 8;
const FZ = 0.62, FX = 1.045, KE = 19, PT = 150, FH = 42, MEASURE = false;
const kick = t0 => [[t0, 0], [t0 + 0.35, 0], [t0 + 1.1, 1], [t0 + 1.6, 1], [t0 + 2.6, 0]];
const kR = keys([...kick(0), [4, 0]], DUR), kL = keys([[0, 0], ...kick(4)], DUR);
// measured (sandbox, this spec with both feet planted, MEASURE = true): world ankle of each planted foot and the world hip joints
const ANK = { left: [1.0448, 0.2392, 0.6198], right: [1.0448, 0.2392, -0.6198] };
const HIP = { left: [0.4403, 0.4064, 0.0815], right: [0.4403, 0.4064, -0.0815] };
// kick path: the planted hip -> ankle vector turned straight up (hip extension toward the ceiling) about the horizontal axis across the
// split leg (v x up), so the foot rises in the vertical plane of the open leg; no extra turn out
const liftAx = s => { const v = ANK[s].map((x, i) => x - HIP[s][i]), a = [-v[2], 0, v[0]], n = Math.hypot(...a); return a.map(x => x / n); };
function ankleAt(s, k) {
  const H = HIP[s], A = ANK[s], v = A.map((x, i) => x - H[i]);
  const w = rotAbout(v, [0, 0, 0], liftAx(s), KE * k);
  return r4(H.map((x, i) => x + w[i]));
}
// planted foot orientation = floor mode heading -90 -+ FH (turned out with the split leg), pitch 64 (toes tucked; rot list order X, Y =
// Ry(h) Rx(p)). While kicking the foot turns with the leg (lift axis, KE*k) and points (绷脚背): pitch 64 -> PT
const footRot = (s, k) => [[[1, 0, 0], 64 + (PT - 64) * k], [[0, 1, 0], -90 - sg(s) * FH], [liftAx(s), KE * k]];
const kk = s => (s === 'right' ? kR : kL);
const P = build(DUR, {
  feet: MEASURE ? {
    left: { mode: 'floor', at: [FX, FZ], heading: -90 - FH, pitch: 64 }, right: { mode: 'floor', at: [FX, -FZ], heading: -90 + FH, pitch: 64 },
  } : {
    left: { mode: 'free', frame: 'world', ankle: t => ankleAt('left', kL(t)), rot: footRot('left', 0).map(([ax, d], i) => [ax, t => footRot('left', kL(t))[i][1]]) },
    right: { mode: 'free', frame: 'world', ankle: t => ankleAt('right', kR(t)), rot: footRot('right', 0).map(([ax, d], i) => [ax, t => footRot('right', kR(t))[i][1]]) },
  },
}, { kR, kL });
const s = structuredClone(base);
s.id = 't-high-plank-back-kick'; s.name = '宽分腿平板直腿上抬'; s.nameEn = 'Wide-Leg High Plank Straight-Leg Lift';
s.modelProfile = 'training-human-v2plus'; s.fps = 30; s.size = 1080; s.alignClavicles = false;
s.v2plus = { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' };
s.v5 = { scapulaShift: true };
s.timeline = { duration: DUR, tracks: P.tracks };
const b = s.pose.base;
b.shoulders = { shift: [0, 0, 0.02] };   // protracted (t-pushup-plus top), held
b.chest = { waist: [[[0, 0, 1], 0]] };
// (arms: serratus-A reach 178.5 kept; the hub reports a sub-mm wrist clamp at this protracted top exactly as the published t-pushup-plus)
// (the planted ankle / hip values above were measured on this body with both feet in floor mode at [FX, +-FZ], heading -90, pitch 64)
b.feet = { left: { ...P.base.feet.left, poleLow: [0.12, 0.5, 0.9] }, right: { ...P.base.feet.right, poleLow: [-0.12, 0.5, 0.9] } };
// constraints of serratus-A: [reach rightArm, reach leftArm, reach rightLeg, reach leftLeg, legAlign right, legAlign left, shoulderCenter x]
s.pose.deltas = { ...P.deltas, kR: { constraints: [{}, {}, {}, {}, { weight: 0 }, {}, {}] }, kL: { constraints: [{}, {}, {}, {}, {}, { weight: 0 }, {}] } };
const spread = [0, 0, 0, 14, 0, 0, 0, 3, 0, 0, 0, 11, 0, 0, 0, 20, 0, -22, 0];
s.v5r2 = { fps: 30, hands: { left: perFrame(DUR, () => spread), right: perFrame(DUR, () => spread) } };
s.highlight = { groups: ['glute-max'], side: 'both', pulseAt: [1.35, 5.35], pulseWidth: 0.8, pulseBase: 0.25 };
s.camera = { dir: [0.4, 0.4, -1], fit: ['head', 'leftPalm', 'rightPalm', 'leftToe', 'rightToe', 'pelvis', 'leftShoulder', 'rightShoulder', 'leftAnkle', 'rightAnkle'], pad: 0.12, k: 0.9, drift: 0, at: 1.35, fitTimeline: true };
s.props = [{ type: 'mat', at: [0.55, 0, 0], size: [1.83, 1.5, 0.006] }];
s.keyFrames = [0.2, 1.35, 5.35];
s.stillAt = 1.35;
s.qa = { ...s.qa, pins: [{ c: 'handR', when: 'always' }, { c: 'handL', when: 'always' }] };
s.flareWarmup = { version: 'r4', status: 'draft-awaiting-user-review', reviewed: false, releaseEligible: false };
export default s;
