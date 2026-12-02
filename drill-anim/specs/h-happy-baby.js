// Reclined bilateral hip flexion and abduction with the hands on the outer lower legs.
import {build,keys,TH,SH,norm} from './_home-armfix-r1.mjs';

const duration=10;
const open=keys([[0,0],[0.5,0],[2.5,1],[7.5,1],[9.5,0]],duration);
const sign=side=>side==='left'?1:-1;
function leg(side,t){
  const s=sign(side), p=open(t), hip=[-0.04759,0.10847,s*0.08154];
  const thigh=norm([0.78-0.08*p,0.14-0.095*p,s*(0.48+0.22*p)]);
  const shin=norm([-0.17+0.13*p,0.99,s*0.045]);
  const knee=hip.map((v,i)=>v+TH*thigh[i]);
  const ankle=knee.map((v,i)=>v+SH*shin[i]);
  return {knee,ankle,shin};
}
const hands={}, feet={};
for(const side of ['left','right']){
  const s=sign(side);
  hands[side]={mode:'free',frame:'world',palmAt:t=>{
    const {ankle,shin}=leg(side,t);
    return [ankle[0]-0.03*shin[0],ankle[1]-0.070,ankle[2]+s*0.0225];
  },finger:[-0.68,0.73,-s*0.03],normal:[0,0.06,-s],pole:[0.31,0.30,s*0.48],relax:0.35};
  feet[side]={mode:'free',frame:'world',ankle:t=>leg(side,t).ankle,pole:t=>leg(side,t).knee,
    rot:[[[0,1,0],-90],[[1,0,0],180],[[0,0,1],t=>-9+6*open(t)]]};
}
const motion=build(duration,{pelvis:[0,0.113,0],hips:{up:[1,0,0],front:[0,1,0]},hands,feet,constraints:[],solve:{vars:[],reg:{}}},{open});

export default {
  id:'h-happy-baby',name:'仰卧扶踝快乐婴儿式',nameEn:'Happy Baby Pose with Ankle Hold',
  modelProfile:'training-human-v2plus',v2plus:{outfit:'compression',torso:'base',limbs:'base',hands:'base',skin:'realistic'},
  alignClavicles:false,fps:30,size:1080,timeline:{duration,tracks:motion.tracks},pose:{base:motion.base,deltas:motion.deltas},
  highlight:{groups:['adductors','glute-max'],side:'both',pulseTrack:'open',pulseBase:0.3},
  camera:{dir:[-0.75,0.42,-0.60],fit:['head','leftShoulder','rightShoulder','pelvis','leftKnee','rightKnee','leftPalm','rightPalm','leftToe','rightToe'],pad:0.13,k:1,drift:0,at:5},
  frame:{mode:'fit',width:820,cx:512,cy:520},props:[{type:'mat',at:[0.16,0,0],size:[1.68,0.91,0.006]},{type:'mat',at:[0.66,0.020,0],size:[0.24,0.25,0.020]}],
  keyFrames:[0.3,1.5,5,8.5],stillAt:5,qa:{pins:[],jointPins:[{j:'pelvis'}],allowContact:['handL|shinL','handR|shinR']},
};
