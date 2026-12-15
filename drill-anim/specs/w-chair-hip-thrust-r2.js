import original from './w-chair-hip-thrust-sc1.js';
const s=structuredClone(original);
s.id='w-chair-hip-thrust-r2';
s.revisionOf=original.id;
s.alignBendPlanes=true;
import {build,keys,rot,REST,sub,add} from './_home-armfix-r1.mjs';
const up=keys(s.timeline.tracks.up,8);
const z=[0,0,1],hip=t=>-42+42*up(t),chest=t=>-30+31*up(t);
const flat=([x,y,z])=>[-y,z,-x];
const low=flat(sub(REST.waist,REST.pelvis)),high=flat(sub(REST.shoulderCenter,REST.waist));
// Millimetres of vertical correction measured against the seat at each lift fraction.
const support=[[0,8.6],[.05,6.2],[.13,2],[.206,-2.2],[.346,-8.7],[.5,-9.1],[.655,-8.5],[.794,-6.4],[.872,-5.3],[.957,-4.2],[1,-3.55]];
const offset=u=>{
 const j=support.findIndex(([x])=>u<=x);
 if(j<=0)return support[0][1];
 const [a,h]=support[j-1],[b,k]=support[j];
 return h+(k-h)*(u-a)/(b-a);
};
const shoulder=t=>[-.695-.025*up(t),.56-.038*up(t)+.001*offset(up(t)),0];
const b=s.pose.base;
b.pelvis=t=>sub(shoulder(t),add(rot(low,z,hip(t)),rot(high,z,chest(t))));
b.hips.rot=[[z,hip]];
b.chest.waist=[[z,t=>chest(t)-hip(t)]];
b.constraints=[];b.solve={vars:[]};
for(const [side,g] of [['right',1],['left',-1]]){
 const h=b.hands[side];
 // Pin the palm at the hip directly. The previous iterative contact solve
 // left a visible gap and could twist the wrist as the pelvis rotated.
 delete h.touch;delete h.palmAt;
 h.wrist=t=>[-g*(.165-.004*up(t)),1.095,-.0085];
 h.poleUp=[-g*0.42,1.15,-0.32];
 h.finger=[g*.05,-0.6,.8];
 h.elbowTwist=g*33;
 const f=b.feet[side];delete f.poleLow;
 f.at=[.143,g*.104];f.pole=[.18,.7,g*.104];
}
// Face the open side toward the feet. Leave head and elbows clear.
Object.assign(s.props[0],{at:[-.85,0,0],yaw:90,depth:.60,width:.38});
const m=build(8,b,{up});
s.pose={base:m.base,deltas:m.deltas};
s.timeline.tracks=m.tracks;
export default s;
