import { armDir, armWrist, build, keys, sg } from '../lib/home-anim.mjs';

const duration = 8, height = .165;
const depth = keys([[0,0],[.4,0],[2.0,1],[2.35,1],[3.65,0]],4);
// A household bottom stair: the left sole remains on its top. The free right
// heel descends beside the stair with the toes lifted and immediately unloads.
const foot = {
  left: { mode:'floor', at:[.13,0], floor:height, heading:3, pitch:0, pole:[.13,.7,.85] },
  right: { mode:'floor', at:[-.084,.09], heading:0, pitch:t=>-6-10*depth(t),
    lift:t=>(height+.022)*(1-depth(t)**1.7), pole:[-.084,.7,.9] },
};
const hand=side=>({mode:'free',frame:'chest',wrist:t=>armWrist(side,24+33*depth(t),15,.445),
  finger:t=>armDir(side,24+33*depth(t),15),normal:[-sg(side),0,0],poleUp:[sg(side)*.51,1.08,-.25]});
const motion=build(duration,{
  pelvis:t=>[.083+.025*depth(t),.99,-.02-.085*depth(t)],
  hips:{up:[0,1,0],front:[0,0,1],rot:[[[1,0,0],t=>4+19*depth(t)]]},
  hands:{left:hand('left'),right:hand('right')},feet:foot,
  constraints:[{type:'reach',limb:'leftLeg',angle:t=>166-67*depth(t),weight:8}],
  solve:{vars:['py'],reg:{py:.015}},
},{down:depth});
export default {
  id:'h-step-down-heel-tap',name:'低台阶单腿下蹲点跟',nameEn:'Lateral Step-Down with Heel Tap',
  modelProfile:'training-human-v2plus',alignClavicles:false,fps:30,size:1080,
  timeline:{duration,tracks:motion.tracks},pose:{base:motion.base,deltas:motion.deltas},
  // wall is the existing solid box primitive. Its top is the entire stair tread.
  props:[{type:'wall',at:[.2725,0,.255],size:[.50,height,.62],base:'#595c64',rimK:.18}],
  highlight:{groups:['quadriceps','glute-max','hip-abductors'],side:'left',pulseTrack:'down'},
  camera:{dir:[-.65,.19,1],fit:['head','leftPalm','rightPalm','pelvis','leftKnee','rightKnee','leftToe','rightToe'],pad:.19,k:1,drift:0,at:2.0},
  frame:{mode:'fit',width:770,cx:512,cy:512},stillAt:2,keyFrames:[0,.4,1.15,2.0,2.35,3.0,3.65],
  shadow:{joints:['pelvis','leftToe','rightToe'],blobs:[],bands:[]},
  qa:{pins:[{c:'footL',when:'always'}],straight:[],allowContact:[]},
};
