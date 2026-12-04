// h-rolling-like-a-ball 团身滚背 (Pilates Rolling Like a Ball) · fitness-b7 (2026-12-04, sandbox draft).
// Sit near the front of the mat, hands holding the shins just above the ankles, knees to the chest, heels close to the seat,
// feet off the mat: balance just behind the sit bones in a round "ball" (lower and upper back curled, head slightly bowed toward
// the knees and fixed with the chest the whole time). Keeping the ball shape, roll back to the shoulder blades (head never touches),
// pause, roll forward to the seated balance without the feet touching down; hold. Rhythm 1 - 0.3 - 1 - 1, two reps per loop.
// Frame: head +Y, front +Z, body left +X (as h-double-pigeon). The ball is rigid (fixed hips/spine/legs/arms shape); it rolls about
// world X: body pitch PHI (negative = back). C is a point fixed in the body (CREL from the pelvis joint); its height HC(PHI) is the
// measured lift that puts the lowest back point on the mat (calibrated on the V5 body over the PHI range, so the contact runs along
// the spine, never through the mat or above it), and its travel is zC = integral HC dPHI (no-slip rolling of a convex shape).
import { build, keys, leg, sg, r4, DEG } from './_home-armfix-r1.mjs';
const n3 = v => { const l = Math.hypot(...v); return v.map(c => c / l); };
export const PB = -62, PR = -140;                      // body pitch: seated balance / on the shoulder blades
export const LUMB = 24, THOR = 32, HIPF = 112, KNEE = 140;
const CREL = [0, 0.16, 0.08];
// height table HC(PHI) (m), PHI in deg from PB down to PR; filled from the V5 floor calibration (lowest torso point -> +1 mm)
export const HC_T = [[-55.0,  0.2876],  [-62.0,  0.2813],  [-69.0,  0.2707],  [-76.0,  0.2602],  [-83.0,  0.247],  [-90.0,  0.2338],  [-97.0,  0.2201],  [-104.0,  0.2051],  [-111.0,  0.189],  [-118.0,  0.1719],  [-125.0,  0.1524],  [-132.0,  0.1308],  [-139.0,  0.108],  [-146.0,  0.1026],  [-153.0,  0.1233]];
const interp = (T, x) => { const s = [...T].sort((a, b) => a[0] - b[0]); if (x <= s[0][0]) return s[0][1]; for (let i = 1; i < s.length; i++) if (x <= s[i][0]) { const u = (x - s[i - 1][0]) / (s[i][0] - s[i - 1][0]); return s[i - 1][1] + (s[i][1] - s[i - 1][1]) * u; } return s[s.length - 1][1]; };
export function make(id, DUR, phi, HC = HC_T) {
  const rx = (v, a) => { const c = Math.cos(a * DEG), s = Math.sin(a * DEG); return [v[0], v[1] * c - v[2] * s, v[1] * s + v[2] * c]; };
  // rolling without slipping on a convex back: the centre's horizontal travel is the integral of its height (support distance) over PHI
  const zC = p => { const n = 60; let z = 0; for (let i = 0; i < n; i++) { const a = PB + (p - PB) * (i + 0.5) / n; z += interp(HC, a); } return z * (p - PB) / n * DEG; };
  const pelvis = t => { const p = phi(t), C = [0, interp(HC, p), zC(p) + 0.05], d = rx(CREL.map(x => -x), p); return r4(C.map((x, i) => x + d[i])); };
  const L = s => leg(s, HIPF, KNEE);
  const foot = s => { const g = L(s); return { mode: 'free', frame: 'hips', ankle: g.ankle, rot: [[[1, 0, 0], -(HIPF - KNEE) + 15]], poleLow: [sg(s) * 0.12, 0.9, 0.9] }; };
  // hands on the front of the shins just above the ankles (70 % from the knee), fingers wrapping toward the midline
  const hand = s => { const g = L(s), K = g.knee, A = g.ankle, d = n3(A.map((x, i) => x - K[i])), fr = n3([0, -d[2], d[1]]);   // shin front (perp. in the sagittal plane)
    const fwd = fr[2] < 0 ? fr.map(x => -x) : fr;
    const P = K.map((x, i) => x + (A[i] - x) * 0.70 + fwd[i] * 0.051);
    return { mode: 'free', frame: 'hips', palmAt: r4([P[0] + sg(s) * 0.02, P[1], P[2]]), finger: r4(n3([-sg(s) * 0.8, d[1] * 0.5, d[2] * 0.5])),
      normal: r4(n3([-sg(s) * 0.25, -fwd[1], -fwd[2]])), poleUp: [sg(s) * 0.7, 1.0, -0.1] }; };
  const C = build(DUR, {
    pelvis,
    hips: { up: [0, 1, 0], front: [0, 0, 1], rot: [[[1, 0, 0], t => phi(t)]] },
    chest: { body: [[[1, 0, 0], LUMB]], waist: [[[1, 0, 0], THOR]] },
    feet: { left: foot('left'), right: foot('right') },
    hands: { left: hand('left'), right: hand('right') },
  }, { roll: t => (PB - phi(t)) / (PB - PR) });
  return {
    id, name: '团身滚背', nameEn: 'Rolling Like a Ball',
    modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
    v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
    v5: { groundShadow: false, segmentedSpine: true, segmentedSpineAnchor: 'rig', headFlexDeg: 30 },
    timeline: { duration: DUR, tracks: C.tracks },
    pose: { base: C.base, deltas: C.deltas },
    camera: { dir: [1, 0.3, 0.15], fit: ['head', 'pelvis', 'leftShoulder', 'rightShoulder', 'leftKnee', 'rightKnee', 'leftToe', 'rightToe', 'leftPalm', 'rightPalm'],
      pad: 0.12, k: 1, at: 0.3, drift: 0, fitTimeline: true },
    frame: { mode: 'fit', width: 930, height: 780, cx: 512, cy: 550 },
    props: [{ type: 'mat', at: [0, 0, -0.2], yaw: 90, size: [1.6, 0.7, 0.006] }],
    highlight: { groups: ['abs'], side: 'both', pulseTrack: 'roll', pulseBase: 0.3 },
    keyFrames: [0.3, 0.97, 1.6, 2.27], stillAt: 0.3,
    qa: { pins: [], allowContact: ['thighL|torso', 'thighR|torso', 'handL|shinL', 'handR|shinR', 'forearmL|thighL', 'forearmR|thighR', 'forearmL|shinL', 'forearmR|shinR'] },
  };
}
// 6.5 s loop, two reps: 1 s back, 0.3 s on the shoulder blades, 1 s forward, ~1 s seated balance
const DUR = 6.5;
const phi = keys([[0, PB], [0.45, PB], [1.45, PR], [1.75, PR], [2.75, PB], [3.7, PB], [4.7, PR], [5.0, PR], [6.0, PB]], DUR);
export default make('h-rolling-like-a-ball', DUR, phi);
