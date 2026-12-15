import source from './h-db-row-lfx2.js';
const s=structuredClone(source);
s.id='h-db-row-r2';
s.revisionOf=source.id;
s.alignBendPlanes=true;

import {build,restPtW,REST,UA,FA} from './_home-armfix-r1.mjs';
import {add,mul,nrm,slerpV} from './_fb4a-body.mjs';

// Keep the seat and both feet fixed. The working forearm hangs vertically
// as the elbow travels up and back beside the ribs.
const base=s.pose.base;
const pelvis=[0,.874,-.12];
const shoulder=restPtW(base.hips,pelvis,REST.shoulder('right'));
const row=t=>source.timeline.tracks.row[Math.round(t*30)][1];
const elbow=t=>add(shoulder,mul(slerpV(nrm([-.12,-1,-.09]),nrm([-.33,.045,-1]),row(t)),UA));
const down=[0,-1,0];
const right={
  mode:'free',frame:'world',relax:0,
  wrist:t=>add(elbow(t),mul(down,FA)),
  pole:t=>elbow(t),
  finger:[-.054834,-.982531,.177835],normal:[.997774,-.060685,-.027629],
  elbowTwist:t=>25+35*(1-row(t))/(1+8*row(t))
};
const left={...base.hands.left,palmAt:[.1929,.475,.445],elbowTwist:26};
const p=build(8,{...base,pelvis,hands:{left,right}},{row});
s.pose={base:p.base,deltas:p.deltas};
s.timeline.tracks=p.tracks;
export default s;
