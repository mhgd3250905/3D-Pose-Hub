// n-wide-fold-lfx1 (legacy-fix r2 batch 2 item 2c, 2026-11-23, codex/legacy-fix-r2-b2): built on n-wide-fold-kn1.js (unchanged file).
// Probe (probe2 + measure.py, V5 + crotchfix r2): both palms rest on their targets (palmAt y 0.502) but the chair seat is 0.45 m, so the
// hands hovered 47-48 mm above the seat on every frame (wrist extension 64-73 deg). The targets cannot simply go down: at the shallow end of
// the fold the shoulder-to-wrist distance is already 0.453 of the 0.485 m arm, and a palm 45 mm lower is out of reach.
// Change: chair seat height 0.45 -> SEAT (a dining / desk chair height); hands, fold, legs, timeline and camera unchanged, so the
// palms that already reach their targets now lie on the seat.
import base from './n-wide-fold-kn1.js';
const SEAT = 0.494;
export default { ...base, id: 'n-wide-fold-lfx1', revisionOf: 'n-wide-fold-kn1',
  props: base.props.map(p => p.type === 'chair' ? { ...p, height: SEAT } : p) };
