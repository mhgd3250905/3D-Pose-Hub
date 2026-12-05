// fitness-r14 batch 2 (qua): loop seam check for specs with no still segment at the ends (cyclic running / jumping): per track, the
// step from the last frame back to frame 0 vs the largest frame-to-frame step inside the clip. ratio <= ~1 = the seam is an ordinary
// frame step (no jump).   node tools/fitness-r14-qua/seamcheck.mjs drill-anim/specs/<id>.js
import path from 'node:path';
const S = (await import(path.resolve(process.argv[2]))).default, tr = S.timeline.tracks;
let worst = { ratio: 0 };
for (const [k, a] of Object.entries(tr)) {
  let inner = 0; for (let i = 1; i < a.length; i++) inner = Math.max(inner, Math.abs(a[i][1] - a[i - 1][1]));
  const seam = Math.abs(a[0][1] - a[a.length - 1][1]), r = inner > 1e-9 ? seam / inner : (seam > 1e-9 ? Infinity : 0);
  if (r > worst.ratio) worst = { ratio: +r.toFixed(3), track: k, seam: +seam.toFixed(4), innerMax: +inner.toFixed(4) };
}
console.log(JSON.stringify({ id: S.id, frames: tr[Object.keys(tr)[0]].length, tracks: Object.keys(tr).length, seamWorst: worst }));
