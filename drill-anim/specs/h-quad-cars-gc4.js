import old from './h-quad-cars-gc1.js';
import { keys } from './_home-armfix-r1.mjs';
import { kneeArc } from './_quad-knee-arc-r1.mjs';
const raised=keys([[0,0],[.15,0],[.55,1],[7.55,1],[7.9,0]],8);
const ease=x=>(1-Math.cos(Math.PI*Math.max(0,Math.min(1,x))))/2;
function point(t) {
  const u=raised(t);
  const phase=2*Math.PI*(t<4.1?ease((t-.5)/3.4):1-ease((t-4.3)/3.4));
  const flex=(36*Math.sin(phase)-5*(1-Math.cos(phase)))*u;
  const abd=(18+22*(1-Math.cos(phase))+13*Math.sin(phase)**2+6*Math.max(0,Math.sin(phase))**2)*u;
  // Clear the floor before extending the toe. Keep the ankle behind
  // the working knee when it comes forward towards the chest.
  const lower=10*u-.69*Math.max(flex,0)-.52*Math.min(flex,0);
  return {flex,abd,u,lower};
}
const g=kneeArc(point,t=>Math.min(1,point(t).abd/62+Math.abs(point(t).flex)/72));
export default {
  ...old,id:'h-quad-cars-gc4',revisionOf:old.id,
  pose:{base:g.base,deltas:g.deltas},timeline:{duration:8,tracks:g.tracks},
  v6:{forefoot:{left:'toeL',right:'toeR'}},
};
