import original from './t-roll-hamstrings.js';
const s=structuredClone(original);
s.id='t-roll-hamstrings-r2';
s.revisionOf=original.id;
s.alignBendPlanes=true;
s.solveShoulders=true;
import {build,TH,SH,UA,FA,DEG,rot} from './_home-armfix-r1.mjs';
import {legsOnRoller} from '../lib/foam-roller-r1.mjs';
const roll=s.timeline.tracks.roll,u=t=>roll[Math.round(t*30)][1];
// Surface correction (m) along the posterior thigh for this rig.
const lift=t=>.0039-.022*u(t)+.00985*u(t)**2;
const hip=t=>legsOnRoller(.58,.10+.22*u(t),'back').hip.map((v,i)=>i?v-.006+lift(t):v);
const wx=.135,wz=.285,wy=.031;
const span=Math.sqrt(UA**2+FA**2+2*UA*FA*Math.cos(7*DEG)-(wz-.187907)**2);
const tx=-.434312,ty=-.007893;
const trunk=Math.hypot(tx,ty);
// Intersect the hip-to-shoulder and wrist-to-shoulder circles.
function tilt(t){
 const [hx,hy]=hip(t),x=wx-hx,y=wy-hy,d=Math.hypot(x,y);
 return (Math.atan2(y,x)-Math.acos((trunk**2+d*d-span**2)/(2*trunk*d))-Math.atan2(ty,tx))/DEG;
}
const z=[0,0,1];
const pelvis=t=>{
 const [x,y]=hip(t),r=rot([.04759,-.004532,0],z,tilt(t));
 return [x-r[0],y-r[1],0];
};
const hand=g=>({mode:'floor',at:[wx,g*wz],finger:[.75,g*.66],elbowTwist:-g*5,pole:[-.35,.29,g*.47]});
const length=Math.sqrt(TH**2+SH**2+2*TH*SH*Math.cos(4*DEG));
const ankle=(t,g,r)=>[hip(t)[0]+r*Math.cos(10*DEG),hip(t)[1]-r*Math.sin(10*DEG),g*.081543];
const foot=g=>({mode:'free',frame:'world',ankle:t=>ankle(t,g,length),
 pole:t=>[hip(t)[0]+.41,hip(t)[1]+.4,g*.081543],rot:s.pose.base.feet.right.rot});
const m=build(12,{pelvis,hips:{up:[-1,0,0],front:[0,1,0],rot:[[z,tilt]]},
 shoulders:{shift:[0,-.02,0]},
 hands:{left:hand(-1),right:hand(1)},feet:{left:foot(-1),right:foot(1)},constraints:[],solve:{vars:[]}}, {roll});
s.pose={base:m.base,deltas:m.deltas};s.timeline.tracks=m.tracks;
s.props[0].size[1]=.88;
s.props[1].at[1]=.075;
export default s;
