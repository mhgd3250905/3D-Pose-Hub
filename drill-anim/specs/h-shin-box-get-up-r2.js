import original from './h-shin-box-get-up.js';
const s=structuredClone(original);
s.id='h-shin-box-get-up-r2';
s.revisionOf=original.id;
s.alignBendPlanes=true;

import { build } from '../lib/home-anim.mjs';
import { TH,SH,sg,add,sub,mul,nrm,ez,bodyX } from './_fb4a-body.mjs';
import {footRot,tilt} from '../lib/foot-orient.mjs';
const D=Math.PI/180;
const phase=t=>t<.4||t>5.4?0:t<2.4?ez((t-.4)/2):t<3.4?1:1-ez((t-3.4)/2);
// A fixed pair of knee centres in plan view. The two equal femurs trace
// the same arc about their common transverse axis, centred between the knees.
const hips={up:[0,1,0],front:[0,0,1],rot:[[[0,1,0],45]]};
const y=.060, seat=.097;
const reach=Math.sqrt(TH*TH-(seat-y)**2);
const spread=reach*Math.sin(23*D), run=reach*Math.cos(23*D);
const radius=Math.sqrt(TH*TH-spread*spread),start=Math.asin((seat-y)/radius);
const offset=bodyX([0,0,0],hips,[]).hip('left')[1];
// Vertical compensation in mm for the changing contact patch on each rounded shoe and knee.
const profile=(u,values)=>{
  const z=u*(values.length-1),j=Math.min(values.length-2,Math.floor(z));
  return .001*(values[j]+(z-j)*(values[j+1]-values[j]));
};
const riseY=u=>profile(u,[-2,-7,-10,-12,-13,-14,-14,-13,-12,-11.6,-11.6]);
const pelvis=t=>{
  const u=phase(t),ang=start+(Math.PI/2-start)*u;
  const c=(run-radius*Math.cos(ang))/Math.SQRT2-.14;
  return [c,y+radius*Math.sin(ang)-offset+riseY(u),c];
};
const body=bodyX(add(pelvis(0),[0,-riseY(0),0]),hips,[]);
function leg(side){
  const g=sg(side),a=(45+g*23)*D;
  const forward=[Math.sin(a),0,Math.cos(a)],dir=[Math.cos(a),0,-Math.sin(a)];
  const K=add(body.hip(side),add(mul(forward,reach),[0,y-seat,0]));
  const levels=g>0 ? [61,61,61,61.5,61,60,59,58,56,55,53] : [67,66,65,63,62,60.5,59,57,55,52,49.6];
  const pole=t=>add(K,[0,riseY(phase(t)),0]);
  const ankle=t=>{
    const p=pole(t),dy=profile(phase(t),levels)-p[1];
    return add(p,add(mul(dir,Math.sqrt(SH**2-dy**2)),[0,dy,0]));
  };
  return {mode:'free',frame:'world',ankle,pole,rot:[...footRot(tilt(dir,forward,44),[0,-1,0],[-1,0,0]),[dir,t=>24*phase(t)],[tilt(dir,forward,44),t=>22*phase(t)]]};
}
const guard=side=>({mode:'free',frame:'chest',relax:0,elbowTwist:sg(side)*.1,wrist:[sg(side)*.16,1.23,.27],
  finger:[-sg(side)*.55,.49,.63],normal:[-sg(side)*.72,-.60,-.34],poleUp:[sg(side)*.36,1.05,-.08]});
const P=build(6,{pelvis,hips,hands:{left:guard('left'),right:guard('right')},
  feet:{left:leg('left'),right:leg('right')},constraints:[],solve:{vars:[],reg:{}}},{rise:phase});
s.pose={base:P.base,deltas:P.deltas};
s.timeline.tracks=P.tracks;
s.props[0].at=[.16,0,0];
s.props[0].size=[1.65,1.4,.006];
export default s;
