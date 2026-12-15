// The original V5 hip switch plants both ankles. On V6 the contact point
// moves from the lower thigh to the buttocks as the knees pass through center.
// Offset the pelvis smoothly by the measured difference in surface height.
import original from './s-9090-wu1.js';

const s=structuredClone(original);
s.id='s-9090-wu2';
s.revisionOf=original.id;
const t=s.timeline.tracks;
const ease=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x);};
for(const [i,row] of t.pelvis_1.entries()){
  const p=(t.feet_left_pole_1[i][1]+t.feet_right_pole_1[i][1])/2;
  const down=1-ease((p-.068)/.071);
  const center=ease((p-.221)/.106);
  row[1]+=.004+.0113*down+.0145*center;
  for(const side of ['left','right']){
    // With the raised seat keep the side knee down on the mat.
    const sign=side==='left'?1:-1;
    const outside=sign*t['feet_'+side+'_roll'][i][1]<0;
    t['feet_'+side+'_pole_1'][i][1]+=down*(outside ? -.0095 : .0026);
  }
}
export default s;
