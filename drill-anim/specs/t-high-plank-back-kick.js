// t-high-plank-back-kick 高平板侧后方直腿高踢 (straight-arm plank, alternating straight-leg kick back, up and slightly out)
// · Flare 练前热身 r4 (2026-11-27, branch codex/flare-warmup-r4). Standard: tools/flare-warmup-r4/standards/t-high-plank-back-kick.md.
// 开哥 2026-11-27 22:00：俯卧撑顶端姿势保持（双臂伸直，不做俯卧撑），手指张开推地、沉肩、上背微拱（肩胛前推），双脚略宽于肩、脚尖点地；
// 双手一直撑地。一条腿膝伸直、绷脚背，向后上方并稍偏外侧抬起，抬到比臀部稍高，顶点停约 0.5 秒，控制放回；左右交替；允许骨盆小幅
// 转动但不塌腰；节奏有控制的快速，不要爆发甩。每侧 6–8 次。
// Body = t-pushup-plus top (serratus-A frame: head -X, body faces the floor, body left = +Z; hands flat under the shoulders, arms
// locked, shoulder blades protracted = shoulders.shift +20 mm drawn by V5 v5.scapulaShift, held the whole loop: no push-up, no
// scapular pumping). Feet wider than the shoulders (ankles +-FZ), toes on the mat. Fingers spread flat on the mat (V5 v5r2 hands).
// Kick: the working foot is a WORLD-frame free foot that sits exactly on its planted pose (the floor pose of the toes-down foot,
// heading -90 / pitch 64, measured on this body in the sandbox) between kicks, and during a kick travels on an exact arc about the
// measured hip: hip extension (up) KE deg + abduction KA deg, knee straight, the foot plantar-flexed (pointed) as it rises. The kicking
// leg's legAlign (rigid plank line) is released during its kick; its reach (straight knee) stays. A small pelvis roll toward the
// kicking side is allowed (h1). Loop 8 s = right kick (0-4 s) + left kick (4-8 s): each 0.35 s still, 0.75 s up, 0.5 s hold at the
// top, 1.0 s controlled lower, 1.4 s still on both feet.
import { build, keys, sg, r4 } from '../lib/home-anim.mjs';
import { rotAbout } from '../lib/ss-geo.mjs';
import { perFrame } from '../lib/flare2-r3.mjs';
import base from './serratus-A.js';
const DUR = 8;
const FZ = 0.22, FX = 1.21, KE = 22, KA = 12, PT = 150;
const kick = t0 => [[t0, 0], [t0 + 0.35, 0], [t0 + 1.1, 1], [t0 + 1.6, 1], [t0 + 2.6, 0]];
const kR = keys([...kick(0), [4, 0]], DUR), kL = keys([[0, 0], ...kick(4)], DUR);
// measured (sandbox, this spec with both feet planted): world ankle of each planted foot and the world hip joints
const ANK = { left: [1.21, 0.2391, FZ], right: [1.21, 0.2391, -FZ] };
const HIP = { left: [0.4165, 0.4236, 0.0815], right: [0.4165, 0.4236, -0.0815] };
// kick path: the planted hip -> ankle vector turned up (about the horizontal axis across the leg) by KE*k and out by KA*k
function ankleAt(s, k) {
  const H = HIP[s], A = ANK[s], v = A.map((x, i) => x - H[i]);
  const across = [0, 0, 1];   // world Z (body left); turning v about it lifts the foot (+Y) when v points +X
  let w = rotAbout(v, [0, 0, 0], across, KE * k);
  w = rotAbout(w, [0, 0, 0], [0, 1, 0], -sg(s) * KA * k);   // out to the side: left foot toward +Z, right toward -Z (v points +X)
  return r4(H.map((x, i) => x + w[i]));
}
// planted foot orientation = floor mode heading -90, pitch 64 (toes tucked, pointing toward the head; rot list order X, Y = Ry(h) Rx(p)).
// While kicking the foot turns with the leg (world Z, KE*k) and points (绷脚背): pitch 64 -> PT (toe direction (-cos p, -sin p) before the
// leg turn; PT 150 = toes back along the shin with ~15 deg less than a straight line, a natural pointed foot)
const footRot = (s, k) => [[[1, 0, 0], 64 + (PT - 64) * k], [[0, 1, 0], -90], [[0, 0, 1], KE * k]];
const kk = s => (s === 'right' ? kR : kL);
const P = build(DUR, {
  feet: {
    left: { mode: 'free', frame: 'world', ankle: t => ankleAt('left', kL(t)), rot: footRot('left', 0).map(([ax, d], i) => [ax, t => footRot('left', kL(t))[i][1]]) },
    right: { mode: 'free', frame: 'world', ankle: t => ankleAt('right', kR(t)), rot: footRot('right', 0).map(([ax, d], i) => [ax, t => footRot('right', kR(t))[i][1]]) },
  },
}, { kR, kL });
const s = structuredClone(base);
s.id = 't-high-plank-back-kick'; s.name = '高平板侧后方直腿高踢'; s.nameEn = 'High Plank Diagonal Straight-Leg Kick-Back';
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
s.camera = { dir: [-0.55, 0.42, 1], fit: ['head', 'leftPalm', 'rightPalm', 'leftToe', 'rightToe', 'pelvis', 'leftShoulder', 'rightShoulder', 'leftAnkle', 'rightAnkle'], pad: 0.12, k: 0.9, drift: 0, at: 1.35, fitTimeline: true };
s.props = [{ type: 'mat', at: [0.55, 0, 0], size: [1.83, 0.61, 0.006] }];
s.keyFrames = [0.2, 1.35, 5.35];
s.stillAt = 1.35;
s.qa = { ...s.qa, pins: [{ c: 'handR', when: 'always' }, { c: 'handL', when: 'always' }] };
s.flareWarmup = { version: 'r4', status: 'draft-awaiting-user-review', reviewed: false, releaseEligible: false };
export default s;
