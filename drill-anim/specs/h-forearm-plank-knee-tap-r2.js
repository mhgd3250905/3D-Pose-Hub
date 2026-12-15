import old from './h-forearm-plank-knee-tap.js';
import {forearmBase,forearmSpec} from './h-forearm-plank-r2.js';
import {TH,SH,lerp} from './_fb4a-body.mjs';
import {DEG} from '../lib/home-anim.mjs';

// Flex thigh and shin separately to approach the mat from above.
// Preserve full bone lengths during the descent, hold and return.
function tap(t) {
  const b=forearmBase();
  const side=t<3?'right':'left';
  const p=old.timeline.tracks.tap[Math.round(t*30)%180][1];
  if(!p)return b;
  const h=b.X.hip(side),foot=b[side];
  const [x,y,z]=foot.ankle;
  const d=Math.hypot(x-h[0],z-h[2]);
  const a=Math.atan2(y-h[1],d);
  const ks=Math.acos((TH**2+(d**2+(y-h[1])**2)-SH**2)/(2*TH*Math.hypot(d,y-h[1])));
  const th=lerp(a-ks,Math.asin((.05585-h[1])/TH),p);
  const sh=lerp(a-ks+4*DEG,31*DEG,p);
  const segment=(base,len,angle)=>[base[0]+len*Math.cos(angle)*(x-h[0])/d,
    base[1]+len*Math.sin(angle),base[2]+len*Math.cos(angle)*(z-h[2])/d];
  const knee=segment(h,TH,th);
  foot.ankle=segment(knee,SH,sh);
  foot.pole=knee;
  foot.pitch=59+52*p;
  foot.pad=-59*(1-p*p);
  return b;
}
export default forearmSpec(old,'h-forearm-plank-knee-tap-r2',tap,{tap:old.timeline.tracks.tap});
