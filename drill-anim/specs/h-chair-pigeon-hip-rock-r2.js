import source,{probe,v} from './h-chair-pigeon-hip-rock.js';
import {build,DEG} from './_home-armfix-r1.mjs';
import {add,sub,mul,nrm,cross,dot} from './_fb3h-body.mjs';

const s=structuredClone(source);
s.id='h-chair-pigeon-hip-rock-r2';
s.revisionOf=source.id;
const pose=s.pose.base;
const {hipW,kneePole,KN,AN,pelvisOf,hand}=probe;
pose.pelvis=t=>pelvisOf(v(t)).P;
pose.hips.rot[0][1]=t=>-4+46*v(t);
pose.chest.waist[0][1]=t=>6*v(t);
for(const side of ['left','right']){
  const h=pose.hands[side];
  for(const key of ['wrist','finger','normal','pole'])h[key]=t=>hand(t,side)[key==='wrist'?'W':key];
  h.elbowTwist=side==='left'?6:-6;
}
pose.feet.left.pole=t=>add(hipW(v(t),'left'),[0,-.3,.6]);
pose.feet.right.pole=kneePole;
const shin=nrm(sub(AN,KN)),back=sub(hipW(.5,'right'),KN);
const toe=nrm(sub(back,mul(shin,dot(back,shin))));
const x=cross(toe,shin),y=mul(shin,-1);
const axis=nrm([y[2]-toe[1],toe[0]-x[2],x[1]-y[0]]);
pose.feet.right.rot=[[axis,Math.acos((x[0]+y[1]+toe[2]-1)/2)/DEG]];
const {base,deltas,tracks}=build(6,pose,{rock:v});
s.pose={base,deltas};
s.timeline.tracks=tracks;
s.alignBendPlanes=true;
// Raise the seat to the outer knee and ankle, keeping the whole heel supported.
s.props[0].height=.4655;
s.props[0].width=.54;
s.breath=0;
export default s;
