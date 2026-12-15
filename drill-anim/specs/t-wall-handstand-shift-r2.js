import source from './t-wall-handstand-shift.js';
import {wallStation} from './t-wall-handstand-hold-r2.js';
import {scripted} from './_thomas-armfix-r1.mjs';

const s=structuredClone(source);
s.id='t-wall-handstand-shift-r2';
s.revisionOf=source.id;
const {shiftL,shiftR}=s.timeline.tracks;
// The lowest point rolls from palm to fingers. Heights in mm follow
// the two V6 hand surfaces, parameterized by the free hand's tilt.
const palmHeight={
  left:[29.78,32.257,34.632,36.978,39.294,41.592,43.864,46.096,48.326,51.061,54.333,57.536,60.668,63.725,66.706,69.657,72.527],
  right:[29.78,31.934,34.313,36.663,38.983,41.266,43.509,45.71,47.935,50.690,53.971,57.183,60.324,63.390,66.379,69.289,72.118],
};
function transfer(t) {
  const i=Math.round(t*30)%shiftL.length;
  const a=shiftL[i][1]-shiftR[i][1];
  const {pelvis,hips,feet,hands}=wallStation(.026,a);
  const fields={'hips.rot.1.1':hips.rot[1][1]};
  const set=(p,v)=>v.forEach((x,j)=>fields[p+'.'+j]=x);
  set('pelvis',pelvis);
  for(const [side,g] of [['left',1],['right',-1]]){
    const f=feet[side],h=hands[side],u=Math.max(0,-g*a),z=palmHeight[side];
    const j=Math.min(15,Math.floor(16*u));
    h.wrist[1]=(z[j]+(z[j+1]-z[j])*(16*u-j))*.001;
    h.wrist[2]+=.014*u;
    h.finger[1]-=.4*u;
    h.normal[2]-=.4*u;
    for(const k of ['wrist','finger','normal'])set('hands.'+side+'.'+k,h[k]);
    for(const k of ['ankle','pole'])set('feet.'+side+'.'+k,f[k]);
    fields['feet.'+side+'.rot.1.1']=f.rot[1][1];
  }
  return fields;
}
const base=wallStation(.026);
const plan=scripted(base,transfer,8);
s.pose={base,deltas:plan.deltas};
s.timeline.tracks={...plan.tracks,shiftL,shiftR};
s.alignBendPlanes=s.solveShoulders=true;
s.reviewed=s.releaseEligible=s.userAccepted=false;
export default s;
