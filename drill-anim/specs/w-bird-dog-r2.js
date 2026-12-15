import original from './w-bird-dog-r1.js';
import {support, forefoot} from './_quad-support-r3.mjs';
import {keys, build, DEG, TH, SH, add} from './_home-armfix-r1.mjs';

// Preserve the two left-arm/right-leg reaches and the 1.4 s holds.
const {duration}=original.timeline;
const reach=keys([[0,0],[.3,0],[1.5,1],[2.9,1],[3.9,0],[4.3,0],[5.5,1],[6.9,1],[7.9,0]],duration);
const {base,body,leg}=support(.057);
const {cos,sin}=Math;
const arm=t=>90*DEG*reach(t);
const left={...base.hands.left,
  wrist:t=>[.48445*sin(arm(t)),.5142-.48445*cos(arm(t))+.0026*sin(2*arm(t)),-.175],
  pole:t=>[-.41*cos(arm(t)),.5142-.41*sin(arm(t)),-.28],
  finger:t=>[1,0,.12*(1-reach(t))],normal:t=>[0,-1,-.48*reach(t)**2]};
// Rotate the two segments separately. Interpolating the ankle alone
// shortened the reach and left the knee bent throughout both holds.
const rest=leg('right'),hip=body.hip('right');
const start=Math.asin((rest.ankle[1]-rest.pole[1])/SH);
const step=(len,a)=>[-len*cos(a),len*sin(a),0];
const knee=t=>add(hip,step(TH,(-90+88.5*reach(t))*DEG));
const shin=t=>start*(1-reach(t))+DEG*(1.5*reach(t)+12*sin(Math.PI*reach(t)));
const right={...rest,pole:knee,ankle:t=>add(knee(t),step(SH,shin(t))),
  rot:[[[1,0,0],t=>-forefoot+(91+forefoot)*reach(t)],[[0,1,0],90]]};
const g=build(duration,{...base,hands:{...base.hands,left},feet:{left:leg('left'),right}},
  {ext:reach,toeL:()=>forefoot,toeR:t=>forefoot*(1-reach(t))});
export default {...original,id:'w-bird-dog-r2',revisionOf:original.id,
  pose:{base:g.base,deltas:g.deltas},timeline:{duration,tracks:g.tracks},
  v6:{forefoot:{left:'toeL',right:'toeR'}},reviewed:false,userAccepted:false,releaseEligible:false};
