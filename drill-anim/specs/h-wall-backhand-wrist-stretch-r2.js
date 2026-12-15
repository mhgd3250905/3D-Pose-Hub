import original from './h-wall-backhand-wrist-stretch.js';
const s=structuredClone(original);
s.id='h-wall-backhand-wrist-stretch-r2';
s.revisionOf=original.id;
s.alignBendPlanes=true;
import {stretchAt} from './h-wall-backhand-wrist-stretch.js';
import {build,REST,UA,FA,DEG,sg} from './_home-armfix-r1.mjs';
import {bodyX,reach,sub} from './_fb4a-body.mjs';

// Bring the shoulders forward without dropping them far below the hands.
// Both hand backs stay flat against the wall throughout the press.
const pose=s.pose.base;
const lean=t=>2+2*stretchAt(t);
const shoulderY=t=>1.339-.045*stretchAt(t);
const wristY=1.221,wristZ=.4785;
const radius=reach(UA,FA,174.8);
pose.hips.rot=[[[1,0,0],lean]];
pose.pelvis=t=>{
  const y=shoulderY(t),z=wristZ-Math.sqrt(radius**2-(y-wristY)**2);
  const off=bodyX([0,0,0],{...pose.hips,rot:[[[1,0,0],lean(t)]]},[]).up(REST.shoulderCenter);
  return sub([0,y,z],off);
};
for(const side of ['left','right']){
  const g=sg(side);
  Object.assign(pose.hands[side],{
    wrist:[g*.188,wristY,wristZ],pole:[g*.44,wristY-.14,wristZ-.24],elbowTwist:g*30.3
  });
}
s.props[0].at[2]=.5005;
const {base,deltas,tracks}=build(6,pose,{stretch:stretchAt});
s.pose={base,deltas};
s.timeline.tracks=tracks;
export default s;
