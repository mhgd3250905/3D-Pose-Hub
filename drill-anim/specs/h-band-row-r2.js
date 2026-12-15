// Rotate the elbow back along the ribs. Centre each grip on the
// forearm, with the band exiting below the fist and wrapping the sole.
import source from './h-band-row-lfx2.js';
import {build,sg,armDir,keys} from '../lib/home-anim.mjs';
import {REST,UA,FA,add,mul,cross} from './_fb4a-body.mjs';

const {duration,tracks:{pull}}=source.timeline;
const phase=keys([[0,0],[.3,0],[1.6,1],[2.2,1],[3.9,0],[4.3,0],[5.6,1],[6.2,1],[7.9,0]],duration);
const shift=t=>[0,-.004*phase(t),-.014*phase(t)];
function hand(side){
  const sign=sg(side);
  const elbow=t=>add(add(REST.shoulder(side),shift(t)),mul(armDir(side,74-96*phase(t),6+5*phase(t)),UA));
  const fore=t=>armDir(side,86+2*phase(t),0);
  function rotate(t,u,v,w){
    const x=mul(fore(t),sign),y=[sign,0,0],z=cross(x,y);
    return add(add(mul(x,sign*u),mul(y,v)),mul(z,w));
  }
  return {mode:'free',frame:'chest',relax:0,
    wrist:t=>add(elbow(t),mul(fore(t),FA)),poleUp:elbow,
    finger:t=>rotate(t,.98253144,.05483374,.17783482),
    normal:t=>rotate(t,.06068526,-.99777448,-.02762938),
    upperArmTwist:t=>-sign*(28-55*phase(t)),elbowTwist:-sign*52};
}
const m=build(duration,{...source.pose.base,shoulders:{shift},
  hands:{left:hand('left'),right:hand('right')}},{pull});
// The former crosspiece ran through the shoes. Route the same band
// around both outer edges and across the tread, allowing for its radius.
const sole=(s,x,y)=>({bone:s+'Foot',offset:[sg(s)*x,y,.10]});
const props=source.props.flatMap(p=>{
  if(p.type!=='band'||!p.to.bone.endsWith('Foot'))return [p];
  if(p.from.bone.endsWith('Foot'))return [{...p,from:sole('left',.064,-.093),to:sole('right',.064,-.093)}];
  const s=p.to.bone.slice(0,-4);
  const path=[p.from,sole(s,.075,-.02),sole(s,.075,-.082),sole(s,.064,-.093)];
  return path.slice(1).map((to,i)=>({...p,from:path[i],to}));
});
export default {...source,id:'h-band-row-r2',revisionOf:source.id,solveShoulders:true,props,
  timeline:{duration,tracks:m.tracks},pose:{base:m.base,deltas:m.deltas}};
