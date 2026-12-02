// t-quadruped-straight-leg-raise 四足直腿后上抬（徒手） (quadruped straight-leg raise, no band) · Flare 练前热身第二版 r2
// (2026-11-26, branch codex/flare-warmup-r2). Standard: tools/flare-warmup-r2/standards/t-quadruped-straight-leg-raise.md.
// 开哥定稿：跪姿四点支撑，一条腿伸直向后，再往后上方抬起后放下；每侧 10 次；徒手、瑜伽垫、热身用（慢、幅度适中）。
// NOT glute-max-B (banded kickback), NOT h-donkey-kick (bent-knee kick), NOT w-bird-dog (opposite arm + leg).
// Body = glute-max-B.js (imported, file unchanged; production glute-max-B uses its -bf1 band fix, which only moves band ends):
// quadruped frame of forearms-A / h-catcow-quad (head +X, face down, body left = -Z), hands flat under the shoulders with the arms
// locked, left knee and left toes on the mat, right leg straight (knee ~178 deg) on an arc round the solved right hip: rest = leg
// extended straight back with the toe tip on the mat, top = straight leg 12 deg above the hip line (moderate: no lumbar arch).
// Changes vs glute-max-B: the loop band (2 band props) is removed, slower warm-up tempo, V5 flat palms (v5r2 'flat', as the r1
// quadruped warm-up moves), highlight glute-max right. Loop 8 s = 2 reps (right leg shown; the App does 10 per side):
// each 4 s = 0.2 s rest (toe on the mat), 1.4 s up, 0.7 s hold, 1.5 s down, 0.2 s rest.
import base from './glute-max-B.js';
import { perFrame, SHAPES } from '../lib/flare2-r3.mjs';
const DUR = 8;
const s = structuredClone(base);
const rep = t0 => [[t0, 0], [t0 + 1.4, 1], [t0 + 2.1, 1], [t0 + 3.6, 0]];
const arc = t0 => [[t0, 0], [t0 + 0.7, 1], [t0 + 1.4, 0], [t0 + 2.1, 0], [t0 + 2.85, 1], [t0 + 3.6, 0]];   // sagitta peaks at mid-swing (up and down)
s.id = 't-quadruped-straight-leg-raise';
s.name = '四足直腿后上抬';
s.nameEn = 'Quadruped Straight-Leg Raise (No Band)';
s.timeline = { duration: DUR, tracks: {
  kick: [[0, 0], ...rep(0.2), [4.0, 0], ...rep(4.2), [7.8, 0], [8, 0]],
  arc: [[0, 0], ...arc(0.2), [4.0, 0], ...arc(4.2), [7.8, 0], [8, 0]],
} };
s.props = s.props.filter(p => p.type !== 'band');
// r2 sandbox self-check (V5): the kneeling left knee sat 2.4 mm into the mat -> its knee point 2.5 mm higher; the resting right toe
// hovered 8.5 mm above the mat -> rest angle 11.62 -> 12.15 deg below the hip line (same hip, reach and top as glute-max-B)
const KY = 0.0432, HIP = [-0.5033, 0.3914, 0.0775], TH = 0.35292, SH = 0.40981, R = Math.sqrt(TH * TH + SH * SH + 2 * TH * SH * Math.cos(2.5 * Math.PI / 180));
const LIFT = 12 * Math.PI / 180, DOWN = 12.15 * Math.PI / 180;
const lowAnk = [HIP[0] - R * Math.cos(DOWN), HIP[1] - R * Math.sin(DOWN), HIP[2]];
const MID = (LIFT - DOWN) / 2, SAG = R * (1 - Math.cos((LIFT + DOWN) / 2));
s.pose.base.feet.right.ankle = lowAnk;
s.pose.deltas.arc.feet.right.ankle = [lowAnk[0] - SAG * Math.cos(MID), lowAnk[1] + SAG * Math.sin(MID), HIP[2]];
s.pose.base.feet.left.pole = [s.pose.base.feet.left.pole[0], KY, s.pose.base.feet.left.pole[2]];
for (const c of s.pose.base.constraints) if (c.type === 'mid' && c.limb === 'leftLeg') c.at = [c.at[0], KY, c.at[2]];
// V5 elbows measured 170.5 deg with glute-max-B's arm reach (178.5 deg, weight 1, the solver traded it against the hip height): weight 20
// as the r1 quadruped warm-up moves, so the arms stay locked
for (const c of s.pose.base.constraints) if (c.type === 'reach' && /Arm$/.test(c.limb)) c.weight = 20;
// ... and the pelvis may roll a little about the spine (h1, as the r1 quadruped moves) so the right shoulder is not pulled toward the
// right hand when the right hip carries the straight leg (hub right elbow was 171.8 deg vs left 179.3 deg)
s.pose.base.hips.rot = [...s.pose.base.hips.rot, [[1, 0, 0], 0]];
s.pose.base.solve = { ...s.pose.base.solve, vars: [...s.pose.base.solve.vars, 'h1'], reg: { ...s.pose.base.solve.reg, h1: 0.05 } };
s.v5r2 = { fps: 30, hands: { left: perFrame(DUR, () => SHAPES.flat), right: perFrame(DUR, () => SHAPES.flat) } };
s.highlight = { groups: ['glute-max'], side: 'right', pulseTrack: 'kick', pulseBase: 0.3 };
s.keyFrames = [0.1, 1.95, 3.0];
s.stillAt = 1.95;
s.camera = { ...s.camera, at: 1.95, drift: 0 };
s.flareWarmup = { version: 'r2', status: 'draft-awaiting-user-review', reviewed: false, releaseEligible: false };
export default s;
