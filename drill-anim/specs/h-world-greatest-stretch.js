// h-world-greatest-stretch 弓步转体伸展 (world's greatest stretch, App catalog version, right leg forward) · fitness-b3 (Hark, 2026-12-04,
// branch qua/fitness-b3-hark).
// Built on the video-library master drill-anim/specs/vid-c-worlds-greatest-stretch.js (vid-library-r5, seen by the user 2026-12-02;
// file unchanged): same pose maths frame for frame, only re-timed into an App loop. Deep lunge, both palms flat on the mat on the
// INSIDE of the front (right) foot, back leg long with the knee off the mat -> the right elbow sinks toward the inside of the front
// ankle -> the chest turns open and the right hand reaches to the ceiling -> the hand comes back down to the mat while the hips
// shift back and the front leg straightens (front heel down, toes up) -> back into the lunge. About 2 s per move; one side (right leg
// forward), the app mirrors for the other side.
// The master's loop starts and ends in a high plank (P1, step in / step back). The App loop runs P2 -> P3 -> P4 -> P5 -> P2 only:
// every pose track of the master (one exact per-frame 'linear' track per pose value, drill-anim/lib/home-anim.mjs build) and its
// per-frame V5 head / finger rows are resampled through a piecewise-linear time map W (App time -> master time) over the master's
// P2 (1.7 s) ... P2' (11.0 s) window; P2' == P2, so the App loop closes. Each master move is cosine-eased with zero speed at both
// ends, so a linear stretch of a whole move keeps it smooth. Map (App s -> master s):
//   lunge hold 0-1.0 -> 1.7-2.7 | elbow sinks 1.0-3.0 -> 2.7-3.7 | hold 3.0-3.8 -> 3.7-4.7 | turn and reach up 3.8-5.8 -> 4.7-6.3 |
//   hold 5.8-6.8 -> 6.3-7.8 | hand back down + hips back, front leg long 6.8-9.0 -> 7.8-9.0 | hold 9.0-10.0 -> 9.0-10.0 |
//   back into the lunge (one hand at a time) 10.0-12.0 -> 10.0-11.0.
// In the master the hips start moving back while the reaching hand is still coming down (lands 0.6 s into the 1.2 s move); that
// overlap is kept (here: the palm lands at 7.9 s, the hips finish at 9.0 s).
// Frame (master): head -X, body faces the floor, body left = +Z, mat top y = 0.
import master from './vid-c-worlds-greatest-stretch.js';

const DUR = 12, FPS = 30;
export const WMAP = [[0, 1.7], [1.0, 2.7], [3.0, 3.7], [3.8, 4.7], [5.8, 6.3], [6.8, 7.8], [9.0, 9.0], [10.0, 10.0], [12.0, 11.0]];
export const W = tau => { for (let i = 0; i < WMAP.length - 1; i++) { const [a, ma] = WMAP[i], [b, mb] = WMAP[i + 1];
  if (tau <= b + 1e-9) return ma + (mb - ma) * (tau - a) / (b - a); } return WMAP[WMAP.length - 1][1]; };
// value of a master per-frame track at master time t (linear between its 30 fps samples)
const sampleTrack = (tr, t) => { const k = t * FPS, i = Math.min(tr.length - 2, Math.max(0, Math.floor(k))), s = Math.min(1, Math.max(0, k - i));
  return tr[i][1] + (tr[i + 1][1] - tr[i][1]) * s; };
const sampleRows = (rows, t) => { const k = t * FPS, i = Math.min(rows.length - 2, Math.max(0, Math.floor(k))), s = Math.min(1, Math.max(0, k - i));
  return rows[i].map((x, j) => +(x + (rows[i + 1][j] - x) * s).toFixed(2)); };
const N = DUR * FPS, T = Array.from({ length: N }, (_, k) => k / FPS);
const tracks = Object.fromEntries(Object.entries(master.timeline.tracks).map(([key, tr]) =>
  [key, T.map(tau => [+tau.toFixed(4), +sampleTrack(tr, W(tau)).toFixed(5), 'linear'])]));
const rows = arr => T.map(tau => sampleRows(arr, W(tau)));
const r2 = master.v5r2;
const base = structuredClone(master); delete base.timeline; delete base.v5r2; delete base.vid;
export default {
  ...base,
  id: 'h-world-greatest-stretch', name: '弓步转体伸展', nameEn: "World's Greatest Stretch",
  sourceBatch: 'fitness-b3', basedOn: 'vid-c-worlds-greatest-stretch',
  timeline: { duration: DUR, tracks },
  v5r2: { fps: 30, head: rows(r2.head), hands: { left: rows(r2.hands.left), right: rows(r2.hands.right) } },
  highlight: { groups: ['hip-flexors', 'obliques'], side: 'left', pulseAt: [2.5, 6.3, 9.5], pulseWidth: 0.9, pulseBase: 0.3 },
  // straight side view from the body's right, a little high, so the chest turn and the reaching arm read
  camera: { dir: [0, 0.35, -1], fit: ['head', 'leftPalm', 'rightPalm', 'leftToe', 'rightToe', 'pelvis', 'leftShoulder', 'rightShoulder', 'rightWrist', 'leftKnee', 'rightKnee'], pad: 0.12, k: 1, drift: 0, at: 6.3, fitTimeline: true },
  stillAt: 6.3,
  keyFrames: [0.5, 3.4, 6.3, 9.5],
  status: { reviewed: false, releaseEligible: false, qaStatus: 'sandbox-preview-awaiting-render-and-user-review' },
};
