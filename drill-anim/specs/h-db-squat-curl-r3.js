// Leave space for the inner plates while hanging. Turn the palms only
// after the bells have started moving forward, reversing that path on return.
import source, { probe } from './h-db-squat-curl.js';
import { REST, UA, FA, DEG, sg, keys } from './_home-armfix-r1.mjs';
import { add, nrm, dot, sub, cross, mul, rotV, slerpV } from './_fb4a-body.mjs';
import { alignSquat } from './_db-squat-axis-r1.mjs';

const s=structuredClone(source);
s.id='h-db-squat-curl-r3';
s.revisionOf='h-db-squat-curl-r2';
alignSquat(s,probe,1.4);
const t=s.timeline.tracks;
const turn=keys([[0,0],[2.64,0],[3.15,1],[3.82,1],[4.48,0]],5);
for (const [side,start] of [['left',4],['right',17]]) {
  const g=sg(side), sh=REST.shoulder(side);
  for (const [i,[time]] of t.drive.entries()) {
    const q=probe.qOf(time), c=probe.cOf(time), u=turn(time);
    const local=v=>rotV(v,[1,0,0],-probe.lean(time));
    const upper=nrm([g*(.14+.18*q),-1,.04+.1*c]);
    const x=g*(.18+.15*q)*(1-.8*c), r=Math.sqrt(1-x*x), theta=(8+128*c)*DEG;
    const F=[x,-r*Math.cos(theta),r*Math.sin(theta)];
    const E=add(sh,mul(local(upper),UA)), W=add(E,mul(local(F),FA));
    const pole=sub(sub(mul(E,3),sh),W);
    const n0=slerpV([-g,0,0],cross(F,[1,0,0]),u);
    const n=nrm(sub(n0,mul(F,dot(n0,F))));
    const X=mul(F,g),Y=mul(n,-1),Z=cross(X,Y);
    const hand=([a,b,z])=>local(add(add(mul(X,a),mul(Y,b)),mul(Z,z)));
    const finger=hand([g*.98253144,.05483374,.17783482]);
    const normal=hand([g*.06068526,-.99777448,-.02762938]);
    const targets=[...W,...finger,...normal,...pole];
    targets.forEach((v,j)=>{t['k'+(start+j)][i][1]=v;});
    t['k'+(start+12)][i][1]-=g*46*u;
  }
}
s.reviewed=s.releaseEligible=false;
export default s;
