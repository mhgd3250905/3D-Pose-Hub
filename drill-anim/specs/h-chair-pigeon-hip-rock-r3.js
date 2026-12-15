import source,{probe,v} from './h-chair-pigeon-hip-rock.js';
import {build,DEG,TH,SH} from './_home-armfix-r1.mjs';
import {add,sub,mul,nrm,cross,dot} from './_fb3h-body.mjs';

const s=structuredClone(source);
s.id='h-chair-pigeon-hip-rock-r3';
s.revisionOf=source.id;
const pose=s.pose.base;
// Keep the knee inside the near half of the seat. Bring the outer
// ankle to its side edge so the forefoot can clear it during the fold.
const KN=[-.16,.517,.402],AN=add(KN,mul(nrm([1,0,-.16]),SH));
const hip=u=>{
  const dx=.06,dz=-.255-.07*u;
  return add(KN,[dx,Math.sqrt(TH*TH-dx*dx-dz*dz),dz]);
};
const shift=u=>sub(hip(u),probe.hipW(u,'right'));
pose.pelvis=t=>add(probe.pelvisOf(v(t)).P,shift(v(t)));
pose.hips.rot[0][1]=t=>-4+46*v(t);
pose.chest.waist[0][1]=t=>6*v(t);
for(const side of ['left','right']){
  const h=pose.hands[side];
  for(const key of ['wrist','finger','normal','pole'])h[key]=t=>{
    const p=probe.hand(t,side)[key==='wrist'?'W':key];
    return key==='wrist'||key==='pole'?add(p,shift(v(t))):p;
  };
  h.elbowTwist=side==='left'?6:-6;
}
pose.feet.left.at=[.10,-.165];
pose.feet.left.pole=t=>add(add(probe.hipW(v(t),'left'),shift(v(t))),[0,-.3,.6]);
pose.feet.right.ankle=AN;
pose.feet.right.pole=t=>add(KN,mul(sub(KN,mul(add(hip(v(t)),AN),.5)),2));
const shin=nrm(sub(AN,KN)),back=sub(KN,hip(.55));
const toe=nrm(sub(back,mul(shin,dot(back,shin))));
const x=cross(toe,shin),y=mul(shin,-1);
const axis=nrm([y[2]-toe[1],toe[0]-x[2],x[1]-y[0]]);
pose.feet.right.rot=[[axis,Math.acos((x[0]+y[1]+toe[2]-1)/2)/DEG]];
const {base,deltas,tracks}=build(6,pose,{rock:v});
s.pose={base,deltas};
s.timeline.tracks=tracks;
s.alignBendPlanes=true;
// Support the outer shin and ankle while leaving the toes free.
s.props[0].height=.4655;
s.props[0].at=[-.012,0,.5];
s.breath=0;
export default s;
