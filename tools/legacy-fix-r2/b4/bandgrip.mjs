// [legacy-fix-r2 b4, 2026-11-23] Band / towel grip spec writer (tool layer, no runtime / renderer / original spec change).
// For a band or towel action whose recipe hands are fixed-grasp but whose V5 hand is the open hand: writes a thin lfx spec that imports the
// live spec unchanged and
//   - closes the holding hand(s) with the V5 native grip (v5.grip on one side, v5.grip2 on the other; installGrip in
//     tools/v5/runtime/v5-hub.js unchanged): fingers and thumb wrapped once at install round a cylinder on the hand bone +Z axis,
//     centre cx / cy (hand bind frame, right-hand sign; mirrored for the left), radius r, thumb wrap thumbXs / thumbLift, no V5 dumbbell;
//   - re-aims every band end the spec attaches to that hand bone onto the wrapped channel: all of that hand's band points move by one
//     (dx, dy) in the hand frame (z kept), chosen so the reference point lands on the channel centre. Reference = the midpoint of the
//     longest band segment with both ends on that hand (the strip across the palm of a handle loop), else the mean of that hand's band
//     points. So a loop keeps its shape and a single end lands in the channel.
//   - v5.scapulaShift true when the source translates the shoulders (the band ends sit on the hub hand; plain V5 copies rotations only).
//   - optional --exit z (metres along the hand +Z = thumb side; negative = little-finger side): a band whose end sits in the channel but
//     leaves the fist across the fingers (it would pierce them) is split at that end into a short inner piece along the channel axis
//     (channel centre -> (cx, cy, z), hidden inside the closed fingers) and the outer piece from (cx, cy, z) to its other end, so the band
//     comes out of the end of the fist. Only band ends that are the single hand end of their segment are split (handle loops are not).
//   node tools/legacy-fix-r2/b4/bandgrip.mjs <baseSpecRel> <newId> <sides(left,right|right)> <r> [cy] [--exit z] [--note "text"]
import fs from 'node:fs'; import path from 'node:path'; import { pathToFileURL, fileURLToPath } from 'node:url';
const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const a = process.argv.slice(2), ni = a.indexOf('--note'), note = ni >= 0 ? a[ni + 1] : '', xi = a.indexOf('--exit'), EXIT = xi >= 0 ? +a[xi + 1] : null;
const [baseRel, newId, sidesArg, rArg, cyArg] = a.filter((x, i) => !x.startsWith('--') && !(ni >= 0 && i === ni + 1) && !(xi >= 0 && i === xi + 1));
const GRIP1 = { cx: -0.09564, cy: -0.02992, r: 0.016, thumbXs: -0.06, thumbLift: 0.006 };
const r = +rArg, top = GRIP1.cy + GRIP1.r, cy = cyArg !== undefined ? +cyArg : +(top - r).toFixed(5);   // keep the palm-side top of the channel where GRIP1 has it
const sides = sidesArg.split(',');
const spec = (await import(pathToFileURL(path.join(REPO, baseRel)).href)).default;
const nz = v => Array.isArray(v) && v.some(x => Math.abs(x) > 1e-9), p0 = spec.pose || {};
const shifts = nz(p0.base?.shoulders?.shift) || Object.values(p0.deltas || {}).some(d => nz(d?.shoulders?.shift));
const isHandEnd = (e, s) => e && typeof e === 'object' && !Array.isArray(e) && e.bone === s + 'Hand';
const delta = {};
for (const s of sides) {
  const sx = s === 'left' ? -1 : 1, pts = [], segs = [];
  for (const p of spec.props || []) if (p.type === 'band') {
    const A = isHandEnd(p.from, s), B = isHandEnd(p.to, s);
    if (A) pts.push(p.from.offset); if (B) pts.push(p.to.offset);
    if (A && B) segs.push([p.from.offset, p.to.offset]);
  }
  if (!pts.length) throw Error('no band end on ' + s + 'Hand');
  let ref;
  if (segs.length) { const L = q => Math.hypot(q[0][0] - q[1][0], q[0][1] - q[1][1], q[0][2] - q[1][2]); const g = segs.reduce((m, q) => L(q) > L(m) ? q : m); ref = [0, 1].map(k => (g[0][k] + g[1][k]) / 2); }
  else ref = [0, 1].map(k => pts.reduce((t, q) => t + q[k], 0) / pts.length);
  delta[s] = [+(sx * GRIP1.cx - ref[0]).toFixed(6), +(cy - ref[1]).toFixed(6)];
}
const g = s => ({ side: s, dumbbell: false, cx: GRIP1.cx, cy, r, thumbXs: GRIP1.thumbXs, thumbLift: GRIP1.thumbLift });
const v5 = { ...(spec.v5 || {}), ...(shifts ? { scapulaShift: true } : {}), grip: g(sides[0]), ...(sides[1] ? { grip2: g(sides[1]) } : {}) };
const baseFile = './' + path.basename(baseRel);
const src = `// ${newId} (legacy-fix r2 batch 4, 2026-11-23, codex/legacy-fix-r2-b4): built on ${path.basename(baseRel)} (unchanged file).
// Band / towel grip (tools/legacy-fix-r2/b4/bandgrip.mjs): the recipe hands are fixed-grasp but V5 drew the open hand round the band.
// V5 native grip on ${sides.join(' + ')} (v5.grip${sides[1] ? ' / v5.grip2' : ''}: fingers and thumb wrapped once at install round a ${(2 * r * 1000).toFixed(0)} mm channel on the hand
// bone +Z axis, centre ${GRIP1.cx} / ${cy}, thumb wrap ${GRIP1.thumbXs} / lift ${GRIP1.thumbLift}, no V5 dumbbell)${shifts ? ', v5.scapulaShift true (the source translates the shoulders)' : ''};
// every band end on that hand bone moved by one (dx, dy) in the hand frame so the band runs through the channel: ${sides.map(s => s + ' ' + JSON.stringify(delta[s])).join(', ')}.
${EXIT !== null ? `// --exit ${EXIT}: each single hand end of a band is split into an inner piece along the channel (centre -> z ${EXIT}) and the outer piece from there,\n// so the band leaves the fist at its ${EXIT < 0 ? 'little-finger' : 'thumb'} end instead of through the fingers.\n` : ''}${note ? '// ' + note + '\n' : ''}// Pose, timeline, other props, camera unchanged.
import base from '${baseFile}';
const D = ${JSON.stringify(delta)};
const mv = e => (e && typeof e === 'object' && !Array.isArray(e) && typeof e.bone === 'string' && D[e.bone.replace(/Hand$/, '')] && /Hand$/.test(e.bone))
  ? { ...e, offset: [+(e.offset[0] + D[e.bone.replace(/Hand$/, '')][0]).toFixed(6), +(e.offset[1] + D[e.bone.replace(/Hand$/, '')][1]).toFixed(6), e.offset[2]] } : e;
${EXIT === null ? `export default { ...base, id: '${newId}', revisionOf: base.id, v5: ${JSON.stringify(v5)},
  props: base.props.map(p => p.type === 'band' ? { ...p, from: mv(p.from), to: mv(p.to) } : p) };` :
`const Z = ${EXIT}, isH = e => e && typeof e === 'object' && !Array.isArray(e) && typeof e.bone === 'string' && /Hand$/.test(e.bone) && D[e.bone.replace(/Hand$/, '')];
const atZ = e => ({ ...e, offset: [e.offset[0], e.offset[1], Z] });
// split: [hand end -> other] becomes [hand end -> hand end at Z] + [hand end at Z -> other]; a segment with both ends on hands splits at both
const split = p => { const f = mv(p.from), t = mv(p.to), out = [];
  if (isH(p.from)) out.push({ ...p, from: f, to: atZ(f) });
  out.push({ ...p, from: isH(p.from) ? atZ(f) : f, to: isH(p.to) ? atZ(t) : t });
  if (isH(p.to)) out.push({ ...p, from: atZ(t), to: t });
  return out; };
export default { ...base, id: '${newId}', revisionOf: base.id, v5: ${JSON.stringify(v5)},
  props: base.props.flatMap(p => p.type === 'band' ? split(p) : [p]) };`}
`;
const out = path.join(REPO, 'drill-anim/specs', newId + '.js'); fs.writeFileSync(out, src);
console.log(JSON.stringify({ out: path.relative(REPO, out), delta, v5 }));
