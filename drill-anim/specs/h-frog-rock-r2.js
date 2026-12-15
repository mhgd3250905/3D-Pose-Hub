import old from './h-frog-rock.js';
import { build, keys } from '../lib/home-anim.mjs';
import { UA, FA, TH, SH, bisect, bodyX } from './_fb4a-body.mjs';

// Head points toward -X. The knee, ankle, elbow and wrist remain on the mat.
// The timed stretch uses just the last part of the rock, then stays there.
export function frog(duration, pulse, distance, track) {
  const x = .08, y = .0518, z = .418, ankleY = .0593;
  const elbowX = x - .455, elbowY = .0452, elbowZ = .188;
  const wristY = .0298, wristZ = .16;
  const wristX = elbowX - Math.sqrt(FA**2-(elbowY-wristY)**2-(elbowZ-wristZ)**2);
  const hand = s => ({
    mode:'free', frame:'world', wrist:[wristX,wristY,s*wristZ],
    normal:[0,-1,0], finger:[-1,0,-s*.12], pole:[elbowX,elbowY,s*elbowZ], relax:0,
  });
  const leg = s => ({
    mode:'free', frame:'world', ankle:[x+Math.sqrt(SH**2-(ankleY-y)**2),ankleY,s*z],
    pole:[x,y,s*z], rot:[[[0,1,0],s>0?0:180],[[0,0,1],90],[[1,0,0],-s*.35]],
  });
  const hips = pitch => ({ up:[-1,0,0],front:[0,-1,0],rot:[[[0,0,1],pitch]] });
  function state(t) {
    const dx = .0475 - distance*(1-pulse(t));
    // With knees fixed, the hip follows the thigh radius. Solve the small
    // rigid-body pitch that keeps the shoulder one upper arm from the elbow.
    const hipX = x+dx, hipY = y+Math.sqrt(TH**2-(z-.081543)**2-dx**2);
    const pitch = bisect(a => {
      const b = bodyX([0,0,0],hips(a));
      const [hx,hy] = b.hip('left'), [sx,sy,sz] = b.shoulder('left');
      return Math.hypot(sx-hx+hipX-elbowX,sy-hy+hipY-elbowY,sz-elbowZ)-UA;
    },-15,15,24);
    const [hx,hy] = bodyX([0,0,0],hips(pitch)).hip('left');
    return {pelvis:[hipX-hx,hipY-hy,0],pitch};
  }
  const g = build(duration,{
    pelvis:t=>state(t).pelvis, hips:hips(t=>state(t).pitch), chest:{waist:[]},
    hands:{left:hand(1),right:hand(-1)}, feet:{left:leg(1),right:leg(-1)},
    constraints:[], solve:{vars:[],reg:{}},
  }, {[track]:pulse});
  return {
    alignBendPlanes:true, pose:{base:g.base,deltas:g.deltas}, timeline:{duration,tracks:g.tracks},
    props:[{type:'mat',at:[-.08,0,0],size:[1.75,1.4,.006],yaw:0}],
    reviewed:false,releaseEligible:false,userAccepted:false,
  };
}
const rock = keys([[0,0],[.3,0],[2.05,1],[3.45,1],[5.7,0]],6);
export default {...old, id:'h-frog-rock-r2',revisionOf:old.id,...frog(6,rock,.095,'rock')};
