import {Matrix4, Quaternion, Vector3} from 'three';
import {build, DEG, REST} from './_home-armfix-r1.mjs';

export const duration = 10;
export const beatFrames = [45,90,135,180,225,270];
// Contact and body curves are authored on the 30 fps frame grid.
const sides = ['left','right'];
const V = a => new Vector3(...a);
const cos = t => (1-Math.cos(Math.PI*Math.max(0,Math.min(1,t))))/2;
const blend = (t,lo,hi) => cos((t-lo)/(hi-lo));
const orientation = (up,front) => {
  const y=V(up).normalize(), z=V(front);
  z.addScaledVector(y,-z.dot(y)).normalize();
  return new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(y.clone().cross(z).normalize(),y,z));
};
const front = {p:[0,.435,-.158], up:[0,.142,.990], face:[0,-1,0]};
const cross = {p:[-.067,.349,-.192], up:[-.59,.45,.66], face:[.40,.87,.24]};
const hook = {p:[.055,.298,.096], up:[-.63,.47,.63], face:[.36,.88,.31]};
const crouch = {p:[-.041,.224,.168],up:[-.426,.778,.463],face:[.10,-.01,1]};
const swap = {p:[-.029,.205,.138],up:[0,.55,.83],face:[0,-.83,.55]};
const under = {p:[-.179,.346,-.123],up:[.46,.18,.87],face:[-.21,-.95,.12]};
const mirrored = pose => ({p:[-pose.p[0],...pose.p.slice(1)],up:[-pose.up[0],...pose.up.slice(1)],face:[-pose.face[0],...pose.face.slice(1)]});
const brace = {...front,p:[-.081,.420,-.217]};
const load = {...cross,p:[.014,.292,-.085]};
const open = {...hook,p:[-.042,.221,.174],up:[-.39,.690,.61],face:[.15,.21,1]};
const transfer = {...mirrored(hook),p:[-.040,.228,.164]};
const turnDown = {p:[-.122,.239,-.089],up:[.46,.21,.862],face:[-.22,-.96,.17]};
// Preserve the six postures while timing torso rotation separately from weight transfer.
const body = [
  [0,front],[7,brace],[35,cross],[45,cross],[55,load],[90,hook],[93,hook],[102,open],[135,crouch],[139,crouch],
  [147,swap],[152,swap],[166,transfer],[180,mirrored(hook)],[182,mirrored(hook)],[199,turnDown],[225,under],
  [232,under],[270,front],[300,front],
].map(([frame,k])=>[frame,V(k.p)]);
const turn = [
  [0,front],[8,front],[45,cross],[55,cross],[90,hook],[93,hook],[135,crouch],[137,crouch],
  [149,swap],[152,swap],[180,mirrored(hook)],[181,mirrored(hook)],[198,turnDown],[213,under],
  [232,under],[270,front],[300,front],
].map(([frame,k])=>[frame,orientation(k.up,k.face)]);
const backL = [.198,-.985,3,66], backR = [-.198,-.985,-3,66];
const crossR = [.790,-.301,86,-43,14], crossL = [-.790,-.301,-86,-43,-14];
const centerL = [.247,.325,35,3], centerR = [-.247,.325,-35,3];
// Each arc changes one footprint. The other shoe's pose stays constant.
const flight = {
  right: [[10,45,backR,crossR,[-.08,.024],.113],[101,135,crossR,centerR,[.025,.177],.101],
    [203,225,centerR,backR,[.213,.014],.086]],
  left: [[55,79,backL,centerL,[.215,.009],.082],[153,180,centerL,crossL,[-.022,.189],.103],
    [232,270,crossL,backL,[-.115,-.063],.111]],
};
const limbAt = (time,side) => {
  let landing = flight[side][0][2];
  for(const [a,b,from,to,curve,lift] of flight[side]){
    if(time<=a)break;
    landing=to;
    if(time>=b)continue;
    const u=blend(time,a,b), arc=Math.sin(Math.PI*u);
    const returnPitch=a===232 ? 24*blend(time,243,254)*(1-blend(time,259,270)) : 0;
    return {at:[from[0]+(to[0]-from[0])*u+curve[0]*arc,from[1]+(to[1]-from[1])*u+curve[1]*arc],
      heading:from[2]+(to[2]-from[2])*u,pitch:from[3]+(to[3]-from[3])*u+returnPitch,roll:(from[4]??0)+((to[4]??0)-(from[4]??0))*u,lift:lift*arc};
  }
  return {at:landing.slice(0,2),heading:landing[2],pitch:landing[3],roll:landing[4]??0,lift:0};
};
// The left palm is placed before the right palm lifts. Both return before the fifth foot moves.
const handUp = (f,side) => side==='left' ? blend(f,7,29)*(1-blend(f,124,147)) :
  blend(f,151,176)*(1-blend(f,175,198));
const palm = side => [side==='left'?.227:-.227,.0286,.120];
const handBasis = (finger,normal) => orientation(finger,normal);
const forward = side => new Vector3(side==='left'?.91:-.91,0,-.70).normalize();
const neutralHips = orientation([0,.922,.388],[0,-.388,.922]);
const rows = [], priorElbow = {}, priorKnee = {};
// Carry the bend plane across limb motion so a two-bone joint does not flip on a pole crossing.
const continuousPole = (preferred,start,end,previous,maxDegrees) => {
  const axis=end.clone().sub(start).normalize();
  const desired=preferred.clone().sub(start);
  desired.addScaledVector(axis,-desired.dot(axis)).normalize();
  if(desired.lengthSq()<.001)desired.copy(new Vector3(0,1,0)).addScaledVector(axis,-axis.y).normalize();
  let bend=desired;
  if(previous){
    const transported=previous.clone().addScaledVector(axis,-previous.dot(axis)).normalize();
    const angle=Math.atan2(transported.clone().cross(desired).dot(axis),transported.dot(desired));
    const cap=maxDegrees*DEG;
    bend=transported.applyAxisAngle(axis,Math.min(cap,Math.max(-cap,angle)));
  }
  return {direction:bend,point:start.clone().addScaledVector(bend,.7).toArray()};
};
const axisAngle = q => {
  const a = 2*Math.acos(Math.min(1,Math.abs(q.w)));
  const axis = new Vector3(q.x,q.y,q.z).multiplyScalar(q.w<0?-1:1).normalize();
  return [a>.00001?axis.toArray():[0,1,0], a/DEG];
};
const basisAxes = q=>[new Vector3(0,1,0).applyQuaternion(q).toArray(),new Vector3(0,0,1).applyQuaternion(q).toArray()];
const midJoint=(start,end,lengthA,lengthB,pole)=>{
  const raw=end.clone().sub(start), d=Math.min(raw.length(),lengthA+lengthB-.0001), axis=raw.normalize();
  const along=(lengthA*lengthA-lengthB*lengthB+d*d)/(2*d);
  const offset=Math.sqrt(Math.max(0,lengthA*lengthA-along*along));
  const toward=pole.clone().sub(start).addScaledVector(axis,-pole.clone().sub(start).dot(axis)).normalize();
  return start.clone().addScaledVector(axis,along).addScaledVector(toward,offset);
};
const moveKneeAboveFloor=(point,h,a)=>{
  const reach=a.clone().sub(h), d=reach.length();
  if(d<.02||d>.825)return point;
  const e=reach.multiplyScalar(1/d), t=(.40974**2-.41677**2+d*d)/(2*d);
  const mid=h.clone().addScaledVector(e,t), r=Math.sqrt(Math.max(0,.40974**2-t*t));
  const v=point.clone().sub(mid).addScaledVector(e,-point.clone().sub(mid).dot(e)).normalize();
  if(mid.y+r*v.y>.122)return point;
  const y=new Vector3(0,1,0).addScaledVector(e,-e.y).normalize();
  const tng=v.clone().addScaledVector(y,-v.dot(y)).normalize();
  const k=Math.min(.98, Math.max(-.98, (.122-mid.y)/(r*y.y)));
  return mid.clone().addScaledVector(y,k*r).addScaledVector(tng, r*Math.sqrt(1-k*k));
};
for(let frame=0;frame<=duration*30;frame++){
  const idx=Math.max(1,body.findIndex(row=>row[0]>=frame));
  const [a,from]=body[idx-1], [b,to]=body[idx];
  const turnIdx=Math.max(1,turn.findIndex(row=>row[0]>=frame));
  const [aTurn,q0]=turn[turnIdx-1], [bTurn,q1]=turn[turnIdx];
  const q=q0.clone().slerp(q1,blend(frame,aTurn,bTurn)), pel=from.clone().lerp(to,blend(frame,a,b));
  const openKnee=blend(frame,112,131)*(1-blend(frame,150,172));
  const qHip=q.clone().slerp(neutralHips,.86*openKnee);
  const shoulder = Object.fromEntries(sides.map(side=>[side,V(REST.shoulder(side)).sub(V(REST.pelvis)).applyQuaternion(q)]));
  const hip = Object.fromEntries(sides.map(side=>[side,V(REST.hip(side)).sub(V(REST.pelvis)).applyQuaternion(qHip)]));
  const handWeights = Object.fromEntries(sides.map(side=>[side,handUp(frame,side)]));
  const feet=Object.fromEntries(sides.map(side=>[side,limbAt(frame,side)]));
  const ankle = Object.fromEntries(sides.map(side=>{
    const foot=feet[side], a=foot.pitch*DEG;
    return [side,new Vector3(foot.at[0],.083*Math.cos(a)+(a>=0?.225:-.081)*Math.sin(a)+foot.lift,foot.at[1])];
  }));
  // Keep the requested torso within reach of the active contact points.
  for(let k=0;k<9;k++){
    for(const side of sides){
      const supported=1-blend(handWeights[side],0,.165);
      if(supported>0){
        const target=V(palm(side)), offset=target.sub(shoulder[side].clone().add(pel)), reach=offset.length();
        const allowed=.475+.16*(1-supported);
        if(reach>allowed){
          pel.addScaledVector(offset,.54*supported*(reach-allowed)/reach);
          pel.y=Math.max(.157,pel.y);
        }
      }
      const offset=ankle[side].clone().sub(hip[side].clone().add(pel)), reach=offset.length();
      if(reach>.809){
        pel.addScaledVector(offset,(reach-.809)/reach);
        pel.y=Math.max(.157,pel.y);
      }
    }
  }
  const hands = {};
  for(const side of sides){
    const sign=side==='left'?1:-1, w=handWeights[side], sh=shoulder[side].clone().add(pel), ground=V(palm(side));
    const freeDirection=new Vector3(sign*.70,.59,.34).normalize().applyQuaternion(q);
    const aerial=sh.clone().addScaledVector(freeDirection,.331), wrist=ground.clone().lerp(aerial,w);
    wrist.y+=.055*Math.sin(Math.PI*w);
    const handReach=wrist.clone().sub(sh);
    if(w>0&&handReach.length()>.471)wrist.copy(sh).addScaledVector(handReach.normalize(),.471);
    const plantedFinger=forward(side);
    const groundQ=handBasis(plantedFinger.toArray(),[0,-1,0]);
    const openFinger=freeDirection.clone();
    openFinger.addScaledVector(plantedFinger,.47*blend(-openFinger.dot(plantedFinger),.62,.96)).normalize();
    const flightQ=new Quaternion().setFromUnitVectors(plantedFinger,openFinger);
    const handQ=new Quaternion().slerp(flightQ,w).multiply(groundQ);
    const elbowBack=plantedFinger.clone().multiplyScalar(-.70).add(new Vector3(sign*.09,.18,0));
    const elbowFree=new Vector3(sign*.46,-.36,-.31).applyQuaternion(q);
    const elbowOut=elbowBack.lerp(elbowFree,blend(w,.19,.87));
    const elbow=continuousPole(sh.clone().lerp(wrist,.48).add(elbowOut),sh,wrist,priorElbow[side],7.5);
    priorElbow[side]=elbow.direction;
    const finger=new Vector3(0,1,0).applyQuaternion(handQ);
    const forearm=wrist.clone().sub(midJoint(sh,wrist,.25678,.22805,V(elbow.point))).normalize();
    const fingerToForearm=finger.angleTo(forearm);
    const align=blend(w,.055,.64)*blend(fingerToForearm/DEG,50,105)*.70;
    const follow=new Quaternion().setFromUnitVectors(finger,forearm);
    handQ.premultiply(new Quaternion().slerp(follow,align));
    hands[side]={wrist:wrist.toArray(), finger:new Vector3(0,1,0).applyQuaternion(handQ).toArray(),
      normal:new Vector3(0,0,1).applyQuaternion(handQ).toArray(), pole:elbow.point};
    const ph=hip[side].clone().add(pel), fa=ankle[side], move=feet[side];
    const heading=move.heading*DEG, pitch=move.pitch*DEG;
    const tibia=new Vector3(Math.sin(heading)*Math.sin(pitch),Math.cos(pitch),Math.cos(heading)*Math.sin(pitch));
    const footForward=new Vector3(Math.sin(heading)*Math.cos(pitch),-Math.sin(pitch),Math.cos(heading)*Math.cos(pitch));
    const flightLift=Math.min(1,move.lift/.032);
    const regular=fa.clone().addScaledVector(tibia,.39).addScaledVector(footForward,.155)
      .add(new Vector3(sign*.075, .41*flightLift, .04));
    const open=new Vector3(sign*.53,.496,.522);
    const target=regular.lerp(open,.94*openKnee*(1-Math.min(1,move.lift/.18)));
    if(side==='left'&&frame>235&&frame<270){
      const back=midJoint(ph,fa,.40974,.41677,new Vector3(.50,.095,-.27));
      target.lerp(back,blend(frame,237,258)*.96);
    }
    const pole=continuousPole(moveKneeAboveFloor(target,ph,fa),ph,fa,priorKnee[side],11);
    priorKnee[side]=pole.direction;
    feet[side].pole=pole.point;
    if(move.lift>0){
      const shin=midJoint(ph,fa,.40974,.41677,V(pole.point)).sub(fa).normalize();
      if(side==='left'&&frame>232){
        // Turn the returning foot with the shin while lifted, then settle on the original toe mark.
        const targetHeading=Math.atan2(shin.x,shin.z)/DEG;
        const turning=Math.min(84,Math.max(-84,targetHeading-move.heading));
        move.heading+=turning*.87*blend(move.lift,.012,.098);
      }
      const oriented=new Quaternion().setFromAxisAngle(new Vector3(0,1,0),move.heading*DEG)
        .multiply(new Quaternion().setFromAxisAngle(new Vector3(1,0,0),pitch))
        .multiply(new Quaternion().setFromAxisAngle(new Vector3(0,0,1),move.roll*DEG));
      shin.applyQuaternion(oriented.invert());
      const lat=Math.atan2(shin.x,shin.y)/DEG;
      const adjust=-Math.sign(lat)*Math.min(21,Math.max(0,Math.abs(lat)-19));
      move.roll+=adjust*blend(move.lift,0,.060);
    }
  }
  const [up,front]=basisAxes(qHip), chest=axisAngle(q.clone().multiply(qHip.clone().invert()));
  rows.push({pel:pel.toArray(),up,front,chest,hands,feet});
}
const N=duration*30;
const at=t=>rows[Math.min(N,Math.round(t*30))];
const handSpec = side => ({mode:'free',frame:'world',relax:0,
  wrist:t=>at(t).hands[side].wrist,finger:t=>at(t).hands[side].finger,
  normal:t=>at(t).hands[side].normal,pole:t=>at(t).hands[side].pole});
const footSpec = side => ({mode:'floor',at:t=>at(t).feet[side].at,
  pitch:t=>at(t).feet[side].pitch,heading:t=>at(t).feet[side].heading,roll:t=>at(t).feet[side].roll,
  lift:t=>at(t).feet[side].lift,pole:t=>at(t).feet[side].pole});
const pose=build(duration,{pelvis:t=>at(t).pel,hips:{up:t=>at(t).up,front:t=>at(t).front},
  chest:{body:[[t=>at(t).chest[0],t=>at(t).chest[1]]]},
  hands:{left:handSpec('left'),right:handSpec('right')},feet:{left:footSpec('left'),right:footSpec('right')}},
  {leftFlight:t=>limbAt(Math.round(t*30),'left').lift,rightFlight:t=>limbAt(Math.round(t*30),'right').lift,
    leftPalmOff:t=>handUp(Math.round(t*30),'left'),rightPalmOff:t=>handUp(Math.round(t*30),'right')});
export default {
  id:'h-breaking-six-step-slow',name:'Breaking 六步慢练',nameEn:'Slow Breaking Six-Step',
  modelProfile:'training-human-v2plus',fps:30,size:1080,alignClavicles:false,
  v2plus:{outfit:'compression',torso:'base',limbs:'base',hands:'base',skin:'realistic'},
  timeline:{duration,tracks:pose.tracks},pose:{base:pose.base,deltas:pose.deltas},
  v5:{scapulaShift:true},
  highlight:{groups:['abs','obliques','deltoids'],side:'both',pulseBase:.20},
  camera:{dir:[.64,.37,1],fit:['head','pelvis','leftKnee','rightKnee','leftToe','rightToe','leftPalm','rightPalm'],
    pad:.16,k:1,drift:0,at:4.5,fitTimeline:true},
  frame:{mode:'fit',width:850,height:830,cx:512,cy:520},
  stillAt:4.5,keyFrames:[0,29,45,62,76,79,90,105,118,122,135,144,147,151,164,165,180,198,203,225,247,256,258,270,300].map(frame=>frame/30), props:[],
  qa:{pins:[{c:'handL',when:'params.leftPalmOff<0.0001'},{c:'handR',when:'params.rightPalmOff<0.0001'}],allowContact:[]},
};
export {handUp,limbAt};
