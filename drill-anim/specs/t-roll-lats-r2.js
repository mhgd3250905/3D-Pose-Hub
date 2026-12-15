import original from './t-roll-lats.js';
const s=structuredClone(original);
s.id='t-roll-lats-r2';
s.revisionOf=original.id;
s.alignBendPlanes=true;
import {build,DEG,TH,SH,rot} from './_home-armfix-r1.mjs';
const b=s.pose.base,{roll,k0,k1,k3}=s.timeline.tracks;
const value=(k,t)=>k[Math.round(t*30)][1],u=t=>value(roll,t);
const incline=t=>value(k3,t)-4.3+1.95*u(t)**3+.14*Math.sin(Math.PI*u(t));
const base=t=>[value(k0,t),value(k1,t)+.00845,0];
const at=(t,x,y,z)=>{
 const [a,h]=base(t),r=rot([x,y,z],[0,0,1],incline(t));
 return [a+r[0],h+r[1],r[2]];
};
b.pelvis=base;b.hips.rot=[[[0,0,1],incline]];
b.hands.left={mode:'free',frame:'world',finger:[1,0,.12],normal:[0,-1,0],pole:[.55,-.28,-.4],
 wrist:t=>{
 const [x,y,z]=at(t,.406722,-.187907,-.012425);
 return [x+Math.sqrt(.482**2-(y-.030)**2-(.045-z)**2),.030,.045];
}};
b.hands.left.elbowTwist=29;
b.hands.right.palmAt[0]=-.140;
Object.assign(b.hands.right,{finger:[0,-.70,.714],elbowTwist:35,poleUp:[-.54,1.23,-.4]});
// Bend both legs together in a level plane; support the lower leg on the mat.
for(const [side,g] of [['left',1],['right',-1]]){
 const leg=t=>{
  const [x,y,z]=at(t,-.04759,-g*.081543,-.004532);
  const ky=g===1?.09:.213+.012*u(t),ay=g===1?.067:.159+.012*u(t);
  const a=Math.sqrt(TH**2-(y-ky)**2),b=Math.sqrt(SH**2-(ky-ay)**2);
  const knee=[x-.5*a,ky,z+Math.sqrt(.75)*a];
  return {knee,ankle:[knee[0]-Math.sqrt(.75)*b,ay,knee[2]-.5*b]};
 };
 b.feet[side]={mode:'free',frame:'world',ankle:t=>leg(t).ankle,pole:t=>leg(t).knee,rot:[[[0,0,1],-90],[[0,1,0],-30]]};
}
const m=build(12,b,{roll});
s.pose={base:m.base,deltas:m.deltas};s.timeline.tracks=m.tracks;
s.props[0].size=[2.25,.9,.006];
s.props[1].at[1]=.075;
export default s;
