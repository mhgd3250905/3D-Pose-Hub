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
  return [x+0.025, y+0.005, z-0.025];
};
const motion = build(duration,{
  pelvis:[0,0.949,0.008], hips:{up:[0,1,0], front:[0,0,1]},
  hands:{
    right:{mode:'free',frame:'world',wrist,finger:[-0.08,0.10,1],normal:[1,0,0],pole:[-0.39,0.99,-0.47],relax:0.65},
    left:{mode:'free',frame:'world',palmAt:palm,finger:[-0.87,-0.48,0.03],normal:[0.03,0.01,1],pole:[0.47,0.94,0.04],relax:0.22},
  },
  feet:{
    left:{mode:'floor',at:[0.135,0.035],heading:5,pitch:0},
    right:{mode:'floor',at:[-0.135,-0.035],heading:-5,pitch:0},
  },
  constraints:[],solve:{vars:[],reg:{}},
},{pull});

export default {
  id:'h-self-resisted-row',name:'站姿徒手自阻划船',nameEn:'Standing Self-Resisted Row',
  modelProfile:'training-human-v2plus',v2plus:{outfit:'compression',torso:'base',limbs:'base',hands:'base',skin:'realistic'},
  alignClavicles:false,fps:30,size:1080,
  timeline:{duration,tracks:motion.tracks},pose:{base:motion.base,deltas:motion.deltas},
  highlight:{groups:['lats','scapular','biceps'],side:'right',pulseTrack:'pull',pulseBase:0.3},
  camera:{dir:[-0.86,0.16,0.68],fit:['head','pelvis','leftElbow','rightElbow','leftWrist','rightWrist','leftToe','rightToe'],pad:0.12,k:1,drift:0,at:1.85},
  frame:{mode:'fit',width:800,cx:512,cy:520},props:[],keyFrames:[0,0.8,1.85,3.1],stillAt:1.85,
  qa:{pins:[{c:'footL',when:'always'},{c:'footR',when:'always'}],allowContact:['handL|handR','handL|forearmR']},
};
