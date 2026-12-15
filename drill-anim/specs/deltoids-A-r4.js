import original from './deltoids-A-r3.js';
import {build,keys,DEG} from './_home-armfix-r1.mjs';
import {bodyX,add,sub,mul,len,reach,bisect,TH,SH,UA,FA} from './_fb4a-body.mjs';

const {duration}=original.timeline;
const dip=keys(original.timeline.tracks.dip,duration);
const z=[0,0,1],hips=p=>({up:[1,0,0],front:[0,0,-1],rot:[[z,p]]});
const leg=reach(TH,SH,176),arm=reach(UA,FA,176);
const footZ=.148,footY=.0831,wristY=.029;
// Stagger the shoes fore and aft. Subtract both the half hip width
// and the fore-aft offset from each squared reach before projecting it.
// This leaves a common radius for the hip midpoint throughout the dip.
const project=Math.sqrt(leg**2-.081543**2-footZ**2);
function pose(p,c,press=0){
  const b=bodyX([0,0,0],hips(p),[[z,c-p]]);
  const mid=mul(add(b.hip('left'),b.hip('right')),.5);
  const pelvis=sub([project*Math.cos(p*DEG),footY+project*Math.sin(p*DEG),0],mid);
  return {pelvis,shoulder:add(pelvis,add(b.shoulder('right'),b.dirUp([0,-press,0])))};
}
const high=bisect(p=>pose(p,p).shoulder[1]-wristY-arm,21,37);
const [x,,wz]=pose(high,high).shoulder;
// Keep the support shoulder over the palm as the waist bends. The
// additional depression peaks mid-dip, where the drift is largest.
const depress=d=>.047*d+.026*Math.sin(Math.PI*d);
function state(d){
  const p=high-10*d,press=depress(d);
  const c=bisect(c=>len(sub(pose(p,c,press).shoulder,[x,wristY,wz]))-arm,p-5,76,24);
  const P=pose(p,c).pelvis;
  return {P:[P[0]-x,P[1],P[2]],p,waist:c-p};
}
const cycle=Array.from({length:duration*30},(_,i)=>state(dip(i/30)));
const at=t=>cycle[Math.round(t*30)%cycle.length];
// Each shoe rests on its own lateral edge.
const foot=g=>({mode:'free',frame:'world',ankle:[-x,footY,-g*footZ],
  rot:[[[0,1,0],180],[z,g===1?-69.4:-75]],pole:[-.8,.34,-.86]});
const g=build(duration,{pelvis:t=>at(t).P,hips:hips(t=>at(t).p),shoulders:{right:t=>[0,-depress(dip(t)),0]},chest:{waist:[[z,t=>at(t).waist]]},
  hands:{
    right:{mode:'free',frame:'world',wrist:[0,wristY,wz],finger:[0,0,-1],normal:[0,-1,0],pole:[0,.3,.58],elbowTwist:-55,relax:0},
    left:{mode:'free',frame:'hips',palmAt:[.148,.99,.02],finger:[0,-1,1],normal:[-1,0,0],poleLow:[.214,1.20,-.19],elbowTwist:-10}},
  feet:{left:foot(1),right:foot(-1)},constraints:[],solve:{vars:[],reg:{}}},{dip});
export default {...original,id:'deltoids-A-r4',revisionOf:original.id,alignBendPlanes:true,solveShoulders:true,v5:{scapulaShift:true},
  pose:{base:g.base,deltas:g.deltas},timeline:{duration,tracks:g.tracks},breath:0,
  reviewed:false,userAccepted:false,releaseEligible:false};
