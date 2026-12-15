import base from './h-band-d2-raise-r2.js';
// Use the chest-anchored spine from the first posed frame so the initial
// 30-degree torso turn does not depend on the previous loop's solver state.
export default {...base,id:'h-band-d2-raise-r3',revisionOf:base.id,
  v5:{...base.v5,segmentedSpine:true,segmentedSpineAnchor:'chest'}};
