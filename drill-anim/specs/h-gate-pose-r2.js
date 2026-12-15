import original from './h-gate-pose.js';
const s=structuredClone(original);
s.id='h-gate-pose-r2';
s.revisionOf=original.id;
s.alignBendPlanes=true;

// Rest the instep on the mat and turn the extended leg and shoe together.
const feet=s.pose.base.feet;
feet.left={mode:'free',frame:'world',ankle:[.09,.0507,-.4167],rot:[[[1,0,0],155]],pole:[.09,.045,.42]};
feet.right.rot=[[[0,1,0],-85]];
feet.right.pole=[-.55,.65,.01];
s.props[0].at[2]=-.245;
// Let the open fingers brush the shin at the end of the side bend.
s.pose.deltas.stretch={hands:{right:{finger:[0,-.046,0]}}};
const roll={
  left:[[0,-38],[20,-37.6],[32,-33.1],[43,-22.7],[63,7.8],[73,18.7],[86,25.1],[105,26.5],[197,26.5],[208,24.9],[214,21.2],[220,13.4],[225,3.4],[235,-20.1],[243,-32.4],[252,-37.6],[270,-38]],
  right:[[0,46.8],[25,46.4],[41,43.5],[55,37.8],[86,20.4],[96,17],[105,16],[198,16.2],[208,20.6],[229,38.3],[238,43.7],[250,46.6],[270,46.8]]
};
for(const side of ['left','right']){
 s.pose.base.hands[side].elbowTwist=0;
 const key=side+'ForearmRoll';
 s.pose.deltas[key]={hands:{[side]:{elbowTwist:1}}};
 s.timeline.tracks[key]=roll[side].map(([f,value])=>[f/30,value,'linear']);
}
export default s;
