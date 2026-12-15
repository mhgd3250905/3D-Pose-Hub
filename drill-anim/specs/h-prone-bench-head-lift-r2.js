import original from './h-prone-bench-head-lift.js';
const spec=structuredClone(original);
spec.id='h-prone-bench-head-lift-r2';
const b=spec.pose.base;
for(const [s,d] of [['left',1],['right',-1]]){
 b.hands[s].elbowTwist=-90*d;
 b.feet[s].ankle[2]=.1075; b.feet[s].poleLow=[.09*d,.5,.6];
}
Object.assign(spec.props[0],{length:1.55,at:[-.775,0,0],height:.4418});
export default spec;

