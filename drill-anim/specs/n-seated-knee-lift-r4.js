// Raise the thigh and shin as one unit. The opposite sole and trunk stay put.
// Each palm rides on its own thigh through the 1.8 second pause.
import original from './n-seated-knee-lift-et1.js';
import { build, keys, DEG, sg } from './_home-armfix-r1.mjs';
import { add, sub, mul, rotV, bodyX, TH, SH, bisect } from './_fb4a-body.mjs';
const s=structuredClone(original);
s.id='n-seated-knee-lift-r4';
const b=s.pose.base, hipOf=bodyX(b.pelvis,b.hips).hip;
const right=keys([[0,0],[.2,0],[1,1],[2.8,1],[3.7,0]],8);
for(const side of ['left','right']){
  const sign=sg(side), yaw=sign*4, lift=t=>right(side==='left'?t+4:t);
  const hip=hipOf(side), outward=rotV([1,0,0],[0,1,0],yaw);
  const forward=rotV([0,0,1],[0,1,0],yaw);
  const flex=bisect(v=>TH*Math.sin(v)+SH*Math.cos(v)-hip[1]+.0842,0,.4);
  const knee=add(hip,add(mul(forward,TH*Math.cos(flex)),[0,-TH*Math.sin(flex),0]));
  const ankle=add(knee,add(mul(forward,-SH*Math.sin(flex)),[0,-SH*Math.cos(flex),0]));
  const pitch=t=>-11*lift(t);
  const turn=v=>t=>rotV(v,outward,pitch(t));
  const point=v=>t=>add(hip,turn(sub(v,hip))(t));
  b.feet[side]={mode:'free',frame:'world',ankle:point(ankle),pole:point(knee),
    rot:[[[0,1,0],yaw],[outward,pitch]]};
  const hand=b.hands[side];
  delete hand.touch;
  hand.palmAt=point([sign*.13,sign>0 ? .5999 : .59965,.28]);
  hand.finger=turn(hand.finger);
  hand.normal=turn(hand.normal);
}
const p=build(8,b,{lift:original.timeline.tracks.lift});
s.pose={base:p.base,deltas:p.deltas};
s.timeline.tracks=p.tracks;
s.props[0].height=.43355;
export default s;
