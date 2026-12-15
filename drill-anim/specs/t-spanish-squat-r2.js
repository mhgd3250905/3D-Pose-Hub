// Keep both shins near vertical throughout the four-second loaded hold.
import source from './t-spanish-squat.js';
import { build, DEG } from './_home-armfix-r1.mjs';
import { REST, TH, SH, UA, FA, sg, add, sub, mul, nrm, reach, rotV, win } from './_fb4a-body.mjs';

const {duration}=source.timeline;
const X=[1,0,0], Z=[0,0,1], Y=[0,1,0];
const down=t=>win(t,.6,2.6)-win(t,6.6,8.6);
const tilt=t=>10*down(t);
const half=.096;
const lateral=half-REST.hip('left')[0], thigh=Math.sqrt(TH**2-lateral**2);
const ankle=[half,.08425,0];
const knee=t=>add(ankle,rotV(mul(Y,SH),X,4-4*down(t)));
function pelvis(t) {
  const hip=add(knee(t),add([-lateral,0,0],rotV(mul(Y,thigh),X,-6-78*down(t))));
  return sub(hip,rotV(sub(REST.hip('left'),REST.pelvis),X,tilt(t)));
}
const hands={},feet={};
for (const side of ['left','right']) {
  const g=sg(side);
  const arm=t=>(4+96*down(t))*DEG;
  const dir=t=>nrm([g*.11,-Math.cos(arm(t)),Math.sin(arm(t))]);
  hands[side]={
    mode:'free',frame:'chest',relax:0,
    wrist:t=>add(REST.shoulder(side),mul(dir(t),reach(UA,FA,166))),
    pole:t=>add(REST.shoulder(side),[g*.32,-Math.sin(arm(t)),-Math.cos(arm(t))]),
    finger:dir,normal:t=>nrm([-g,-.11*Math.cos(arm(t)),.11*Math.sin(arm(t))]),elbowTwist:-18*g,
  };
  feet[side]={
    mode:'floor',at:[g*half,0],floor:.00023,pitch:0,heading:0,
    pole:t=>[g*half,...knee(t).slice(1)],
  };
}
const motion=build(duration,{
  pelvis,hips:{up:Y,front:Z,rot:[[X,tilt]]},
  chest:{waist:[]},hands,feet,constraints:[],solve:{vars:[],reg:{}},
},{down});

// Trace each loop around the upper calf, below the knee crease.
// Separate the two strands where they meet the post ring.
const post=source.props[0];
const path=[[.0556,.017],[.0635,-.025],[.0505,-.064],[.015,-.0747],[-.018,-.0748],[-.042,-.059],[-.0563,-.031],[-.051,.017]];
function loop(side) {
  const g=sg(side);
  const points=[[g*.037,post.tieY,.929],
    ...path.map(([x,z])=>({bone:side+'Shin',offset:[g*x,-.061,z]})),
    [g*.014,post.tieY,.909]];
  return points.slice(1).map((to,i)=>({type:'band',from:points[i],to,r:.011,sag:0,colour:post.colour}));
}
export default {
  ...source,id:'t-spanish-squat-r2',revisionOf:source.id,
  alignBendPlanes:true,breath:0,
  pose:{base:motion.base,deltas:motion.deltas},
  timeline:{duration,tracks:motion.tracks},
  props:[post,...loop('left'),...loop('right')],
  reviewed:false,releaseEligible:false,
};
