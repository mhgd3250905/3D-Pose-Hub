import firstPass from './n-straddle-fold-r5.js';

// Anchor the chest explicitly so the spine fit starts and ends at the same pose.
export default {
  ...firstPass, id:'n-straddle-fold-r6', revisionOf:firstPass.id,
  v5:{...firstPass.v5,segmentedSpine:true,segmentedSpineAnchor:'chest'},
};
