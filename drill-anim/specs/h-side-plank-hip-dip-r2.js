// Keep the two original dips. Solve the torso tilt about the planted elbow,
// with the left shin fixed and both legs folded back along the mat.
import old from './h-side-plank-hip-dip.js';
import {build,keys} from './_home-armfix-r1.mjs';
import {bodyX,TH,SH,UA,bisect} from './_fb4a-body.mjs';

const dip=keys([[0,0],[.4,0],[1.8,1],[2.1,1],[3.5,0]],4);
const hips=a=>({up:[1,0,0],front:[0,0,1],rot:[[[0,0,1],a]]});
const memo=new Map();
function pose(t){
  const d=dip(t);
  if(memo.has(d))return memo.get(d);
  const a=20-6*d,y=.300-.080*d,z=.01242;
  const b=bodyX([0,y,z],hips(a)),kz=.00789;
  function leg(side,ky,ay){
    const [hx,hy]=b.hip(side);
    const kx=hx-Math.sqrt(TH**2-(hy-ky)**2);
    return {knee:[kx,ky,kz],ankle:[kx,ay,kz-Math.sqrt(SH**2-(ay-ky)**2)]};
  }
  const left=leg('left',.047+.0024*d+.002*d*(1-d),.0744),right=leg('right',.175,.193);
  const x=-.867-left.knee[0];
  for(const leg of [left,right]){
    leg.knee[0]+=x;
    leg.ankle[0]+=x;
  }
  const pelvis=[x,y,z];
  const w=bisect(w=>{
    const [sx,sy]=bodyX(pelvis,hips(a),[[[0,0,1],w]]).shoulder('left');
    return Math.hypot(sx,sy-.04395)-UA;
  },-8,55,25);
  const value={a,w,pelvis,left,right};
  memo.set(d,value);
  return value;
}
const foot=side=>({
  mode:'free',frame:'world',pole:t=>pose(t)[side].knee,ankle:t=>pose(t)[side].ankle,
  kneeTwist:side==='right'?-5:0,rot:[[[1,0,0],92],[[0,0,1],-86]],
});
const g=build(8,{
  pelvis:t=>pose(t).pelvis,hips:hips(t=>pose(t).a),
  chest:{waist:[[[0,0,1],t=>pose(t).w]]},
  hands:{
    left:{mode:'free',frame:'world',wrist:[0,.0306,.228],finger:[.12,0,1],
          normal:[0,-1,0],pole:[0,.04,0],elbowTwist:55,relax:0},
    right:{mode:'free',frame:'hips',palmAt:[-.149,.985,.02],
           finger:[0,-1,1.25],normal:[1,0,0],poleLow:[-.214,1.20,-.19],elbowTwist:27},
  },
  feet:{left:foot('left'),right:foot('right')},
},{dip});
export default {
  ...old,id:'h-side-plank-hip-dip-r2',revisionOf:old.id,fps:30,
  pose:{base:g.base,deltas:g.deltas},timeline:{duration:8,tracks:g.tracks},
  props:[{...old.props[0],at:[-.35,0,-.094],size:[1.83,1.05,.006]}],
  reviewed:false,userAccepted:false,releaseEligible:false,
};
