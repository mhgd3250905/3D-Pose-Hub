// Keep the support triangle fixed. Bend the toes on the R3 forefoot
// joints so the pads stay down rather than balancing on the tips.
import source from './h-kneeling-forearm-plank-towel-reach.js';
import {build,keys} from './_home-armfix-r1.mjs';
import {SH} from './_fb4a-body.mjs';
const {duration,tracks}=source.timeline;
const reach=keys([[0,0],[2,1],[3,1],[5,0]],duration);
const foot=g=>({mode:'free',frame:'world',
  ankle:[.846+Math.sqrt(SH**2-(.17605-.055)**2),.17605,g*.08154],
  pole:[.846,.055,g*.08154],rot:[[[1,0,0],78],[[0,1,0],-90]]});
const base=source.pose.base;
const m=build(duration,{...base,
  feet:{left:foot(1),right:foot(-1)},
  hands:{left:base.hands.left,right:{...base.hands.right,
    wrist:t=>[-.171-.206*reach(t),.0358,-.186],pole:[.03,.12,-.28]}},
  constraints:[],solve:{vars:[],reg:{}}
},{reach:tracks.reach,pad:()=>-78});
export default {...source,id:'h-kneeling-forearm-plank-towel-reach-r2',revisionOf:source.id,
  timeline:{duration,tracks:m.tracks},pose:{base:m.base,deltas:m.deltas},
  v6:{forefoot:{left:'pad',right:'pad'}}};
