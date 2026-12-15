// Preserve the two original reps, chair and fixed right fist. Drive the
// weight and hand from one elbow hinge, with the upper arm braced on the thigh.
import original from './h-chair-seated-db-concentration-curl.js';
import { UA, FA, DEG, sg } from './_home-armfix-r1.mjs';
import { add, sub, mul, cross, nrm } from './_fb4a-body.mjs';

const s = structuredClone(original);
s.id = 'h-chair-seated-db-concentration-curl-r2';
s.revisionOf = original.id;
s.reviewed = s.releaseEligible = false;
const {feet,hands} = s.pose.base;
for (const side of ['left','right']) {
  const g = sg(side);
  Object.assign(feet[side], { thighTwist:-50.31*g, kneeTwist:-25.13*g, heading:23.63*g });
}
hands.left = {mode:'free',frame:'world',wrist:[.295,.612,.365],upperArmTwist:25,elbowTwist:27,finger:[-.75,-.37,.6],normal:[0,-1,0],pole:[.75,.45,.19]};
s.props[0].height=.383;
const shoulder = [-.187907,.7604855,.360843];
const tracks = s.timeline.tracks;
hands.right.upperArmTwist = 58;
hands.right.elbowTwist = 0;
s.pose.deltas.roll = {hands:{right:{elbowTwist:1}}};
tracks.roll = [];
for (const [i,[,curl]] of tracks.curl.entries()) {
  // The arm rolls against the inner thigh as the elbow flexes. Compensate
  // for the change in contact radius without swinging the shoulder.
  const offset = Math.min(10.8*curl, 8.9-3.1*curl);
  const u = nrm(sub([-.1383-.001*offset,.517,.381],shoulder));
  const e = add(shoulder,mul(u,UA));
  const z = nrm(cross(u,[-.19,0,1]));
  const w = cross(z,u);
  const angle = (10+108*curl)*DEG;
  const f = add(mul(u,Math.cos(angle)),mul(w,Math.sin(angle)));
  const wrist = add(e,mul(f,FA)), pole = sub(sub(mul(e,3),shoulder),wrist);
  tracks.roll.push([tracks.curl[i][0],149+109*curl-12*curl*curl,'linear']);
  const x = mul(f,-1), y = cross(z,x);
  const hand = (a,b,c) => add(add(mul(x,a),mul(y,b)),mul(z,c));
  const finger = hand(-.98253144,.05483374,.17783482);
  const normal = hand(-.06068526,-.99777448,-.02762938);
  [...wrist,...finger,...normal,...pole].forEach((v,j)=>{tracks['k'+j][i][1]=v;});
}
export default s;

