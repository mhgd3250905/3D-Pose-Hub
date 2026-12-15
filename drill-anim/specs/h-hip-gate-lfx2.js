import base from './h-hip-gate-lfx1.js';
import { build, keys } from '../lib/home-anim.mjs';

// Use the V6 hip and segment lengths. Mirror the outward path for the return.
const path = [[0,3,6,0],[.3,3,6,0],[1.2,90,96,0],[2.1,90,96,58],[2.85,45,68,52],[3.75,3,6,0],[4,3,6,0]];
const curve = i => keys(path.map(k => [k[0], k[i]]), 8);
const [flex, bend, turn] = [1,2,3].map(curve);
const rad = Math.PI / 180;
const time = t => Math.min(t, 8-t);
function leg(t) {
  const f = flex(t), g = f-bend(t), y = turn(t)*rad;
  const along = (p,h,z) => [p[0]-z*Math.sin(y), p[1]+h, p[2]+z*Math.cos(y)];
  const link = (p,l,a) => along(p,-l*Math.cos(a*rad),l*Math.sin(a*rad));
  const knee = link([-.046543,.9094094,-.0045322],.40974,f);
  return { ankle:link(knee,.416773,g), pole:along(knee,.30*Math.sin((f+g)*rad/2),.30*Math.cos((f+g)*rad/2)) };
}
const roll = t => turn(time(t));
const feet = { ...base.pose.base.feet, right:{
  mode:'free', frame:'world', ankle:t=>leg(time(t)).ankle, pole:t=>leg(time(t)).pole,
  thighTwist:roll, kneeTwist:roll,
  rot:[[[1,0,0],t=>(bend(time(t))-flex(time(t))-3)*Math.min(1,(flex(time(t))-3)/32)],[[0,1,0],t=>-roll(t)]],
}};
const hands = structuredClone(base.pose.base.hands);
hands.left.finger = [.15,0,1];
Object.assign(hands.right, { wrist:[-.133,1.135,-.029], upperArmTwist:-52, elbowTwist:45 });
const motion = build(8,{ ...base.pose.base, hands, feet }, { lift:t=>(flex(time(t))-3)/87 });
export default { ...base, id:'h-hip-gate-lfx2', revisionOf:base.id,
  props:base.props.map(p=>({...p,back:.464})),
  timeline:{ duration:8, tracks:motion.tracks }, pose:{ base:motion.base, deltas:motion.deltas } };
