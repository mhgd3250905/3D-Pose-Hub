// Add clearance between the sweeping heel and planted toe around frame 40.
// Recompute both transverse coordinates on the same 177-degree knee arc.
import source from './adductors-C-r2.js';
import { TH, SH, DEG } from './_home-armfix-r1.mjs';
import { reach } from './_fb4a-body.mjs';
const [x,y,z] = source.pose.base.pelvis;
const forward = .273, down = Math.sqrt(reach(TH,SH,177)**2-forward**2);
const tracks = {...source.timeline.tracks};
const arc = fn => tracks.add.map(([t,q,ease])=>[t,fn((28-35*q)*DEG),ease]);
tracks.k0 = arc(a=>x+.081543+down*Math.sin(a));
tracks.k1 = arc(a=>y-.0475906-down*Math.cos(a));
tracks.k2 = arc(()=>z-.0045322+forward);
export default {
  ...source,id:'adductors-C-r3',revisionOf:source.id,
  timeline:{duration:8,tracks},
};
