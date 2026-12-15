// R3 forearm station. The elbow is the fixed pivot, the wrist lies forward
// on the mat and the ankle pivots over a flat toe pad.
import original from './h-forearm-plank.js';
import { build, DEG } from '../lib/home-anim.mjs';
import { bodyX, reach, TH, SH, UA, FA, sub } from './_fb4a-body.mjs';

const hips = (tilt, roll) => ({up:[-1,0,0], front:[0,-1,0],
  rot:[[[0,0,1],tilt],[[1,0,0],roll]]});
const rest = bodyX([0,0,0],hips(0,0));
const S = rest.shoulder('left'), H = rest.hip('left');
const span = Math.hypot(H[0]-S[0],H[1]-S[1]);
const offset = Math.atan2(H[1]-S[1],H[0]-S[0])/DEG;
const ey = .045, ez = .184, wy = .0298, wz = .167;
const wx = -Math.sqrt(FA**2 - (ey-wy)**2 - (ez-wz)**2);

export function forearmBase(pitch=59, shift=0, roll=0, width=.086, knee=176) {
  const sy = ey+Math.sqrt(UA**2 - (ez-S[2])**2 - shift**2);
  const q = pitch*DEG;
  const ay = .02073 + .1457756*Math.sin(q) + .0640207653*Math.cos(q);
  const leg = Math.sqrt(reach(TH,SH,knee)**2-(width-H[2])**2);
  const slope = Math.asin((ay-sy)/(span+leg));
  const tilt = slope/DEG-offset;
  const hip = hips(tilt,roll), waist = [[[1,0,0],-roll]];
  const pelvis = sub([shift,sy,S[2]],bodyX([0,0,0],hip,waist).shoulder('left'));
  const ax = shift + (span+leg)*Math.cos(slope);
  const toe = ax - .1457756*Math.cos(q) + .0640207653*Math.sin(q);
  const X = bodyX(pelvis,hip,waist);
  const foot = sign => ({ankle:[ax,ay,sign*width],pitch,pole:[.83,-.45,sign*width]});
  return {pelvis,tilt,roll,X,toe,left:foot(1),right:foot(-1)};
}

export function forearmSpec(old,id,frame,tracks) {
  const duration = old.timeline.duration;
  const cache = new Map();
  const at = t => {
    if(!cache.has(t))cache.set(t,frame(t));
    return cache.get(t);
  };
  const hand = sign => ({
    mode:'free',frame:'world',wrist:[wx,wy,sign*wz],finger:[-1,sign===1?0:-.004,-sign*.076],
    normal:[0,-1,0],pole:[0,ey,sign*ez],elbowTwist:sign*80,relax:0,
  });
  const foot = side => ({
    mode:'free',frame:'world',ankle:t=>at(t)[side].ankle, pole:t=>at(t)[side].pole,
    rot:[[[1,0,0],t=>at(t)[side].pitch],[[0,1,0],-90],[[1,0,0],t=>at(t)[side].roll??0]],
  });
  const motion = build(duration,{
    pelvis:t=>at(t).pelvis,hips:hips(t=>at(t).tilt,t=>at(t).roll),
    chest:{waist:[[[1,0,0],t=>-at(t).roll]]},
    hands:{left:hand(1),right:hand(-1)},feet:{left:foot('left'),right:foot('right')},
    constraints:[],solve:{vars:[],reg:{}},
  },{...tracks, leftPad:t=>at(t).left.pad??-at(t).left.pitch, rightPad:t=>at(t).right.pad??-at(t).right.pitch});
  // R3 has its own palms. Do not replay the V5-only flat finger mesh.
  const {v5r2,...base} = old;
  return {...base,id,revisionOf:old.id,fps:30,alignBendPlanes:true,
    pose:{base:motion.base,deltas:motion.deltas},timeline:{duration,tracks:motion.tracks},
    v6:{forefoot:{left:'leftPad',right:'rightPad'}},
    reviewed:false,userAccepted:false,releaseEligible:false};
}

// Preserve the two subtle braces in this isometric hold. Keep the forefoot
// stationary by absorbing the small leg extension at the shoulder.
const {rock} = original.timeline.tracks;
const anchor = forearmBase().toe;
function brace(t) {
  const knee = 175+3*rock[Math.round(t*30)%rock.length][1];
  const shift = anchor-forearmBase(59,0,0,.086,knee).toe;
  return forearmBase(59,shift,0,.086,knee);
}
export default forearmSpec(original,'h-forearm-plank-r2',brace,{rock});
