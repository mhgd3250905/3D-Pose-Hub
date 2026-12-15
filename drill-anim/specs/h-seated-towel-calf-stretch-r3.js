// Long sitting, right heel grounded. Both ends of a rolled towel stay under tension
// as the forefoot rotates toward the shin. The other foot is comfortably relaxed.
import {build, keys, sg} from '../lib/home-anim.mjs';
import {G, gripPoseFixed} from '../../tools/action-completion-v3-r2/fixed-bar-grip-r1.mjs';

const duration = 10;
const stretch = keys([[0,0],[0.5,0],[2.4,1],[7.6,1],[9.5,0]],duration);
const pitch = t => -76-18*stretch(t);
const footX = -0.105, footZ = 0.82165;
const endPoint = side => [side==='left'?0.061:-0.066, -0.037, 0.142];
const edge = side => [side==='left'?0.068:-0.074, -0.063, 0.142];
const corner = side => [side==='left'?0.066:-0.071, -0.093, 0.142];
// Back-of-heel extrema in the approved shoe, used only for the towel end paths.
// The actual ankle height is solved independently by the engine's floor contact.
const heelProfile = [[-0.0808,-0.0474],[-0.0786,-0.0477],[-0.0639,-0.0493],[-0.0569,-0.0486]];
function towelGrip(side, t) {
  const angle = pitch(t)*Math.PI/180, co = Math.cos(angle), si = Math.sin(angle);
  const heelHeight = 0.0025-Math.min(...heelProfile.map(([y,z])=>co*y-si*z));
  const [x,y,z] = endPoint(side);
  const point = [footX+x,heelHeight+co*y-si*z,footZ+si*y+co*z];
  // Keep the towel taut to the thumb-side exit, with the fist in line with the forearm.
  const delta = [sg(side)*0.052,0.155,-0.445];
  const centre = point.map((v,i)=>v+delta[i]);
  return gripPoseFixed(side,centre,[-0.12,1,0.37],[sg(side),0.1,side==='left'?0.77:0.48]);
}
const hands = {}, props = [{type:'mat',at:[0,0,0.29],size:[0.79,1.73,0.006]}];
const footPoint = offset => ({bone:'rightFoot',offset});
const towel = (from,to) => ({type:'band',from,to,sag:0,r:0.008,colour:'#ad7952'});
for(const side of ['left','right']) {
  const orientation=towelGrip(side,0);
  hands[side]={mode:'free',frame:'world',wrist:t=>towelGrip(side,t).wrist,finger:orientation.finger,normal:orientation.normal,
    pole:[sg(side)*0.34,0.25,-0.25],elbowTwist:side==='left'?-17:41,relax:0};
  const local = G[side];
  const tail = local.c.map((v,i)=>v-0.060*local.a[i]);
  const exit = local.c.map((v,i)=>v+0.058*local.a[i]);
  const grip = {bone:side+'Hand',offset:local.c};
  props.push(towel({bone:side+'Hand',offset:tail},grip),towel(grip,{bone:side+'Hand',offset:exit}),towel({bone:side+'Hand',offset:exit},footPoint(endPoint(side))),towel(footPoint(endPoint(side)),footPoint(edge(side))),towel(footPoint(edge(side)),footPoint(corner(side))));
}
const sole = footPoint([-0.002,-0.094,0.142]);
props.push(towel(footPoint(corner('left')),sole),towel(sole,footPoint(corner('right'))));
const motion=build(duration,{
  pelvis:[0,0.1335,0.003],hips:{up:[0,1,0],front:[0,0,1]},
  hands,feet:{right:{mode:'floor',at:[footX,footZ],pitch,heading:0,lift:0.0025,pole:[-0.11,0.69,0.39]},
    left:{mode:'floor',at:[0.175,0.807],lift:0.001,pitch:-59,heading:8,pole:[0.18,0.65,0.39]}},
  constraints:[],solve:{vars:[],reg:{}},
},{stretch});

const s = {
  revisionOf:'h-seated-towel-calf-stretch',alignBendPlanes:true,name:'坐姿毛巾直膝小腿拉伸',nameEn:'Seated Straight-Knee Calf Stretch with Towel',
  modelProfile:'training-human-v2plus',v2plus:{outfit:'compression',torso:'base',limbs:'base',hands:'base',skin:'realistic'},
  v5:{hubGraspHands:['left','right']},alignClavicles:false,fps:30,size:1080,
  timeline:{duration,tracks:motion.tracks},pose:{base:motion.base,deltas:motion.deltas},
  highlight:{groups:['calves'],side:'right',pulseTrack:'stretch',pulseBase:0.3},
  camera:{dir:[-0.94,0.37,0.49],fit:['head','pelvis','leftToe','rightToe','leftPalm','rightPalm','leftKnee','rightKnee'],pad:0.12,k:1,drift:0,at:5},
  frame:{mode:'fit',width:820,cx:512,cy:520},props,keyFrames:[0.2,1.5,5,8.5],stillAt:5,
  qa:{pins:[],jointPins:[{j:'pelvis'},{j:'leftAnkle'}],allowContact:[]},
};
s.id='h-seated-towel-calf-stretch-r3';
export default s;
