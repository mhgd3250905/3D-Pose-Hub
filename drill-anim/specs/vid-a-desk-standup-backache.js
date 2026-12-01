// vid-a-desk-standup-backache 久坐起身扶腰 (video clip library r2, 2026-12-01; tools/vid-library-r2). Not a training action: an 8 s
// everyday-scene loop for 久坐 explainer videos: sitting on the office chair (same chair / seat / feet as o-seated-catcow), the person
// leans forward, pushes up off the thighs with both hands, stands, puts both hands on the lower back and leans back a little (the
// "my back is stiff" gesture), then sits back down. Frame 240 == frame 0 (every key wraps to its start value).
//   0.0-0.6 seated still, palms on the thighs | 0.6-1.4 hip hinge (pelvis forward 30 deg) | 1.4-3.0 rise, palms ride the thighs
//   2.0-3.3 hands leave the thighs mid-rise and travel round the hips to the lower back | 3.6-4.7 lean back (pelvis -7, waist -8, chin up 5) | 5.3 upright
//   5.3-6.5 hands back to the thighs | 5.6-7.2 sit down (hinge 28 deg at 6.6) | 7.6 seated upright again.
// Hands are WORLD targets computed here: on the thighs = a point 72 % down the thigh seated (sliding up to 47 % as the body rises, so the
// arms can still reach), 7.5 cm above its axis (thigh from a 2-bone
// sagittal solve of hip -> ankle, so the palm follows the thigh as it rotates); on the back = a rest-frame point on the lumbar surface
// carried by the hips descriptor (restPtW), palm facing forward onto the back, fingers down and in. Between the two the hand path
// bulges 12 cm out to the side so it goes round the hip, never through it.
// Frame: head +Y, front +Z, body left +X.
import { build, keys, sg, r4, lerp, add, sub, mul, norm } from '../lib/home-anim.mjs';
import { restPtW, restToWorld, TH, SH } from '../lib/ss-geo.mjs';
import { perFrame, mix } from '../lib/flare2-r2.mjs';
const DUR = 8;
const rise = keys([[0, 0], [1.4, 0], [3.0, 1], [5.6, 1], [7.2, 0]], DUR);
const lean = keys([[0, 0], [0.6, 0], [1.4, 30], [3.0, 0], [3.6, 0], [4.2, -7], [4.7, -7], [5.3, 0], [5.6, 0], [6.6, 28], [7.6, 0]], DUR);
const waist = keys([[0, 0], [3.6, 0], [4.2, -8], [4.7, -8], [5.3, 0]], DUR);
const fwd = keys([[0, 0], [0.6, 0], [1.4, 0.05], [3.0, 0.39], [5.6, 0.39], [6.6, 0.08], [7.6, 0]], DUR);
const back = keys([[0, 0], [2.0, 0], [3.3, 1], [5.3, 1], [6.5, 0]], DUR);   // 0 palms on thighs -> 1 palms on the lower back
const PEL = t => [0, 0.57 + 0.375 * rise(t), 0.04 + fwd(t)];     // standing pelvis 0.945 (V5 armfix legs ~straight, as vid-f-idle-stand)
const HIPS = t => ({ up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], lean(t)]] });
const ANKLE = s => [sg(s) * 0.13, 0.084, 0.43];
const HIP_REST = s => [sg(s) * 0.0815, 0.852, 0.0057];
// knee by a sagittal 2-bone solve (knee forward of the hip-ankle line); returns unit thigh axis u and its upward normal n
function thigh(s, t) {
  const H = restPtW(HIPS(t), PEL(t), HIP_REST(s)), A = ANKLE(s);
  const dy = A[1] - H[1], dz = A[2] - H[2], d = Math.min(Math.hypot(dy, dz), TH + SH - 1e-4);
  const a = Math.acos(Math.max(-1, Math.min(1, (TH * TH + d * d - SH * SH) / (2 * TH * d))));
  const b0 = Math.atan2(dz, dy);                                  // angle of hip->ankle from +Y toward +Z
  const cand = [b0 + a, b0 - a].map(b => [0, Math.cos(b), Math.sin(b)]);
  const u = cand[0][2] > cand[1][2] ? cand[0] : cand[1];          // knee forward
  let n = [0, u[2], -u[1]]; if (n[1] < 0) n = mul(n, -1);         // perpendicular in the sagittal plane, pointing up / forward
  return { H, u, n };
}
const onThigh = (s, t) => { const { H, u, n } = thigh(s, t);
  return { palm: add(add(add(H, mul(u, (0.72 - 0.25 * rise(t)) * TH)), mul(n, 0.075)), [sg(s) * 0.035, 0, 0]), finger: norm(sub(u, mul(n, 0.35))),
    normal: norm(add(mul(n, -1), mul(u, 0.05))), pole: add(PEL(t), [sg(s) * 0.55, 0.23, -0.24]) }; };
const onBack = (s, t) => { const h = HIPS(t), P = PEL(t);
  return { palm: restPtW(h, P, [sg(s) * 0.09, 1.0, -0.135]), finger: norm(restToWorld(h, [-sg(s) * 0.35, -1, -0.1])),
    normal: norm(restToWorld(h, [0, 0, 1])), pole: restPtW(h, P, [sg(s) * 0.5, 1.08, -0.3]) }; };
const handAt = (s, t) => { const b = back(t), A = onThigh(s, t), B = onBack(s, t), bulge = Math.sin(Math.PI * b);
  return { palm: add(lerp(A.palm, B.palm, b), [sg(s) * 0.12 * bulge, 0.04 * bulge, -0.02 * bulge]), finger: norm(lerp(A.finger, B.finger, b)),
    normal: norm(lerp(A.normal, B.normal, b)), pole: lerp(A.pole, B.pole, b) }; };
const hand = s => ({ mode: 'free', frame: 'world', palmAt: t => r4(handAt(s, t).palm), finger: t => r4(handAt(s, t).finger),
  normal: t => r4(handAt(s, t).normal), pole: t => r4(handAt(s, t).pole) });
const P = build(DUR, {
  pelvis: t => r4(PEL(t)),
  hips: { up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], lean]] },
  chest: { waist: [[[1, 0, 0], waist]] },
  hands: { left: hand('left'), right: hand('right') },
  feet: {
    left: { mode: 'floor', at: [0.13, 0.43], heading: 6, pitch: 0, pole: [0.2, 0.5, 1.1] },
    right: { mode: 'floor', at: [-0.13, 0.43], heading: -6, pitch: 0, pole: [-0.2, 0.5, 1.1] },
  },
  constraints: [],
  solve: { vars: [], reg: {} },
}, { back });
export default {
  id: 'vid-a-desk-standup-backache', name: '久坐起身扶腰', nameEn: 'Stand Up From the Desk Chair, Hands on the Lower Back',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  timeline: { duration: DUR, tracks: P.tracks },
  pose: { base: P.base, deltas: P.deltas },
  v5r2: { fps: 30, head: perFrame(DUR, t => [+(5 * waist(t) / 8).toFixed(2), 0, 0]),
    hands: { left: perFrame(DUR, t => mix({ relax: 1 - 0.6 * back(t), open: 0.6 * back(t) })), right: perFrame(DUR, t => mix({ relax: 1 - 0.6 * back(t), open: 0.6 * back(t) })) } },
  highlight: { groups: [], side: 'both', pulseTrack: 'back', pulseBase: 0.3 },
  camera: { dir: [0.7, 0.2, 0.7], fit: ['head', 'leftToe', 'rightToe', 'pelvis', 'leftKnee', 'rightKnee', 'leftElbow', 'rightElbow'], pad: 0.12, k: 1, drift: 0, at: 4.2 },
  frame: { mode: 'fit', width: 600, height: 860, cx: 512, cy: 512 },
  stillAt: 4.2,
  shadow: { joints: ['leftToe', 'rightToe', 'leftAnkle', 'rightAnkle', 'pelvis'], blobs: [], bands: [] },
  props: [{ type: 'officeChair', at: [0, 0, 0.06], yaw: 0, seatY: 0.43 }],
  keyFrames: [0, 1.4, 3.0, 4.4, 6.6],
  qa: { pins: [{ c: 'footL', when: 'always' }, { c: 'footR', when: 'always' }],
    allowContact: ['handL|thighL', 'handR|thighR', 'handL|torso', 'handR|torso', 'forearmL|torso', 'forearmR|torso'] },
  vid: { library: 'vid-library-r2', status: 'draft-sample', reviewed: false, releaseEligible: false },
};
