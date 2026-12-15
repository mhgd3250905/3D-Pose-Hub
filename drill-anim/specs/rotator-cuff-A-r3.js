import old from './rotator-cuff-A-r2-ht1.js';
import tap from './h-push-up-shoulder-tap-r3.js';

// Play just the high-plank part of each verified tap, including its lift,
// shoulder contact and return. Each 60-frame beat starts on two hands.
// Right hand first, as in the original demonstration.
const {tracks,duration}=tap.timeline;
if(duration!==8||tracks.tapL.length!==240)throw Error('Unexpected shoulder-tap source timing');
function tapFrame(i){
  const beat=i%60;
  const sideOffset=i%120<60?120:0;
  return sideOffset+72+Math.min(47,Math.max(0,beat-6));
}
const loop=Object.fromEntries(Object.entries(tracks).map(([key,values])=>[
  key,values.map(([time],i)=>[time,values[tapFrame(i)][1]]),
]));
export default {...old,id:'rotator-cuff-A-r3',revisionOf:old.id,
  alignBendPlanes:true,pose:tap.pose,v6:tap.v6,timeline:{duration,tracks:loop},
  reviewed:false,userAccepted:false,releaseEligible:false};
