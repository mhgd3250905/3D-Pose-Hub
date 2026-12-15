// R3 push-up. Lift and lower the shoulder, hip and ankle as a single line.
// Pivot both shoes on their toe joints while the finger and palm contacts stay put.
import previous from './h-staggered-pushup.js';
import {build,keys,DEG} from './_home-armfix-r1.mjs';
import {bodyX,sub,bisect,TH,SH,UA,FA,reach} from './_fb4a-body.mjs';

export function offsetPushup(source,id,wide){
  const {duration,tracks:{down}}=source.timeline;
  const depth=keys(down,duration);
  const hips=d=>({up:[-1,0,0],front:[0,-1,0],rot:[[[0,0,1],d]]});
  const rest=bodyX([0,0,0],hips(0)),S=rest.shoulder('left'),H=rest.hip('left');
  const [dx,dy]=sub(H,S),trunk=Math.hypot(dx,dy),offset=Math.atan2(dy,dx);
  const leg=Math.sqrt(reach(TH,SH,176)**2-(.1-H[2])**2),span=trunk+leg;
  // Keep the left lead for this set. The second variation places both elbows over the wrists.
  const width=wide ? .315:.215, stagger=wide ? 0:.09;
  const wristY=.02976, shoulderX=wide ? -.106:0;
  const arm=e=>reach(UA,FA,e);
  const high=Math.sqrt(arm(176)**2-shoulderX**2-stagger**2-(width-S[2])**2)+wristY;
  const ankle=a=>[-.06402077*Math.sin(a)+.1457756*Math.cos(a),.02025+.06402077*Math.cos(a)+.1457756*Math.sin(a)];
  const [ax,ay]=ankle((wide ? 55:62)*DEG);
  const toeX=shoulderX+Math.sqrt(span*span-(high-ay)**2)-ax;
  function solve(t){
    const u=depth(t);
    const pitch=wide ? 55+24*u:62+13*u,[x,y]=ankle(pitch*DEG),X=x+toeX;
    const length=arm(176-(wide ? 90:120)*u);
    const slope=bisect(a=>Math.hypot(X-span*Math.cos(a)+stagger,y-span*Math.sin(a)-wristY,S[2]-width)-length,-.4,0,25);
    const tilt=(slope-offset)/DEG;
    const hip=[X-leg*Math.cos(slope),y-leg*Math.sin(slope),H[2]];
    return {tilt,pitch,u,ankle:[X,y],pelvis:sub(hip,bodyX([0,0,0],hips(tilt)).hip('left'))};
  }
  const poses=Array.from({length:duration*30},(_,i)=>solve(i/30));
  const at=t=>poses[Math.round(t*30)%poses.length];
  const hand=sign=>({mode:'free',frame:'world',relax:0,
    wrist:[-sign*stagger,wristY,sign*width],finger:[-1,sign===1?0:-.004,wide ? sign*.24:(sign===1 ? 0:-.25)],
    normal:[0,-1,0],pole:wide ? [0,.26,sign*.315]:[.42,.29,sign*.515],
    elbowTwist:t=>wide ? -sign*(11+at(t).u*4) : (sign===1 ? -5-at(t).u**2*49:5)});
  const foot=sign=>({mode:'free',frame:'world',ankle:t=>[...at(t).ankle,sign*.1],
    pole:[.85,-.48,sign*.09],rot:[[[1,0,0],t=>at(t).pitch],[[0,1,0],-90]]});
  const g=build(duration,{
    pelvis:t=>at(t).pelvis,hips:hips(t=>at(t).tilt),
    hands:{left:hand(1),right:hand(-1)},feet:{left:foot(1),right:foot(-1)},
    constraints:[],solve:{vars:[],reg:{}}
  },{down,pad:t=>-at(t).pitch});
  return {...source,id,revisionOf:source.id,breath:0,
    pose:{base:g.base,deltas:g.deltas},timeline:{duration,tracks:g.tracks},
    v6:{forefoot:{left:'pad',right:'pad'}},reviewed:false,userAccepted:false,releaseEligible:false};
}

export default offsetPushup(previous,'h-staggered-pushup-r2',false);
