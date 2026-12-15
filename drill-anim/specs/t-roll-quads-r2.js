import original from './t-roll-quads.js';
const s=structuredClone(original);
s.id='t-roll-quads-r2';
s.revisionOf=original.id;
s.alignBendPlanes=true;
const b=s.pose.base;
// Point toes back along the legs, rotating about the transverse axis.
for(const side of ['left','right']){
 delete b.hands[side].poleUp;
 b.hands[side].pole=[.0118,.0434,side==='left'?.155:-.155];
 b.hands[side].elbowTwist=side==='left'?89:-89;
 b.feet[side].rot=[[[0,0,1],38]];
}
for(const c of b.constraints)if(c.type==='mid')c.at=[.0118,.0434,Math.sign(c.at[2])*.155];
s.props[1].at[1]=.075;
for(const c of b.constraints)if(c.type==='point'&&c.axis[1]===1)c.value-=.006;
export default s;
