import original from './h-butterfly-active-r2-et1.js';
const s=structuredClone(original);
s.id='h-butterfly-active-r3';
s.revisionOf=original.id;
s.alignBendPlanes=true;
const {hands,feet}=s.pose.base;

const T=s.timeline.tracks;
for(const [side,g,k] of [['left',1,0],['right',-1,7]]){
 hands[side].elbowTwist=-9.4*g;
 hands[side].palmAt[1]=.007;
 feet[side].rot[0][1]=67;
 for(let i=0;i<T.open.length;i++){
  T['k'+k][i][1]=.0955*g;
  T['k'+(k+2)][i][1]=-.0145;
  T['k'+(k+3)][i][1]=-68*g;
  T['k'+(k+4)][i][1]+=.17*g*(1-T.open[i][1]);
 }
}
export default s;
