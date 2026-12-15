import original from './h-supine-band-leg-press.js';
const s=structuredClone(original);
s.id='h-supine-band-leg-press-r2';
s.revisionOf=original.id;
s.alignBendPlanes=true;
import rest from './h-db-floor-fly-r3.js';
const b=s.pose.base;
for(const k of ['pelvis','hips','chest'])b[k]=structuredClone(rest.pose.base[k]);
for(const [side,g] of [['left',1],['right',-1]]){
 const h=b.hands[side],c=([x,y,z])=>[-y,z,-x];
 const E=[-.1709,g===1?.0338:.031,-g*.263],F=g===1?[.02,.912,.41]:[.02,1,0];
 delete h.poleUp;
 Object.assign(h,{frame:'world',pole:E,wrist:E.map((a,i)=>a+.22805*F[i]),normal:c(h.normal),finger:c(h.finger),elbowTwist:g===1?-17.3:24.6});
}
// Rotate around the world lateral axis as the shin rises.
b.feet.right.rot=[[[0,0,1],0]];
for(const k of s.timeline.tracks.k3)k[1]*=-1;
for(const k of s.timeline.tracks.k4)k[1]=-.08154;
// Guide the elastic around both shoe edges, across the ball of the foot.
const [mat,lh,l,rh,r,across]=s.props;
const at=(x,y)=>({bone:'rightFoot',offset:[x,y,.10]});
const edge=(from,to)=>({...across,from,to});
const a=at(.064,-.052),b1=at(.057,-.092),c=at(-.0705,-.092),d=at(-.075,-.052);
s.props=[mat,lh,edge(l.from,a),rh,edge(r.from,d),edge(a,b1),edge(b1,c),edge(c,d)];
export default s;
