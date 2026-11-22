// drill-anim/lib/lfx-offset-r1.mjs [legacy-fix-r2 b2, 2026-11-23]: additive per-frame offset on one hand target vector (wrist / palmAt /
// pole ...) of a spec, as three tracks + one-component deltas. engine.js blend: v = b + sum p * (d - b); with d = b + 1 the track value
// p is added as is. keys: [[t, [dx, dy, dz]], ...] in the hand target's own frame (world / hips / chest as the spec sets it), linear
// between keys; the loop is closed by the caller (give t = 0 and t = duration). Returns a new spec; the base spec object is not changed.
export function addHandOffset(spec, name, side, key, keys) {
  const h = spec.pose.base.hands[side], b = h?.[key];
  if (!Array.isArray(b) || b.length !== 3 || !b.every(Number.isFinite)) throw Error('lfx-offset: hands.' + side + '.' + key + ' is not a numeric base vector');
  const tracks = { ...spec.timeline.tracks }, deltas = { ...spec.pose.deltas };
  ['x', 'y', 'z'].forEach((c, i) => {
    const tn = name + c; if (tracks[tn] || deltas[tn]) throw Error('lfx-offset: track name taken ' + tn);
    tracks[tn] = keys.map(([t, v]) => [+t.toFixed(4), +v[i].toFixed(5), 'linear']);
    const d = [{}, {}, {}]; d[i] = b[i] + 1; deltas[tn] = { hands: { [side]: { [key]: d } } };
  });
  return { ...spec, timeline: { ...spec.timeline, tracks }, pose: { ...spec.pose, deltas } };
}
