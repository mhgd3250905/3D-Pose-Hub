// Sumo squat: guide the knees independently of the forward lean, rotate
// the thighs and shins with the bend, and roll the arms along the side sweep.
import original from './h-sumo-squat-overhead-reach.js';
import { REST, TH, SH, add, sub, mul, nrm, dot, cross, rotV } from './_fb4a-body.mjs';

const s = structuredClone(original);
s.id = 'h-sumo-squat-overhead-reach-r2';
const { base, deltas } = s.pose;
const T = s.timeline.tracks;
const deg = Math.PI / 180;
const X = [1,0,0], down = [0,-1,0];
const project = (v,u) => nrm(sub(v,mul(u,dot(u,v))));
const turn = (v,from,to) => rotV(v,nrm(cross(from,to)),Math.acos(Math.min(1,dot(from,to)))/deg);
const roll = (v,target,u) => {
  const a = project(v,u), b = project(target,u);
  return Math.atan2(dot(cross(a,b),u),dot(a,b))/deg;
};
const spread = .31; // 62 cm, about 1.65 times the distance between shoulders.
const ankle = [spread,.084,0];
for(const [side,sign] of [['left',1],['right',-1]]){
  const foot = base.feet[side];
  delete foot.poleLow;
  Object.assign(foot,{at:[sign*spread,0],heading:sign*28,pole:[0,.45,1],thighTwist:0,kneeTwist:0});
  Object.assign(base.hands[side],{upperArmTwist:0,elbowTwist:0});
  for(const [key,part] of [['pole','feet'],['thighTwist','feet'],['kneeTwist','feet'],['upperArmTwist','hands'],['elbowTwist','hands']]){
    const track = side+key;
    deltas[track] = {[part]:{[side]:{[key]:key==='pole'?[1]:1}}};
    T[track] = [];
  }
}
for(const [i,[t,d,ease]] of T.squat.entries()){
  const lean = T.k3[i][1];
  // Recompute hip height to keep the same knee angles with the new stance.
  const offset = rotV(sub(REST.hip('left'),REST.pelvis),X,lean);
  const z = T.k2[i][1]+offset[2];
  const length2 = TH**2+SH**2-2*TH*SH*Math.cos((174.5-84.5*d)*deg);
  const hip = [offset[0],ankle[1]+Math.sqrt(length2-(spread-offset[0])**2-z*z),z];
  T.k1[i][1] = hip[1]-offset[1];
  const pole = [.765+.295*d,.45,1];
  const axis = nrm(sub(ankle,hip)), along = (TH**2-SH**2+length2)/(2*Math.sqrt(length2));
  const knee = add(add(hip,mul(axis,along)),mul(project(sub(pole,hip),axis),Math.sqrt(TH**2-along**2)));
  const a = nrm(sub(knee,hip)), b = nrm(sub(ankle,knee)), normal = nrm(cross(a,b));
  const align = (rest,v) => roll(turn(X,rotV(nrm(rest),X,lean),v),normal,v);
  const thigh = align([.001,-1,.003],a), shin = align([.0021,-.9981,-.0616],b);
  for(const [side,sign,first] of [['left',1,5],['right',-1,17]]){
    // Follow the authored wrist path. Rotate around the forearm only once
    // on the way to the top, without the old snap near the bottom.
    const lift = 1-d;
    const theta = (24+148*lift)*deg;
    const arm = nrm([sign*Math.sin(theta),-Math.cos(theta),.08*Math.sin(theta)]);
    const pit = [-sign*.55*lift,.55*Math.sin(Math.PI*lift),.85];
    const u = nrm(add(arm,mul(project(pit,arm),Math.tan(5*deg))));
    const lower = -sign*136*lift, upper = -sign*113*lift;
    const neutral = turn(down,nrm([sign*.9961,-.054,.0702]),u);
    const palm = rotV(project(neutral,u),u,-sign*(10+162*lift));
    const xAxis = mul(u,sign), yAxis = mul(palm,-1);
    const transform = ([x,y,z]) => add(add(mul(xAxis,x),mul(yAxis,y)),mul(cross(xAxis,yAxis),z));
    const pair = [transform([sign*.98253144,.05483374,.17783482]),transform([sign*.06068526,-.99777448,-.02762938])];
    pair.flat().forEach((v,k)=>{T['k'+(first+3+k)][i][1]=v;});
    for(const [name,value] of Object.entries({pole:sign*pole[0],thighTwist:sign*thigh,kneeTwist:sign*shin,upperArmTwist:upper,elbowTwist:lower}))
      T[side+name].push([t,value,ease]);
  }
}
export default s;
