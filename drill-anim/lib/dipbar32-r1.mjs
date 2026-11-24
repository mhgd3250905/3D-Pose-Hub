// drill-anim/lib/dipbar32-r1.mjs [legacy-fix-r2 b2, 2026-11-23] Dip-bar 32 mm rule (abs-C lfx1 fix round 2, approved by hark-sk for t-pbar-support-swing): the hub bar-grasp
// fist is baked round a 32 mm bar; dip-bar specs that place the world-pinned wrist for a 40 mm bar (GN = 0.035 + (r - 0.016) = 0.039) leave
// the fist 4 mm into the bar. dipbar32(spec): dipBars r -> 0.016 and every world-frame hand wrist target moved (r - 0.016) along its own
// unit palm normal (the normal points from the wrist to the bar: wrist = bar - finger*GF - normal*GN), i.e. GN 0.039 -> 0.035.
export function dipbar32(s) {
  const bar = (s.props || []).find(p => p.type === 'dipBars'); if (!bar) throw Error('dipbar32: no dipBars');
  const d = (bar.r ?? 0.02) - 0.016; if (d <= 0) return s;
  const hands = {};
  for (const [side, h] of Object.entries(s.pose.base.hands)) {
    if (h.frame !== 'world' || !Array.isArray(h.wrist) || !Array.isArray(h.normal)) throw Error('dipbar32: ' + side + ' hand not a world-pinned wrist');
    const n = Math.hypot(...h.normal); hands[side] = { ...h, wrist: h.wrist.map((x, i) => +(x + d * h.normal[i] / n).toFixed(6)) };
  }
  for (const dl of Object.values(s.pose.deltas || {})) if (dl?.hands) throw Error('dipbar32: hand deltas present');
  return { ...s, pose: { ...s.pose, base: { ...s.pose.base, hands } }, props: s.props.map(p => p === bar ? { ...p, r: 0.016 } : p) };
}
