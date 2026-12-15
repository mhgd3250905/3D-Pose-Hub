// Keep the lockout above the feet independently of chest lean.
// Move the roll into the upper arms and forearms instead of the wrists.
import source, { probe } from './h-db-overhead-squat.js';
import { REST, r4, sg } from './_home-armfix-r1.mjs';
import { add, sub, rotV } from './_fb4a-body.mjs';
import { alignSquat } from './_db-squat-axis-r1.mjs';

const s = structuredClone(source);
s.id = 'h-db-overhead-squat-r2';
s.revisionOf = source.id;
alignSquat(s, probe, 2.1);
const t = s.timeline.tracks;
for (const [side,start] of [['left',4],['right',17]]) {
  const sign = sg(side), sh = REST.shoulder(side), arm = probe.arm(0,side);
  s.pose.base.hands[side].upperArmTwist = -sign*60;
  for (const [i,[time]] of t.drive.entries()) {
    const lean = probe.lean(time);
    const toChest = v => rotV(v,[1,0,0],-lean);
    const point = p => r4(add(sh,toChest(sub(p,sh))));
    const values = [...point(arm.W), ...r4(toChest(arm.finger)), ...r4(toChest(arm.normal)),
                    ...point(arm.pole), -sign*(88+lean*.7)];
    values.forEach((v,j) => { t['k'+(start+j)][i][1] = v; });
  }
}
s.reviewed = s.releaseEligible = false;
export default s;
