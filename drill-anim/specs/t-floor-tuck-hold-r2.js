import original from './t-floor-tuck-hold.js';
import {keys,build} from './_home-armfix-r1.mjs';
import {bodyX, reach, UA, FA} from './_fb4a-body.mjs';
const {duration}=original.timeline;
const up=keys([[0,0],[.5,0],[1.4,1],[6.8,1],[7.6,0]],duration);
const tuck=keys([[0,0],[1.4,0],[2.2,1],[6,1],[6.8,0]],duration);
const hips=p=>({up:[0,1,0],front:[0,0,1],rot:[[[1,0,0],p]]});
const tilt=t=>-16-6*up(t)-4*tuck(t), bend=t=>32+10*up(t)+6*tuck(t);
const waist=a=>[[[1,0,0],a]];
const width=.242, shoulderZ=.132;
const shift=t=>[0,-.0335-.0055*up(t),0];
function pelvis(t){
 const u=up(t),h=bodyX([0,0,0],hips(tilt(t)),waist(bend(t)));
 const shoulder=h.shoulder('left'),off=h.dirUp(shift(t));
 const height=.02947+Math.sqrt(reach(UA,FA,161+14.1*u)**2-(width-shoulder[0])**2);
 return [0,height-shoulder[1]-off[1],shoulderZ-shoulder[2]-off[2]];
}
const hand=g=>({mode:'free',frame:'world',wrist:[g*width,.02973,shoulderZ],
  finger:[g*.12,0,1],normal:[0,-1,0],pole:[g*.32,.27,-.18],relax:0,elbowTwist:50*g});
const leg=g=>({mode:'free',frame:'world',ankle:t=>[g*.146,.08422+.055*tuck(t),.607-.095*tuck(t)],
  pole:[g*.216,1,.36],rot:[[[1,0,0],t=>-15*tuck(t)]]});
const g=build(duration,{pelvis,hips:hips(tilt),chest:{waist:waist(bend)},shoulders:{shift},
   hands:{left:hand(1),right:hand(-1)},feet:{left:leg(1),right:leg(-1)},
   constraints:[],solve:{vars:[],reg:{}}},{up,tuck});
export default {...original,id:'t-floor-tuck-hold-r2',revisionOf:original.id,breath:0,alignBendPlanes:true,solveShoulders:true,
  timeline:{duration,tracks:g.tracks},pose:{base:g.base,deltas:g.deltas},
  props:[{type:'mat',at:[0,0,.28],size:[1,1.28,.006]}],
  reviewed:false,userAccepted:false,releaseEligible:false};
