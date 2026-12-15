import source from './h-db-arnold-press.js';
import { REST, UA, FA, DEG, sg } from './_home-armfix-r1.mjs';
import { add, sub, mul, cross } from './_fb3h-body.mjs';

const s = structuredClone(source);
s.id = 'h-db-arnold-press-r2';
s.revisionOf = source.id;
const t = s.timeline.tracks;
for (const [side,start] of [['left',0],['right',12]]) {
  const g=sg(side), sh=REST.shoulder(side);
  for (const key of ['upperArmTwist','elbowTwist']) {
    s.pose.base.hands[side][key]=0;
    s.pose.deltas[side+key]={hands:{[side]:{[key]:1}}};
    t[side+key]=[];
  }
  for (const [i,[time,p]] of t.press.entries()) {
    // Open the elbows as the palms turn. Keep both forearms upright.
    const a=(132-126*p)*DEG, az=(1+78*Math.sin(p*Math.PI/2))*DEG;
    const upper=[g*Math.sin(a)*Math.sin(az),Math.cos(a),Math.sin(a)*Math.cos(az)];
    const elbow=add(sh,mul(upper,UA)), wrist=add(elbow,[0,FA,0]);
    const pole=sub(sub(mul(elbow,3),sh),wrist);
    const angle=(10+164*Math.sin(p*Math.PI/2))*DEG;
    const x=[0,g,0], y=[g*Math.sin(angle),0,Math.cos(angle)], z=cross(x,y);
    const hand=v=>add(add(mul(x,v[0]),mul(y,v[1])),mul(z,v[2]));
    const finger=hand([g*.98253144,.05483374,.17783482]);
    const normal=hand([g*.06068526,-.99777448,-.02762938]);
    const roll=[[0,42.8],[.096,61],[.297,85.5],[.5,96.4],[.68,99.8],[.875,101.7],[1,104.5]];
    const j=roll.findIndex(([u])=>u>=p)||1, [u0,r0]=roll[j-1], [u1,r1]=roll[j];
    t[side+'upperArmTwist'].push([time,-g*(r0+(r1-r0)*(p-u0)/(u1-u0)),'linear']);
    t[side+'elbowTwist'].push([time,g*(94.1+angle/DEG),'linear']);
    [...wrist,...finger,...normal,...pole].forEach((v,j)=>{t['k'+(start+j)][i][1]=v;});
  }
}
export default s;

