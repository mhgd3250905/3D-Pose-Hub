// Constant V6 tuck hold. The calibrated root clears both knees and
// both toes without a per-frame translation solve.
import source from './t-tuck-planche-r6.js';
import {leg} from './_thomas-armfix-r1.mjs';

const handAngle=65*Math.PI/180;
const hands={},feet={};
for (const [side,g] of [['left',1],['right',-1]]) {
  hands[side]={
    mode:'free',frame:'world',wrist:[g*.25,.02978,0],relax:0,
    finger:[g*Math.sin(handAngle),g>0?0:-.005,Math.cos(handAngle)],normal:[0,-1,0],
    poleUp:[g*.5,.2,-1],upperArmTwist:-10*g,elbowTwist:-27*g,
  };
  // Keep the knees slightly wider than the ankles. Both shins pass
  // inside the forearms with the R3 deep-flexion correction active.
  const {ankle,pole,rot}=leg(side,null,78,39,178,[g*.098,-.6,1],[g*.005,-.25,-.161]);
  feet[side]={mode:'free',frame:'hips',ankle,poleLow:pole,rot};
}
const base={
  pelvis:[0,.41109814,-.16193202],
  hips:{up:[0,1,0],front:[0,0,1],rot:[[[1,0,0],78]]},
  chest:{waist:[[[1,0,0],5]]},shoulders:{shift:[0,-.021,.024]},
  hands,feet,constraints:[],solve:{vars:[],reg:{}},
};
export default {
  ...source,id:'t-tuck-planche-r8',revisionOf:source.id,
  pose:{base,deltas:{up:{}}},timeline:{duration:8,tracks:{up:[[0,1,'linear']]}},
  alignBendPlanes:true,solveShoulders:true,v5:{scapulaShift:true},
  reviewed:false,userAccepted:false,releaseEligible:false,
};
