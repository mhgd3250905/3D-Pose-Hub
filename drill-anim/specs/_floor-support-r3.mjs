// Symmetric floor supports on V6/R3. +Z forward, +X to the athlete's left.
// Compute pelvis from the fixed palms after shoulder depression. Both arms
// stay at the same extension as the trunk tilts and the legs change shape.
import {build,DEG} from './_home-armfix-r1.mjs';
import {bodyX,add,sub,reach,UA,FA,TH,SH} from './_fb4a-body.mjs';

const hips=angle=>({up:[0,1,0],front:[0,0,1],rot:[[[1,0,0],angle]]});
const waist=angle=>[[[1,0,0],angle]];
export function floorSupport(source,id,{width,z,sideways=false,pose,tracks={}}) {
  const {duration}=source.timeline;
  const {cos,sin,sqrt}=Math;
  const frames=Array.from({length:duration*30},(_,i)=>{
    const p=pose(i/30);
    const body=bodyX([0,0,0],hips(p.pitch),waist(p.torso-p.pitch));
    const S=add(body.shoulder('left'),body.dirUp([0,-p.press,0]));
    const y=.02973+sqrt(reach(UA,FA,175.65)**2-(width-S[0])**2-p.offset**2);
    const pelvis=sub([S[0],y,z+p.offset],S);
    const hip=add(pelvis,body.hip('left'));
    // Keep the shoes pointing in the same plane as the knees.
    const yaw=p.spread*DEG;
    const segment=(len,a)=>[sin(yaw)*len*cos(a),len*sin(a),cos(yaw)*len*cos(a)];
    const knee=add(hip,segment(TH,p.thigh*DEG));
    const ankle=add(knee,segment(SH,p.shin*DEG));
    return {...p,pelvis,knee,ankle};
  });
  const at=t=>frames[Math.round(t*30)%frames.length];
  const hand=g=>({mode:'free',frame:'world',wrist:[g*width,.02973,z],
    finger:sideways?[g,0,0]:[g*.2,0,1],normal:[0,-1,0],relax:0,
    pole:[g*(width+.04),.28,z-.4],elbowTwist:sideways?0:55*g});
  const leg=g=>{
    const mirror=([x,y,z])=>[g*x,y,z];
    return {mode:'free',frame:'world',pole:t=>mirror(at(t).knee),ankle:t=>mirror(at(t).ankle),
      rot:[[[1,0,0],t=>at(t).point-90-at(t).shin],[[0,1,0],t=>g*at(t).spread]]};
  };
  const g=build(duration,{pelvis:t=>at(t).pelvis,hips:hips(t=>at(t).pitch),
    chest:{waist:waist(t=>at(t).torso-at(t).pitch)},shoulders:{shift:t=>[0,-at(t).press,0]},
    hands:{left:hand(1),right:hand(-1)},feet:{left:leg(1),right:leg(-1)},
    constraints:[],solve:{vars:[],reg:{}}},tracks);
  return {...source,id,revisionOf:source.id,breath:0,alignBendPlanes:true,solveShoulders:true,
    v5:{...source.v5,scapulaShift:true},pose:{base:g.base,deltas:g.deltas},
    timeline:{duration,tracks:g.tracks},reviewed:false,userAccepted:false,releaseEligible:false};
}
