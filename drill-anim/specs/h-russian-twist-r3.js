import original from './h-russian-twist-r2.js';
const s=structuredClone(original);
s.id='h-russian-twist-r3';
s.revisionOf=original.id;
s.alignBendPlanes=true;

const base=s.pose.base;
base.pelvis[1]=0.147;
// Hold both heels still and aim the knees along the toes.
for(const side of ['left','right']){
 const g=side==='left'?1:-1;
 base.feet[side].lift=.001;
 base.feet[side].poleLow=[g*0.15,1,.80];
 Object.assign(base.hands[side],{
   wrist:[g*0.03,1.13,0.35],finger:[0,.52,.85],elbowTwist:g*-24.465
 });
}
// Keep the two pauses on each side; turn the chest without moving the pelvis.
for(const key of s.timeline.tracks.k0) key[1]*=46/36;
export default s;
