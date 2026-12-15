import original from './h-side-leg-raise-lfx1.js';
const s=structuredClone(original);
s.id='h-side-leg-raise-r7';
s.revisionOf=original.id;
s.alignBendPlanes=true;
for(const [name,g] of [['left',1],['right',-1]]){
 const h=s.pose.base.hands[name];
 h.elbowTwist=name==='left' ? -46.3 : 46.2;
 h.finger=[-.32*g,-.61,.55];
 h.palmAt[0]=(name==='left' ? .1654 : .1636)*g;
}
// Preserve the lfx1 weight transfer, clearing the sole before abduction.
const {lift,shift,k0,k1}=s.timeline.tracks;
for(let i=0;i<lift.length;i++){
 const u=lift[i][1];
 k0[i][1]-=.0165*u;
 k1[i][1]+=.00455*shift[i][1]*(1-u)**4;
}
export default s;
