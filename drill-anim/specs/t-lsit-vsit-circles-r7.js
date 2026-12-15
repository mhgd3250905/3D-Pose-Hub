import original from './t-lsit-vsit-circles-lfx1.js';
const s=structuredClone(original);
s.id='t-lsit-vsit-circles-r7';
s.revisionOf=original.id;
s.alignBendPlanes=true;

// Recenter the support triangle. Widen the base to straighten the elbows
// without shifting either palm during the two opposite circles.
s.pose.base.pelvis[0]=0;
for(const side of ['left','right']){
 const g=side==='left'?1:-1;
 s.pose.base.hands[side].at[0]=g*0.2762;
}
// Counter the small torso recline while the legs rise.
const pitch=s.timeline.tracks['hips.rot.0.1'];
for(const side of ['left','right']){
 const channel=side+'Roll';
 const g=side==='left'?1:-1;
 s.pose.base.hands[side].elbowTwist=0;
 s.pose.deltas[channel]={hands:{[side]:{elbowTwist:1}}};
 s.timeline.tracks[channel]=pitch.map(([t,v])=>[t,-g*(4.17+1.19*v),'linear']);
}

// Swing both complete legs about their hip sockets. The original high
// point passed through the R3 rib cage. Preserve opposite loop directions.
import {REST,DEG} from './_home-armfix-r1.mjs';
const relief=pitch.map(([t,v])=>[t,-v*37/3,'linear']);
for(const side of ['left','right']){
 const foot=s.pose.base.feet[side],hip=REST.hip(side);
 for(const key of ['ankle','poleLow']){
  const [y,z]=[1,2].map(j=>s.timeline.tracks['feet.'+side+'.'+key+'.'+j]);
  for(const [i,[,degrees]] of relief.entries()){
   const a=degrees*DEG,c=Math.cos(a)-1,sn=Math.sin(a);
   const dy=foot[key][1]+y[i][1]-hip[1],dz=foot[key][2]+z[i][1]-hip[2];
   y[i][1]+=c*dy-sn*dz;
   z[i][1]+=sn*dy+c*dz;
  }
 }
 foot.rot.push([[1,0,0],0]);
 const rot=Array.from(foot.rot,()=>({}));
 rot[rot.length-1]=[{},1];
 const k=side+'Clearance';
 s.pose.deltas[k]={feet:{[side]:{rot}}};
 s.timeline.tracks[k]=relief;
}
export default s;
