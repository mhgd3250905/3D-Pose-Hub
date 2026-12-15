import source from './t-lsit-wide-lfx1.js';
import {floorSupport} from './_floor-support-r3.mjs';
// Three slow breaths followed by a quiet return to the loop boundary.
export default floorSupport(source,'t-lsit-wide-lfx2',{width:.235,z:-.10,sideways:true,
  pose(t){
    const a=t<7.2?8.3-.5*Math.cos(2*Math.PI*t/2.4):7.8;
    return {pitch:-34,torso:5,press:.06,offset:-.056,spread:34,
      thigh:a+1,shin:a-1,point:31};
  }
});
