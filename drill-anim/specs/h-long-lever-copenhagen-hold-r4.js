import old from './h-long-lever-copenhagen-hold-r3.js';
import {build,keys} from './_home-armfix-r1.mjs';
import {bodyX,TH,SH,UA,bisect,reach} from './_fb4a-body.mjs';

const lift=keys([[0,0],[.6,0],[2.2,1],[5.7,1],[7.25,0]],8);
const hips=a=>({up:[1,0,0],front:[0,0,1],rot:[[[0,0,1],a]]});
const ankle=[-1.295,.49,.042];
// Keep the top leg long and solve the trunk angle around the planted elbow.
function pose(t) {
  const d=1-lift(t), y=.4598-.065*d;
  function at(a) {
    const body=bodyX([0,y,.01242],hips(a));
    const [hx,hy,hz]=body.hip('right'), [sx,sy]=body.shoulder('left');
    const x=ankle[0]+Math.sqrt(reach(TH,SH,175)**2-(ankle[1]-hy)**2-(ankle[2]-hz)**2)-hx;
    const [lx,ly,lz]=body.hip('left'), fy=.28-.065*d, fz=-.105;
    const fx=x+lx-Math.sqrt(reach(TH,SH,173)**2-(fy-ly)**2-(fz-lz)**2);
    return {pelvis:[x,y,.01242],a,error:Math.hypot(sx+x,sy-.04395)-UA,lower:[fx,fy,fz]};
  }
  return at(bisect(a=>at(a).error,0,25,26));
}
const g=build(8,{
  pelvis:t=>pose(t).pelvis,hips:hips(t=>pose(t).a),
  hands:{
    left:{mode:'free',frame:'world',wrist:[0,.0306,.228],finger:[.12,0,1],
          normal:[0,-1,0],pole:[0,.04,0],elbowTwist:55,relax:0},
    right:{mode:'free',frame:'hips',palmAt:t=>[-.1466-.012*(1-lift(t))**3,.985,.02],
           finger:[0,-1,1],normal:[1,0,0],poleLow:[-.214,1.20,-.19],elbowTwist:27},
  },
  feet:{
    right:{mode:'free',frame:'world',pole:t=>[-.88,.515-.035*(1-lift(t)),.75],
           ankle,rot:[[[0,0,1],-88],[[1,0,0],-8]]},
    left:{mode:'free',frame:'world',pole:t=>[-.87,.33-.065*(1-lift(t)),.75],
          ankle:t=>pose(t).lower,rot:[[[1,0,0],10],[[0,0,1],-84]]},
  },
},{lift});
export default {
  ...old,id:'h-long-lever-copenhagen-hold-r4',revisionOf:old.id,
  pose:{base:g.base,deltas:g.deltas},timeline:{duration:8,tracks:g.tracks},
  props:[{...old.props[0],at:[-1.43,0,.142],width:.29,height:.44}],
  camera:{...old.camera,dir:[.31,.21,1]},
  reviewed:false,userAccepted:false,releaseEligible:false,
};

