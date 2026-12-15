import original from './hip-abductors-A-r2-gc1-et1-sc1.js';
import {build,DEG} from './_home-armfix-r1.mjs';
import {bodyX,sub,add,bisect,reach,TH,SH} from './_fb4a-body.mjs';

const {duration,tracks:{lift}}=original.timeline;
const hips=a=>({up:[1,0,0],front:[0,0,1],rot:[[[0,0,1],a]]});
const leg=reach(TH,SH,177),sole=.0819;
const toward=a=>[-leg*Math.cos(a*DEG),-leg*Math.sin(a*DEG),0];
function stack(a){
  const origin=bodyX([0,0,0],hips(a));
  const pelvis=sub([0,.30038,0],origin.shoulder('left'));
  const body=bodyX(pelvis,hips(a));
  return {pelvis,body,foot:add(body.hip('left'),toward(a))};
}
const tilt=bisect(a=>stack(a).foot[1]-sole,5,28);
const {pelvis,body,foot}=stack(tilt);
const up=t=>lift[Math.round(t*30)%240][1];
const arc=t=>tilt-38*up(t);
const g=build(duration,{
  pelvis,hips:hips(tilt),
  hands:{
    left:{mode:'free',frame:'world',wrist:[0,.0306,.228],finger:[.12,0,1],
      normal:[0,-1,0],pole:[0,.04,0],elbowTwist:55,relax:0},
    right:{mode:'free',frame:'hips',palmAt:t=>[-.1406+.0075*up(t),1.045,.02],finger:[0,-1,1],
      normal:[1,0,0],poleLow:[-.214,1.20,-.19],elbowTwist:27}},
  feet:{
    left:{mode:'free',frame:'world',ankle:foot,pole:[-.89,.2,.9],rot:[[[0,0,1],-76]]},
    right:{mode:'free',frame:'world',ankle:t=>add(body.hip('right'),toward(arc(t))),
      pole:t=>add(body.hip('right'),add(toward(arc(t)).map(x=>x*.5),[0,0,.6])),
      rot:[[[0,0,1],t=>arc(t)-90]]}
  },
  constraints:[],solve:{vars:[],reg:{}}
},{lift});
export default {...original,id:'hip-abductors-A-r2-gc1-et1-sc3',revisionOf:original.id,
  alignBendPlanes:true,breath:0,pose:{base:g.base,deltas:g.deltas},timeline:{duration,tracks:g.tracks},
  props:[{type:'mat',at:[-.55,0,.10],size:[1.83,.75,.006],yaw:0}],
  reviewed:false,userAccepted:false,releaseEligible:false};
