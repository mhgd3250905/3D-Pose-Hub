import source from './serratus-C-lfx4.js';
import {gripPoseFixed} from '../../tools/action-completion-v3-r2/fixed-bar-grip-r1.mjs';

// Keep both 17 cm grip axes fixed. Solve the shoulders after the extra
// protraction and let the elbows travel diagonally back inside the straps.
const s=structuredClone(source),{base,deltas}=s.pose;
s.solveShoulders=true;
s.alignBendPlanes=true;
for(const [side,sign] of [['left',1],['right',-1]]){
  const ring=s.props[0].rings[sign===1?1:0];
  const tilt=48*Math.PI/180;
  ring.up=[0,Math.cos(tilt),sign*Math.sin(tilt)];
  const grip=gripPoseFixed(side,ring.grip,[-1,0,0],[0,0,sign]);
  base.hands[side]={mode:'free',frame:'world',...grip,
    pole:[.6,.44,.455*sign],elbowTwist:-21*sign};
  base.feet[side].at=[1.11,sign*.10];
}
// Let the locked hands and feet set the position rather than pulling
// the shoulders to a fixed horizontal coordinate during the press.
base.constraints[6].weight=.001;
deltas.d.constraints[6].weight=.001;
export default {...s,id:'serratus-C-lfx5',revisionOf:source.id,
  reviewed:false,userAccepted:false,releaseEligible:false};
