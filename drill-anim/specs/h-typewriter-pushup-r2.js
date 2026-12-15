import old from './h-typewriter-pushup.js';
import {build, DEG} from '../lib/home-anim.mjs';
import {bodyX, restToWorld, reach, TH, SH, UA, FA, sub, lerp, ez, bisect} from './_fb4a-body.mjs';

const hips = (tilt,yaw) => ({up:[-1,0,0],front:[0,-1,0],rot:[[[0,0,1],tilt],[[0,1,0],yaw]]});
const rest = bodyX([0,0,0],hips(0,0));
const H = rest.hip('left'), S = rest.shoulder('left'), trunk = sub(H,S);
const base = Math.atan2(trunk[1],trunk[0])/DEG;
const wy = .02978, wz = .428, az = .09;
const leg = reach(TH,SH,174), length = Math.hypot(trunk[0],trunk[1])+leg;
const {down} = old.timeline.tracks;
const depth = t => down[Math.round(t*30)%down.length][1]**1.45;
const side = t => ez((t-1.05)/.95)-2*ez((t-2.35)/1.3)+ez((t-4)/.95);
const ankle = (pitch,g) => [
  1.148+.1457756*Math.cos(pitch*DEG)-.0640207653*Math.sin(pitch*DEG),
  .02042+.1457756*Math.sin(pitch*DEG)+.0640207653*Math.cos(pitch*DEG),g*az,
];
// Lower at the center, then turn the whole plank about the fixed feet. The
// farther arm determines how far the chest travels at the bottom.
const poses = new Map();
function at(t) {
  if(poses.has(t)) return poses.get(t);
  const d=depth(t), u=side(t);
  const [ax,ay]=ankle(lerp(60,74,d),0);
  const top=bisect(y=>Math.hypot(ax-Math.sqrt(length**2-(y-ay)**2),y-wy,wz-S[2])-reach(UA,FA,175),.35,.50);
  const sy=lerp(top,.212,d), theta=Math.asin((ay-sy)/length);
  const span=length*Math.cos(theta);
  const far=!u?0:bisect(q=>Math.hypot(ax-span*Math.cos(q)-S[2]*Math.sin(q),sy-wy,
    wz+span*Math.sin(q)-S[2]*Math.cos(q))-reach(UA,FA,172),0,.3);
  const yaw=u*far, tilt=theta/DEG-base;
  const center=[ax-span*Math.cos(yaw),sy,span*Math.sin(yaw)];
  const orient=hips(tilt,yaw/DEG);
  const pelvis=sub(center,restToWorld(orient,[0,-S[0],-S[1]]));
  const b=bodyX(pelvis,orient);
  const pose={pelvis,tilt,yaw:yaw/DEG};
  // Roll each ankle independently so the knees keep the same extension.
  for(const g of [1,-1]){
    const hip=b.hip(g===1?'left':'right');
    const pitch=bisect(q=>Math.hypot(...sub(ankle(q,g),hip))-leg,40,85);
    pose[g]={pitch,ankle:ankle(pitch,g)};
  }
  poses.set(t,pose);
  return pose;
}
const hand = g => ({
  mode:'free',frame:'world',wrist:[0,wy,g*wz],
  finger:[-.93,g===1?0:-.004,g*.37],normal:[0,-1,0],relax:0,
  pole:[.40,.29,g*.75], upperArmTwist:g*9,
  // Counter-rotate the forearms during descent and lateral loading.
  elbowTwist:t=>{
    const d=depth(t), u=g*side(t);
    return g*(-14.4+34*Math.sqrt(d)-20.6*d+34*u+4*u*u+7*u**3+6*u*u*(1-u*u));
  },
});
const foot = g => ({
  mode:'free',frame:'world',ankle:t=>at(t)[g].ankle,
  rot:[[[1,0,0],t=>at(t)[g].pitch],[[0,1,0],-90]],
  pole:t=>[.72,-.4,g*.085+side(t)*.05],
});
const motion=build(6,{
  pelvis:t=>at(t).pelvis, hips:hips(t=>at(t).tilt,t=>at(t).yaw),
  hands:{left:hand(1),right:hand(-1)}, feet:{left:foot(1),right:foot(-1)},
  constraints:[],solve:{vars:[],reg:{}},
},{down,toeL:t=>-at(t)[1].pitch,toeR:t=>-at(t)[-1].pitch});
export default {
  ...old,id:'h-typewriter-pushup-r2',revisionOf:old.id,alignBendPlanes:true,
  timeline:{duration:6,tracks:motion.tracks}, pose:{base:motion.base,deltas:motion.deltas},
  v6:{forefoot:{left:'toeL',right:'toeR'}},reviewed:false,releaseEligible:false,
};
