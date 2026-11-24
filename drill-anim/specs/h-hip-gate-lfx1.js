// h-hip-gate-lfx1 (legacy-fix r2 batch 2 item 2c, 2026-11-23, codex/legacy-fix-r2-b2): built on h-hip-gate-r4.js (unchanged file).
// Probe (probe2 + measure.py, V5 + crotchfix r2): the left hand that steadies on the chair back ('扶椅') hovered 28.4 mm above the top of
// the backrest on every frame (static hand, wrist extension 73.5 deg). The hand cannot go lower: shoulder to wrist is already 0.482 of the
// 0.485 m arm (wrist at 0.909 m, the lowest it can reach is ~0.885 m).
// Change: backrest height above the seat 0.42 (prop default) -> BACK (+25 mm), so the backrest top comes up to the palm; seat height,
// chair place, the hand target, legs, timeline and camera unchanged.
import base from './h-hip-gate-r4.js';
const BACK = 0.445;
export default { ...base, id: 'h-hip-gate-lfx1', revisionOf: 'h-hip-gate-r4',
  props: base.props.map(p => p.type === 'chair' ? { ...p, back: BACK } : p) };
