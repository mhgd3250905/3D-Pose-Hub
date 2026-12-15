// Keep the original hollow-body timing, with the heels and head on the mat
// between holds. The legs lift from the hips and the arms follow the chest.
import old from './abs-A-r3.js';
import { build, sg, DEG, REST } from './_home-armfix-r1.mjs';
import { TH, SH, UA, FA, bodyX, add, mul, reach } from './_fb3h-body.mjs';

const {duration, tracks:{hollow}} = old.timeline;
const p = t => hollow[Math.round(t * 30) % hollow.length][1];
const tilt = t => -9.5 + 24.5 * p(t);
// Fit the R3 support height as contact rolls from the glutes to the lumbar area.
function pelvis(t) {
  const h=p(t);
  return [0, .118 - .003*h - .043*h*(1-h)*(.3+h*h), 0];
}
const hips = a => ({ up:[-1,0,0], front:[0,1,0], rot:[[[0,0,1],a]] });
// The net trunk angle goes from 4.8 degrees back to 26 degrees forward.
const curl = t => 14.3 - 55.3 * p(t);
const body = t => bodyX(pelvis(t),hips(tilt(t)),[[[0,0,1],curl(t)]]);

function foot(side) {
  const z = -sg(side) * .065;
  const length = Math.sqrt(reach(TH,SH,177)**2 - (z-body(0).hip(side)[2])**2);
  const angle = t => -3.56 + 25.56*p(t);
  return {
    mode:'free', frame:'world',
    ankle:t => {
      const a=angle(t)*DEG, [x,y]=body(t).hip(side);
      return [x+length*Math.cos(a),y+length*Math.sin(a),z];
    },
    pole:[.25,1,z],rot:[[[0,1,0],90],[[0,0,1],t => 90+angle(t)-8*p(t)]],
  };
}
function hand(side) {
  const direction = t => {
    const a=(-.35 + 4.35*p(t))*DEG;
    return [0,Math.cos(a),Math.sin(a)];
  };
  return {
    mode:'free', frame:'chest', relax:0,
    wrist:t => add(REST.shoulder(side),mul(direction(t),reach(UA,FA,176))),
    finger:direction, normal:[-sg(side),0,0], pole:[-.5,.65,-sg(side)*.85], elbowTwist:-sg(side)*48,
  };
}
const g=build(duration,{
  pelvis, hips:hips(tilt), chest:{waist:[[[0,0,1],curl]]},
  hands:{left:hand('left'),right:hand('right')},
  feet:{left:foot('left'),right:foot('right')},
  constraints:[],solve:{vars:[],reg:{}},
},{hollow});
export default {
  ...old,id:'abs-A-r4',revisionOf:old.id,alignBendPlanes:true,
  pose:{base:g.base,deltas:g.deltas},timeline:{duration,tracks:g.tracks},
  props:[{...old.props[0],at:[-.05,0,0],size:[2.1,.61,.006]}],
  reviewed:false,userAccepted:false,releaseEligible:false,
};
