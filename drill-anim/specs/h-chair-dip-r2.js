import original from './h-chair-dip-r1.js';
const spec=structuredClone(original);
spec.id='h-chair-dip-r2';
const b=spec.pose.base;
for(const [s,d] of [['left',1],['right',-1]]){
 const h=b.hands[s],f=b.feet[s];
 h.wrist=[d*.198,.5035,-.034];
 h.elbowTwist=84*d; h.finger=[0,-.61,1]; h.normal=[0,-1,0];
 f.at=[d*.112,.654];f.heading=4*d;
 delete f.poleLow; f.pole=[.13*d,.88,.74];
}
spec.props[0].width=.51;
export default spec;


