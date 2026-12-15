import original from './h-supine-twist-r4.js';
const s=structuredClone(original);
s.id='h-supine-twist-r6';
s.revisionOf=original.id;
s.alignBendPlanes=true;
const {hands,feet}=s.pose.base;

s.pose.base.chest.body=[[[1,0,0],0],[[0,0,1],0]];
s.pose.base.chest.waist=[[[0,0,1],0]];
s.pose.deltas.k4={chest:{body:[[{},1]]}};
s.pose.deltas.k5={chest:{body:[{},[{},1]],waist:[[{},2.3]]}};
s.pose.base.chest.waist[0][1]=3.3;
const T=s.timeline.tracks;
for(let i=0;i<T.tw.length;i++){
 const u=Math.abs(T.tw[i][1]);
 T.k1[i][1]+=-.0023+u*(.026-.016*u);
 T.k2[i][1]=0;
 T.k5[i][1]=-2.84+(T.k1[i][1]-.119)*472;
 for(const [k,g] of [[6,1],[19,-1]]){
  T['k'+k][i][1]-=.020*g;
  T['k'+(k+10)][i][1]-=.017*g;
 }
}
for(const [side,g] of [['left',1],['right',-1]]){
 const h=hands[side]; h.elbowTwist=-27*g;
 h.wrist=[.6655*g,1.40,-.077];
 h.finger=[g,.05,-.03];
 h.poleUp=[.44*g,1.14,-.12];
}
export default s;


