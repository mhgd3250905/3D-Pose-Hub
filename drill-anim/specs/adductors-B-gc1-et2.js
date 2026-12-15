// Two short-lever holds. Keep the elbow and bent upper knee planted while
// the pelvis travels 8 cm. All coordinates are in metres.
import old from './adductors-B-gc1-et1.js';
import {build,keys} from './_home-armfix-r1.mjs';
import {bodyX,TH,SH,UA,bisect} from './_fb4a-body.mjs';

const lift=keys([[0,0],[.2,0],[1.3,1],[3.1,1],[4,0],[4.2,0],[5.3,1],[7.1,1]],8);
const hips=a=>({up:[1,0,0],front:[0,0,1],rot:[[[0,0,1],a]]});
function pose(t) {
  const d=1-lift(t), y=.4598-.08*d;
  // R3 medial knee surface shifts as the thigh rotates over the pad.
  const kx=-.87888, ky=.5089+.00525*d+.0012*d**7, kz=.00789;
  function at(a) {
    const body=bodyX([0,y,.01242],hips(a));
    const [hx,hy]=body.hip('right'), [sx,sy]=body.shoulder('left');
    const x=kx+Math.sqrt(TH**2-(ky-hy)**2)-hx;
    return {pelvis:[x,y,.01242],a,error:Math.hypot(sx+x,sy-.04395)-UA};
  }
  return {...at(bisect(a=>at(a).error,0,25,26)),knee:[kx,ky,kz],
          ankle:[kx,ky+.028,kz-Math.sqrt(SH**2-.028**2)]};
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
    right:{mode:'free',frame:'world',pole:t=>pose(t).knee,ankle:t=>pose(t).ankle,
           rot:[[[1,0,0],90],[[0,0,1],-86]],kneeTwist:t=>19*(1-lift(t))},
    left:{mode:'free',frame:'world',pole:t=>[-.831,.212+.058*lift(t),.193],
          ankle:t=>[-.731,.2+.057*lift(t),-.216],rot:[[[1,0,0],95],[[0,0,1],-86]]},
  },
},{lift});
export default {
  ...old,id:'adductors-B-gc1-et2',revisionOf:old.id,fps:30,
  pose:{base:g.base,deltas:g.deltas},timeline:{duration:8,tracks:g.tracks},
  props:[{...old.props[0],at:[-.21,0,.1]},{...old.props[1],at:[-.956,0,-.23],height:.4459}],
  camera:{...old.camera,dir:[.31,.21,1],drift:0},
  reviewed:false,userAccepted:false,releaseEligible:false,
};

