// Finish the squat before curling. Turn the forearms gradually as the
// weights clear the thighs, without snapping the hands around the handles.
import source, { probe } from './h-db-squat-curl.js';
import { DEG, sg, keys } from './_home-armfix-r1.mjs';
import { nrm, dot, sub, cross, mul, rotV } from './_fb4a-body.mjs';
import { alignSquat } from './_db-squat-axis-r1.mjs';

const s=structuredClone(source);
s.id='h-db-squat-curl-r2';
s.revisionOf=source.id;
alignSquat(s,probe,1.4);
const t=s.timeline.tracks;
const turn=keys([[0,0],[2.54,0],[3.06,1],[3.94,1],[4.61,0]],5);
for (const [side,start] of [['left',4],['right',17]]) {
  const sign=sg(side);
  for (const [i,[time]] of t.drive.entries()) {
    const u=turn(time);
    if (!u) continue;
    const {F,n,finger,normal}=probe.arm(time,side);
    const inward=[-sign,0,0];
    const palm=nrm(sub(inward,mul(F,dot(F,inward))));
    const supinated=nrm(cross(F,[1,0,0]));
    const angle=(from,to)=>Math.atan2(dot(cross(from,to),F),dot(from,to))/DEG;
    const delta=angle(n,palm)+angle(palm,supinated)*u;
    const targets=[...rotV(finger,F,delta),...rotV(normal,F,delta)];
    targets.forEach((v,j)=>{t['k'+(start+3+j)][i][1]=v;});
    t['k'+(start+12)][i][1]-=sign*46*u;
  }
}
s.reviewed=s.releaseEligible=false;
export default s;
