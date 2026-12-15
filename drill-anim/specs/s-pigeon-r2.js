import original from './s-pigeon-r1-rear-knee-va3.js';
const spec=structuredClone(original);
spec.id='s-pigeon-r2';
const b=spec.pose.base;
for(let [s,d] of [['left',1],['right',-1]]){
 let h=b.hands[s];
 h.palmAt=[d*.36,.2591+.00038*d,-.024];
 h.elbowTwist=d*42; h.pole=[d*.52,.42,-.48];
 h.finger=[d*.36,0,1];
 let prop=spec.props[d>0?1:2];prop.at=[d*.36,.255,-.024];prop.size=[.135,.214,.255];
}
spec.props[0].size[0]=.86;
b.feet.right.at=[.06,.31];
b.feet.right.pole=[-.78,-.0035,.47];
spec.props[3]={type:'mat',at:[-.10,.0825,-.044],size:[.15,.195,.0825]};
b.feet.left.ankle=[.12,.03665,-.81508];
Object.assign(b.feet.right,{thighTwist:149.1645,kneeTwist:-37.7394});
Object.assign(b.feet.left,{thighTwist:-23.1232,kneeTwist:-25.2399});
export default spec;



