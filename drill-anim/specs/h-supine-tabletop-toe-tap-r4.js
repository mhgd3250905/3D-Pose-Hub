// One right-left pair on a fixed pelvis. The shin on the other
// side stays horizontal. Keep the low back, head and palms on the mat.
import { build, keys, rot, sub, add, TH, SH } from './_home-armfix-r1.mjs';

const duration=8, matTop=.006;
const phase=start=>keys([[0,0],[start,0],[start+1.2,1],[start+1.5,1],[start+2.8,0]],duration);
const tap={right:phase(1),left:phase(4)};
const Z=[0,0,1], shoulder=[-.405,matTop+.1012,0];
const tilt=12, lower=-11.5, upper=4.45;
const waist=sub(shoulder,rot([-.28470529,-.00869729,0],Z,upper));
const pelvis=sub(waist,rot([-.12201651,-.00372741,0],Z,lower));
const feet={},hands={};
for (const [s,g] of [['left',-1],['right',1]]) {
  hands[s]={
    mode:'free',frame:'world',wrist:[.06765,matTop+(g < 0 ? .02992 : .02922),g*.265],
    finger:[1,0,g*.05],normal:[0,-1,0],relax:0,
    poleUp:[-.35*g,1.1,-.1],upperArmTwist:-60*g,elbowTwist:-74*g,
  };
  const hip=add(pelvis,rot([.04759,-.004532,g*.081543],Z,tilt));
  // From a tabletop start let the moving knee close slightly so the
  // toe can reach the 6 mm mat without extending the ankle farther.
  const alpha=t=>90-36.65*tap[s](t);
  const knee=t=>add(hip,rot([TH,0,0],Z,alpha(t)));
  const ankle=t=>add(knee(t),rot([SH,0,0],Z,alpha(t)-90-17*tap[s](t)));
  feet[s]={
    mode:'free',frame:'world',ankle,pole:knee,
    rot:[[[0,1,0],90],[Z,t=>82-87*tap[s](t)]],
  };
}
const motion=build(duration,{
  pelvis,hips:{up:[-1,0,0],front:[0,1,0],rot:[[Z,tilt]]},
  chest:{body:[[Z,lower-tilt]],waist:[[Z,upper-lower]]},
  hands,feet,constraints:[],solve:{vars:[],reg:{}},
},{effort:t=>tap.right(t)+tap.left(t),toeR:t=>6*tap.right(t),toeL:t=>6*tap.left(t)});
export default {
  id:'h-supine-tabletop-toe-tap-r4',revisionOf:'h-supine-tabletop-toe-tap-r3',
  name:'仰卧屈膝交替脚尖点地',nameEn:'Supine Tabletop Toe Taps',
  modelProfile:'training-human-v2plus',fps:30,size:1080,alignClavicles:false,
  v2plus:{outfit:'compression',torso:'base',limbs:'base',hands:'base',skin:'realistic'},
  breath:0,
  v6:{forefoot:{left:'toeL',right:'toeR'}},
  v5:{segmentedSpine:true,segmentedSpineAnchor:'chest'},
  timeline:{duration,tracks:motion.tracks},pose:{base:motion.base,deltas:motion.deltas},
  highlight:{groups:['abs'],side:'both',pulseTrack:'effort',pulseBase:.35},
  camera:{dir:[.18,.48,1],fit:['head','leftToe','rightToe','pelvis','leftPalm','rightPalm','leftKnee','rightKnee'],pad:.15,k:1,drift:0,at:2.35},
  frame:{mode:'fit',width:820,cx:512,cy:523},
  props:[{type:'mat',at:[.035,matTop,0],size:[1.95,.76,.006]}],
  stillAt:2.35,keyFrames:[0,1,1.6,2.35,4,4.6,5.35,7],
  qa:{pins:[],jointPins:['pelvis','leftPalm','rightPalm'].map(j=>({j})),allowContact:[]},
  reviewed:false,releaseEligible:false,
};
