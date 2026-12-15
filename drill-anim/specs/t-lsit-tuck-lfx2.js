import source from './t-lsit-tuck-lfx1.js';
import {floorSupport} from './_floor-support-r3.mjs';
import {keys} from './_home-armfix-r1.mjs';
const ext=keys([[0,0],[1.5,0],[2.5,1],[3,1],[4,0],[4.5,0],[5.5,1],[6,1],[7,0]],8);
export default floorSupport(source,'t-lsit-tuck-lfx2',{width:.26,z:-.10,tracks:{up:()=>1,ext},
  pose(t){
    const u=ext(t);
    return {pitch:-43+14*u,torso:-16+15*u,press:.06,offset:-.080+.048*u,spread:9-7*u,
      thigh:60-54*u,shin:-75+79*u,point:13+13*u};
  }
});
