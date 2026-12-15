import source from './t-vsit-lfx1.js';
import {floorSupport} from './_floor-support-r3.mjs';
// Hold a V by closing the hip angle without reclining the entire trunk.
export default floorSupport(source,'t-vsit-lfx2',{width:.235,z:-.025,tracks:{up:()=>1},
  pose:()=>({pitch:-38,torso:-12,press:.06,offset:-.078,spread:2,
    thigh:54,shin:52,point:32})
});
