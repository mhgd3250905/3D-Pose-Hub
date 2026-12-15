import source from './h-doorframe-forearms-pec-native-r3.js';
import {build,keys} from '../lib/home-anim.mjs';
const duration=8;
const stretch=keys([[0,0],[.5,0],[2.5,1],[5,1],[7.3,0]],duration);
// Sweep both shoulders around the stationary elbows, using V6 upper arm length.
const radius=Math.sqrt(.25678053**2-(.419-.187907)**2);
function pelvis(t){
 const q=stretch(t), a=(15+27*q)*Math.PI/180;
 return [0,1.238+radius*Math.cos(a)-.406722,-.058+radius*Math.sin(a)+.012425];
}
const hand=s=>({mode:'free',frame:'world',relax:0,wrist:[s*.419,1.46444,-.031],
  finger:[0,1,-.06],normal:[0,0,1],elbowTwist:t=>-s*(14+11*stretch(t)),pole:[s*.419,1.238,-.058]});
const p=build(duration,{pelvis,hips:{up:[0,1,0],front:[0,0,1]},chest:{waist:[]},
  hands:{left:hand(1),right:hand(-1)},feet:source.pose.base.feet},{stretch});
const wall=(x,y,w,h)=>({type:'wall',at:[x,y,-.0043],yaw:180,size:[w,h,.12],base:'#aaaaaa'});
export default {...source,id:'h-doorframe-forearms-pec-native-r3-r2',revisionOf:'h-doorframe-forearms-pec-native-r3-kn1',
  fps:30,alignBendPlanes:true,breath:0,timeline:{duration,tracks:p.tracks},pose:{base:p.base,deltas:p.deltas},
  props:[wall(.49,0,.12,2.05),wall(-.49,0,.12,2.05),wall(0,2.05,1.10,.12)]};
