import baseBridge from './o-floor-glute-bridge.js';
import { build, keys } from '../lib/home-anim.mjs';

const fps = 30, duration = 9;
const stepLength = .11;
const steps = [
  // Repeat two short heel steps on each side going out, then retrace them.
  {side:'right',frame:35,dir:1}, {side:'left',frame:56,dir:1},
  {side:'right',frame:77,dir:1}, {side:'left',frame:98,dir:1},
  {side:'right',frame:132,dir:-1}, {side:'left',frame:153,dir:-1},
  {side:'right',frame:174,dir:-1}, {side:'left',frame:195,dir:-1},
];
function heel(side,t) {
  let x = .51, height = 0;
  for (const step of steps) {
    if (step.side !== side) continue;
    const u = Math.max(0,Math.min(1,(fps*t-step.frame)/16));
    x += step.dir * stepLength * (1-Math.cos(Math.PI*u))/2;
    height += .050 * Math.sin(Math.PI*u)**2;
  }
  return [x,height];
}
const spec = structuredClone(baseBridge);
const feet = {};
for (const side of ['left','right']) {
  const source=spec.pose.base.feet[side];
  feet[side]={...source, at:t=>[heel(side,t)[0],source.at[1]],
    pitch:-13, lift:t=>heel(side,t)[1]};
}
const bridgeHeight=keys([[0,0],[.20,0],[.95,1],[7.27,1],[8.55,0]],duration);
const motion=build(duration,{feet},{lift:bridgeHeight});
spec.id='h-hamstring-bridge-walkout';
spec.name='臀桥脚跟走出走回';
spec.nameEn='Hamstring Bridge Walkout';
spec.fps=fps;
spec.pose.base.feet=motion.base.feet;
spec.pose.deltas={...spec.pose.deltas,...motion.deltas};
spec.timeline={duration,tracks:motion.tracks};
spec.props=[{type:'mat',at:[.06,.006,0],size:[2,.74,.006]}];
spec.camera={...spec.camera,dir:[.28,.48,1],pad:.16,at:3.95};
spec.highlight={groups:['hamstrings','glute-max'],side:'both',pulseTrack:'lift',pulseBase:.3};
spec.keyFrames=[0,.95,43/30,64/30,85/30,106/30,3.95,140/30,203/30,7.2,8.55];
spec.stillAt=3.95;
spec.qa={pins:[{c:'handL',when:'always'},{c:'handR',when:'always'}],allowContact:baseBridge.qa.allowContact};
export default spec;
