import old from './s-frog-r3-gc1.js';
import { frog } from './h-frog-rock-r2.js';
import { keys } from '../lib/home-anim.mjs';

const settle = keys([[0,0],[.6,0],[2.3,1],[6.2,1],[7.6,0]],8);
export default {
  ...old,id:'s-frog-r4',revisionOf:old.id,
  ...frog(8,settle,.022,'open'),
  // Convert the original view to the shared head-to-minus-X coordinates.
  camera:{...old.camera,dir:[.6,.45,.8],fitTimeline:true,drift:0},
  keyFrames:[.3,2.3,3.8,6.2,7.6],
};
