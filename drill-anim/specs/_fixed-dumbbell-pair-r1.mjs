import {build,REST,UA,FA,DEG,sg} from './_home-armfix-r1.mjs';
import {add,sub,mul,nrm,cross,dot} from './_fb3h-body.mjs';

const mix=(a,b,t)=>add(mul(a,Math.cos(t)),mul(b,Math.sin(t)));
const frame=(a,n)=>{
  a=nrm(a);
  const b=nrm(sub(n,mul(a,dot(n,a))));
  return [a,b,cross(a,b)];
};

// The handle in the fixed fist is oblique to the hand bone. Align its
// shaft and palm together instead of using the hand's local Z as the bar.
function grip(g,F,palm,tilt){
  const from=frame([g*.33021816,.01961983,.94370071],[0,-1,0]);
  const shaft=nrm(cross(palm,mul(F,g)));
  const to=frame(mix(shaft,F,tilt*DEG),palm);
  const map=v=>[0,1,2].map(i=>to.reduce((n,c,k)=>n+c[i]*dot(from[k],v),0));
  return {finger:map([g*.98253144,.05483374,.17783482]),
    normal:map([g*.06068526,-.99777448,-.02762938])};
}

export function fixedDumbbellPair(source,id,action){
  if(!['alternate','hammer','front','lateral','kick'].includes(action))throw Error(action);
  const s=structuredClone(source),pose=s.pose.base;
  const {tracks:keys,duration}=s.timeline;
  const kick=action==='kick',alt=action==='alternate';
  const work=kick?'extension':action==='hammer'||alt?'curl':'raise';
  const at=(key,t)=>keys[key][Math.round(t*30)%keys[key].length][1];
  const pulse=Object.fromEntries((alt?['curlR','curlL','curl']:[work]).map(key=>[key,t=>at(key,t)]));
  // All five legacy poses have a constant standing-height correction.
  const height=at('kn1y',0);
  if(keys.kn1y.some(([,v])=>v!==height))throw Error('Expected a fixed pelvis height');
  pose.pelvis[1]+=height;
  for(const side of ['left','right']){
    const g=sg(side),S=REST.shoulder(side);
    const arm=t=>{
      const u=at(alt?(g===1?'curlL':'curlR'):work,t);
      const front=[0,0,1];
      let upper,F,palm,roll;
      // Use the source timing with upper-arm and forearm directions of
      // fixed length so a grip offset cannot pull a wrist out of reach.
      if(action==='front'){
        const a=(18+66*u)*DEG;
        const down=[0,-1,0];
        upper=mix(down,front,a);
        F=mix(down,front,a+12*DEG);
        palm=mix(down,front,a-78*DEG);
        roll=84;
      }else if(action==='lateral'){
        const a=(14+75*u)*DEG;
        const side=[g,0,0],down=[0,-1,0];
        upper=mix(mix(down,side,a),front,9*DEG);
        F=mix(mix(down,side,a),front,22*DEG);
        palm=mix(mul(side,-1),down,a+5*u*DEG);
        roll=-5;
      }else{
        const angle=(kick?17:12)*DEG;
        const down=[g*Math.sin(angle),-Math.cos(angle),0];
        const inward=[-g*Math.cos(angle),-Math.sin(angle),0];
        const a=(kick?-12:3)*DEG;
        const bend=(kick?95-87*u:8+(alt?113:108)*u)*DEG;
        upper=mix(down,front,a);
        F=mix(down,front,a+bend);
        const sup=alt?90*u*DEG:0;
        palm=mix(inward,mix(down,front,a+bend+Math.PI/2),sup);
        roll=alt?-5-84*u:-5;
      }
      const elbow=add(S,mul(upper,UA));
      const wrist=add(elbow,mul(F,FA));
      const poleUp=sub(mul(elbow,3),add(S,wrist));
      return {wrist,poleUp,...grip(g,F,palm,alt?9-5*u:9),elbowTwist:g*roll};
    };
    const h=pose.hands[side]={mode:'free',frame:'chest',relax:0};
    for(const key of ['wrist','finger','normal','poleUp','elbowTwist'])h[key]=t=>arm(t)[key];
  }
  const {base,deltas,tracks}=build(duration,pose,pulse);
  return {...s,id,revisionOf:source.id,pose:{base,deltas},timeline:{duration,tracks},
    alignBendPlanes:true,breath:0,fps:30};
}
