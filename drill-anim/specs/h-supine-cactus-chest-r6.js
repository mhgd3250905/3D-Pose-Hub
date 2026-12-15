import original from './h-supine-cactus-chest-r4.js';
const s=structuredClone(original);
s.id='h-supine-cactus-chest-r6';
s.revisionOf=original.id;
s.alignBendPlanes=true;
const {hands,feet}=s.pose.base;

const t=k=>s.timeline.tracks['k'+k];
for(const [k,g] of [[0,1],[9,-1]]){
 for(const row of t(k+2))row[1]-=.013;
 for(const row of t(k+8))row[1]+=.006;
}

hands.left.elbowTwist=-21.6;hands.right.elbowTwist=21.6;
s.pose.base.pelvis[1]+=.005;
s.pose.base.hips.rot=[[[0,0,1],.44]];
export default s;
