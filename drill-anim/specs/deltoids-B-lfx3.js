// Half get-up: elbow, extended support arm, then high bridge.
// Preserve the original heel arc, right grip, equipment, camera and 8 s loop.
import source from './deltoids-B-lfx2.js';
import { build, REST, UA, FA, DEG, keys } from './_home-armfix-r1.mjs';
import { add, sub, mul, dot, len, nrm, cross, bodyX, reach, ez, lerp } from './_fb4a-body.mjs';

const X=[1,0,0],Y=[0,1,0],Z=[0,0,1];
const wrist=[-.09,.0298,-.478], heel=[.86,.07004,-.36];
const duration=source.timeline.duration;
const tracks=source.timeline.tracks;
const settle=keys([[0,.0087],[9,.0087],[14,.014],[21,.017],[30,.0135],[35,.010],[45,.0025],[58,.0025],[67,.006],[78,.0015],[87,0],[120,0]],240);
function motion(t) {
  const f=Math.round(Math.min(t,duration-t)*30);
  // Rest for five frames at each intermediate support before advancing.
  const frame=f<9?0 : f<43?(f-9)*36/34+9 : f<48?45 :
    f<76?45+(f-48)*33/28 : f<81?78 : f<111?78+(f-81)*33/30 : 111;
  function old(k){
    const a=Math.floor(frame);
    return lerp(tracks[k][a][1],tracks[k][a+1][1],frame-a);
  }
  const roll=old('k3'), pitch=old('k4'), sit=old('sit');
  const y=old('k1')-.017*(1-ez(frame/45))-settle(frame), z=old('k2');
  // Preserve a soft, straight left leg. Correct the trunk roll to keep the
  // supporting shoulder at arm's length as the hip comes off the mat.
  function body(r) {
    const hips={up:[-1,0,0],front:Y,rot:[[X,r],[Z,pitch]]};
    const hip=bodyX([0,y,z],hips).hip('left');
    const x=heel[0]-hip[0]-Math.sqrt(.8245**2-(hip[1]-heel[1])**2-(hip[2]-heel[2])**2);
    const pelvis=[x,y,z], b=bodyX(pelvis,hips);
    return {r,pelvis,b,distance:len(sub(wrist,b.shoulder('left')))};
  }
  const r0=roll-2*ez(frame/45)*(1-sit);
  let target=body(r0);
  if(frame>45) {
    const d=lerp(body(r0).distance,reach(UA,FA,173),ez((frame-62)/12));
    for(let i=0;i<4;i++)target=body(target.r+(d-target.distance)*.05/(body(target.r+.05).distance-target.distance));
  }
  const {r,pelvis,b}=target;
  const L=b.shoulder('left'), R=b.shoulder('right');
  const ray=nrm(sub(wrist,L)), down=nrm(sub(mul(Y,-1),mul(ray,-ray[1])));
  const a=(UA**2-FA**2+target.distance**2)/(2*target.distance);
  const h=Math.sqrt(UA**2-a*a);
  // Move the elbow along the mat until the roll is complete. The
  // required pivot height changes as the forearm rotates.
  const elbowY=.046+.0095*(1-ez((frame-25)/18));
  const turn=frame<=45 ? Math.acos(Math.min(1,(elbowY-L[1]-a*ray[1])/(h*down[1]))) : 25*DEG;
  const pole=add(L,add(mul(down,Math.cos(turn)),mul(cross(ray,down),Math.sin(turn))));
  const rw=add(R,[-.02992,Math.sqrt(reach(UA,FA,176.5)**2-.02992**2-.0205**2),.0205]);
  const rp=add(R,[-.5,0,.86]);
  const dir=nrm(sub(add(R,[0,.579,0]),b.up(REST.head)));
  const gaze=[Math.asin(-dot(dir,b.dirUp(Y)))/DEG,0,Math.atan2(dot(dir,b.dirUp(X)),dot(dir,b.dirUp(Z)))/DEG];
  const kp=[.86,.95,.105-.14*(1-ez(frame/45))+.06*ez((frame-78)/33)];
  return {pelvis,r,pitch,pole,rw,rp,gaze,sit,kp};
}
const rows=Array.from({length:duration*30},(_,i)=>motion(i/30));
const sample=k=>t=>rows[Math.round(t*30)%rows.length][k];
const P=build(duration,{
  pelvis:sample('pelvis'),
  hips:{up:[-1,0,0],front:Y,rot:[[X,sample('r')],[Z,sample('pitch')]]},
  hands:{
    left:{mode:'free',frame:'world',wrist,finger:[.81,0,-.59],normal:[0,-1,0],pole:sample('pole'),relax:0},
    right:{mode:'free',frame:'world',wrist:sample('rw'),pole:sample('rp'),relax:0,
      finger:[-.05483374,.98253144,-.17783482],normal:[.99777448,.06068526,.02762938]},
  },
  feet:{
    left:{...source.pose.base.feet.left,pole:[.48,.8,-.25]},
    right:{...source.pose.base.feet.right,at:[.5,.01],heading:82,pole:sample('kp')},
  },
  constraints:[],solve:{vars:[],reg:{}},
},{sit:sample('sit')});
export default {...source,id:'deltoids-B-lfx3',revisionOf:source.id,
  alignBendPlanes:true,pose:{base:P.base,deltas:P.deltas},timeline:{duration,tracks:P.tracks},
  v5r2:{fps:30,head:rows.map(row=>row.gaze)},reviewed:false,releaseEligible:false};
