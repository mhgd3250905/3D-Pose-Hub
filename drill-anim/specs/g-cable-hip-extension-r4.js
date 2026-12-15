// Step the planted foot back 5 cm to clear the near edge of the 62 cm
// pulley base. Keep the same supporting knee angle by lowering the hip.
import source from './g-cable-hip-extension-r3.js';
import { TH, SH } from './_home-armfix-r1.mjs';
import { reach } from './_fb4a-body.mjs';
const {base} = source.pose;
const z = -.05;
const height = .084021+.0475906+Math.sqrt(reach(TH,SH,175)**2-(.085-.081543)**2-(.0056678-z)**2);
const feet = {...base.feet,left:{...base.feet.left,at:[.085,z]}};
const tracks = {...source.timeline.tracks};
tracks.k1 = tracks.k1.map(([t,y,ease])=>[t,y+height-base.pelvis[1],ease]);
export default {
  ...source,id:'g-cable-hip-extension-r4',revisionOf:source.id,
  pose:{...source.pose,base:{...base,feet,pelvis:[0,height,.0102]}},
  timeline:{duration:8,tracks},
};
