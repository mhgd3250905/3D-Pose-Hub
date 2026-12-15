import original from './t-roll-upper-back-r2.js';
const s=structuredClone(original);
s.id='t-roll-upper-back-r3';
s.revisionOf=original.id;
s.alignBendPlanes=true;
// Raise the shoulder end of each pass to match the surface over the scapulae.
const b=s.pose.base;
b.constraints[0].value=0;
s.pose.deltas.cushion={constraints:[{value:1}]};
s.timeline.tracks.cushion=s.timeline.tracks.roll.map(([t,u])=>[t,.169+(-.003+.0118*(1-Math.cos(Math.PI*u))/2-.0028*u**5),'linear']);
for(const [side,g]of [['left',1],['right',-1]]){
 b.feet[side].at[0]=.555;
 const h=b.hands[side];
 h.finger=[-g*0.64,0.5,-0.64];h.poleUp=[g*0.33,1.55,.35];
 h.palmAt=[g*0.062,1.647,-0.049];
}
export default s;
