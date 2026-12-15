import source from './h-db-horse-stance-lateral-raise.js';

// Keep the original wide stance, align both knee hinges with the bent legs.
const s=structuredClone(source);
s.id='h-db-horse-stance-lateral-raise-r2';
s.revisionOf=source.id;
s.alignBendPlanes=true;
// Turn each foot toward the corresponding outward knee plane.
for(const [side,g] of [['left',1],['right',-1]]){
  const foot=s.pose.base.feet[side];
  foot.pole=[g*.91,.5,.95];
  foot.rot[0][1]=g*37;
}
export default s;
