import original from './h-supine-cross-knee-press.js';
const s=structuredClone(original);
s.id='h-supine-cross-knee-press-r2';
s.revisionOf=original.id;
s.alignBendPlanes=true;
const p=s.pose.base,t=s.timeline.tracks;
s.solveShoulders=true;
s.v5={...s.v5,scapulaShift:true,headFlexDeg:-7};
p.shoulders={left:[-.025,-.03,.067],right:[0,0,.013]};
p.hands.right={mode:'free',frame:'world',wrist:[.056,.031,.31],finger:[1,0,.06],normal:[0,-1,0],pole:[-.22,-.05,.65],elbowTwist:-7.1};
p.hips.rot=[[[0,0,1],17.8]];
p.chest.body=[[[0,0,1],-14.95]];
p.chest.waist=[[[0,0,1],-2.6]];
p.feet.left.at=[.40,-.102];p.feet.left.floor=.001;
p.feet.right.floor=.001;
for(const [side,g] of [['left',-1],['right',1]]){
 const foot=p.feet[side];delete foot.poleLow;foot.pole=[.22,.95,g*.082];
}
p.feet.right={mode:'free',frame:'world',ankle:[0,0,.082],rot:[[[0,1,0],90],[[0,0,1],0]],pole:[.047,.95,.082]};
s.pose.deltas.k3={feet:{right:{ankle:[1]}}};
s.pose.deltas.k4={feet:{right:{ankle:[{},1]}}};
s.pose.deltas.k5={feet:{right:{rot:[{},[{},1]]}}};
delete s.pose.deltas.k6;delete t.k6;
p.hands.left.finger=[.035,.91,.41];
p.hands.left.normal=[.95,-.08,.22];
t.lift.forEach(([,u],i)=>{
 const r=t.reach[i][1],v=[-.18+.1624*r,.29+.216*r,-.13+.193*r,.4+.063*u,.085+.448*u,70*u];
 v.forEach((x,j)=>t['k'+j][i][1]=x);
});
const rollData={"left":[[0,48.9],[20,48.9],[28,50],[32,50],[38,48.1],[48,42.4],[51,41.9],[184,42],[194,47.9],[200,50],[203,50.1],[211,48.9],[240,48.9]],"right":[[0,0],[240,0]]}; 
for(const side of ['left','right']){
 s.pose.base.hands[side].elbowTwist??=0; const key=side+'ForearmRoll';
 s.pose.deltas[key]={hands:{[side]:{elbowTwist:1}}};
 s.timeline.tracks[key]=rollData[side].map(([i,v])=>[i/30,v,'linear']);
}
export default s;

