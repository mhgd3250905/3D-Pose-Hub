import original from './t-roll-lateral-thigh-r2.js';
const s=structuredClone(original);
s.id='t-roll-lateral-thigh-r3';
s.revisionOf=original.id;
s.alignBendPlanes=true;
import {build,DEG,TH,SH,UA,FA} from './_home-armfix-r1.mjs';
import {legsSideLying} from '../lib/foam-roller-r1.mjs';
s.solveShoulders=true;
const roll=s.timeline.tracks.roll,u=t=>roll[Math.round(t*30)][1];
const hip=t=>{
 const [x,y]=legsSideLying(-.66,.06+.28*u(t)).hipL;
 return [x,y+.00495-.0037*u(t)];
};
const wy=.0361,elbow=t=>[-.025,.0555-.0047*u(t),-.014];
// Circle intersection about the loaded hip fixes the elbow while the body rolls.
const dx=.454312-.015,dy=-.106364,span=Math.hypot(dx,dy);
function tilt(t){
 const [hx,hy]=hip(t),x=elbow(t)[0]-hx,y=elbow(t)[1]-hy,d=Math.hypot(x,y);
 return Math.atan2(y,x)+Math.acos((span**2+d*d-UA**2+(.012425+elbow(t)[2])**2)/(2*span*d))-Math.atan2(dy,dx);
}
const pelvis=t=>{
 const [x,y]=hip(t),c=Math.cos(tilt(t)),a=Math.sin(tilt(t));
 return [x+.04759*c-.081543*a,y+.04759*a+.081543*c,.004532];
};
const reach=Math.sqrt(TH**2+SH**2+2*TH*SH*Math.cos(4*DEG));
const b=s.pose.base;
b.pelvis=pelvis;
b.hips.rot=[[[0,0,1],t=>tilt(t)/DEG]];
b.constraints=[];b.solve={vars:[]};
b.feet.left={mode:'free',frame:'world',ankle:t=>[hip(t)[0]-reach*Math.cos(4*DEG),hip(t)[1]-reach*Math.sin(4*DEG),0],
 pole:t=>[hip(t)[0]-.41,hip(t)[1]-.03,.6],rot:[[[0,0,1],-86],[[0,1,0],-18]]};
Object.assign(b.feet.right,{at:[-.83,.35],heading:-40,pole:[-.61,.85,.94]});
b.hands.left.wrist=[-.025,wy,-.014+Math.sqrt(FA**2-.017**2)];
b.hands.left.pole=elbow;
b.hands.left.elbowTwist=t=>49+48*u(t);
Object.assign(b.hands.right,{finger:[0,-.70,.714],elbowTwist:38,poleUp:[-.54,1.23,-.4]});
const m=build(12,b,{roll});
s.pose={base:m.base,deltas:m.deltas};s.timeline.tracks=m.tracks;
s.props[0].size[1]=1.1;
export default s;
