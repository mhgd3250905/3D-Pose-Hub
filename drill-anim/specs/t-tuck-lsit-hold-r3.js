import base from './t-tuck-lsit-hold-r2.js';

// The trunk keeps the same pose on the first and last frame.
export default {...base,id:'t-tuck-lsit-hold-r3',revisionOf:base.id,
  v5:{...base.v5,segmentedSpine:true,segmentedSpineAnchor:'chest'}};
