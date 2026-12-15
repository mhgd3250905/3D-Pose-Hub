// Retain one left lift and one right lift, each followed by a settled rest.
// The hands leave the mat before the chest turns. The hips stay put.
import old from './t-seated-straddle-lift-1leg-r5.js';
import { build, keys, DEG } from '../lib/home-anim.mjs';
import { TH, SH, UA, FA, bodyX, add, sub, nrm, reach, lerp, midJoint } from './_fb4a-body.mjs';

const turn = keys([[0,1],[2.6,1],[3.6,-1],[6.6,-1],[7.6,1]],8);
const handLift = keys([[0,0],[2.2,0],[2.6,1],[3.6,1],[4,0]],4);
const lift = keys([[0,0],[.15,0],[.45,1],[.75,1],[1.25,0]],4);
const liftL = t => t<4 ? lift(t) : 0;
const liftR = t => t<4 ? 0 : lift(t);
const pelvis = [0,.156,0];
const hips = {up:[0,1,0], front:[0,0,1], rot:[[[1,0,0],4]]};
const waist = yaw => [[[1,0,0],6],[[0,1,0],yaw]];
const body = t => bodyX(pelvis,hips,waist(43*turn(t)));

function foot(sign,raised) {
  // Swing the entire leg through 12 degrees around its own hip. A small
  // bend keeps the knee plane defined without exceeding the real reach.
  const hip = body(0).hip(sign===1?'left':'right');
  const span = reach(TH,SH,177.5);
  const rest = Math.asin((.0543-hip[1])/span)/DEG;
  const elev = t => rest + 12*raised(t);
  const x = sign*Math.sin(66*DEG), z = Math.cos(66*DEG);
  return {
    mode:'free', frame:'world',
    ankle:t => {
      const a=elev(t)*DEG, r=span*Math.cos(a);
      return add(hip,[x*r,span*Math.sin(a),z*r]);
    },
    pole:add(hip,[0,.8,0]), rot:[[[1,0,0],t=>-90-elev(t)],[[0,1,0],sign*66]],
  };
}

function hand(sign) {
  // Solve the planted reach at the actual V6 fingertip height. Bend the
  // elbow to clear the thigh, keeping each wrist above its original mark
  // until both hands are high enough to move to the opposite leg.
  const height = .14185 + sign*.00019, side = .03, straight = 176.25;
  function arm(t) {
    const a = 65*turn(t)*DEG, c = Math.cos(a), s = Math.sin(a);
    const shoulder = body(t).shoulder(sign===1?'left':'right');
    const advance = Math.sqrt(reach(UA,FA,straight)**2-(shoulder[1]-height)**2-side**2);
    const span = reach(UA,FA,lerp(straight,102,handLift(t)));
    const drop = Math.sqrt(span**2-advance**2-side**2);
    const wrist = add(shoulder,[advance*s+sign*side*c,-drop,advance*c-sign*side*s]);
    const pole = add(shoulder,[sign*.3*c-s,0,-sign*.3*s-c]);
    const finger = nrm(sub(wrist,midJoint(shoulder,wrist,UA,FA,pole)));
    return {wrist,pole,finger,normal:[-s-sign*.45*c,0,-c+sign*.45*s]};
  }
  return {
    mode:'free', frame:'world', relax:0, elbowTwist:sign*10,
    wrist:t=>arm(t).wrist, pole:t=>arm(t).pole, finger:t=>arm(t).finger, normal:t=>arm(t).normal,
  };
}

const motion = build(8,{
  pelvis, hips, chest:{waist:waist(t=>43*turn(t))},
  hands:{left:hand(1),right:hand(-1)}, feet:{left:foot(1,liftL),right:foot(-1,liftR)},
  constraints:[], solve:{vars:[],reg:{}},
},{liftL,liftR,handLift,leftSet:t=>t<2.2?1:0,rightSet:t=>t>=4&&t<6.2?1:0});

export default {
  ...old, id:'t-seated-straddle-lift-1leg-r6', revisionOf:old.id,
  alignBendPlanes:true, solveShoulders:false,
  timeline:{duration:8,tracks:motion.tracks}, pose:{base:motion.base,deltas:motion.deltas},
  reviewed:false, releaseEligible:false,
};
