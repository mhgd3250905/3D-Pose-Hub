import original from './h-bird-dog-crunch.js';
import {support, forefoot} from './_quad-support-r3.mjs';
import {keys, build, DEG, TH, SH, UA, FA} from './_home-armfix-r1.mjs';
import {bodyX, bisect, add, sub, mul, lerp} from './_fb4a-body.mjs';

const {base,leg,body,pitch}=support(.057);
const {duration}=original.timeline;
const motion=(a,b,c,d)=>keys([[0,0],[a,0],[b,1],[c,1],[d,0]],duration);
const side=t=>({reach:motion(t+.2,t+1.2,t+4.6,t+5.5),fold:motion(t+2.2,t+3.1,t+3.4,t+4.3)});
const first=side(0),second=side(5.5),crunch=t=>first.fold(t)+second.fold(t);
const {cos,sin,sqrt}=Math;
// Roll about the hip sockets. Counter-rotate the chest about the waist
// so the opposite shoulder stays over its support and within arm's reach.
const hips=a=>({...base.hips,rot:[[[0,0,1],a]]});
const torso=Array.from({length:duration*30},(_,i)=>{
  const u=crunch(i/30), tilt=pitch+7*u;
  const anchor=body.hip('left'), P=sub(anchor,bodyX([0,0,0],hips(tilt)).hip('left'));
  const upper=a=>bodyX(P,hips(tilt),[[[0,0,1],a]]);
  const bend=bisect(a=>upper(a).shoulder('right')[1]-.5142,-20,2,26);
  return {P,tilt,bend,shoulderX:upper(bend).shoulder('right')[0]};
});
const at=t=>torso[Math.round(30*t)%torso.length];
function hand(name,sign,{reach,fold}){
  function arm(t){
    const u=reach(t),v=fold(t),a=92*DEG*u;
    const w=[.48445*sin(a),.5142-.48445*cos(a)+.0026*sin(2*a),sign*.175];
    const pole=[-.41*cos(a),.5142-.41*sin(a),sign*.28];
    if(!v)return {w,pole};
    // Keep the actual garment and elbow surfaces tangent at full flexion.
    const dz=-.0052-.1125*v, lateral=-.0077+.0287*v;
    const d=sqrt(UA*UA-dz*dz),h=sqrt(FA*FA-lateral*lateral);
    const alpha=(.4-113.2*v)*DEG,beta=(3.75-8.75*v)*DEG;
    const elbow=[at(t).shoulderX+d*cos(alpha),.5142+d*sin(alpha),sign*(.187907+dz)];
    const target=add(elbow,[h*cos(beta),h*sin(beta),sign*lateral]);
    const direction=sub(elbow,lerp([at(t).shoulderX,.5142,.187907*sign],target,UA/(UA+FA)));
    return {w:target,pole:add(elbow,mul(direction,2))};
  }
  return {...base.hands[name],wrist:t=>arm(t).w,pole:t=>arm(t).pole,
    finger:t=>[1,-.08*fold(t),sign*(-.12+.12*reach(t)+.08*fold(t))],
    normal:t=>[0,-1,sign*(.48*reach(t)**2-.04*fold(t))]};
}
// Let the folded knee pass slightly outside the hip to clear the floor.
// Rotate the shoe and knee plane together as the shin folds underneath.
function foot(name,sign,{reach,fold}){
  const rest=leg(name), hip=body.hip(name);
  const start=Math.asin((rest.ankle[1]-rest.pole[1])/SH);
  function legAt(t){
    const u=reach(t),v=fold(t);
    const thigh=(-90+86.5*u-151*v)*DEG;
    const shin=start*(1-u)+DEG*(-.5*u+12*sin(Math.PI*u)-10*v+39*sin(Math.PI*v));
    const sweep=-sign*.21*sin(Math.PI*v);
    const limb=(length,a)=>{
      const y=length*sin(a);
      return [-length*cos(a),y*cos(sweep),y*sin(sweep)];
    };
    const k=add(hip,limb(TH,thigh));
    const ankle=add(k,limb(SH,shin));
    return {k,ankle};
  }
  const twist=t=>sign*.21/DEG*sin(Math.PI*fold(t));
  return {...rest,thighTwist:t=>twist(t)*(1-.35*fold(t)),kneeTwist:twist,pole:t=>legAt(t).k,ankle:t=>legAt(t).ankle,
    rot:[[[1,0,0],t=>-forefoot+(91+forefoot)*reach(t)+26*fold(t)],[[0,1,0],t=>90],[[1,0,0],t=>-twist(t)]]};
}
const g=build(duration,{...base,pelvis:t=>at(t).P,hips:hips(t=>at(t).tilt),
  chest:{waist:[[[0,0,1],t=>at(t).bend]]},
  hands:{right:hand('right',1,first),left:hand('left',-1,second)},
  feet:{left:foot('left',-1,first),right:foot('right',1,second)}},
  {extB:first.reach,extA:second.reach,crunch,
   toeL:t=>forefoot*(1-first.reach(t)),toeR:t=>forefoot*(1-second.reach(t))});
export default {...original,id:'h-bird-dog-crunch-r2',revisionOf:original.id,
  pose:{base:g.base,deltas:g.deltas},timeline:{duration,tracks:g.tracks},
  v6:{forefoot:{left:'toeL',right:'toeR'}},
  reviewed:false,userAccepted:false,releaseEligible:false};
