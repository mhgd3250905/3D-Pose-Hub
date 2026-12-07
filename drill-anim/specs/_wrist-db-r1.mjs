// wrist-db r1 (2026-12-03): shared builder for the supported single-head dumbbell wrist drills (V5, sandbox draft):
//   t-supported-db-pronation   (kind 'pro'):   thumb up, the forearm turns in, the head falls toward the midline to near level, back up.
//   t-supported-db-supination  (kind 'sup'):   the same turn the other way, the head falls outward.
//   t-supported-db-wrist-lever (kind 'lever'): thumb up, head in front; the wrist tips toward the little finger (head forward / down)
//                                              and back toward the thumb (head near upright). The forearm does not turn.
//   t-supported-db-wrist-lever-low (kind 'low', r2): the lower half of the lever: from the handle level (pointing forward) the head
//                                              presses on forward and down to ~10° below level (r3), then back to level. The forearm does not turn.
//                                              Ulnar deviation alone cannot reach below level (flat forearm: head level needs ~59° ulnar), so,
//                                              as in the user's video (forearm on the down-sloping thigh, handle across the palm diagonally):
//                                              the stool top and forearm slope down to the front (r3: 35°; r2 also tilted the handle 30° in the
//                                              fist, dropped in r3 as the fingers no longer closed round it); the wrist works in ulnar 25° -> 35°.
// Seated on a bench; the right forearm lies on a stool beside the right thigh, the wrist just past the stool's front edge, hanging free.
// The forearm stays on the stool all cycle (wrist / elbow targets fixed); only the hand and the lower forearm turn.
// Head +Y, front +Z, body left = +X, hands in world coordinates. Only the right side moves (the App mirrors for the left).
// r2 (2026-12-03): plate r 6 -> 9.5 cm, 2.4 -> 3.5 cm thick; resting left hand 8 cm further back on the thigh; cameras unchanged.
// r3 (2026-12-03): plate r 7 cm, 3 cm thick (all 4). lever-low: handle back on the fist's own grip axis (grip 0, through the
//   middle of the fist, fingers and thumb round it, as r1); below level now comes from a 35° front-down stool / forearm slope
//   (forearm on the thigh in the user's video); wrist ulnar 25° -> 35° (normal range), head level -> ~10° below level.
// Rhythm: lower 2 s, hold 0.5 s, return 2 s, loop (4.5 s).
// Prop: a single-head dumbbell (≈40 cm handle, one plate at the far end, held at the bare end) built from two foamRoller cylinders
// attached to the right hand bone along the frozen dumbbell fist's shaft axis (same constants as kettlebell-grip.mjs FROZEN.right);
// the recipe hides both hub fixed dumbbells (fixedDumbbellsHidden ['left','right']). Stool = mat blocks (as the yoga-block props).
import { build, keys } from '../lib/home-anim.mjs';
import { gripAttach } from '../lib/grip.mjs';
const DEG = Math.PI / 180, DUR = 4.5;
const add = (a, b) => a.map((x, i) => x + b[i]), sub = (a, b) => a.map((x, i) => x - b[i]), mul = (a, k) => a.map(x => x * k);
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], unit = a => mul(a, 1 / Math.hypot(...a));
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const r5 = a => a.map(x => +x.toFixed(5));
const rot = (v, k, ang) => { const c = Math.cos(ang), s = Math.sin(ang); return add(add(mul(v, c), mul(cross(k, v), s)), mul(k, dot(k, v) * (1 - c))); };
// frozen webxr dumbbell fist, right hand bone local: shaft centre / axis (+a = thumb side)
const FIST = { c: [-0.076111, -0.043131, 0.000018], a: unit([-0.330218, 0.01962, 0.943701]) };
// right hand bone-local finger / palm-normal axes (grip.mjs PF.right), palm normal made orthogonal to the finger axis
const PFF = unit([-0.98253144, 0.05483374, 0.17783482]), PFN = (n => unit(sub(n, mul(PFF, dot(n, PFF)))))([-0.06068526, -0.99777448, -0.02762938]);

export const P = {
  pelvis: [0, 0.579, -0.03], hipTilt: 22, waistBend: 16, twist: -6,
  E: [-0.30, 0.625, 0.205], W: [-0.30, 0.62, 0.432],
  kneePoleR: [-0.16, 0.5, 1.2], kneePoleL: [0.16, 0.5, 1.2], pole: [-0.6, 0.4, -0.1], poleL: [0.6, 1.0, -0.1],
  elbowTwistR: 130.1, upperArmTwistR: 29.3, upperArmTwistL: 29.3, elbowTwistL: -99.0,
  restL: { wrist: [0.11, 0.607, 0.18], finger: [-0.05, -0.35, 1], normal: [0, -1, -0.3] },
  radial: 20, turn: 78, ulnar: 30, rollDrop: 0.0053,   // rollDrop: the wrist drops this much (m) at the full turn as the forearm rolls flatter onto the stool
  stool: { top: 0.593, x: -0.33, z0: 0.06, front: 0.415, w: 0.24, th: 0.04 },
  db: { len: 0.40, back: 0.055, r: 0.016, plateR: 0.07, plateT: 0.03 },
  grip: 0,   // handle tilt in the fist about the palm normal, toward the fingers (deg)
  slope: 0,  // stool top + forearm pitch, front down (deg)
};

export const LOW = { slope: 35, grip: 0, radial: -25, ulnar: 35 };   // kind 'low' (r3): dev -25 (handle level) -> -35 (head ~10° below level)
export function wristDbDrill(kind, id, name, nameEn, o = {}) {
  const p = { ...P, ...(kind === 'low' ? LOW : {}), ...o };
  if (p.slope) {   // pitch the forearm about its midpoint (same length), the stool top follows below it
    const m = mul(add(P.E, P.W), 0.5), L = Math.hypot(...sub(P.W, P.E)) / 2, u = [0, -Math.sin(p.slope * DEG), Math.cos(p.slope * DEG)];
    p.E = r5(sub(m, mul(u, L))); p.W = r5(add(m, mul(u, L)));
  }
  const fd = unit(sub(p.W, p.E));                   // forearm axis (elbow -> wrist)
  const n0 = unit(cross([0, 1, 0], fd));             // thumb-up palm normal (toward the midline, +X)
  // deviation d (deg, + = toward the thumb) about the palm normal, then forearm turn q (deg, + = pronation) about the forearm axis
  const hand = (d, q) => { const f = rot(fd, n0, -d * DEG); return { finger: rot(f, fd, -q * DEG), normal: rot(n0, fd, -q * DEG) }; };
  const ph = keys([[0, 0], [2.0, 1], [2.5, 1]], DUR);   // 0 -> 1 in 2 s, hold 0.5 s, back to 0 in 2 s
  let dev, turn;
  if (kind === 'lever' || kind === 'low') { dev = t => p.radial - (p.radial + p.ulnar) * ph(t); turn = () => 0; }
  else { dev = () => p.radial; turn = t => (kind === 'pro' ? 1 : -1) * p.turn * ph(t); }
  const S = p.stool, depth = S.front - S.z0;
  // stool top: flat (r1), or for slope > 0 tilted front-down, parallel to the forearm at the r1 clearance, same wrist overhang
  const sl = p.slope * DEG, cs = Math.cos(sl), sn = Math.sin(sl);
  const yAt = z => p.slope ? (() => { const gap = (P.W[1] + P.E[1]) / 2 - S.top, ov = P.W[2] - S.front;   // r1 clearance + overhang
      const u = [0, -sn, cs], nU = [0, cs, sn], edge = sub(sub(p.W, mul(u, ov)), mul(nU, gap)); return edge[1] - (z - edge[2]) * sn / cs; })() : S.top;
  const fz = p.slope ? p.W[2] - (P.W[2] - S.front) * cs : S.front, bz = fz - depth * cs, tzc = (fz + bz) / 2, tyc = yAt(tzc);
  const leg = (dx, dz) => { const z = tzc + dz * (depth / 2 - 0.03) * cs, h = +(yAt(z) - S.th / cs).toFixed(4);
    return { type: 'mat', block: true, at: [S.x + dx * (S.w / 2 - 0.03), h, +z.toFixed(4)], size: [0.035, 0.035, h], required: true, colour: '#3b3f46', edgeColour: '#2f3238' }; };
  const ax = gripAttach('right', [1, 0, 0]);         // only for the source dumbbells the recipe replaces
  // grip tilt: turn the shaft axis about the bone-local palm normal (PFN) toward the fingers (PFF)
  const A = p.grip ? [rot(FIST.a, PFN, p.grip * DEG), rot(FIST.a, PFN, -p.grip * DEG)].sort((x, y) => dot(y, PFF) - dot(x, PFF))[0] : FIST.a;
  const along = k => r5(add(FIST.c, mul(A, k)));
  const rx = cross([1, 0, 0], A), rdeg = Math.acos(dot([1, 0, 0], A)) / DEG, R = [[r5(unit(rx)), +rdeg.toFixed(3)]];
  const D = p.db;
  const desc = {
    pelvis: p.pelvis,
    hips: { up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], p.hipTilt]] },
    chest: { waist: [[[1, 0, 0], p.waistBend], [[0, 1, 0], p.twist]] },
    hands: {
      right: { mode: 'free', frame: 'world', relax: 0, wrist: kind === 'lever' || kind === 'low' ? p.W : t => r5(add(p.W, [0, -p.rollDrop * ph(t) ** 2, 0])), finger: t => r5(hand(dev(t), turn(t)).finger), normal: t => r5(hand(dev(t), turn(t)).normal),
        pole: p.pole, elbowTwist: p.elbowTwistR, upperArmTwist: p.upperArmTwistR },
      left: { mode: 'free', frame: 'world', relax: 0.1, wrist: p.restL.wrist, finger: p.restL.finger, normal: p.restL.normal, poleUp: p.poleL,
        upperArmTwist: p.upperArmTwistL, elbowTwist: p.elbowTwistL },
    },
    feet: {
      right: { mode: 'floor', at: [-0.15, 0.40], heading: -6, pitch: 0, pole: p.kneePoleR },
      left: { mode: 'floor', at: [0.15, 0.40], heading: 6, pitch: 0, pole: p.kneePoleL },
    },
    constraints: [], solve: { vars: [], reg: {} },
  };
  const B = build(DUR, desc, { effort: t => ph(t) });
  const s = {
    id, name, nameEn,
    timeline: { duration: DUR, tracks: B.tracks },
    pose: { base: B.base, deltas: { ...B.deltas, effort: {} } },
    highlight: { groups: ['forearms'], side: 'right', pulseTrack: 'effort', pulseBase: 0.35 },
    camera: { dir: [0, 0.3, 1], fit: ['rightElbow', 'rightWrist', 'rightPalm'], pad: 0.3, k: 1.0, drift: 0, at: 2.25, fitTimeline: true, ...(o.camera || {}) },
    frame: { mode: 'fit', width: 760, height: 800, cx: 380, cy: 400 },
    stillAt: 2.25, keyFrames: [0, 1.125, 2.25, 3.375],
    shadow: { joints: ['rightToe', 'leftToe', 'rightAnkle', 'leftAnkle', 'pelvis'], blobs: [], bands: [] },
    props: [
      { type: 'bench', at: [0, 0, -0.08], yaw: 0, length: 1.0, height: 0.44 },
      { type: 'mat', block: true, at: [S.x, +tyc.toFixed(4), +tzc.toFixed(4)], size: [S.w, depth, S.th], ...(p.slope ? { rot: [[[1, 0, 0], p.slope]] } : {}), required: true, colour: '#4a4f58', edgeColour: '#3b3f46' },   // stool top
      leg(-1, -1), leg(1, -1), leg(-1, 1), leg(1, 1),
      // single-head dumbbell: handle from just below the little finger out past the thumb, one plate at the far end
      { type: 'foamRoller', r: D.r, length: D.len, colour: '#c9a26a', attach: 'rightHand', offset: along(D.len / 2 - D.back), rot: R },
      { type: 'foamRoller', r: D.plateR, length: D.plateT, colour: '#8c9196', attach: 'rightHand', offset: along(D.len - D.back - D.plateT / 2 - 0.006), rot: R },
      // source dumbbells (one per hand, required by the dumbbell-grasp recipe; removed and replaced by the fixed fist)
      { type: 'dumbbell', length: 0.28, plate: 0.045, attach: 'rightHand', ...ax }, { type: 'dumbbell', length: 0.28, plate: 0.045, attach: 'leftHand', ...gripAttach('left') },
    ],
    qa: { pins: [{ c: 'footR', when: 'always' }, { c: 'footL', when: 'always' }], straight: [], touch: [],
      allowContact: ['handL|thighL', 'forearmL|thighL', 'forearmL|shinL'] },
    v5: { groundShadow: false, hubGraspHands: ['right'] },
    wristDb: { version: 'r3', status: 'draft-awaiting-user-review', reviewed: false, releaseEligible: false },
  };
  return s;
}
