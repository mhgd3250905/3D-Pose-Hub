// Cup the palms toward one another only after take-off. Keep the upper
// body travelling on a single arc while both arms fold to meet in midair.
import old from './h-clap-pushup.js';
import { airborne,plank,curve } from './t-plyo-pushup-r2.js';

const frame=t=>Math.round(30*t)%120;
const poses=Array.from({length:120},(_,i)=>{
  const u=Math.max(0,1-Math.abs(i-57)/7);
  const close=u*u*(3-2*u);
  const flight=u*(2-u);
  const y=curve(i,[[0,.512],[10,.512],[36,.25],[39,.25],[50,.492,.030],
    [64,.489,-.0304],[75,.31],[103,.512]]);
  return {...plank(y),load:Math.max(0,(.512-y)/.262),flight,close,rise:.102*flight+.113*close};
});
const at=t=>poses[frame(t)];
const angle=t=>Math.PI*.5*at(t).close;
const hand=sign=>({
  mode:'free',frame:'world',relax:0,
  // Account for the different V6 palm-pad thicknesses at contact.
  wrist:t=>[.029-.04*at(t).close,.02978+at(t).rise,sign*(.215-(sign>0?.18537:.18613)*at(t).close)],
  finger:t=>[-1,(sign===1?0:-.004)*(1-at(t).close),sign*.08*(1-at(t).close)],
  normal:t=>[0,-Math.cos(angle(t)),-sign*Math.sin(angle(t))],
  pole:[.42,.3,sign*.52],upperArmTwist:sign*9,elbowTwist:t=>sign*(47-67*at(t).close),
});
export default airborne(old,hand,{flight:t=>at(t).flight,load:t=>at(t).load},at);
