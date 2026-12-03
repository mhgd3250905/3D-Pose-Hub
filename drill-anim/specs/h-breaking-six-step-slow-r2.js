import {Euler, Matrix4, Quaternion, Vector3} from 'three';
import {build, DEG, REST} from './_home-armfix-r1.mjs';

export const duration = 10;
export const beatFrames = [45,90,135,180,225,270];
// Contact and body curves are authored on the 30 fps frame grid.
const sides = ['left','right'];
const V = coordinates => new Vector3(...coordinates);
const cos = t => (1-Math.cos(Math.PI*Math.max(0,Math.min(1,t))))/2;
const blend = (t,lo,hi) => cos((t-lo)/(hi-lo));
const orientation = (up,front) => {
  const y=V(up).normalize(), z=V(front);
  z.addScaledVector(y,-z.dot(y)).normalize();
  return new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(y.clone().cross(z).normalize(),y,z));
};
const front = {p:[0,.435,-.158], up:[0,.142,.990], face:[0,-1,0]};
const cross = {p:[-.075,.351,-.166],up:[-.22,.20,.956],face:[.23,-.96,.10]};
const hook = {p:[.047,.265,.039],up:[-.255,.414,.874],face:[.32,-.90,.16]};
const crouch = {p:[-0.043,0.365,0.01],up:[-.03,.476,.879],face:[.01,-.49,.87]};
const swap = {p:[.006,.191,.012],up:[.0,.53,.848],face:[.0,-.84,.54]};
const under = {p:[-.179,.346,-.123],up:[.46,.18,.87],face:[-.21,-.95,.12]};
const mirrored = pose => ({p:[-pose.p[0],...pose.p.slice(1)],up:[-pose.up[0],...pose.up.slice(1)],face:[-pose.face[0],...pose.face.slice(1)]});
const brace = {...front,p:[-.081,.420,-.217]};
const load = {...cross,p:[.014,.292,-.085]};
const open = {...hook,p:[-.048,.219,.122],up:[-.18,.50,.85],face:[.095,-.65,.69]};
const through = {p:[-.067,.398,-.13],up:[-.204,-.102,.973],face:[.10,-.99,.03]};
const transfer = {p:[0.025, 0.384, 0.048],up:[.19,-.194,.962],face:[-.10,-.987,-.076]};
const turnDown = {p:[-.119,.255,-.074],up:[.30,.185,.936],face:[-.14,-.97,.16]};
// Preserve the six postures while timing torso rotation separately from weight transfer.
const body = [
  [0,front],[7,brace],[28,{...cross,p:[-.080,.418,-.180]}],[38,cross],[45,cross],[55,load],[68,{...hook,p:[-.056,.356,.054]}],[90,hook],[93,hook],[102,open],[117,through],[124,through],[135,crouch],[139,crouch],
  [147,swap],[153,transfer],[166,transfer],[180,mirrored(hook)],[182,mirrored(hook)],[199,turnDown],[212,{...under,p:[-0.02,0.395,-0.094]}],[225,under],
  [232,under],[249,{...front,p:[-.135,.413,-.385]}],[270,front],[300,front],
].map(([frame,k])=>[frame,V(k.p)]);
const turn = [
  [0,front],[8,front],[45,cross],[55,cross],[68,hook],[90,hook],[93,hook],[111,through],[122,through],[135,crouch],[137,crouch],
  [147,swap],[153,transfer],[170,transfer],[180,mirrored(hook)],[181,mirrored(hook)],[198,turnDown],[213,under],
  [232,under],[270,front],[300,front],
].map(([frame,k])=>[frame,orientation(k.up,k.face)]);
const backL = [.198,-.985,3,66], backR = [-.198,-.985,-3,66];
const crossR = [.790,-.301,86,-43,14], crossL = [-.790,-.301,-86,-43,-14];
const centerL = [.247,.325,35,3], centerR = [-.247,.325,-35,3];
// Each arc changes one footprint. The other shoe's pose stays constant.
const flight = {
  right: [[10,45,backR,crossR,[-.08,.024],.113],[101,135,crossR,centerR,[.025,.506],.101],
    [203,225,centerR,backR,[.213,.014],.086]],
  left: [[55,79,backL,centerL,[.215,.009],.082],[153,180,centerL,crossL,[-.022,-.060],.059],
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
    const passPitch=a===153 ? 24*arc-30*blend(time,153,162)*(1-blend(time,167,180)) : 0;
    const v=1-u;
    const lastReach=a===101 ? blend(time,123,127)*(1-blend(time,129,134)) : 0;
    const cubic=(a,b,c,d)=>v**3*a+3*v**2*u*b+3*v*u*u*c+u**3*d;
    const at=a===101 ? [cubic(from[0],.42,-.59,to[0]),cubic(from[1],-.30,-.39,to[1])+.044*lastReach]
      : a===153 ? [cubic(from[0],.25,-.73,to[0]),cubic(from[1],-.23,-.56,to[1])]
      : a===10 ? [cubic(from[0],-.12,.57,to[0]),cubic(from[1],-.61,-.16,to[1])]
      : a===55 ? [cubic(from[0],.78,.82,to[0]),cubic(from[1],-.52,.40,to[1])]
      : a===203 ? [cubic(from[0],-.64,-.38,to[0])+0.28*blend(time,208,212)*(1-blend(time,214,220)),cubic(from[1],-.12,-.80,to[1])]
      : a===232 ? [cubic(from[0],-1.09,-.40,to[0]),cubic(from[1],-1.04,-1.59,to[1])]
      : [from[0]+(to[0]-from[0])*u+curve[0]*arc,from[1]+(to[1]-from[1])*u+curve[1]*arc];
    return {at,
      heading:from[2]+(to[2]-from[2])*u-(a===153?78*arc:0),pitch:from[3]+(to[3]-from[3])*u+returnPitch+passPitch,roll:(from[4]??0)+((to[4]??0)-(from[4]??0))*u,lift:(a===101?.080:a===10?.046:a===55?.066:a===203?.065:lift)*arc+(a===203?0.036*blend(time,208,212)*(1-blend(time,214,219)):0)};
  }
  // Let the support shoe rotate about the ball during the final return, then reset its reference mark.
  const plantedPivot=side==='right' ? blend(time,229,241)*(1-blend(time,254,269)) : 0;
  const heading=landing[2];
  const pitch=landing[3];
  const roll=(landing[4]??0)+28*plantedPivot;
  const shoeQ=(y,x,z)=>new Quaternion().setFromAxisAngle(V([0,1,0]),y*DEG)
    .multiply(new Quaternion().setFromAxisAngle(V([1,0,0]),x*DEG))
    .multiply(new Quaternion().setFromAxisAngle(V([0,0,1]),z*DEG));
  const toe=V([0,-.075,.217]);
  const shift=toe.clone().applyQuaternion(shoeQ(landing[2],landing[3],landing[4]??0)).sub(toe.applyQuaternion(shoeQ(heading,pitch,roll)));
  return {at:[landing[0]+shift.x,landing[1]+shift.z],heading,pitch,roll,lift:0};
};
// The right palm stays grounded. Lift the left hand only while it passes the shoe or returns.
const hover=(f,start,top,land)=>blend(f,start,top)*(1-blend(f,top,land));
const handUp = (f,side) => side==='left'
  ? Math.max(hover(f,45,49,55),hover(f,78,92,103),hover(f,193,198,203))
  : 0;
const palm = (side,frame) => {
  if(side==='right')return [-.227,.0286,.120];
  const settle=blend(frame,91,103);
  const back=1-blend(frame,193,203);
  const sweep=blend(frame,85,92)*(1-settle);
  const beyondShoe=blend(frame,86,94)*(1-blend(frame,100,106));
  const inward=blend(frame,78,83)*(1-settle);
  return [.227+.239*settle*back-.170*inward,.0286,.120+.420*sweep+.385*settle*back+.063*beyondShoe];
};
const reachHand = (side,w,frame) => {
  const extra=side==='left' ? .009*blend(frame,84,89)*(1-blend(frame,99,105)) : 0;
  return V(palm(side,frame)).add(new Vector3(.009*w,(.078+extra)*w,-.035*w));
};
const handBasis = (finger,normal) => orientation(finger,normal);
const forward = side => new Vector3(side==='left'?.94:-.94,0,-.47).normalize();
const neutralHips = orientation([0,.922,.388],[0,-.388,.922]);
let precedingRightShoe = null;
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
  const openKnee=blend(frame,112,131)*(1-blend(frame,141,155));
  const qHip=q.clone().slerp(neutralHips,.86*openKnee);
  const firstThread=blend(frame,12,22)*(1-blend(frame,39,47));
  const nextThread=blend(frame,53,62)*(1-blend(frame,71,81));
  const fifthThread=blend(frame,202,209)*(1-blend(frame,217,224));
  // The shoulders follow the pelvis as the returning leg threads back, limiting waist twist.
  const returnThread=blend(frame,228,236)*(1-blend(frame,246,255));
  const localUp = new Vector3(0,1,0);
  qHip.multiply(new Quaternion().setFromAxisAngle(localUp,(65*firstThread+65*nextThread-60*fifthThread+110*returnThread)*DEG));
  q.multiply(new Quaternion().setFromAxisAngle(localUp,50*returnThread*DEG));
  q.multiply(new Quaternion().setFromAxisAngle(new Vector3(1,0,0),28*returnThread*DEG));
  // Share the fifth-step rotation with the chest as the free leg passes the support thigh.
  const fifthTransfer=blend(frame,208,212)*(1-blend(frame,212,216));
  qHip.multiply(new Quaternion().setFromAxisAngle(localUp,-41.3238*fifthTransfer*DEG));
  pel.addScaledVector(V([-0.02003,0.00671,-0.04129]),fifthTransfer);
  q.multiply(new Quaternion().setFromAxisAngle(localUp,-42*fifthTransfer*DEG));
  q.multiply(new Quaternion().setFromAxisAngle(new Vector3(1,0,0),19*fifthTransfer*DEG));
  const shoulder = Object.fromEntries(sides.map(side=>[side,V(REST.shoulder(side)).sub(V(REST.pelvis)).applyQuaternion(q)]));
  const hip = Object.fromEntries(sides.map(side=>[side,V(REST.hip(side)).sub(V(REST.pelvis)).applyQuaternion(qHip)]));
  const handWeights = Object.fromEntries(sides.map(side=>[side,handUp(frame,side)]));
  const feet=Object.fromEntries(sides.map(side=>[side,limbAt(frame,side)]));
  // The small left forefoot pivot lets the loaded knee follow the toes in the crouch.
  const crouchRoll=-16*blend(frame,126,134)*(1-blend(frame,139,151));
  const shoe=feet.left;
  const basis=new Quaternion().setFromAxisAngle(new Vector3(0,1,0),shoe.heading*DEG).multiply(new Quaternion().setFromAxisAngle(new Vector3(1,0,0),shoe.pitch*DEG));
  const toeMark=new Vector3(0,-.075,.217);
  const pivot=toeMark.clone().applyQuaternion(basis).sub(toeMark.clone().applyQuaternion(basis.clone().multiply(new Quaternion().setFromAxisAngle(new Vector3(0,0,1),crouchRoll*DEG))));
  shoe.at[0]+=pivot.x;shoe.at[1]+=pivot.z;shoe.roll+=crouchRoll;
  const ankle = Object.fromEntries(sides.map(side=>{
    const foot=feet[side], a=foot.pitch*DEG;
    return [side,new Vector3(foot.at[0],.083*Math.cos(a)+(a>=0?.225:-.081)*Math.sin(a)+foot.lift,foot.at[1])];
  }));
  // Keep the requested torso within reach of the active contact points.
  for(let k=0;k<9;k++){
    for(const side of sides){
      const target=reachHand(side,handWeights[side],frame);
      const reachDelta=target.sub(shoulder[side].clone().add(pel));
      const distance=reachDelta.length(), arm=.474;
      if(distance>arm){
        const correction=reachDelta.clone().multiplyScalar((distance-arm)/distance);
        if(pel.y+correction.y<.165){
          const deltaY=.165-pel.y;
          const planar=Math.hypot(reachDelta.x,reachDelta.z);
          const maxPlanar=Math.sqrt(Math.max(0,arm*arm-(reachDelta.y-deltaY)**2));
          const steer=Math.max(0,planar-maxPlanar)/Math.max(planar,.0001);
          correction.set(steer*reachDelta.x,deltaY,steer*reachDelta.z);
        }
        pel.addScaledVector(correction,.68);
      }
      const offset=ankle[side].clone().sub(hip[side].clone().add(pel)), reach=offset.length();
      if(reach>.809){
        pel.addScaledVector(offset,(reach-.809)/reach);
        pel.y=Math.max(.165,pel.y);
      }
    }
  }
  const hands = {};
  for(const side of sides){
    const sign=side==='left'?1:-1, w=handWeights[side], sh=shoulder[side].clone().add(pel);
    const wrist=reachHand(side,w,frame);
    const handReach=wrist.clone().sub(sh);
    if(w>0&&handReach.length()>.475)wrist.copy(sh).addScaledVector(handReach.normalize(),.475);
    const plantedFinger=forward(side);
    const aerialLeft=side==='left'?blend(frame,89,93)*(1-blend(frame,97,102)):0;
    const travelFinger=plantedFinger.clone()
      .applyAxisAngle(new Vector3(0,1,0),-34*aerialLeft*DEG)
      .add(new Vector3(0,-.38*aerialLeft,0)).normalize();
    const groundQ=handBasis(travelFinger.toArray(),[0,-1,0]);
    const handQ=groundQ;
    const elbowBack=plantedFinger.clone().multiplyScalar(-.50).add(new Vector3(sign*.28,.12,-.015));
    const clearArm=side==='right'?blend(frame,140,149)*(1-blend(frame,172,184)):0;
    const leftClear=side==='left'?blend(frame,80,88)*(1-blend(frame,93,101)):0;
    const elbowOut=elbowBack.add(new Vector3(sign*.29*w-.10*clearArm+.63*leftClear,.13*w+.12*clearArm,-.14*w-.055*clearArm));
    const elbow=continuousPole(sh.clone().lerp(wrist,.48).add(elbowOut),sh,wrist,priorElbow[side],7.5);
    priorElbow[side]=elbow.direction;
    hands[side]={wrist:wrist.toArray(), finger:new Vector3(0,1,0).applyQuaternion(handQ).toArray(),
      normal:new Vector3(0,0,1).applyQuaternion(handQ).toArray(), pole:elbow.point};
    const ph=hip[side].clone().add(pel), fa=ankle[side], move=feet[side];
    const heading=move.heading*DEG, pitch=move.pitch*DEG;
    const tibia=new Vector3(Math.sin(heading)*Math.sin(pitch),Math.cos(pitch),Math.cos(heading)*Math.sin(pitch));
    const footForward=new Vector3(Math.sin(heading)*Math.cos(pitch),-Math.sin(pitch),Math.cos(heading)*Math.cos(pitch));
    const flightLift=Math.min(1,move.lift/.032);
    const regular=fa.clone().addScaledVector(tibia,.39).addScaledVector(footForward,.155)
      .add(new Vector3(sign*.075, .41*flightLift, .04));
    const open=new Vector3(sign*.62,.317,.070);
    const target=regular.lerp(open,.94*openKnee*(1-Math.min(1,move.lift/.18)));
    if(side==='left'&&frame>235&&frame<270){
      const back=midJoint(ph,fa,.40974,.41677,new Vector3(.640,.390,-.41));
      target.lerp(back,blend(frame,232,247)*.94*(1-blend(frame,262,269)));
    }
    const opening=blend(frame,136,151)*(1-blend(frame,172,183));
    const tuck=blend(frame,100,113)*(1-blend(frame,129,135));
    const clearanceAim=side==='left'
      ? new Vector3(-.44,.249,-.455)
      : new Vector3(-.62,.358,-.071);
    target.lerp(clearanceAim,.86*opening);
    if(side==='right')target.lerp(new Vector3(-.64,.29,-.37),.95*tuck);
    target.lerp(new Vector3(sign*0.43,0.27,0.44),.97*blend(frame,125,134)*(1-blend(frame,140,151)));
    if(side==='left')target.lerp(new Vector3(.52,.26,.25),.95*blend(frame,137,146)*(1-blend(frame,154,164)));
    if(side==='left')target.lerp(new Vector3(.468,.194,-.405),.97*blend(frame,152,159)*(1-blend(frame,165,176)));
    if(side==='right')target.lerp(new Vector3(-.39,.298,.49),.97*blend(frame,145,154)*(1-blend(frame,172,183)));
    if(side==='right')target.lerp(new Vector3(-.42,.14,-.51),.96*blend(frame,13,20)*(1-blend(frame,34,42)));
    if(side==='left')target.lerp(new Vector3(.420,.290,-.37),.83*blend(frame,33,37)*(1-blend(frame,42,50)));
    if(side==='left')target.lerp(new Vector3(.44,.25,-.46),.94*blend(frame,55,64)*(1-blend(frame,73,80)));
    if(side==='right')target.lerp(new Vector3(-.17,.305,-.55),.96*blend(frame,54,61)*(1-blend(frame,72,83)));
    if(side==='right')target.lerp(new Vector3(.060,.324,-.35),.90*blend(frame,211,215)*(1-blend(frame,218,224)));
    const pole=continuousPole(moveKneeAboveFloor(target,ph,fa),ph,fa,priorKnee[side],side==='left'&&frame>=136&&frame<=180?16:11);
    const floorSafe=frame<=135?V(pole.point):moveKneeAboveFloor(V(pole.point),ph,fa);
    const axis=fa.clone().sub(ph).normalize();
    const bend=floorSafe.clone().sub(ph);
    priorKnee[side]=bend.addScaledVector(axis,-bend.dot(axis)).normalize();
    feet[side].pole=floorSafe.toArray();
    if (side==='left' && frame>55 && frame<79) {
      // Clear the right shin on the way to the second footprint, without altering the landing.
      move.lift+=.075*blend(frame,60,65)*(1-blend(frame,66,71));
    }
    if(move.lift>0){
      const shin=midJoint(ph,fa,.40974,.41677,V(feet[side].pole)).sub(fa).normalize();
      if(side==='left'&&frame>232){
        // Turn the returning foot with the shin while lifted, then settle on the original toe mark.
        const targetHeading=Math.atan2(shin.x,shin.z)/DEG;
        const turning=Math.min(84,Math.max(-84,targetHeading-move.heading));
        move.heading+=turning*.87*blend(move.lift,.012,.098);
      }
      const oriented=new Quaternion().setFromAxisAngle(new Vector3(0,1,0),move.heading*DEG)
        .multiply(new Quaternion().setFromAxisAngle(new Vector3(1,0,0),pitch))
        .multiply(new Quaternion().setFromAxisAngle(new Vector3(0,0,1),move.roll*DEG));
      const worldShin=shin.clone();
      shin.applyQuaternion(oriented.invert());
      const lat=Math.atan2(shin.x,shin.y)/DEG;
      const adjust=-Math.sign(lat)*Math.min(21,Math.max(0,Math.abs(lat)-19));
      move.roll+=adjust*blend(move.lift,0,.060);
      if(side==='right'&&frame>10&&frame<45){
        // Match the shoe to the shin through the first sweep. Taper to the original touchdown orientation.
        const baseShoe=new Quaternion().setFromEuler(new Euler(move.pitch*DEG,move.heading*DEG,move.roll*DEG,'YXZ'));
        const soleUp=new Vector3(0,1,0).applyQuaternion(baseShoe);
        const alignment=new Quaternion().setFromUnitVectors(soleUp,worldShin);
        const blendAlign=0.82*blend(frame,10,18)*(1-blend(frame,35,45));
        const adjusted=new Quaternion().slerp(alignment,blendAlign).multiply(baseShoe);
        const limited=precedingRightShoe ? precedingRightShoe.clone().rotateTowards(adjusted,14*DEG) : adjusted;
        precedingRightShoe=limited;
        const ankleAngles=new Euler().setFromQuaternion(limited,'YXZ');
        move.heading=ankleAngles.y/DEG;
        move.pitch=ankleAngles.x/DEG;
        move.roll=ankleAngles.z/DEG;
      }
    }
  }
  const [up,front]=basisAxes(qHip), chest=axisAngle(q.clone().multiply(qHip.clone().invert()));
  rows.push({pel:pel.toArray(),up,front,chest,chestFace:new Vector3(0,0,1).applyQuaternion(q).toArray(),hands,feet});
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
  camera:{dir:[.70,.71,1],fit:['head','pelvis','leftKnee','rightKnee','leftToe','rightToe','leftPalm','rightPalm'],
    pad:.16,k:1,drift:0,at:4.5,fitTimeline:true},
  frame:{mode:'fit',width:850,height:830,cx:512,cy:520},
  stillAt:4.5,
  keyFrames:[0,24,45,65,76,85,90,94,105,118,121,127,135,144,146,151,158,166,180,198,203,211,212,213,225,231,245,250,258,270,300].map(frame=>frame/30),
  props:[],
  qa:{pins:[{c:'handL',when:'params.leftPalmOff<0.0001'},{c:'handR',when:'params.rightPalmOff<0.0001'}],allowContact:[]},
};
export {handUp,limbAt,rows};
