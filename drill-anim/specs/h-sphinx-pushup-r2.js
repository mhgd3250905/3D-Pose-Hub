import original from './h-sphinx-pushup.js';
import { build, DEG } from '../lib/home-anim.mjs';
import { bodyX, reach, TH, SH, UA, FA, sub, bisect, lerp } from './_fb3h-body.mjs';

const hips = tilt => ({up:[-1,0,0],front:[0,-1,0],rot:[[[0,0,1],tilt]]});
const rest = bodyX([0,0,0],hips(0));
const S = rest.shoulder('left'), H = rest.hip('left');
const span = Math.hypot(H[0]-S[0],H[1]-S[1]) + Math.sqrt(reach(TH,SH,175)**2-(.086-H[2])**2);
const offset = Math.atan2(H[1]-S[1],H[0]-S[0]);
const ey = .045, ez = .184, wy = .0298, wz = .167;
const wx = -Math.sqrt(FA**2-(ey-wy)**2-(ez-wz)**2);
const sy = ey+Math.sqrt(UA**2-(ez-S[2])**2);
const {ext} = original.timeline.tracks;
const press = t => ext[Math.round(t*30)%ext.length][1];

// Roll both ankles about a fixed toe pad. Find the trunk incline giving
// the desired elbow angle while keeping the shoulder, hip and ankle aligned.
const dx = q => .1457756*Math.cos(q)-.0640207653*Math.sin(q);
const dy = q => .02015+.1457756*Math.sin(q)+.0640207653*Math.cos(q);
const toe = Math.sqrt(span**2-(sy-dy(59*DEG))**2)-dx(59*DEG);
const initial = Math.hypot(wx,sy-wy,S[2]-wz);
const angle = Math.acos((UA**2+FA**2-initial**2)/(2*UA*FA))/DEG;
const cache = new Map();
function pose(t) {
  const a = press(t);
  if (cache.has(a)) return cache.get(a);
  const pitch = 59+10*a, q = pitch*DEG;
  const ax = toe+dx(q), ay = dy(q);
  const shoulder = v => [ax-span*Math.cos(v),ay-span*Math.sin(v),S[2]];
  const r = reach(UA,FA,lerp(angle,176,a));
  const slope = bisect(v => Math.hypot(...sub(shoulder(v),[wx,wy,wz]))-r,-.35,-.05);
  const tilt = (slope-offset)/DEG;
  const pelvis = sub(shoulder(slope),bodyX([0,0,0],hips(tilt)).shoulder('left'));
  const result = {pelvis,tilt,ax,ay,pitch};
  cache.set(a,result);
  return result;
}
const hand = sign => ({
  mode:'free',frame:'world',wrist:[wx,wy,sign*wz],finger:[-1,sign===1?0:-.004,-sign*.076],
  normal:[0,-1,0],pole:[0,ey,sign*ez],elbowTwist:sign*80,relax:0,
});
const foot = sign => ({
  mode:'free',frame:'world',ankle:t=>[pose(t).ax,pose(t).ay,sign*.086],
  pole:[.83,-.45,sign*.086],rot:[[[1,0,0],t=>pose(t).pitch],[[0,1,0],-90]],
});
const motion = build(7,{
  pelvis:t=>pose(t).pelvis,hips:hips(t=>pose(t).tilt),
  hands:{left:hand(1),right:hand(-1)},feet:{left:foot(1),right:foot(-1)},
  constraints:[],solve:{vars:[],reg:{}},
},{ext,hinge:t=>-pose(t).pitch});
export default {
  ...original,id:'h-sphinx-pushup-r2',revisionOf:original.id,alignBendPlanes:true,
  pose:{base:motion.base,deltas:motion.deltas},timeline:{duration:7,tracks:motion.tracks},
  v6:{forefoot:{left:'hinge',right:'hinge'}},
  props:[{...original.props[0],at:[.48,0,0]}],
  reviewed:false,userAccepted:false,releaseEligible:false,
};
