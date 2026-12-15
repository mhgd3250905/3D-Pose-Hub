import base from './h-band-pallof-lfx2.js';
import {build,keys} from '../lib/home-anim.mjs';
// Closed fists roll about one shared shaft as the elbows fold. Samples from
// full extension to chest at equal depth intervals, right then left.
// Each hand stores wrist xyz, finger xyz, normal xyz, pole width and forearm roll.
const grip = [
[-0.087993,1.31238,0.463587,0.123133,0.070559,0.993106,0.970035,0.122945,-0.209563,0.831,23.5,0.051475,1.213412,0.429702,-0.381502,0.056636,0.922599,-0.919695,0.077385,-0.385007,0.942,-5.0625],
[-0.098614,1.298685,0.424354,0.401814,0.177823,0.901845,0.826837,0.24627,-0.50566,1.0422,32.3,0.063602,1.208545,0.381233,-0.476969,0.096016,0.873626,-0.868535,0.101139,-0.485257,0.83,-12.5825],
[-0.096818,1.293649,0.380372,0.559178,0.243677,0.796456,0.696599,0.259468,-0.6689,1.199,40.94,0.072727,1.199692,0.335225,-0.579253,0.159781,0.799297,-0.781946,0.168246,-0.600259,0.8876,-22.3425],
[-0.092174,1.288403,0.335831,0.669777,0.296457,0.685501,0.555123,0.283835,-0.781842,1.2918,51.66,0.081172,1.194231,0.287978,-0.666695,0.198968,0.718241,-0.685515,0.214679,-0.695729,0.9644,-29.7025],
[-0.084837,1.28371,0.290979,0.754743,0.354197,0.55795,0.399723,0.291409,-0.869081,1.3974,64.78,0.08793,1.189611,0.239094,-0.725667,0.239409,0.645005,-0.599893,0.239039,-0.763574,0.9804,-37.0625],
];
const press = keys(base.timeline.tracks.press,8);
function value(t,j) {
  const u=4*(1-press(t)),i=Math.min(3,Math.floor(u));
  return grip[i][j]+(grip[i+1][j]-grip[i][j])*(u-i);
}
function hand(offset,sign) {
  const xyz=j=>t=>[0,1,2].map(n=>value(t,offset+j+n));
  return {mode:'free',frame:'chest',relax:0,wrist:xyz(0),finger:xyz(3),normal:xyz(6),
    poleUp:[t=>sign*value(t,offset+9),.8,-.1],elbowTwist:t=>value(t,offset+10)};
}
// Fixed soft knees. Avoid a warm-start pelvis solve before the first press.
const p=build(8,{...base.pose.base,pelvis:[0,.947,-.02],constraints:[],solve:{vars:[],reg:{}},
  hands:{right:hand(0,-1),left:hand(11,1)}},{press});
export default {...base,id:'h-band-pallof-r3',revisionOf:base.id,
  timeline:{duration:8,tracks:p.tracks},pose:{base:p.base,deltas:p.deltas}};
