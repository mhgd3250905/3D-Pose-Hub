// The right arm stays spread on the floor. The left palm gently rolls the rib cage
// away from it while the hips turn less and the legs remain long and supported.
import { build, keys } from '../lib/home-anim.mjs';

const duration = 10;
const open = keys([[0,0],[0.5,0],[2.5,1],[7.5,1],[9.5,0]], duration);
const motion = build(duration, {
  pelvis:t => [-0.025*open(t), 0.142+0.009*open(t), 0],
  hips:{up:[0,0,1],front:[0,-1,0],rot:[[[0,0,1], t=>2+10*open(t)]]},
  chest:{waist:[[[0,0,1],t=>3+20*open(t)],[[1,0,0],t=>-1-7*open(t)]]},
  hands:{
    right:{mode:'floor',at:[-0.654,0.376],finger:[-1,0.05],pole:[-0.47,0,0.13]},
    left:{mode:'floor',at:[0.255,0.368],finger:[0.13,1],pole:[0.36,0.30,-0.24]},
  },
  feet:{
    right:{mode:'floor',at:[-0.105,-0.865],heading:-3,pitch:165,pole:[-0.13,-0.18,-0.46]},
    left:{mode:'floor',at:[0.118,-0.857],heading:3,pitch:162,pole:[0.36,-0.06,-0.46]},
  },
  constraints:[],solve:{vars:[],reg:{}},
}, {open});
export default {
  id:'h-prone-pec-stretch',name:'俯卧单臂开胸拉伸',nameEn:'Prone Single-Arm Chest Stretch',
  modelProfile:'training-human-v2plus',v2plus:{outfit:'compression',torso:'base',limbs:'base',hands:'base',skin:'realistic'},
  alignClavicles:false,fps:30,size:1080,
  timeline:{duration,tracks:motion.tracks},pose:{base:motion.base,deltas:motion.deltas},
  highlight:{groups:['chest'],side:'right',pulseTrack:'open',pulseBase:0.3},
  camera:{dir:[0.56,0.72,0.73],fit:['head','leftShoulder','rightShoulder','pelvis','leftToe','rightToe','leftPalm','rightPalm','leftElbow','rightElbow'],pad:0.13,k:1,drift:0,at:5},
  frame:{mode:'fit',width:820,cx:512,cy:520},props:[{type:'mat',at:[-0.15,0,-0.11],size:[1.35,2.06,0.006]}],
  keyFrames:[0.25,1.55,5,8.5],stillAt:5,
  qa:{pins:[{c:'handL',when:'always'},{c:'handR',when:'always'}],jointPins:[{j:'leftAnkle'},{j:'rightAnkle'}],allowContact:[]},
};
