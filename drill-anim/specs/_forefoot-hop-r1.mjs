// Small two-foot hops at the published 0.75 s beat. On the ground
// each foot rolls around its V6 toe joint. In flight the pelvis follows
// gravity, while the knees extend and the toes uncurl for the next landing.
import { build, keys, DEG, sg } from './_home-armfix-r1.mjs';
import { TH, SH, REST, reach } from './_fb4a-body.mjs';

export function hopCycle(source,{start,end,step}) {
  const beat=.75, {duration}=source.timeline, half=step/2;
  const pitch=keys([[0,6],[.10,5],[start,18],[(start+end)/2,16],[end,18],[.65,5]],beat);
  const knee=keys([[0,156],[.10,153],[start,164],[(start+end)/2,173],[end,164],[.65,153]],beat);
  const ground=beat-end+start;
  const width=REST.hip('left')[0];
  const reachY=(k,dx,dz)=>Math.sqrt(reach(TH,SH,k)**2-dx*dx-dz*dz);
  const support=p=>[.02048+.0640208*Math.cos(p)+.1457756*Math.sin(p),
                     .1457756*(1-Math.cos(p))+.0640208*Math.sin(p)];
  const [ay,az]=support(18*DEG),hipZ=.052;
  const offset=step*.16, speed=(step-2*offset)/(end-start);
  const launchY=ay+reachY(164,offset,hipZ-az);
  function sample(t) {
    const u=t%beat, sign=Math.floor(t/beat)%2===0 ? 1 : -1;
    const a=Math.max(0,Math.min(1,(u-start)/(end-start)));
    const p=pitch(t), k=knee(t), [floorY,z]=support(p*DEG);
    const free=u>start&&u<end;
    // The feet accelerate relative to the hips in the side hop. The trunk
    // carries the same horizontal velocity across takeoff and landing.
    const footX=sign*(-half*Math.cos(Math.PI*a));
    const contact=u<=start ? start-u : u-end;
    const x=free?sign*(-half+offset+speed*(u-start))
      : (u<=start?-sign:sign)*(half-offset+speed*contact*(1-contact/ground));
    const yLeg=reachY(k,x-footX,hipZ-z);
    const y=free ? launchY+4.905*(u-start)*(end-u) : floorY+yLeg;
    const ankleY=y-yLeg;
    const toes=free?4*Math.sin(Math.PI*a)**2:0;
    return {pelvis:[x,y+.04759,hipZ+.004532],footX,ankleY,z,p,hinge:toes-p};
  }
  function foot(side) {
    const offset=sg(side)*width;
    return {mode:'free',frame:'world',ankle:t=>{
      const f=sample(t);return [offset+f.footX,f.ankleY,f.z];
    },pole:t=>[offset+sample(t).footX,.4,.95],rot:[[[1,0,0],pitch]]};
  }
  const hands=structuredClone(source.pose.base.hands);
  const m=build(duration,{
    hips:source.pose.base.hips,pelvis:t=>sample(t).pelvis,
    hands,feet:{left:foot('left'),right:foot('right')},constraints:[],solve:{vars:[],reg:{}}
  },{hop:source.timeline.tracks.hop,hinge:t=>sample(t).hinge});
  // Preserve the original wrist circles (or the stationary hands in the
  // line hop). Give their delta channels names independent of body indices.
  for(const [key,d] of Object.entries(source.pose.deltas))if(d.hands){
    m.deltas['arm'+key]=d;
    m.tracks['arm'+key]=source.timeline.tracks[key];
  }
  return {...source,id:source.id+'-r2',revisionOf:source.id,alignBendPlanes:true,breath:0,
    pose:{base:m.base,deltas:m.deltas},timeline:{duration,tracks:m.tracks},
    v6:{forefoot:{left:'hinge',right:'hinge'}},reviewed:false,releaseEligible:false};
}
