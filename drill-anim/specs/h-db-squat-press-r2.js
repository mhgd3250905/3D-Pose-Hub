// Drive out of the squat into the press. Keep the forearms vertical
// in world space during the rack and let the palms turn on the way up.
import source, { probe } from './h-db-squat-press.js';
import { REST, UA, FA, DEG, sg, keys } from './_home-armfix-r1.mjs';
import { add, sub, mul, rotV } from './_fb4a-body.mjs';
import { alignSquat } from './_db-squat-axis-r1.mjs';

const s = structuredClone(source);
s.id = 'h-db-squat-press-r2';
s.revisionOf = source.id;
alignSquat(s, probe, 2);
const t = s.timeline.tracks;
const press = keys([[0,0],[3.06,0],[4.5,1],[4.8,1],[5.8,0]],6);
for (const [side,start] of [['left',4],['right',17]]) {
  const sign=sg(side), sh=REST.shoulder(side);
  const key=side+'UpperRoll';
  s.pose.base.hands[side].upperArmTwist=0;
  s.pose.deltas[key]={hands:{[side]:{upperArmTwist:1}}};
  t[key]=[];
  for (const [i,[time]] of t.drive.entries()) {
    const p=press(time), lean=probe.lean(time);
    t.drive[i][1]=Math.max(probe.qOf(time),p);
    const local = v => rotV(v,[1,0,0],-lean);
    const a=(131-126*p)*DEG, az=(22+56*p)*DEG;
    const upper=local([sign*Math.sin(a)*Math.sin(az), Math.cos(a), Math.sin(a)*Math.cos(az)]);
    const elbow=add(sh,mul(upper,UA)), wrist=add(elbow,mul(local([0,1,0]),FA));
    const pole=sub(sub(mul(elbow,3),sh),wrist);
    const c=Math.cos(60*p*DEG), h=Math.sin(60*p*DEG);
    const hand=([x,y,z])=>local([sign*(c*y-h*z),sign*x,-h*y-c*z]);
    const fingers=hand([sign*.98253144,.05483374,.17783482]);
    const normal=hand([sign*.06068526,-.99777448,-.02762938]);
    // Same two-bone compensation as the single-arm reverse-lunge press.
    const fore=-sign*(155.86-56*p+1.062*(lean-2));
    const roll=-sign*(63.101+p*(115.201+p*(-85.854+15.373*p))+1.022*(lean-2));
    t[key].push([time,roll,'linear']);
    const targets=[...wrist,...fingers,...normal,...pole,fore];
    targets.forEach((v,j)=>{t['k'+(start+j)][i][1]=v;});
  }
}
s.reviewed = s.releaseEligible = false;
export default s;
