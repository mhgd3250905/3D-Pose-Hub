// Preserve the solved 5 mm shoulder drop when the hand turns palm-up.
// The V6 driver otherwise copies rotations alone and leaves the hand floating.
import base from './forearms-A-lfx2.js';

export default {
  ...base,
  id: 'forearms-A-lfx3',
  revisionOf: base.id,
  v5: {...base.v5, scapulaShift: true}
};
