// h-double-pigeon 坐姿双鸽式（火木式）(Double Pigeon / Fire Log Pose) · fitness-b6 (2026-12-04, sandbox draft).
// Sit tall on the mat. Side A: the LEFT shin lies on the mat parallel to the front edge (knee out to the left, ankle under the right
// knee); the RIGHT shin is stacked right on top of it (right ankle on the left knee, right knee on the left ankle); both feet flexed,
// resting on their outer edges. Hold sitting tall (palms together in front of the chest), then hinge forward from the hips
// with a long back and walk the fingertips forward on the mat; hold, come back up. Change sides through a feet-flat seat: top leg
// out, bottom leg out, then the right shin down first and the left shin stacked on top. Rhythm per side 3 s tall / 1.5 s hinge /
// 4 s hold / 1.5 s up.
// Frame: head +Y, front +Z, body left +X, seated pelvis at 0.13 m (as a-9090). Feet are free in world: ankle points are solved here
// so both legs keep their true lengths (thigh 0.41, shin 0.417) and the two shins stay parallel, the top one resting on the bottom
// one. Pelvis fixed (sit bones never move); the hinge is hips rotation about X with the legs fixed in world.
import { build, keys, sg, r4, DEG } from './_home-armfix-r1.mjs';
import { footRot } from '../lib/foot-orient.mjs';
const DUR = 27, PY = 0.17, BY = 0.065, TY = 0.159;
const ss = u => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u));
const lerp = (a, b, u) => a.map((x, i) => x + (b[i] - x) * u);
const nrm = a => { const l = Math.hypot(...a); return a.map(x => x / l); };
// stacked geometry for side A (left bottom); side B is its mirror (x -> -x, left <-> right)
const HY = PY - 0.04759, zk = (x, y, s) => -0.00453 + Math.sqrt(0.4097 ** 2 - (x - sg(s) * 0.081543) ** 2 - (y - HY) ** 2);
const KB = [0.29, BY, zk(0.29, BY, 'left')], KT = [-0.13, TY, zk(-0.13, TY, 'right')];   // bottom (left) / top (right) knee
const SD = (() => { const d = [KB[0] - KT[0], 0, KB[2] - KT[2]], l = Math.hypot(...d); return d.map(x => x / l); })();   // shin line (top knee -> bottom knee)
const AB = [KB[0] - 0.4167 * SD[0], BY, KB[2] - 0.4167 * SD[2]], AT = [KT[0] + 0.4167 * SD[0], TY, KT[2] + 0.4167 * SD[2]];
const mx = p => [-p[0], p[1], p[2]];
const FLAT = s => [sg(s) * 0.24, 0.085, 0.74], KFLAT = s => [sg(s) * 0.17, 0.42, 0.40];
// leg state per side: 'bot' | 'top' | 'flat'; A: left bot, right top. B: right bot, left top.
const POS = { A: { left: 'bot', right: 'top' }, B: { left: 'top', right: 'bot' } };
function target(s, cfg, kind) {
  if (kind === 'flat') return { A: FLAT(s), K: KFLAT(s), edge: 0 };
  const m = cfg === 'A' ? (p => p) : mx;
  return kind === 'bot' ? { A: m(AB), K: m(KB), edge: 1 } : { A: m(AT), K: m(KT), edge: 1 };
}
// switch segments (t0, side moving, from-state, to-state)
const SW = [[10.7, 'right', 'A', 'top', 'flat'], [11.4, 'left', 'A', 'bot', 'flat'], [12.1, 'right', 'B', 'flat', 'bot'], [12.8, 'left', 'B', 'flat', 'top'],
            [24.2, 'left', 'B', 'top', 'flat'], [24.9, 'right', 'B', 'bot', 'flat'], [25.6, 'left', 'A', 'flat', 'bot'], [26.3, 'right', 'A', 'flat', 'top']];
const MV = 0.7;
function leg(s, t) {
  t = ((t % DUR) + DUR) % DUR;
  let cur = target(s, 'A', POS.A[s]), lift = 0, zb = 0;
  for (const [t0, side, cfg, from, to] of SW) {
    if (side !== s || t < t0) continue;
    const f = target(s, from === 'flat' ? cfg : (to === 'flat' ? cfg : cfg), from), g = target(s, cfg, to);
    const u = Math.min(1, (t - t0) / MV), e = ss(u);
    cur = { A: lerp(f.A, g.A, e), K: lerp(f.K, g.K, e), edge: f.edge + (g.edge - f.edge) * e };
    lift = 0.08 * Math.sin(Math.PI * u) * (u < 1 ? 1 : 0);
    zb = from === 'top' ? 1.6 * lift : (to === 'top' ? 1.2 * lift : 0);
  }
  // the hinge carries the hip joints a little; the top shin rises with it (+13 mm at full hinge) so it keeps resting on the bottom one
  const top = (t >= 12 && t < 25) ? 'left' : 'right', dy = s === top ? 0.013 * hinge(t) : 0;
  // the top leg swings out forward when it unstacks (+z bump) so the knee stays low and clear of the arms
  return { A: [cur.A[0], cur.A[1] + lift + dy, cur.A[2] + zb], K: [cur.K[0], cur.K[1] + lift + dy, cur.K[2] + zb], edge: cur.edge };
}
const HIP = s => [sg(s) * 0.081543, PY - 0.04759, -0.00453];
const pole = s => t => { const L = leg(s, t), H = HIP(s), M = lerp(H, L.A, 0.5); return r4(L.K.map((k, i) => k + 2 * (k - M[i]))); };
// flexed feet on their outer edges: left foot sole -X, right foot sole +X, toes forward and a little up
const EDGE = { left: footRot([0, 0.3, 1], [0, -1, 0], [1, 0, 0])[0], right: footRot([0, 0.3, 1], [0, -1, 0], [-1, 0, 0])[0] };
const foot = s => ({ mode: 'free', frame: 'world', ankle: t => r4(leg(s, t).A),
  rot: [[EDGE[s][0], t => +(EDGE[s][1] * leg(s, t).edge).toFixed(4)]], pole: pole(s), thighTwist: 0 });
// hinge per side (A 0-10, B 13-23): 0.5 settle, 0.5-3.5 tall, 3.5-5 hinge, 5-9 hold, 9-10 up (+0.5 into the switch)
const hinge = keys([[0, 0], [3.5, 0], [5.0, 1], [9.0, 1], [10.0, 0], [17.0, 0], [18.5, 1], [22.5, 1], [23.5, 0]], DUR);
// (no lean-back in the switch: BACK = 0, hands stay together in front of the chest)
const back = keys([[0, 1], [0.5, 0], [10.2, 0], [10.7, 1], [13.5, 1], [14.0, 0], [23.7, 0], [24.2, 1]], DUR);
const BACK = 0;
// hands land only once the trunk is fully hinged and lift off before it comes up (hinge delayed going down, early going up)
const hp = t => Math.min(hinge(t - 0.35), hinge(t + 0.35)), bp = t => Math.min(back(t - 0.3), back(t + 0.3));
const LEAN = 46, WAIST = 14;
// hands: tall = palms resting on the top knee and the top ankle (rest-space chest frame, pelvis offset 0.9635-0.13);
const OFF = 0.9635 - PY;
const restOf = p => [p[0], p[1] + OFF, p[2]];
function tallPalm(s, t) {   // palm resting target in world for the tall hold
  const tt = ((t % DUR) + DUR) % DUR, cfg = tt >= 12 && tt < 25 ? 'B' : 'A';
  const top = cfg === 'A' ? 'right' : 'left';
  const m = cfg === 'A' ? (p => p) : mx;
  // top side hand on the top knee, other hand on the top ankle
  const P = s === top ? m(KT) : m(AT);
  return [P[0] + sg(s) * 0.01, P[1] + 0.085, P[2] - 0.01];
}
// the free target is held still in WORLD while the trunk starts to hinge: counter-rotate it about the pelvis point by the trunk angle
const RP = [0, 0.963525, 0.008229];
const toChest = (W, t) => { const a = -(LEAN + WAIST) * hinge(t) * DEG - BACK * back(t) * DEG, y = W[1] - PY, z = W[2];
  return [W[0], RP[1] + y * Math.cos(a) - z * Math.sin(a), RP[2] + y * Math.sin(a) + z * Math.cos(a)]; };
// tall hold: palms together in front of the chest (prayer), elbows out; carried by the chest (frame 'chest', rest space)
// tall hold: palms together in front of the chest (prayer), elbows out; as the hinge starts the arms reach straight forward
// (palms down, over the feet), then the palms come down onto the mat in front of the feet. Carried by the chest (rest space).
const reach = t => ss(hinge(t) / 0.35);
const handFree = s => ({ mode: 'free', frame: 'chest',
  wrist: t => { const w = lerp([sg(s) * 0.028, 1.23, 0.26], [sg(s) * 0.15, 1.36, 0.47], reach(t)); w[1] += 0.22 * ss((hinge(t) - 0.45) / 0.5); return r4(w); },   // kept above the mat until the palms land
  finger: t => r4(nrm(lerp([0, 0.9, 0.38], [0, -0.1, 1], reach(t)))),
  normal: t => r4(nrm(lerp([-sg(s), 0, 0], [0, -1, 0.05], reach(t)))),
  poleUp: t => r4(lerp([sg(s) * 0.5, 1.05, 0.05], [sg(s) * 0.45, 1.2, 0.2], reach(t))) });
// plant spot: in front of the shins for the hinge, behind the hips for the switch (changed only while the hand is free)
const fr = t => { const tt = ((t % DUR) + DUR) % DUR; return (tt >= 2 && tt < 10.1) || (tt >= 16 && tt < 23.6); };
const hand = s => ({ plant: { mode: 'floor', at: t => (fr(t) ? [sg(s) * 0.22, 0.63] : [sg(s) * 0.22, -0.15]), finger: t => (fr(t) ? [-sg(s) * 0.12, 1] : [sg(s) * 0.25, -1]),
    poleUp: t => (fr(t) ? [sg(s) * 0.5, 1.0, -0.2] : [sg(s) * 0.45, 1.0, -0.45]) },
  free: handFree(s), w: t => 1 - ss((hp(t) - 0.55) / 0.45), arc: 0.06 });
const controls = build(DUR, {
  pelvis: t => r4([0, PY + 0.005 * back(t), -0.03 * back(t)]),   // leaning back rolls a little back on the sit bones
  hips: { up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], t => LEAN * hinge(t) + BACK * back(t)]] },
  chest: { waist: [[[1, 0, 0], t => WAIST * hinge(t)]] },
  hands: { left: hand('left'), right: hand('right') },
  feet: { left: foot('left'), right: foot('right') },
}, { stretch: t => 0.35 + 0.65 * hinge(t) });
export default {
  id: 'h-double-pigeon', name: '坐姿双鸽式', nameEn: 'Double Pigeon (Fire Log Pose)',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: controls.tracks },
  pose: { base: controls.base, deltas: controls.deltas },
  camera: { dir: [0.5, 0.42, 1], fit: ['head', 'pelvis', 'leftKnee', 'rightKnee', 'leftToe', 'rightToe', 'leftPalm', 'rightPalm'],
    pad: 0.06, k: 1, at: 2.0, drift: 0, fitTimeline: true },
  frame: { mode: 'fit', width: 930, height: 800, cx: 512, cy: 540 },
  props: [{ type: 'mat', at: [0, 0, 0.2], size: [1.2, 1.4, 0.006] }],
  highlight: { groups: ['glute-max'], side: 'both', pulseTrack: 'stretch', pulseBase: 0.3 },
  stillAt: 2.0, keyFrames: [2.0, 7.0, 15.0, 20.0],
  qa: { pins: [], allowContact: ['shinR|shinL', 'footR|shinL', 'footL|shinR', 'shinR|footL', 'shinL|footR', 'thighL|shinL', 'thighR|shinR', 'handR|shinR', 'handL|shinR', 'handL|footR', 'handR|shinL', 'handL|shinL', 'handR|footL', 'handL|handR'] },
};
