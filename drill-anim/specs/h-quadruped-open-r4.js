import original from './h-quadruped-open-r3.js';

// Share the turn between the spine segments. The exact chest anchor keeps
// the planted wrist fixed even where the default spine fit changes branch.
export default {
  ...original,id:'h-quadruped-open-r4',revisionOf:original.id,
  v5:{...original.v5,segmentedSpine:true,segmentedSpineAnchor:'chest'},
};
