import base from './h-band-stepout-lfx1.js';
// Keep the inherited ankle paths. The knee pole follows the midpoint between
// hip and ankle, so the turn of the bend plane stays close to the foot heading.
const tracks = {...base.timeline.tracks};
for (const [pole,ankle,hip] of [['k6','k3',.08154],['k12','k9',-.08154]]) {
  tracks[pole] = tracks.k0.map(([t,x,mode],i)=>[t,(x+hip+tracks[ankle][i][1])/2,mode]);
}
// Both fists contact the same 115 mm stack on the original grip.
const hands = {
  right:{...base.pose.base.hands.right,wrist:[-.087993,1.31238,.463587],finger:[.123133,.070559,.993106],normal:[.970035,.122945,-.209563],poleUp:[-.831,.8,-.1],elbowTwist:23.5},
  left:{...base.pose.base.hands.left,wrist:[.051475,1.213412,.429702],finger:[-.381502,.056636,.922599],normal:[-.919695,.077385,-.385007],poleUp:[.942,.8,-.1],elbowTwist:-5.0625},
};
export default {...base,id:'h-band-stepout-r3',revisionOf:base.id,
  timeline:{...base.timeline,tracks},pose:{...base.pose,base:{...base.pose.base,hands}}};
