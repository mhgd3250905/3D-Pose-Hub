// Chest toward the wall. Supply a common V6 stance for the hold,
// side transfer and straddle. Shoulder elevation lifts the body,
// while the two palms stay on the mat. Keep the toe plane at the wall.
import source from './t-wall-handstand-hold.js';
import {R,reach,rotX,rotZ} from './_thomas-armfix-r1.mjs';
const add=(a,b)=>a.map((x,i)=>x+b[i]);
const sub=(a,b)=>a.map((x,i)=>x-b[i]);
const lean=-4, elbow=177, ankleZ=.13697, handZ=.275, wx=.19, wy=.02978;
// Shoulder-to-wrist length of the two-link arm at the authored elbow angle.
const arm=Math.sqrt(.25678045**2+.22804655**2-2*.25678045*.22804655*Math.cos(elbow*Math.PI/180));
const project=(v,roll)=>rotZ(rotX(v,180+lean),roll);
const flatHand=g=>({mode:'free',frame:'world',wrist:[g*wx,wy,handZ],relax:0,
  finger:[.035*g,g>0?0:-.005,1],normal:[0,-1,0],pole:[.73*g,.22,.49],
  upperArmTwist:g*-20,elbowTwist:g*-38});
export function wallStation(push,shift=0,ab=0) {
  const roll=shift*2;
  const shoulder=project(sub([0,1.370247+push,-.004196],R.pelvis),roll);
  const armRoot=rotZ([.187907,0,0],roll);
  const dir=shift<0?-1:1;
  const x=shift*.155, z=.234;
  const dy=Math.sqrt(arm**2-(x+dir*(armRoot[0]-wx))**2-(z-handZ)**2);
  const pelvis=sub([x,wy+dy-dir*armRoot[1],z],shoulder);
  const feet={},hands={};
  for(const [side,g] of [['left',1],['right',-1]]){
    const h=add(pelvis,project(sub(R.hip[side],R.pelvis),roll));
    // Rotation about world Z opens the legs without changing the toe gap.
    const a=roll-g*ab;
    const l=Math.sqrt(reach(176)**2-(ankleZ-h[2])**2);
    const ankle=add(h,rotZ([0,l,ankleZ-h[2]],a));
    feet[side]={mode:'free',frame:'world',ankle,pole:add(h,[0,0,-.5]),rot:[[[1,0,0],220],[[0,0,1],a]]};
    hands[side]=flatHand(g);
  }
  return {pelvis,hips:{up:[0,-1,0],front:[0,0,-1],rot:[[[1,0,0],lean],[[0,0,1],roll]]},
    shoulders:{shift:[0,push,0]},feet,hands,constraints:[],solve:{vars:[],reg:{}}};
}
const s=structuredClone(source);
s.id='t-wall-handstand-hold-r2';
s.revisionOf=source.id;
s.pose.base=wallStation(.006);
s.pose.deltas.push=wallStation(.026);
s.alignBendPlanes=true;
s.solveShoulders=true;
s.reviewed=s.releaseEligible=s.userAccepted=false;
export default s;
