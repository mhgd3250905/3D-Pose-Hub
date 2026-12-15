import original from './n-pelvis-circle-lfx2.js';

const spec = structuredClone(original);
spec.id = 'n-pelvis-circle-r3';
spec.revisionOf = original.id;
spec.alignBendPlanes = true;
for (const [side,g] of [['left',1],['right',-1]]) {
  const hand=spec.pose.base.hands[side];
  delete hand.touch;
  // Keep a light hand contact as the waist turns relative to each palm.
  hand.palmAt=[g*.151,.99,.02];
  hand.elbowTwist=0;
  const tracks=spec.timeline.tracks;
  const offset=side+'Offset', roll=side+'Roll';
  spec.pose.deltas[offset]={hands:{[side]:{palmAt:[g,0,0]}}};
  spec.pose.deltas[roll]={hands:{[side]:{elbowTwist:1}}};
  tracks[offset]=tracks.k0.map(([t,x],i)=>{
    const z=tracks.k2[i][1];
    return [t,(g>0 ? .0001 : -.001)-.016*z-.035*g*x+.70*x*x,'linear'];
  });
  tracks[roll]=tracks.k0.map(([t,x],i)=>[t,g*(-24.4+33*tracks.k2[i][1])+72*x,'linear']);
  hand.poleUp=[g*.45,1.15,-.53];
  hand.finger=[-g*.1,-.58,.815];
}
export default spec;
