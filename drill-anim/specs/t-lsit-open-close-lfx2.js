import source from './t-lsit-open-close-lfx1.js';
import {floorSupport} from './_floor-support-r3.mjs';
import {keys} from './_home-armfix-r1.mjs';
const open=keys([[0,0],[1.6,0],[2.6,1],[3.1,1],[4.1,0],[4.6,0],[5.6,1],[6.1,1],[7.1,0]],8);
export default floorSupport(source,'t-lsit-open-close-lfx2',{width:.235,z:-.10,sideways:true,
  pose(t){
    const u=open(t),a=7.8+2*u;
    return {pitch:-34,torso:5,press:.06,offset:-.056,spread:2+22*u,
      thigh:a+1,shin:a-1,point:31};
  }
});
