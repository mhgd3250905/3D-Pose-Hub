import {build,DEG,TH,SH,UA,FA} from './_home-armfix-r1.mjs';
import {add,sub,nrm,midJoint,reach} from './_fb4a-body.mjs';

// All three right-leg drills use the same planted left foot, unloaded
// right arm and open palm on the top edge of the chair back.
export function chairBandHip(source,id,action){
  const work=source.timeline.tracks.work;
  const u=t=>work[Math.round(30*t)%work.length][1];
  const X=[1,0,0],Z=[0,0,1];
  const pelvis=[0,.95729,.0102], hip=add(pelvis,[-.081543,-.0475906,-.0045322]);
  const shoulder=add(pelvis,[-.1879072,.4067218,-.0124247]);
  const loose=[-.11,-.453,.07],guide=[Math.sin(10*DEG),0,-Math.cos(10*DEG)];
  const elbow=midJoint([0,0,0],loose,UA,FA,guide);
  const back=action==='extension',out=action==='abduction';
  const forward=out ? .17 : .276;
  const radius=reach(TH,SH,back?157:out?171:176);
  const down=Math.sqrt(radius**2-forward**2);
  const angle=t=>back?6+18*u(t):out?-5-23*u(t):-23+31*u(t);
  const ankle=t=>{
    const a=angle(t)*DEG;
    return add(hip,back?[0,-radius*Math.cos(a),-radius*Math.sin(a)]:[down*Math.sin(a),-down*Math.cos(a),forward]);
  };
  const {base,deltas,tracks}=build(8,{
    ...source.pose.base,pelvis,
    hands:{
      left:{mode:'free',frame:'world',wrist:[.33,1.02435,.218],finger:[0,-.07,1],normal:[0,-1,-.07],
        pole:[.48,1.11,-.09],relax:0,elbowTwist:50},
      right:{mode:'free',frame:'world',wrist:add(shoulder,loose),relax:0,
        finger:nrm(sub(loose,elbow)),normal:X,pole:add(shoulder,guide)},
    },
    feet:{
      left:{...source.pose.base.feet.left,pole:[.085,.5,1]},
      right:{mode:'free',frame:'world',ankle,pole:add(hip,Z),rot:back?[[X,t=>angle(t)-6]]:[[X,-7],[Z,angle]]},
    },
  },{work});
  const props=structuredClone(source.props);
  props[0].at=[.405,0,.473];
  return {...source,id,revisionOf:source.id,alignBendPlanes:true,breath:0,fps:30,props,
    pose:{base,deltas},timeline:{duration:8,tracks},reviewed:false,releaseEligible:false};
}
