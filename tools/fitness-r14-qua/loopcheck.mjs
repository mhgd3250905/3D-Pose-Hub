// fitness-r14 (qua): loop seam check on the spec tracks (no browser). Every track's value at t = 0 vs its value at t = duration and
// at the last frame (duration - 1/30); prints the worst absolute difference per pair (tracks are unitless keys / deg / m).
//   node tools/fitness-r14-qua/loopcheck.mjs drill-anim/specs/<id>.js
import path from 'node:path';
const m = await import(path.resolve(process.argv[2]));
const S = m.default, D = S.timeline.duration, tr = S.timeline.tracks;
const at = (k, t) => { const a = tr[k]; if (t <= a[0][0]) return a[0][1]; for (let i = 1; i < a.length; i++) if (t <= a[i][0] + 1e-9) { const [t0, v0] = a[i - 1], [t1, v1] = a[i]; return v0 + (v1 - v0) * (t - t0) / ((t1 - t0) || 1); } return a[a.length - 1][1]; };
let endW = 0, lastW = 0, kE = '', kL = '';
for (const k of Object.keys(tr)) { const d0 = Math.abs(at(k, 0) - at(k, D)), d1 = Math.abs(at(k, 0) - at(k, D - 1 / 30)); if (d0 > endW) { endW = d0; kE = k; } if (d1 > lastW) { lastW = d1; kL = k; } }
console.log(JSON.stringify({ id: S.id, duration: D, frames: Math.round(D * 30), tracks: Object.keys(tr).length, firstVsEnd: +endW.toFixed(5), firstVsEndKey: kE, firstVsLastFrame: +lastW.toFixed(5), firstVsLastFrameKey: kL }));
