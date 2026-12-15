// Supine ankle support. Retain the mat, the thin head pad, and the original
// two-second opening, five-second hold and two-second return.
import old from './h-happy-baby.js';
import { build, keys, DEG } from '../lib/home-anim.mjs';
import { TH, SH, bodyX, add, lerp } from './_fb4a-body.mjs';

const open = keys([[0,0],[.5,0],[2.5,1],[7.5,1],[9.5,0]],10);
const pelvis = [0,.1099,0];
const hips = {...old.pose.base.hips, rot:[[[0,0,1],-2.6]]};
const body = bodyX(pelvis,hips);
const spread = t => lerp(60.5,68,open(t));

function leg(sign,t) {
  // Open the knees outside the torso and lower both knees towards the mat.
  // The ankle sits directly above the knee throughout the movement.
  const angle = spread(t)*DEG, rise = lerp(.195,.125,open(t));
  const span = Math.sqrt(TH*TH-rise*rise);
  const hip = body.hip(sign===1 ? 'left' : 'right');
  const knee = add(hip,[span*Math.cos(angle),rise,sign*span*Math.sin(angle)]);
  return {knee, ankle:add(knee,[0,SH,0])};
}
function foot(sign) {
  return {
    mode:'free', frame:'world', ankle:t=>leg(sign,t).ankle, pole:t=>leg(sign,t).knee,
    // Let the toes follow the bend plane instead of turning against the shin.
    thighTwist:sign*11.5, rot:[[[1,0,0],180],[[0,1,0],t=>-90-sign*spread(t)]],
  };
}
function hand(sign) {
  // Reach between the knees. The inside of each fixed V6 hand meets the
  // lower shin about 8.5 cm above the ankle, leaving the shoe and wrist clear.
  const inward = sign===1 ? .043 : .04204;
  return {
    mode:'free', frame:'world',
    palmAt:t=>add(leg(sign,t).ankle,[.037,-.156,-sign*(inward+.00085*open(t))]),
    finger:[-.42,1,sign*.245], normal:[-.5,.06,sign],
    pole:[.363,.30,sign*.12], relax:.35, elbowTwist:-sign*73,
  };
}
const motion = build(10,{
  pelvis, hips, chest:{waist:[[[0,0,1],3.41]]},
  hands:{left:hand(1),right:hand(-1)}, feet:{left:foot(1),right:foot(-1)},
  constraints:[], solve:{vars:[],reg:{}},
},{open});

export default {
  ...old, id:'h-happy-baby-r2', revisionOf:old.id, alignBendPlanes:true,
  timeline:{duration:10,tracks:motion.tracks}, pose:{base:motion.base,deltas:motion.deltas},
  reviewed:false, releaseEligible:false,
};
