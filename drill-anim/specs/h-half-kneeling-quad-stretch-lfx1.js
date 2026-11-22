// h-half-kneeling-quad-stretch-lfx1 (legacy-fix r2 batch 1 item 1, 2026-11-23, codex/legacy-fix-r2-hk): rebuilt from the r6 template
// (r6 / r6-sc1 files unchanged; same r3 source, timing, pelvis path, right hand incl. the sc1 touch clearance +33 mm, camera).
// Live r6-sc1 problems (sandbox probe, V5 + crotchfix r2): the rear foot was dorsiflexed 39-48 deg past neutral (shin-to-toes 129-138 deg)
// with the shoe upper 18-28 mm off the front of the shin, and the open V5 left hand sat beside the heel without holding anything
// (wrist ext 13-17 deg, deviation -32..-41 deg, palm point 100 mm from the ankle, fingers 5.5 mm into the shoe).
// hark-sk 2026-11-23 02:33 (direction b): plantar-flex the rear foot (heel toward the buttock, shoe off the shin, no heel / buttock
// overlap), close the same-side hand on the foot with v5.grip, wrist neutral or slightly flexed; trunk may turn / lean toward the held
// foot <= 10 deg with the shoulder drawn back, pelvis square, front knee over the second toe.
// Change:
//   - rear shin tilt (knee -> ankle, from vertical) fixed at 18 deg (r6: 16 -> 11.8 over 'open'); rear foot rot about +X fixed at 200 deg
//     (r6: 125 -> 120): shin-to-toes 52 deg = 38 deg plantar flexion, toes up and back, dorsum toward the hand, heel toward the buttock.
//     The rear leg below the knee no longer moves; the stretch is the pelvis tuck (r6's tilt 8 -> -6 deg and translation, unchanged).
//   - knee anchor lifted 0.7 -> 2.3 mm over 'open' (the steeper shin otherwise rolled the kneecap surface 0.5-2.1 mm into the floor).
//   - left hand: V5 native grasp v5.grip (left, no dumbbell, r 0.036 m, thumb wrap thumbXs -0.06 / lift 0.006; mirrored by the runtime)
//     wrapped round the instep: grasp axis along the foot, palm on the outer edge of the shoe, fingers round the dorsum, thumb toward
//     the heel. Wrist, finger and palm-normal targets are rigid in the rear-foot frame (WF / FF / NF), so the hand rides with the foot.
//     The r6 native heel-grip finger pose (actionCorrective native-action-hand-pose-r1, bound to the r6 spec ids) is dropped: the hub
//     hand is hidden under V5.
//   - left elbow pole: world points POLE0 / POLE1 (open 0 / 1), elbow out and back.
//   - trunk: waist twist toward the held foot 10 deg at open 0, 8 deg at open 1 (r6: 6), no side bend; left scapula retracted 25 mm and
//     lowered 10 mm (shoulders.left, chest frame) with v5.scapulaShift so the V5 scapula follows the hub's.
//   - front knee: explicit knee bend point KNEE_POLE_R so the knee tracks over the second toe (r6 engine default: 40-54 mm inside the
//     foot line, now 10 mm); right foot, pelvis and right hand unchanged.
// Sandbox probe (V5 + crotchfix r2, f0/30/60/90/120/150/180/210/239): wrist ext -8.7..+7.7 deg, dev 12.7..13.0 deg; hand on the shoe
// 0.5 mm (794 hand vertices within 10 mm), deepest 3.9 mm; shoe 11.4-27.9 mm from buttock / trunk, 65.9 mm from the shin; trunk twist
// 8.0-9.9 deg, side bend <= 1.4 deg; pelvis as r6; floor min 0.0 mm; right hand 13.5-14.2 mm from the body. Numbers in the recipe
// history (catalog/production/legacy-fix-r2/recipes/h-half-kneeling-quad-stretch.json).
import source from './h-half-kneeling-quad-stretch-r3.js';
import r6 from './h-half-kneeling-quad-stretch-r6.js';
import {build,keys} from '../lib/home-anim.mjs';
import {rot} from '../lib/ss-geo.mjs';
const D=8,TH=.409739814,SH=.416772719,K0=[.087,.01435,-.04],DEG=Math.PI/180;
const add=(a,b)=>a.map((x,i)=>x+b[i]),sub=(a,b)=>a.map((x,i)=>x-b[i]),lerp=(a,b,q)=>a.map((x,i)=>x+(b[i]-x)*q);
const p=keys([[0,0],[.6,0],[2.2,.85],[3.8,1],[5.6,.85],[7.2,0]],D);
const tilt=t=>8-14*p(t);
// knee anchor lifted 0.7 -> 2.3 mm (open 0 -> 1): the steeper shin rolls the kneecap surface 0.5-2.1 mm into the floor otherwise
const LIFT0=.0007,LIFT1=.0023,Kt=t=>[K0[0],K0[1]+LIFT0+(LIFT1-LIFT0)*p(t),K0[2]];
const pelvis=t=>{                                   // r6, with the lifted knee anchor
 const K=Kt(t),z=.015+.020*p(t),x=.081543;
 const hip=[x,K[1]+Math.sqrt(TH*TH-(x-K[0])**2-(z-K[2])**2),z];
 const localHip=rot([.081543,-.0475906,-.0045312],[1,0,0],tilt(t));
 return sub(hip,localHip);
};
// rear shin and foot
const PHI0=18,PHI1=18,TH0=200,TH1=200;
const phi=t=>PHI0+(PHI1-PHI0)*p(t),footDeg=t=>TH0+(TH1-TH0)*p(t);
const SHy=Math.sqrt(SH*SH-.003*.003);
const ankle=t=>add(Kt(t),[.003,SHy*Math.cos(phi(t)*DEG),-SHy*Math.sin(phi(t)*DEG)]);
const footRot=(v,t)=>rot(v,[1,0,0],footDeg(t));
// left hand in the rear-foot frame (foot rest frame = world rest axes): wrist offset, finger and palm-normal hints
const WF=[0.11303,-0.06440,0.09256],FF=[-0.13064,0.93173,-0.33883],NF=[-0.53571,-0.35391,-0.76666];
const POLE0=[0.42100,0.86009,-0.33656],POLE1=[0.48815,0.83054,-0.39066];
const GRIP_R=0.036;
const SHL=[0.00000,-0.01000,-0.02500];                                // left scapula shift, chest frame (back / down)
const KNEE_POLE_R=[-0.13,1.25,1.0];               // front knee bend point: knee over the second toe (r6: engine default, knee 40-54 mm inside the foot line)
const TW0=4,TW1=2,LE0=0,LE1=0;
const B=source.pose.base;
const P=build(D,{...B,pelvis,
 hips:{...B.hips,rot:[[[1,0,0],tilt]]},
 chest:{waist:[[[1,0,0],t=>2+2*p(t)],[[0,1,0],t=>6+TW0+(TW1-TW0)*p(t)],...(LE0||LE1?[[[0,0,1],t=>-(LE0+(LE1-LE0)*p(t))]]:[])]},
 feet:{right:{...B.feet.right,pole:KNEE_POLE_R},left:{...B.feet.left,pole:[.087,-1.03445,.05],ankle,rot:[[[1,0,0],footDeg]]}},
 hands:{right:{...B.hands.right,touch:{...B.hands.right.touch,clear:+((B.hands.right.touch.clear??0.002)+0.033).toFixed(4)}},
  left:{...B.hands.left,pole:t=>lerp(POLE0,POLE1,p(t)),wrist:t=>add(ankle(t),footRot(WF,t)),finger:t=>footRot(FF,t),normal:t=>footRot(NF,t)}},
 shoulders:{left:SHL},
 constraints:[],solve:{vars:[],reg:{}}
},{open:p});
const s={...r6,id:'h-half-kneeling-quad-stretch-lfx1',revisionOf:'h-half-kneeling-quad-stretch-r6-sc1',timeline:{duration:D,tracks:P.tracks},pose:{base:P.base,deltas:P.deltas}};
delete s.actionCorrective;
s.v5={...(s.v5||{}),scapulaShift:true,grip:{side:'left',dumbbell:false,r:GRIP_R,cx:-0.075,cy:+(-0.026-GRIP_R).toFixed(4),xs:-0.085,thumbXs:-0.06,thumbLift:0.006}};
export default s;
