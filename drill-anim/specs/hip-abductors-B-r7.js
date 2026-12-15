import original from './hip-abductors-B-r5.js';
const s=structuredClone(original);
s.id='hip-abductors-B-r7';
s.revisionOf=original.id;
s.alignBendPlanes=true;
s.v5={...s.v5,segmentedSpine:true,segmentedSpineAnchor:'chest'};
import {build,TH,SH,DEG} from './_home-armfix-r1.mjs';
// Keep a constant leg length as each ankle sweeps an arc above the hips.
const reach=Math.sqrt(TH**2+SH**2+2*TH*SH*Math.cos(3*DEG));
const py=0.1198,a=22*DEG;
const ax=.04759*Math.cos(a)+.004532*Math.sin(a),hy=py+.04759*Math.sin(a)-.004532*Math.cos(a);
const radius=reach;
const open=s.timeline.tracks.open;

const spread=t=>40*open[Math.round(t*30)][1];
const hand=g=>({mode:'free',frame:'world',wrist:[.055,.030,g*.286],
 finger:[.98,0,g*.20],normal:[0,-1,0],pole:[-.17,.042,g*.4]});
const foot=g=>({mode:'free',frame:'world',
 ankle:t=>[ax,hy+radius*Math.cos(spread(t)*DEG),g*(.081543+radius*Math.sin(spread(t)*DEG))],
 pole:t=>[-.45,hy+.4*Math.cos(spread(t)*DEG),g*(.081543+.4*Math.sin(spread(t)*DEG))],
 rot:[[[0,1,0],90],[[0,0,1],180],[[1,0,0],t=>g*spread(t)]]});
const pose={pelvis:[0,py,0],hips:{up:[-1,0,0],front:[0,1,0]},
 hands:{left:hand(-1),right:hand(1)},feet:{left:foot(-1),right:foot(1)},constraints:[],solve:{vars:[]}};
pose.hips.rot=[[[0,0,1],22]];
pose.chest={body:[[[0,0,1],-27.74]],waist:[[[0,0,1],9.459999999999997]]};
s.props[0].size[1]=.86;
// Wrap both outer ankles and keep both spans continuous.
const [mat,strap]=s.props;
const edge=(from,to)=>({...strap,from,to});
const loop=(side,g)=>[[0,.031],[.024,.024],[.038,.009],[.038,-.011],[.024,-.025],[0,-.034]]
 .map(([x,z])=>({bone:side+'Foot',offset:[g*x,.044,z]}));
const right=loop('right',-1),left=loop('left',1);
const ring=right.concat(left.reverse());
s.props=[mat,...ring.map((p,i)=>edge(p,ring[(i+1)%ring.length]))];
const m=build(8,pose,{open});
s.pose={base:m.base,deltas:m.deltas};
s.timeline.tracks=m.tracks;
export default s;
