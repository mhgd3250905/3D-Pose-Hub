// Fixed heel and palm support. Solve the trunk pitch from the remaining
// arm length after placing both hips on the arc around the ankles.
import {build,keys,DEG} from './_home-armfix-r1.mjs';
import {bodyX,add,sub,mul,len,reach,bisect,TH,SH,UA,FA} from './_fb3h-body.mjs';

const duration=8,X=[1,0,0],Z=[0,0,1],origin=[0,0,0];
const hips=a=>({up:[-1,0,0],front:[0,1,0],rot:[[Z,a]]});
const W=[0,.02915,.163],arm=reach(UA,FA,175.5),heel=.07445,width=.30;
const leg=Math.sqrt(reach(TH,SH,176)**2-(width-.081543)**2);
const rest=bodyX(origin,hips(0));
const axis=sub(rest.hip('right'),rest.shoulder('right'));
const trunk=Math.hypot(axis[0],axis[1]);
const xHigh=-.014;
const incline=Math.asin((W[1]+Math.sqrt(arm**2-xHigh**2)-heel)/(leg+trunk));
const ankleX=xHigh+(leg+trunk)*Math.cos(incline);
const foot=g=>({mode:'free',frame:'world',ankle:[ankleX,heel,width*g],
  rot:[[[0,1,0],90-15*g],[Z,68]],pole:[.84,.75,width*g]});

function solve(lower,roll){
  const y=heel+leg*Math.sin(incline)-lower;
  const x=ankleX-Math.sqrt(leg**2-(y-heel)**2);
  function at(a){
    const body=bodyX(origin,hips(a),[[X,roll]]);
    const P=sub([x,y,0],mul(add(body.hip('right'),body.hip('left')),.5));
    const shoulder=s=>add(P,body.shoulder(s));
    return {a,P,shoulder,error:len(sub(shoulder('right'),W))-arm};
  }
  return at(bisect(a=>at(a).error,-65,-5,30));
}

export function oneArm(hold){
  const dip=hold?()=>0:keys([[0,0],[.6,0],[1.95,1],[2.25,1],[3.65,0],[4.6,0],[5.95,1],[6.25,1],[7.65,0]],duration);
  const up=hold?keys([[0,0],[.65,0],[2.1,1],[5.65,1],[7.3,0]],duration):()=>1;
  const roll=t=>hold?8*up(t):0;
  const frames=Array.from({length:240},(_,i)=>solve(.16*dip(i/30),roll(i/30)));
  const pose=t=>frames[Math.round(30*t)%240];
  const direction=t=>{const a=(67-65*up(t))*DEG;return [Math.sin(a),Math.cos(a),0];};
  const motion=build(duration,{
    pelvis:t=>pose(t).P,hips:hips(t=>pose(t).a),chest:{waist:[[X,roll]]},
    hands:{
      right:{mode:'free',frame:'world',relax:0,wrist:W,finger:[-1,0,0],normal:[0,-1,0],
        pole:[.26,.26,.24],upperArmTwist:-50,elbowTwist:-81},
      left:{mode:'free',frame:'world',relax:0,
        wrist:t=>add(pose(t).shoulder('left'),mul(direction(t),reach(UA,FA,175))),
        pole:t=>add(pose(t).shoulder('left'),[0,0,-.4]),finger:direction,normal:[0,0,1],upperArmTwist:-45,elbowTwist:-85}
    },
    feet:{left:foot(-1),right:foot(1)},constraints:[],solve:{vars:[],reg:{}}
  },{effort:hold?up:t=>1-dip(t)});
  return {pose:{base:motion.base,deltas:motion.deltas},timeline:{duration,tracks:motion.tracks}};
}

export default {
  id: 't-one-arm-reverse-plank-hip-lift-r2', revisionOf:'t-one-arm-reverse-plank-hip-lift',
  name: '单手直腿后撑沉髋再抬',
  nameEn: 'Single-Arm Reverse Plank Hip Lift',
  modelProfile: 'training-human-v2plus', fps: 30, size: 1080, alignClavicles: false,
  v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
  ...oneArm(false), alignBendPlanes:true, breath:0,
  reviewed:false,userAccepted:false,releaseEligible:false,
  highlight: { groups: ['glute-max', 'deltoids'], side: 'both', pulseTrack: 'effort', pulseBase: 0.25 },
  camera: { dir: [-0.18, 0.24, 1], fit: ['head', 'pelvis', 'leftPalm', 'rightPalm', 'leftToe', 'rightToe'],
    pad: 0.16, k: 1, at: 0.35, drift: 0 },
  frame: { mode: 'fit', width: 820, cx: 512, cy: 520 },
  props: [], stillAt: 0.35, keyFrames: [0, 0.6, 1.95, 2.25, 3.65, 4.6, 5.95, 6.25, 7.65, 8],
  qa: {
    pins: ['handR', 'footL', 'footR'].map(c => ({ c, when: 'always' })),
    straight: [{ j: 'elbow.right', min: 168 }, { j: 'knee.left', min: 165 }, { j: 'knee.right', min: 165 }],
    allowContact: [],
  },
};
