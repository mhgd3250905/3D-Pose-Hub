import original from './h-frog-pump.js';
const s=structuredClone(original);
s.id='h-frog-pump-r3';
s.revisionOf=original.id;
s.alignBendPlanes=true;
const p=s.pose.base;
s.solveShoulders=true;
// Neutral head follows the calibrated chest without the inherited extra extension.
s.v5={...s.v5,scapulaShift:true,headFlexDeg:0};
p.shoulders={shift:[0,0,0]};

// Keep the shoulder blades grounded while the upper trunk rolls against the mat.
p.constraints=p.constraints.filter(c=>c.type==='reach');
p.constraints.push({type:'joint',joint:'shoulderCenter',axis:[0,1,0],value:.104,weight:10});
p.solve.reg={px:.001,py:.001};
p.hips.rot[0][1]=-13;
p.chest.waist[0][1]=18;
s.pose.deltas.lift={hips:{rot:[[[0,0,1],40]]},chest:{waist:[[[0,0,1],-29.2]]},shoulders:{shift:[0,0,-.0305]},constraints:[{},{},{value:.1305}]};
for(const [side,g] of [['left',1],['right',-1]]){
 const h=p.hands[side];
 h.at=[0,-g*.31]; h.upperArmTwist=0;
 h.elbowTwist=g*6.5;
 delete h.poleUp;
 h.pole=[-.22,-.05,-g*.65];
}

for(const [side,g] of [['left',-1],['right',1]]){
 const foot=p.feet[side];
 delete foot.poleLow;
 foot.ankle=[.25,.0856,.0907*g];
 foot.rot=[[[0,1,0],90],[[1,0,0],80*g],[[0,1,0],-5*g],[[0,0,1],-3]];
 foot.pole=[.22,.27,.65*g];
}
export default s;

