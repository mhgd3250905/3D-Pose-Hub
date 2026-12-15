import source from './t-wall-handstand-straddle-lower.js';
import {wallStation} from './t-wall-handstand-hold-r2.js';
import {scripted} from './_thomas-armfix-r1.mjs';

const s=structuredClone(source);
s.id='t-wall-handstand-straddle-lower-r2';
s.revisionOf=source.id;
const {up}=s.timeline.tracks;
// Rotate each leg around the wall normal. Shoe rotation follows the
// open leg without pulling either toe off the wall or turning it inward.
const base=wallStation(.032);
const plan=scripted(base,t=>{
  const i=Math.round(t*30)%up.length;
  const {feet}=wallStation(.032,0,68*up[i][1]);
  const fields={};
  for(const [side,f] of Object.entries(feet)){
    f.ankle.forEach((x,k)=>fields['feet.'+side+'.ankle.'+k]=x);
    fields['feet.'+side+'.rot.1.1']=f.rot[1][1];
  }
  return fields;
},9);
s.pose={base,deltas:plan.deltas};
s.timeline.tracks={...plan.tracks,up};
s.alignBendPlanes=s.solveShoulders=true;
s.reviewed=s.releaseEligible=s.userAccepted=false;
export default s;
