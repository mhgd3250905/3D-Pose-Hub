// h-goblet-squat-lfx2 (legacy-fix r2 batch 2 item 2d, 2026-11-23, codex/legacy-fix-r2-b2): built on h-goblet-squat-lfx1 (hub rule: the V5
// shows the hub fixed fists on the kettlebell horns; unchanged file). Live problem (audit r2: both hands 15 mm into the trunk; probe2 + measure
// with the fists: hands 49 mm, forearms 31 mm into the chest on every frame): the wrist targets hold the bell against the sternum.
// Change: both wrist targets moved forward (+Z, the facing direction) by FWD on every frame through one constant delta track (lfxFwd), the
// keyframed wrist / pole / finger / normal paths otherwise unchanged; the kettlebell is rigid with the fists and moves with them.
import base from './h-goblet-squat-lfx1.js';
const FWD = 0.055, D = base.timeline.duration;
export default { ...base, id: 'h-goblet-squat-lfx2', revisionOf: 'h-goblet-squat-lfx1',
  timeline: { ...base.timeline, tracks: { ...base.timeline.tracks, lfxFwd: [[0, FWD, 'linear'], [D, FWD, 'linear']] } },
  pose: { ...base.pose, deltas: { ...base.pose.deltas, lfxFwd: { hands: { left: { wrist: [{}, {}, 1] }, right: { wrist: [{}, {}, 1] } } } } } };
