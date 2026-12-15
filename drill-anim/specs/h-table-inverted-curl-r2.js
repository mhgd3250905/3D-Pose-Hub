import original from './h-table-inverted-curl.js';
const s=structuredClone(original);
s.id='h-table-inverted-curl-r2';
s.revisionOf=original.id;
s.alignBendPlanes=true;
import {gripPoseFixed} from '../../tools/action-completion-v3-r2/fixed-bar-grip-r1.mjs';
import {build,keys,TH,SH,UA,FA,REST,DEG} from './_home-armfix-r1.mjs';
const b=s.pose.base, palm=[0,0.8090169943749475,0.5877852522924731];
for(const [side,g] of [['right',-1],['left',1]]){
 Object.assign(b.hands[side],gripPoseFixed(side,[g*.221,.77,-.02],[g,0,0],palm),
  {pole:[g*0.18,.68,.54],elbowTwist:g*-93});
}
for(const [side,g] of [['right',-1],['left',1]])Object.assign(b.feet[side],{at:[g*.105,1.01],pole:[g*.096,.86,.82]});
const curl=keys([[0,0],[.3,0],[1.35,1],[2.35,1],[3.7,0],[4.3,0],[5.35,1],[6.35,1],[7.7,0]],8);
const [wx,wy,wz]=b.hands.left.wrist;
const a=4*DEG,scale=Math.sqrt(1-((wx-REST.shoulder('left')[0])/(UA+FA))**2);
const L=TH+REST.shoulderCenter[1]-REST.hip('left')[1];
// Sweep forearms about fixed upper-arm directions. Intersect the leg
// circles to keep the shoulder, hip and knee on a straight incline.
function body(t){
 const r=a-(7+82*curl(t))*DEG;
 const y=wy-scale*(UA*Math.cos(a)+FA*Math.cos(r));
 const z=wz-scale*(UA*Math.sin(a)+FA*Math.sin(r));
 const dy=y-.084,dz=z-1.01,D=Math.hypot(dy,dz);
 const m=(SH*SH-L*L+D*D)/(2*D),h=Math.sqrt(SH*SH-m*m);
 const ky=.084+(m*dy-h*dz)/D,kz=1.01+(m*dz+h*dy)/D;
 const u=(y-ky)/L,v=(z-kz)/L;
 return {up:[0,u,v],front:[0,-v,u],pos:[0,y-.40672*u-.01242*v,z-.40672*v+.01242*u]};
}
const motion=build(8,{
 pelvis:t=>body(t).pos,hips:{up:t=>body(t).up,front:t=>body(t).front},hands:b.hands,
 feet:b.feet,constraints:[],solve:{vars:[]}
},{curl});
s.pose={base:motion.base,deltas:motion.deltas};
s.timeline.tracks=motion.tracks;
export default s;
