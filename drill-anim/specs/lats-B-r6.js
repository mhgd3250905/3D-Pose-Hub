import original from './lats-B-lfx1.js';
const s=structuredClone(original);
s.id='lats-B-r6';
s.revisionOf=original.id;
s.alignBendPlanes=true;
import {REST,UA,FA,DEG} from './_home-armfix-r1.mjs';
// Fix the hips at their settled position so the first repetition matches the last.
const b=s.pose.base;
b.pelvis=[0,.953063,-.034643];
b.constraints=[];b.solve={vars:[],reg:{}};
const {pull}=s.timeline.tracks;
s.timeline.tracks={pull};s.pose.deltas={};
const radius=Math.sqrt(UA**2+FA**2+2*UA*FA*Math.cos(2*DEG)-.085**2);
for(const side of ['left','right']){
  const g=side==='left'?1:-1;
  const [x,y,z]=REST.shoulder(side);
  const pose=u=>{
    const a=(84-85*u)*DEG,c=Math.cos(a),d=Math.sin(a);
    return {wrist:[x+g*.085,y-radius*c,z+radius*d],finger:[0,-c,d],normal:[0,-d,-c],
            poleUp:[x+g*.23,y-.27*c-.34*d,z+.27*d-.34*c]};
  };
  b.hands[side]={mode:'free',frame:'chest',relax:0,elbowTwist:g*53.5};
  for(const k of ['wrist','finger','normal','poleUp']){
    b.hands[side][k]=[0,0,0];
    for(let j=0;j<3;j++){
      const key=side+k+j,v=[0,0,0];v[j]=1;
      s.timeline.tracks[key]=pull.map(([t,u])=>[t,pose(u)[k][j],'linear']);
      s.pose.deltas[key]={hands:{[side]:{[k]:v}}};
    }
  }
}
export default s;
