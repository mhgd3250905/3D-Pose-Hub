import original from './o-floor-glute-bridge.js';
const s=structuredClone(original);
s.id='o-floor-glute-bridge-r2';
s.revisionOf=original.id;
s.alignBendPlanes=true;
const p=s.pose.base,t=s.timeline.tracks;
import {build,keys} from './_home-armfix-r1.mjs';
import {bodyX} from './_fb3h-body.mjs';
s.solveShoulders=true;
s.v5={...s.v5,scapulaShift:true};
const lift=keys(t.lift,8);
const base=time=>{
 const u=lift(time),a=-8+52.3*u,b=5+5.8*u;
 const hips={...p.hips,rot:[[[0,0,1],a]]};
 const B=bodyX([0,0,0],hips,[[[0,0,1],b-a]]);
 const q=B.shoulder('right'),offset=B.dirUp([0,0,-.0305*u]);
 return [-.4634-q[0]-offset[0],.104+.0265*u-q[1],0];
};
for(const [side,g] of [['left',-1],['right',1]]){
 p.hands[side]={mode:'floor',finger:[1,.06*g],at:[0,.31*g],pole:[-.22,-.05,.65*g],elbowTwist:-6.3*g};
 p.feet[side]={mode:'floor',at:[.294,.103*g],floor:.002,heading:90,pitch:0,pole:time=>[.294,.6,g*(.117-.014*lift(time))]};
}
const data=build(8,{pelvis:base,hips:{...p.hips,rot:[[[0,0,1],time=>-8+52.3*lift(time)]]},chest:{waist:[[[0,0,1],time=>13-46.5*lift(time)]]},shoulders:{shift:time=>[0,0,-.0305*lift(time)]},hands:p.hands,feet:p.feet},{lift});
s.pose={base:data.base,deltas:data.deltas};s.timeline.tracks=data.tracks;
export default s;
