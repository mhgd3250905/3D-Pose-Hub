// Static endpoint of the eight-second straight-arm lean. Preserve the
// original pulse, finger preset and camera, and hold the same pose throughout.
import source from './t-planche-lean-hold.js';
import {plancheSupport} from './t-planche-lean-r2.js';

export default {
  ...source,...plancheSupport(true),id:'t-planche-lean-hold-r2',revisionOf:source.id,
};
