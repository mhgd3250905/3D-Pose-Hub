import { build, keys } from '../lib/home-anim.mjs';

export const duration = 8;
const rep = keys([[0,0],[0.35,0],[1.75,1],[2.2,1],[3.55,0]],4);
export const depth = t => rep(t);
export const leftRep = t => t < 4 ? rep(t) : 0;
export const rightRep = t => t >= 4 ? rep(t) : 0;
export const hand = (sign, spacing = 0.217) => ({
  mode: 'floor', at: [0,sign * spacing], finger: [-1,sign * 0.12],
  poleUp: [sign * 0.46,0.86,-0.25],
});
export const foot = (sign, supportHeight = 0) => ({
  mode: 'floor', at: [1.245,sign * 0.09], floor: supportHeight, heading: -90, pitch: 76,
});
export const mat = (width = 0.78) => ({type:'mat',at:[0.52,0,0],size:[1.95,width,0.006]});

// Solve the body against the fixed hands and feet. Independent reach weights let
// a moving leg leave the mat without pulling the planted leg or the pelvis with it.
export function plank({hands, feet, elbows, planted, lead, vars, pelvis, tilt, extra = []}) {
  const constraints = [];
  for (const side of ['left','right']) {
    constraints.push({type:'reach',limb:side+'Arm',angle:elbows[side],weight:4});
    constraints.push({type:'reach',limb:side+'Leg',angle:177.5,weight:planted[side]});
    constraints.push({type:'legAlign',limb:side+'Leg',flex:0,
      weight:typeof planted[side] === 'function' ? t => 0.19 * planted[side](t) : 0.19 * planted[side]});
  }
  if (lead !== undefined) constraints.push({type:'joint',joint:'shoulderCenter',axis:[1,0,0],value:lead,weight:0.12});
  return {
    pelvis: pelvis || [0.44,0.36,0],
    hips: {up:[-1,0,0],front:[0,-1,0],rot:[[[0,0,1],tilt ?? -15]]},
    hands, feet, constraints:constraints.concat(extra),
    solve:{vars:vars || ['px','py','h0'],reg:{px:0.3,py:0.3,pz:0.3,h0:0.005}},
  };
}

export function exercise({id,name,nameEn,descriptor,camera,props,peaks = [0.2,1.0,1.95,5.95],tracks = {},groups = ['chest','triceps','deltoids']}) {
  const motion = build(duration,descriptor,{down:depth,...tracks});
  return {
    id,name,nameEn,modelProfile:'training-human-v2plus',alignClavicles:false,fps:30,size:1080,
    v2plus:{outfit:'compression',torso:'base',limbs:'base',hands:'base',skin:'realistic'},
    timeline:{duration,tracks:motion.tracks},pose:{base:motion.base,deltas:motion.deltas},
    highlight:{groups,side:'both',pulseTrack:'down',pulseBase:0.3},
    camera:{dir:camera,fit:['head','leftShoulder','rightShoulder','leftPalm','rightPalm','leftElbow','rightElbow','pelvis','leftKnee','rightKnee','leftToe','rightToe'],pad:0.14,k:1,drift:0,at:peaks[2]},
    props,frame:{mode:'fit',width:820,cx:512,cy:520},
    shadow:{joints:['leftPalm','rightPalm','pelvis','leftToe','rightToe'],blobs:[],bands:[]},
    keyFrames:peaks,stillAt:peaks[2],qa:{pins:[],straight:[],allowContact:[]},
  };
}
