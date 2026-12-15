import old from './t-kneeling-wrist-flexor-stretch.js';
import { support, forefoot } from './_quad-support-r3.mjs';
import { build, DEG, keys, TH } from './_home-armfix-r1.mjs';
import { bisect, bodyX } from './_fb4a-body.mjs';

const back = keys([[0,0],[.6,0],[2.4,1],[6.8,1]],8);
const ky=.0568, kx=-.452, wx=0;
const { base, leg } = support(ky);
// Palm roll and pitch are calibrated to the two R3 hand meshes.
const hand = sign => ({
  mode:'free',frame:'world',wrist:[wx,.02825,sign*.19],
  normal:[sign < 0 ? .12:.13,-1,sign*(sign < 0 ? .13:.12)],
  finger:[-1,sign < 0 ? -.0654:-.0796,sign*.42],
  upperArmTwist:sign*90,elbowTwist:sign*95,
  pole:[-.45,.15,sign*.28],relax:0,
});
const hips = a => ({...base.hips,rot:[[[0,0,1],a]]});
// Keep the knee surface planted, then solve the trunk angle for a straight arm.
function pose(t) {
  const a = (-2+9*back(t))*DEG;
  const x = kx-TH*Math.sin(a), y = ky+TH*Math.cos(a);
  function at(pitch) {
    const body = bodyX([0,0,0],hips(pitch));
    const [hx,hy] = body.hip('left'), [sx,sy] = body.shoulder('left');
    const pelvis = [x-hx,y-hy,0];
    return {pelvis, pitch, error: Math.hypot(pelvis[0]+sx-wx,pelvis[1]+sy-.02825)-.4844};
  }
  return at(bisect(a=>at(a).error,-25,22,26));
}
const g = build(8,{
  ...base, pelvis:t=>pose(t).pelvis,hips:hips(t=>pose(t).pitch),
  hands:{left:hand(-1),right:hand(1)},feet:{left:leg('left'),right:leg('right')},
},{back,toe:()=>forefoot});
export default {
  ...old,id:'t-kneeling-wrist-flexor-stretch-r2',revisionOf:old.id,fps:30,
  pose:{base:g.base,deltas:g.deltas},timeline:{duration:8,tracks:g.tracks},
  v6:{forefoot:{left:'toe',right:'toe'}},
  reviewed:false,releaseEligible:false,userAccepted:false,
};
