// In-place heel walk. Keep the two right-left pairs and the 46 mm swing
// of the archived r2 action. This spec depends only on the shared helpers.
import { armDir, armWrist, build, keys, sg } from './_home-armfix-r1.mjs';

const duration = 8;
const stride = 44 / 30;
const swing = 14 / 30;
const firstLift = 36 / 30;
const stepClearance = .046;
const footPitch = keys([[0,0],[.35,0],[.9,-19],[6.37,-19],[7.38,0]], duration);
const bodyShift = keys([[0,0],[.9,.098],[firstLift+swing,.098],
  [firstLift+stride,-.098],[firstLift+stride+swing,-.098],
  [firstLift+2*stride,.098],[firstLift+2*stride+swing,.098],
  [firstLift+3*stride,-.098],[firstLift+3*stride+swing,-.098],[6.37,0]], duration);

function clearance(side, time) {
  const offset = side === 'right' ? firstLift : firstLift+stride;
  const phase = [offset, offset+2*stride].find(start => time >= start && time <= start+swing);
  return phase === undefined ? 0 : stepClearance*Math.sin(Math.PI*(time-phase)/swing)**2;
}
const foot = side => {
  const lift = t => clearance(side, t);
  // Both forefeet stay up. Ease the swinging foot from 19 to 14 degrees.
  const pitch = t => footPitch(t) + 5*lift(t)/stepClearance;
  return {
    mode:'floor', floor:.00025,
    // Match the V6 heel's measured rocker through the entry and exit.
    // A planted ankle remains stationary during the weight transfers.
    at(t) {
      const a = pitch(t)*Math.PI/180;
      return [sg(side)*.089, -.04346*(1-Math.cos(a)) + .0839*Math.sin(a)];
    },
    lift, pitch, heading:0, pole:[sg(side)*.094,.67,.86],
  };
};
const hand = side => ({
  // Keep the original opposite-arm swing. Follow the bent forearm
  // with the fingers and distribute the roll above the wrist.
  mode:'free', frame:'chest',
  wrist:t => armWrist(side,12+sg(side)*bodyShift(t)*96,11,.457),
  finger:t => armDir(side,30+sg(side)*bodyShift(t)*96,-3),
  normal:[-sg(side),0,0], poleUp:[sg(side)*.45,1.02,-.18],
  elbowTwist:-sg(side)*49, upperArmTwist:-sg(side)*17,
});
const motion = build(duration,{
  pelvis:t => [bodyShift(t),.945-footPitch(t)*.00004,-.043+footPitch(t)*.0007],
  hips:{up:[0,1,0],front:[0,0,1],rot:[[[1,0,0],-2]]},
  hands:{left:hand('left'),right:hand('right')}, feet:{left:foot('left'),right:foot('right')},
  constraints:[], solve:{vars:[],reg:{}},
},{effort:t => -footPitch(t)/19});

export default {
  id:'h-heel-walk-r3', name:'原地脚跟踏步', nameEn:'In-Place Heel Walk',
  modelProfile:'training-human-v2plus', alignClavicles:false, alignBendPlanes:true, fps:30, size:1080,
  pose:{base:motion.base,deltas:motion.deltas}, timeline:{duration,tracks:motion.tracks},
  props:[], highlight:{groups:['tibialis'],side:'both',pulseTrack:'effort'},
  camera:{dir:[-.82,.12,1],fit:['head','leftPalm','rightPalm','pelvis','leftKnee','rightKnee','leftToe','rightToe'],pad:.16,k:1,at:43/30,drift:0},
  frame:{mode:'fit',width:770,cx:512,cy:512}, stillAt:43/30, keyFrames:[0,.9,1.2,43/30,50/30,87/30,131/30,175/30,6.37,7.38],
  shadow:{joints:['pelvis','leftToe','rightToe'],blobs:[],bands:[]},
  qa:{pins:[],straight:[],allowContact:[]}, reviewed:false, releaseEligible:false,
};
