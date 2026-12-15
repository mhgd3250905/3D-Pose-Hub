// The right femur turns about hip-to-knee. Rotate the whole lower leg
// about that same line, including the shoe. No side bend at the knee.
import original from './h-band-hip-ir-sc1-et1-bf1.js';
import { TH, SH, add, sub, mul, dot, nrm, cross, bodyX, midJoint, rotV } from './_fb4a-body.mjs';

const s=structuredClone(original);
s.id='h-band-hip-ir-r3';
const b=s.pose.base, t=s.timeline.tracks;
const body=bodyX(b.pelvis,b.hips);
const down=[0,-1,0], rad=Math.PI/180;
function twist(v,normal){
  const lateral=sub([1,0,0],mul(add(down,v),v[0]/(1+dot(down,v))));
  return Math.atan2(dot(cross(lateral,normal),v),dot(lateral,normal))/rad;
}
for(const [side,sign] of [['left',1],['right',-1]]){
  const hip=body.hip(side), heading=sign*4;
  const along=[Math.sin(heading*rad),0,Math.cos(heading*rad)];
  const start=add(hip,add(mul(along,.385),[0,(sign<0 ? .0873 : .0842)-hip[1],0]));
  const knee=midJoint(hip,start,TH,SH,add(hip,add([0,.32,0],along)));
  const thigh=nrm(sub(knee,hip)), shin=nrm(sub(start,knee));
  const normal=nrm(cross(thigh,shin));
  const hand=b.hands[side];
  delete hand.touch;
  hand.palmAt=[sign*.13,sign>0 ? .5999 : .6018,.28];
  b.feet[side]={mode:'free',frame:'world',ankle:start,pole:knee,rot:[[[0,1,0],heading]],
    thighTwist:twist(thigh,normal),kneeTwist:twist(shin,normal)};
  if(sign>0)continue;
  b.feet.right.ankle=[0,0,0];
  b.feet.right.rot.push([thigh,0]);
  // Keep the original 36 degree amplitude, both pauses and the slow return.
  for(const [i,[,u]] of t.turn.entries()){
    const phi=-36*u;
    const ankle=add(knee,rotV(sub(start,knee),thigh,phi));
    for(let k=0;k<3;k++){
      t['k'+k][i][1]=ankle[k];
    }
    t.k3[i][1]=phi;
    (t.shinRoll??=[]).push([t.k3[i][0],
      twist(rotV(shin,thigh,phi),rotV(normal,thigh,phi))-b.feet.right.kneeTwist,'linear']);
  }
}
for(const key of ['k4','k5','k6']){delete t[key];delete s.pose.deltas[key];}
s.pose.deltas.k3.feet.right.thighTwist=b.feet.right.thighTwist+1;
s.pose.deltas.shinRoll={feet:{right:{kneeTwist:b.feet.right.kneeTwist+1}}};
// Let the hand settle with the rotating fabric above the right thigh.
s.pose.deltas.turn={hands:{right:{palmAt:[{},.5984]}}};
s.props[0].height=.4338;
s.props[1].to.offset=[.0299,.0349,-.0096];
s.props[2].to.offset=[0,.035,-.0302];
export default s;
