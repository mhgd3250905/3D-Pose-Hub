import original from './t-seated-shoulder-ext-slide.js';
import {build} from './_home-armfix-r1.mjs';

const s=structuredClone(original);
s.id='t-seated-shoulder-ext-slide-r5';
s.revisionOf=original.id;
s.reviewed=s.userAccepted=s.releaseEligible=false;
s.alignBendPlanes=true;
s.breath=0;
s.solveShoulders=true;
s.v5.headFlexDeg=22;

// Keep the published 20 cm path and end hold. The V6 mat top is y=0.
// Use the seated reach-back support geometry, with room for the longer slide.
const {duration,tracks:{slide}}=s.timeline;
const move=t=>slide[Math.round(t*s.fps)%slide.length][1];
const b=s.pose.base;
b.pelvis=t=>[0,.1475-.0004*move(t),.20*move(t)];
b.chest={waist:[[[1,0,0],-1]]};
for(const c of b.constraints)if(c.type==='reach')c.angle=176;
for(const [side,g] of [['left',1],['right',-1]]){
  b.hands[side]={
    mode:'fingertips',at:[g*.19,-.255],floor:0,clear:.0047,
    finger:[g*.15,0,-1],normal:[0,-1,0],pole:[g*.04,.2,-.335],
    elbowTwist:-g*48,upperArmTwist:-g*8,
  };
  b.feet[side]={
    mode:'floor',at:[g*.263,.523],floor:.0002,pitch:0,heading:g*10,
    pole:[g*.285,.7,.34],
  };
}
const {base,deltas,tracks}=build(duration,b,{slide});
s.pose={base,deltas};
s.timeline.tracks=tracks;
s.props[0].size=[.82,1.6,.006];
s.keyFrames=[.2,1.4,2.5,3.3,4,5.1,6.2];
export default s;
