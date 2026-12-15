// Decline push-up on a backless chair. Lock both palms and the toe pads.
// One second ready, then two repetitions of 1.5 down / .5 hold / 1 up / .5 rest.
import previous from './h-decline-pushup-r2.js';
import { build, keys } from './_home-armfix-r1.mjs';
import { UA, FA, TH, SH, reach, sub, rotV } from './_fb4a-body.mjs';
const D=Math.PI/180;
const X=[1,0,0], Y=[0,1,0], Z=[0,0,1];
const duration = 8;
const depth = keys([[0,0],[1,0],[2.5,1],[3,1],[4,0],[4.5,0],[6,1],[6.5,1],[7.5,0]],duration);
const pitch = t=>61+16*depth(t);
// Invert the V6 toe offset to keep the toe pivot fixed while the heel rocks.
const ankle = (t,g)=>{
  const a = pitch(t)*D;
  return [1.205+.1457756*Math.cos(a)-.0640208*Math.sin(a),
    .36011+.1457756*Math.sin(a)+.0640208*Math.cos(a),.09*g];
};
const wristX=-.020;
const halfWidth=.230;
// Project the shoulder and hip rest offsets into the side view.
const sh=[-.40672183,.0124248,0];
const side=[.0475906,.004532,0];
const v=sub(side,sh), leg=Math.sqrt(reach(TH,SH,175)**2-(.09-.081543)**2);
const length=Math.hypot(...v)+leg;
// The shoulder is where the projected arm reach meets the fixed length
// from ankle to shoulder. Use the same slope on either side of the hip.
const body = t=>{
  const elbow=171.5-120.5*depth(t);
  const arm=Math.sqrt(reach(UA,FA,elbow)**2-(halfWidth-.187907)**2);
  const [x,y]=ankle(t,1),dx=x-wristX,dy=y-.0295,d=Math.hypot(dx,dy);
  const slope=Math.atan2(dy,dx)-Math.acos((length*length+d*d-arm*arm)/(2*length*d));
  const shoulder=[x-length*Math.cos(slope),y-length*Math.sin(slope),0];
  const tilt=(slope-Math.atan2(v[1],v[0]))/D;
  return {tilt,pelvis:sub(shoulder,rotV(sh,Z,tilt))};
};
const hands={},feet={};
for(const [s,g] of [['left',1],['right',-1]]) {
  hands[s]={mode:'free',frame:'world',wrist:[wristX,g>0?.02982:.02908,g*halfWidth],
    finger:[-1,0,g*.1],normal:[0,-1,0],pole:[.36,.26,g*.50],relax:0,elbowTwist:t=>g*(21+21*depth(t))};
  feet[s]={mode:'free',frame:'world',ankle:t=>ankle(t,g),
    rot:[[X,pitch],[Y,-90]],pole:[.75,-.3,.086*g]};
}
const motion=build(duration,{
  pelvis:t=>body(t).pelvis,
  hips:{up:[-1,0,0],front:[0,-1,0],rot:[[Z,t=>body(t).tilt]]},
  hands,feet,constraints:[],solve:{vars:[],reg:{}},
},{down:depth,toe:t=>-pitch(t)});
export default {
  ...previous,id:'h-decline-pushup-r3',revisionOf:previous.id,breath:0,alignBendPlanes:true,
  camera:{...previous.camera,at:2.75},
  v6:{forefoot:{left:'toe',right:'toe'}},
  timeline:{duration,tracks:motion.tracks},
  pose:{base:motion.base,deltas:motion.deltas},
  stillAt:2.75,keyFrames:[0,1,1.75,2.75,3.5,4.25,5.25,6.25,7,7.5],
  reviewed:false,releaseEligible:false,
};
