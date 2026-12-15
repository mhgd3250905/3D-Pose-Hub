import original from './h-prone-pec-stretch.js';
const s=structuredClone(original);
s.id='h-prone-pec-stretch-r2';
s.revisionOf=original.id;
s.alignBendPlanes=true;
const p=s.pose.base,t=s.timeline.tracks;
s.v5={...s.v5,segmentedSpine:true,segmentedSpineAnchor:'chest'};
p.hands.right.at=[-.6575,.405];
p.hands.right.pole=[-.41,.04,.12];
for(const [side,g] of [['left',1],['right',-1]]){
 p.feet[side]={mode:'free',frame:'world',ankle:[g*.112,.096,g===1?-.8608:-.863],rot:[[[1,0,0],142.5]],pole:[g*.106,-.39,-.45]};
}
t.open.forEach(([,u],i)=>{t.k1[i][1]=.145+.012*u;});
const rollData={"left":[[0,52.1],[35,51.7],[44,50.3],[64,45.8],[75,44.9],[227,44.9],[237,46],[256,50.3],[265,51.7],[300,52.1]],"right":[[0,-1],[28,-0.7],[60,3],[75,3.7],[228,3.7],[241,2.9],[271,-0.6],[300,-1]]}; 
for(const side of ['left','right']){
 s.pose.base.hands[side].elbowTwist=0; const key=side+'ForearmRoll';
 s.pose.deltas[key]={hands:{[side]:{elbowTwist:1}}};
 s.timeline.tracks[key]=rollData[side].map(([i,v])=>[i/30,v,'linear']);
}
export default s;




