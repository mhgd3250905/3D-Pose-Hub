// Hold the supported trunk at the same pose from the first frame.
// Only the two segments of the original neck track move.
import source from './h-prone-bench-head-lift-r2.js';
export default {...source,id:'h-prone-bench-head-lift-r3',revisionOf:source.id,
  v5:{...source.v5,segmentedSpine:true,segmentedSpineAnchor:'chest'}};
