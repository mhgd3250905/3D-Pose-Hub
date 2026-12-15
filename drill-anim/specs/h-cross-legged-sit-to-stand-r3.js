import original from './h-cross-legged-sit-to-stand.js';
const s=structuredClone(original);
s.id='h-cross-legged-sit-to-stand-r3';
s.revisionOf=original.id;
s.alignBendPlanes=true;

import {probe,POSE} from './h-cross-legged-sit-to-stand.js';
import {build,sg} from './_home-armfix-r1.mjs';
import {ez,lerp} from './_fb3h-body.mjs';
import {armOf,handOf,D2R} from './_fb11h-raise.mjs';

// Keep both shoes planted after the tuck. Let the hips turn into the
// staggered stance so the two thighs can pass without intersecting.
const heights=new Map([[POSE.SIT,.14],[POSE.TUCK,.128],[POSE.SQUAT,.43],[POSE.STAND,.943]]);
const turn=t=>ez(Math.max(0,(probe.val(t,'P')[1]-.43)/.515));
function pelvis(t){
  const {a,b,s:u}=probe.seg(t);
  return [0,heights.get(a)+(heights.get(b)-heights.get(a))*u,probe.val(t,'P')[2]+.088*turn(t)];
}
function folded(t){
  const {a,b,s:u}=probe.seg(t);
  return (a===POSE.SIT?1-u:0)+(b===POSE.SIT?u:0);
}
function foot(side){
  const g=sg(side),left=side==='left';
  const sit=left?[-0.092,.072,0.291]:[0.06,.072,0.56];
  const flat=[-g*.048,.0847,left ? .25 : .513];
  return {mode:'free',frame:'world',
    ankle:t=>{
      const u=folded(t),p=lerp(flat,sit,u);
      p[1]+=.04*Math.sin(u*Math.PI);
      return p;
    },
    rot:[[[0,0,1],t=>-g*85*folded(t)],[[0,1,0],t=>-g*((left?-6:-16)+(left?43:45)*folded(t))]],
    pole:t=>{
      const p=probe.val(t,left?'poleL':'poleR');
      return [p[0]+g*(.12+(.125+.305*g)*turn(t)),p[1]-(left ? .47 : .29)*folded(t),p[2]];
    }};
}
// Counter the forward lean and the small elbow bend to keep both wrists level.
const hands=Object.fromEntries(['left','right'].map(side=>[side,handOf(side,t=>{
  const a=(probe.val(t,'lean')-3.76)*D2R;
  return armOf(side,[.08*sg(side),Math.sin(a),Math.cos(a)],[0,Math.cos(a),-Math.sin(a)],[0,-Math.cos(a),Math.sin(a)],8);
})]));
const P=build(12,{...s.pose.base,hands,feet:{left:foot('left'),right:foot('right')},pelvis,
  hips:{...s.pose.base.hips,rot:[[[1,0,0],t=>probe.val(t,'lean')],[[0,1,0],t=>42*turn(t)]]}
},{rise:original.timeline.tracks.rise});
s.pose={base:P.base,deltas:P.deltas};
s.timeline.tracks=P.tracks;
s.pose.base.hands.left.elbowTwist=83.18;
s.pose.base.hands.right.elbowTwist=-83.18;
s.props[0].size=[1.28,1.42,.006];
s.props[0].at[2]=.17;
export default s;
