import original from './h-towel-isometric-deadlift.js';
const s=structuredClone(original);
s.id='h-towel-isometric-deadlift-r2';
s.revisionOf=original.id;
s.alignBendPlanes=true;
import {build,TH,SH,UA,FA,sg,DEG} from './_home-armfix-r1.mjs';
import {bodyX,reach,sub,add,mul,cross} from './_fb4a-body.mjs';

// Six-second repetition. Release in the low position before standing up.
// Mirror the first half so the grip is never pulled past the towel length.
const ease=(t,a,b)=>.5-.5*Math.cos(Math.PI*Math.max(0,Math.min(1,(Math.min(t,6-t)-a)/(b-a))));
const down=t=>ease(t,.10,1.27),grip=t=>ease(t,1.23,1.50);
const taut=t=>ease(t,1.52,2.12),effort=t=>ease(t,2.12,2.48);
const hinge=t=>3+71*down(t)-8*taut(t)-.8*effort(t);
const pose=s.pose.base,X=[1,0,0];
pose.hips.rot=[[X,hinge]];
pose.chest.waist=[[X,0]];
pose.pelvis=t=>{
  const z=.006-.198*down(t)+.024*taut(t)+.002*effort(t);
  const hip=bodyX([0,0,z],{...pose.hips,rot:[[X,hinge(t)]]},[]).hip('left');
  const length=reach(TH,SH,175-102*down(t)+33*taut(t)+.8*effort(t));
  return [0,.084+Math.sqrt(length**2-hip[2]**2-(hip[0]-.12)**2)-hip[1],z];
};
for(const side of ['left','right']){
  const g=sg(side);
  const arm=t=>{
    const hips={...pose.hips,rot:[[X,hinge(t)]]};
    const S=bodyX(pose.pelvis(t),hips,[]).shoulder(side);
    const a=(11-6*down(t))*DEG;
    const b=(8-7*down(t)-5*taut(t))*DEG;
    const d=v=>[g*Math.sin(a),-Math.cos(a)*Math.cos(v),Math.cos(a)*Math.sin(v)];
    const E=add(S,mul(d(b),UA)),F=d(b+6*DEG),W=add(E,mul(F,FA));
    const x=mul(F,g),y=[0,Math.sin(b+6*DEG),Math.cos(b+6*DEG)],z=cross(x,y);
    const map=v=>add(add(mul(x,v[0]),mul(y,v[1])),mul(z,v[2]));
    return {wrist:W,poleUp:sub(mul(E,3),add(S,W)),
      finger:map([g*.98253144,.05483374,.17783482]),
      normal:map([g*.06068526,-.99777448,-.02762938])};
  };
  const h=pose.hands[side]={mode:'free',frame:'world',relax:0,elbowTwist:85*g};
  for(const key of ['wrist','poleUp','finger','normal'])h[key]=t=>arm(t)[key];
}
const {base,deltas,tracks}=build(6,pose,{taut,effort,grip});
s.pose={base,deltas};
s.timeline.tracks=tracks;
s.v5r2.head=s.v5r2.head.map((_,i)=>[-13*down(i/30),0,0]);
for(const side of ['left','right']){
  s.v5r2.hands[side]=original.v5r2.hands[side].map((f,i)=>f.map(a=>a*(.24+.76*grip(i/30))));
}
s.keyFrames=[0,1.5,3,4.5];
// Require the action-specific towel player with the finger timeline.
s.v5r2.towel='towel-release-r1';
s.props[0].r=.002;
s.props[0].from=[-.21,.002,.075];
s.props[0].to=[.21,.002,.075];
s.breath=0;
export default s;
