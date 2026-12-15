// Preserve the recipe's straight-grip bell and the right-only V5 fist.
import base from './forearms-C-lfx2.js';
import { build, REST, sg, DEG } from './_home-armfix-r1.mjs';

const ease = t => (1 - Math.cos(Math.PI * Math.max(0,Math.min(1,t)))) / 2;
const phase = t => (30*t+48)%48;
const pelvis = t => {
  const a=(phase(t)-13)*Math.PI/24;
  return [.033*Math.cos(a), .9485+.0085*Math.cos(2*a), 0];
};
function leg(s) {
  const n = t => phase(t+(sg(s) < 0 ? .8 : 0));
  const pitch = i => -8*(1-ease(i/5))+13*ease((i-14)/14)-21*ease((i-28)/19);
  // Walk at 0.4 m/s in a following camera. As the foot rolls, compensate
  // for the moving ankle so the contacting heel or toe follows the ground.
  function z(i) {
    const p=pitch(i)*DEG;
    const roll=.084*Math.sin(p)+(p > 0 ? .182 : -.002)*(1-Math.cos(p));
    const u=Math.max(0,(i-28)/20);
    return .18-.4*i/30+.64*u*u*(3-2*u)+roll;
  }
  return {mode:'floor', at:[.095*sg(s), t=>z(n(t))],heading:0,
    pitch:t=>pitch(n(t)),lift:t=>.039*Math.sin(Math.PI*Math.max(0,n(t)-28)/20)**2 };
}
// Align the distal axis projected off the frozen fist's shaft to within two degrees of vertical.
// Compensate for the neutral wrist angle and distribute roll along the arm.
const right={mode:'free',frame:'chest',relax:0,
  wrist:[-.226,1.475,.196],poleUp:[-.35,.87,.94],upperArmTwist:61,elbowTwist:164,
  finger:[0,.886518,-.462692],normal:[.99957,.013627,.026102]};
const left={...base.pose.base.hands.left,relax:0,
  wrist:t=>[.255,.91,.03-.05*Math.cos(phase(t)*Math.PI/24)],
  finger:[.20,-.92,.39],normal:[-.98,-.20,0]};
const {tracks,base:pose,deltas}=build(8,{...base.pose.base,
  pelvis,chest:{body:[[[1,0,0],0]]},hands:{left,right},feet:{left:leg('left'),right:leg('right')}});
export default {...base,id:'forearms-C-lfx3',revisionOf:base.id,
  timeline:{...base.timeline,tracks},pose:{base:pose,deltas}};
