// Right side demonstrated. Both hands travel together while the working upper arm
// rotates back from its shoulder; the opposite palm supplies forward resistance.
import { build, keys } from '../lib/home-anim.mjs';

const duration = 8;
const pull = keys([[0,0],[1.65,1],[2.05,1],[3.8,0]],4);
const wrist = t => {
  const p = pull(t);
  return [-0.067-0.059*p, 1.218-0.079*p, 0.427-0.25*p];
};
const palm = t => {
  const [x,y,z] = wrist(t);
  // R3 palm height over the inner wrist, fitted through the full pull and return.
  const u=pull(t);
  const clearanceMm=61.06 + u*(-109.54 + u*(269.48 + u*(-409.29 + u*(346.56 - 111.50*u))));
  return [x+0.015, y+clearanceMm/1000, z-0.033];
};
const motion = build(duration,{
  pelvis:[0,0.949,0.008], hips:{up:[0,1,0], front:[0,0,1]},
  hands:{
    right:{mode:'free',frame:'world',wrist,finger:[-0.08,0.10,1],normal:[1,0,0],pole:[-0.39,0.99,-0.47],elbowTwist:t=>17-7*pull(t),relax:0},
    left:{mode:'free',frame:'world',palmAt:palm,finger:[-1,0.10,0.20],normal:[0,-0.84,0.55],pole:[0.77,0.99,0.04],elbowTwist:t=>55.6+20*pull(t)+14.6*pull(t)**2,relax:0},
  },
  feet:{
    left:{mode:'floor',at:[0.135,0.035],heading:5,pitch:0},
    right:{mode:'floor',at:[-0.135,-0.035],heading:-5,pitch:0},
  },
  constraints:[],solve:{vars:[],reg:{}},
},{pull});

const s = {
  revisionOf:'h-self-resisted-row',alignBendPlanes:true,name:'站姿徒手自阻划船',nameEn:'Standing Self-Resisted Row',
  modelProfile:'training-human-v2plus',v2plus:{outfit:'compression',torso:'base',limbs:'base',hands:'base',skin:'realistic'},
  alignClavicles:false,fps:30,size:1080,
  timeline:{duration,tracks:motion.tracks},pose:{base:motion.base,deltas:motion.deltas},
  highlight:{groups:['lats','scapular','biceps'],side:'right',pulseTrack:'pull',pulseBase:0.3},
  camera:{dir:[-0.86,0.16,0.68],fit:['head','pelvis','leftElbow','rightElbow','leftWrist','rightWrist','leftToe','rightToe'],pad:0.12,k:1,drift:0,at:1.85},
  frame:{mode:'fit',width:800,cx:512,cy:520},props:[],keyFrames:[0,0.8,1.85,3.1],stillAt:1.85,
  qa:{pins:[{c:'footL',when:'always'},{c:'footR',when:'always'}],allowContact:['handL|handR','handL|forearmR']},
};
s.id='h-self-resisted-row-r2';
export default s;
