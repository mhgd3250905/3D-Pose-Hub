// A two-link right angle turns about the hip. The shoe follows the
// lower leg, so the sole is horizontal at both one-second peaks.
import old from './h-donkey-kick-gc1-fa1.js';
import { support } from './_quad-support-r3.mjs';
import { TH, SH, add, DEG, build, keys } from './_home-armfix-r1.mjs';
const {base,body,leg} = support(.0568);
const lift = keys([[0,0],[.4,0],[1.4,1],[2.4,1],[3.6,0]],4);
const hip = body.hip('right');
const angle = t=>20+70*lift(t);
const knee = t=>add(hip,[-TH*Math.sin(angle(t)*DEG),-TH*Math.cos(angle(t)*DEG),0]);
const right = {
  mode:'free', frame:'world', pole:knee,
  ankle:t=>add(knee(t),[-SH*Math.cos(angle(t)*DEG),SH*Math.sin(angle(t)*DEG),0]),
  rot:[[[0,1,0],90],[[0,0,1],t=>-90-angle(t)]],
};
const left = leg('left');
left.ankle = [left.pole[0]-Math.sqrt(SH**2-(.17605-left.pole[1])**2),.17605,left.pole[2]];
left.rot[0][1]=78;
const g = build(8,{...base,feet:{left,right}},{lift,hinge:()=>-78});
export default {
  ...old,id:'h-donkey-kick-r3',revisionOf:old.id,
  pose:{base:g.base,deltas:g.deltas},timeline:{duration:8,tracks:g.tracks},
  v6:{forefoot:{left:'hinge'}},
  props:[{type:'mat',at:[-.46,0,0],size:[1.83,.61,.006]}],
};
