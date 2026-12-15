import old from './h-quadruped-rockback-gc2.js';
import { support, forefoot } from './_quad-support-r3.mjs';
import { build, DEG, keys, TH } from './_home-armfix-r1.mjs';
import { bisect, bodyX } from './_fb4a-body.mjs';

const back = keys([[0,0],[.4,0],[1.5,1],[2.3,1],[3.7,0],[4.4,0],[5.5,1],[6.3,1],[7.7,0]],8);
const ky=.0568, kx=-.452, wx=.095;
const { base, leg } = support(ky);
// Palm roll and pitch are calibrated to the two R3 hand meshes.
const hand = sign => ({
  mode:'free',frame:'world',wrist:[wx,.0285,sign*.19],
  normal:[sign < 0 ? -.065:-.075,-1,-sign*.17],
  finger:[1,sign < 0 ? -.065:-.075,0],
  upperArmTwist:t=>sign*(65+15*back(t)),elbowTwist:t=>sign*(60+15*back(t)),
  pole:[-.45,.15,sign*.28],relax:0,
});
const hips = a => ({...base.hips,rot:[[[0,0,1],a]]});
// Keep the knee surface planted, then solve the trunk angle for a straight arm.
function pose(t) {
  const a = 30*DEG*back(t);
  // Compensate for the rounding of the kneecap as the thigh folds.
  const x = kx-TH*Math.sin(a), y = ky+TH*Math.cos(a)-.00265*back(t)**2;
  function at(pitch) {
    const body = bodyX([0,0,0],hips(pitch));
    const [hx,hy] = body.hip('left'), [sx,sy] = body.shoulder('left');
    const pelvis = [x-hx,y-hy,0];
    return {pelvis, pitch, error: Math.hypot(pelvis[0]+sx-wx,pelvis[1]+sy-.0285)-.4844};
  }
  return at(bisect(a=>at(a).error,-25,22,26));
}
const g = build(8,{
  ...base, pelvis:t=>pose(t).pelvis,hips:hips(t=>pose(t).pitch),
  hands:{left:hand(-1),right:hand(1)},feet:{left:leg('left'),right:leg('right')},
},{cat:back,toe:()=>forefoot});
export default {
  ...old,id:'h-quadruped-rockback-gc3',revisionOf:old.id,fps:30,
  pose:{base:g.base,deltas:g.deltas},timeline:{duration:8,tracks:g.tracks},
  v6:{forefoot:{left:'toe',right:'toe'}},
  reviewed:false,releaseEligible:false,userAccepted:false,
};
