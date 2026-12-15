// Down dog pedals. The rigid shoes used to balance on the very end of the
// toes: even the low heel hovered >16 cm. Rotate about each R3 forefoot,
// keeping the toe pads, palms and long line of the upper body stationary.
import original from './h-downdog-calf-pedal.js';
import { build, keys, UA, FA, TH, SH } from './_home-armfix-r1.mjs';
import { bodyX } from './_fb4a-body.mjs';
const spec = structuredClone(original);
spec.id = 'h-downdog-calf-pedal-r2';
const deg = Math.PI/180;
const tilt = 48;
const c = Math.cos(tilt*deg), s = Math.sin(tilt*deg);
const hips = {up:[-1,0,0],front:[0,-1,0],rot:[[[0,0,1],tilt]]};
const frame = bodyX([0,0,0],hips);
const reach = (a,b,theta) => Math.sqrt(a*a+b*b-2*a*b*Math.cos(theta*deg));
const arm = Math.sqrt(reach(UA,FA,174)**2-(.20-.187907)**2);
const sh = frame.shoulder('left');
const pelvis = [.05+c*arm-sh[0],.02945+s*arm-sh[1],0];
const hip = bodyX(pelvis,hips).hip('left');
const right = keys([[0,0],[.25,0],[1.25,1],[1.75,1],[2.75,0]],3);
const left = t => right(t+1.5);
const pitch = b => 4 + 36*b*b;
const along = p => .1457756*Math.cos(p*deg)-.0640208*Math.sin(p*deg);
const ankleY = p => .02+.0640208*Math.cos(p*deg)+.1457756*Math.sin(p*deg)+p*.000022;
const anchor = hip[0]+Math.sqrt(reach(TH,SH,173)**2-(hip[1]-ankleY(4))**2-(hip[2]-.10)**2)-along(4);
function foot(sign,flex){
  return {mode:'free',frame:'world',
    ankle:t=>{
      const p=pitch(flex(t));
      return [anchor+along(p)+.000038*(p-4),ankleY(p),sign*.10];
    },
    rot:[[[1,0,0],t=>pitch(flex(t))],[[0,1,0],-90]],
    pole:[.45,.12,sign*.094],
  };
}
function hand(sign){
  return {mode:'free',frame:'world',wrist:[.05,sign===1 ? .0298 : .029,sign*.20],
    normal:[0,-1,0],finger:[-1,0,0],pole:[.42,.29,sign*.52],
    upperArmTwist: -78*sign, elbowTwist: -94*sign};
}
const motion = build(6,{
  pelvis, hips, hands:{left:hand(1),right:hand(-1)},feet:{left:foot(1,left),right:foot(-1,right)},
  constraints:[],solve:{vars:[],reg:{}},
},{pedal:t=>Math.max(left(t),right(t)),toeL:t=>-pitch(left(t)),toeR:t=>-pitch(right(t))});
spec.pose = {base:motion.base,deltas:motion.deltas};
spec.timeline.tracks = motion.tracks;
spec.v6 = {forefoot:{left:'toeL',right:'toeR'}};
export default spec;
