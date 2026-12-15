import old from './h-bear-rock-back.js';
import {sampleTrack} from './_draft-native8-r1.mjs';
import {bearAt,bearMotion} from './h-bear-plank-r5.js';

const {duration,tracks:{rock}}=old.timeline;
export default bearMotion(old,'h-bear-rock-back-r2',{rock},
  t=>bearAt(-.15*sampleTrack(rock,duration,t),.095));
