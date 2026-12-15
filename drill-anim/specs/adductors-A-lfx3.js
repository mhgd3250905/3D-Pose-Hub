// Cossack and holding variation. Roll the unloaded foot about the back
// of the shoe, turning the knee and the toes up together. Reuse the
// original side/hold tracks to preserve the two different tempos.
import old from './adductors-A-lfx2.js';
import {build,DEG} from './_home-armfix-r1.mjs';
import {TH,SH,UA,FA,reach,rotV,add,sub,mul,sg,bodyX,dot,nrm,cross} from './_fb4a-body.mjs';

const X=[1,0,0],Y=[0,1,0],Z=[0,0,1];
const width=.444,heading=35,back=.173;
const heel=[0,-.0824,-.0456];
// Local support envelope of the rounded V6 heel (down, rearward).
const edge=[[.084021,.03972],[.08381,.04350],[.08349,.04487],[.08181,.04697],[.08087,.04739]];
function shoe(s,w) {
  const g=sg(s),pitch=-64*w,yaw=g*(heading+42*w);
  const rot=v=>rotV(rotV(v,X,pitch),Y,yaw);
  const p=-pitch*DEG;
  const y=.00026+Math.max(...edge.map(([a,b])=>a*Math.cos(p)+b*Math.sin(p)));
  const pivot=rotV(heel,Y,g*heading),off=sub(pivot,rot(heel));
  return {ankle:[g*width+off[0],y,off[2]],yaw,pitch};
}

function sample(r,l){
  const u=r+l,w=u**1.28,sign=r>l?-1:1;
  const lean=22*u,turn=sign*9*w;
  const hips={up:Y,front:Z,rot:[[X,lean],[Y,turn]]};
  const offset=bodyX([0,0,0],hips);
  const flex=r>l?'right':'left',other=r>l?'left':'right';
  const lift=w**1.18;
  const feet={[flex]:shoe(flex,0),[other]:shoe(other,lift)};
  const x=sign*.447*w,z=-back*w;
  const H=offset.hip(other),A=feet[other].ankle;
  const length=reach(TH,SH,176.6);
  const y=A[1]+Math.sqrt(length**2-(x+H[0]-A[0])**2-(z+H[2]-A[2])**2)-H[1];
  const pelvis=[x,y,z];
  const waist=-5*u,rig=bodyX(pelvis,hips,[[X,waist]]);
  const hands={};
  for(const s of ['left','right']){
    const f=feet[s],axis=rotV(X,Y,f.yaw);
    const hip=rig.hip(s),v=sub(f.ankle,hip),n=nrm(v);
    const center=add(hip,mul(v,.5*(1+(TH**2-SH**2)/dot(v,v))));
    const across=nrm(sub(axis,mul(n,dot(axis,n))));
    const radius=Math.sqrt(TH**2-dot(sub(center,hip),sub(center,hip)));
    const c=dot(axis,sub(f.ankle,center))/(radius*dot(axis,across));
    const weight=s===flex?u*(2-u)*Math.min(.64,Math.max(-.64,c)):0;
    const dir=add(mul(nrm(cross(n,axis)),Math.sqrt(1-weight**2)),mul(across,weight));
    f.pole=add(hip,dir);
    const shoulder=rig.shoulder(s);
    const finger=rotV(nrm([.06*sg(s),0,1]),Y,turn);
    const wrist=add(shoulder,mul(finger,reach(UA,FA,175)));
    hands[s]={wrist,finger,pole:add(shoulder,rotV([sg(s)*.34,-.10,0],Y,turn))};
  }
  return {pelvis,feet,hands,lean,turn,waist};
}

export function sideSquat(source,id){
  const {duration,tracks:{R,L}}=source.timeline;
  const frames=R.map(([,r],i)=>sample(r,L[i][1]));
  const at=t=>frames[Math.round(t*30)%frames.length];
  const hands={},feet={};
  for(const s of ['left','right']){
    const leg=key=>t=>at(t).feet[s][key];
    const arm=key=>t=>at(t).hands[s][key];
    feet[s]={mode:'free',frame:'world',ankle:leg('ankle'),rot:[[X,leg('pitch')],[Y,leg('yaw')]],pole:leg('pole')};
    hands[s]={mode:'free',frame:'world',wrist:arm('wrist'),finger:arm('finger'),
      normal:[0,-1,0],pole:arm('pole'),relax:0};
  }
  const motion=build(duration,{
    pelvis:t=>at(t).pelvis,hips:{up:Y,front:Z,rot:[[X,t=>at(t).lean],[Y,t=>at(t).turn]]},
    chest:{waist:[[X,t=>at(t).waist]]},hands,feet,constraints:[],solve:{vars:[],reg:{}}
  },{R,L});
  return {...source,id,revisionOf:source.id,alignBendPlanes:true,breath:0,
    timeline:{duration,tracks:motion.tracks},pose:{base:motion.base,deltas:motion.deltas},
    reviewed:false,releaseEligible:false};
}
export default sideSquat(old,'adductors-A-lfx3');
