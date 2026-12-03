// t-wall-handstand-straddle-lower 靠墙倒立分腿下放 (chest-to-wall handstand, straddle lower and close) · flare-drills r1 (2026-12-02).
// Built on t-wall-handstand-hold (same wall, mat, hands, straight locked arms, open shoulders, body line and camera; unchanged file).
// World: wall face z = 0, trainee upside down in front of it, chest toward the wall. Legs start straight and together up the wall
// (toes on the wall), then both straight legs open out to the sides in the plane of the wall and slowly lower into a wide 开胯 straddle
// (each leg AB deg from the body line), pause, and close back together. Knees straight, toes pointed, kneecaps toward the wall.
// Legs: the hold's hips-frame ankle turned about the rest front-back axis through the hip (left +, right -).
// Key poses: A legs together, B half open, C wide straddle (开胯位), B, A. Loop 9 s: 0-1.0 together, 1.0-4.2 open and lower,
// 4.2-5.0 wide hold, 5.0-7.8 close, 7.8-9 together.
import previous from './t-wall-handstand-hold.js';
import { build, keys } from '../lib/home-anim.mjs';
import { R } from './_thomas-armfix-r1.mjs';
const T = 9, AB = 68, BETA = 2.9, D = Math.PI / 180;
const open = keys([[0, 0], [1.0, 0], [4.2, 1], [5.0, 1], [7.8, 0]], T);
// rx: the leg also tips BETA deg toward the wall as it opens, so the toes stay on the wall while they slide down
const rx = (p, c, a) => { const y = p[1] - c[1], z = p[2] - c[2], cs = Math.cos(a * D), sn = Math.sin(a * D); return [p[0], c[1] + y * cs - z * sn, c[2] + y * sn + z * cs]; };
const rz = (p, c, a) => { const x = p[0] - c[0], y = p[1] - c[1], cs = Math.cos(a * D), sn = Math.sin(a * D); return [c[0] + x * cs - y * sn, c[1] + x * sn + y * cs, p[2]]; };
const s = structuredClone(previous), b = s.pose.base;
for (const [side, sg] of [['left', 1], ['right', -1]]) {
  const f = b.feet[side], h = R.hip[side], A0 = f.ankle.slice(), P0 = f.poleLow.slice(), r0 = f.rot[0][1];
  const a = t => sg * AB * open(t), be = t => -BETA * open(t) ** 2;
  b.feet[side] = { ...f, ankle: t => rz(rx(A0, h, be(t)), h, a(t)).map(x => +x.toFixed(5)), poleLow: t => rz(rx(P0, h, be(t)), h, a(t)).map(x => +x.toFixed(5)),
    rot: [[[1, 0, 0], r0], [[1, 0, 0], t => +be(t).toFixed(3)], [[0, 0, 1], t => +(-a(t)).toFixed(3)]] };
  // fix1 (2026-12-02, 开哥「分腿时像勾脚」): foot rot axes are WORLD axes (engine footPose: rot applied after the hips carry); hips z = world -Z
  // here, so the foot turns by -a about world Z to follow the leg opened by +a about hips z (r1 had +a = foot swung the other way, toes back
  // toward the midline / wall = 勾脚). Feet stay pointed (r0) along the leg line in the whole loop.
}
s.props = s.props.map(p => p.type === 'wall' ? { ...p, size: [2.6, 2.4, 0.12] } : p);   // wider wall: the open feet stay in front of it
b.shoulders = { shift: [0, 0.032, 0] };   // the hold's pushed-tall shoulders (base + push delta) for the whole loop
const S = build(T, b, { up: open });
s.id = 't-wall-handstand-straddle-lower'; s.name = '靠墙倒立分腿下放'; s.nameEn = 'Wall Handstand Straddle Lower';
s.timeline = { duration: T, tracks: S.tracks };
s.pose = { base: S.base, deltas: S.deltas };
s.highlight = { groups: ['deltoids', 'adductors', 'abs'], side: 'both', pulseTrack: 'up', pulseBase: 0.3 };
s.camera = { ...s.camera, dir: [0.75, 0.12, 0.85], at: 4.6, drift: 0, fitTimeline: true };
s.stillAt = 4.6; s.keyFrames = [0.5, 2.6, 4.6, 6.4];
s.qa = { ...s.qa, allowContact: [...(s.qa.allowContact || [])] };
delete s.flare2;
s.flareDrills = { version: 'r1', status: 'draft-awaiting-user-review', reviewed: false, releaseEligible: false };
export default s;
