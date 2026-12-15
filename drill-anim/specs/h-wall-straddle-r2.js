import original from './h-wall-straddle-et1.js';
const s=structuredClone(original);
s.id='h-wall-straddle-r2';
s.revisionOf=original.id;
s.alignBendPlanes=true;
import {build,TH,SH,DEG,keys} from './_home-armfix-r1.mjs';
// Keep a constant leg length as each ankle sweeps an arc in the wall plane.
const reach=Math.sqrt(TH**2+SH**2+2*TH*SH*Math.cos(3*DEG));
const py=0.117,ax=.1139,radius=Math.sqrt(reach**2-(ax-.04759)**2);
const open=s.timeline.tracks.open;
const breath=keys([[0,0],[3.3,0],[4.5,1],[5.7,0]],8);
const spread=t=>9+37*open[Math.round(t*30)][1]+2*breath(t);
const hand=g=>({mode:'free',frame:'world',wrist:[-.007,.030,g*.385],
 finger:[.99,0,g*.12],normal:[0,-1,0],pole:[-.22,.035,g*.56]});
const foot=g=>({mode:'free',frame:'world',
 ankle:t=>[ax,py-.004532+radius*Math.cos(spread(t)*DEG),g*(.081543+radius*Math.sin(spread(t)*DEG))],
 pole:t=>[-.45,py-.004532+.4*Math.cos(spread(t)*DEG),g*(.081543+.4*Math.sin(spread(t)*DEG))],
 rot:[[[0,1,0],90],[[0,0,1],180],[[1,0,0],t=>g*spread(t)]]});
const pose={pelvis:[0,py,0],hips:{up:[-1,0,0],front:[0,1,0]},
 hands:{left:hand(-1),right:hand(1)},feet:{left:foot(-1),right:foot(1)},constraints:[],solve:{vars:[]}};
pose.chest={waist:[[[0,0,1],1.4]]};
s.props[0].size[1]=1.04;
const m=build(8,pose,{open});
s.pose={base:m.base,deltas:m.deltas};
s.timeline.tracks=m.tracks;
export default s;
