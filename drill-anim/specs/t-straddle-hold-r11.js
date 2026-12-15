import source from './t-straddle-hold-r10b-sc1.js';
import {floorSupport} from './_floor-support-r3.mjs';
import {keys} from './_home-armfix-r1.mjs';
const up=keys([[0,0],[.7,0],[1.7,1],[6.5,1],[7.5,0]],8);
export default floorSupport(source,'t-straddle-hold-r11',{width:.12,z:.36,tracks:{up},
  pose(t){
    const u=up(t),a=-2.71+u*(12.11-.6*Math.cos(2*Math.PI*t/2.4));
    return {pitch:8+16*u,torso:38+6*u,press:.030+.015*u,offset:-.17+.07*u,spread:41+7*u,
      thigh:a+1,shin:a-1,point:10+22*u};
  }
});
