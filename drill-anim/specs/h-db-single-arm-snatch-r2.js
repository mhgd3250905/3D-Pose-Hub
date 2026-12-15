import source,{probe,arm} from './h-db-single-arm-snatch.js';
import {build,UA,FA,DEG} from './_home-armfix-r1.mjs';
import {add,sub,mul,dot,nrm,cross} from './_fb3h-body.mjs';

// Right-hand snatch. Keep the existing leg drive and counterbalance.
// A continuous elbow guide carries the forearm around the high pull
// without reversing the bend plane on a nearly straight arm.
const s=structuredClone(source);
s.id='h-db-single-arm-snatch-r2';
s.revisionOf=source.id;
s.alignBendPlanes=true;
const pose=s.pose.base;
pose.pelvis=t=>probe.hipsAt(t).P;
pose.hips.rot[0][1]=t=>probe.hipsAt(t).lean;
const left=pose.hands.left;
for(const [k,v] of Object.entries({wrist:'W',finger:'finger',normal:'normal',pole:'pole'})){
  left[k]=t=>arm(t,'left')[v];
}
left.elbowTwist=t=>-26+44*Math.max(0,Math.min(1,(t%4-1.3)/.55,(3.67-t%4)/1.07));

// Frame, forearm direction, elbow guide and flexion in degrees.
const rest=[[-.16,-1,.22],[-.32,0,-1],7];
const bottom=[[.31,-1,.04],[-.38,0,-1],7];
const rack=[[.035,1,.16],[-.62,0,.84],101];
const lock=[[.02,1,0],[-1,0,.23],8];
const path=[
  [0,...rest],[9,...rest],
  [16,[-.16,-1,.62],[-.45,0,-1],8],
  [21,[.10,-1,.57],[-.45,0,-1],9],
  [28,[.36,-1,.42],[-.48,0,-1],8],
  [33,...bottom],[39,...bottom],
  [44,[.33,-1,.70],[-.82,0,-.6],16],
  [48,[.41,-.85,.58],[-1,0,-.1],69],
  [53,[.47,.03,1],[-1,-.12,.1],98],
  [59,[.18,.90,.43],[-.91,-.28,.33],81],
  [65,...lock],[77,...lock],[92,...rack],
  [99,[.08,.05,1],[-.36,-1,-.2],87],
  [111,...rest],[120,...rest]
];
function solve(t){
  const i=t*30%120,k=path.findIndex(a=>a[0]>i);
  const a=path[k-1],b=path[k];
  const width=b[0]-a[0],u=(i-a[0])/width;
  // Keep the pull continuous through intermediate keys. Flatten the
  // tangent at holds and reversals so the catch cannot overshoot.
  const blend=get=>{
    const slope=j=>{
      if(j===0||j===path.length-1)return 0;
      const l=path[j-1],m=path[j],r=path[j+1];
      const p=(get(m)-get(l))/(m[0]-l[0]),q=(get(r)-get(m))/(r[0]-m[0]);
      return p*q>0?2*p*q/(p+q):0;
    };
    return get(a)+(get(b)-get(a))*u*u*(3-2*u)+width*u*(1-u)*((1-u)*slope(k-1)-u*slope(k));
  };
  const vec=j=>nrm([0,1,2].map(c=>blend(p=>p[j][c])));
  const F=vec(1),side=vec(2),bend=blend(p=>p[3])*DEG;
  const project=n=>nrm(sub(n,mul(F,dot(n,F))));
  const D=project(side);
  const A=add(mul(F,Math.cos(bend)),mul(D,Math.sin(bend)));
  const S=probe.shoulderAt(t,'right'),E=add(S,mul(A,UA)),W=add(E,mul(F,FA));
  const palm=68*DEG;
  const n=add(mul(D,-Math.cos(palm)),mul(cross(F,D),Math.sin(palm)));
  const x=mul(F,-1),y=mul(n,-1),z=cross(x,y);
  const map=w=>add(add(mul(x,w[0]),mul(y,w[1])),mul(z,w[2]));
  return {wrist:W,pole:sub(mul(E,3),add(S,W)),
    finger:map([-.98253144,.05483374,.17783482]),normal:map([-.06068526,-.99777448,-.02762938]),elbowTwist:29};
}
for(const k of ['wrist','pole','finger','normal','elbowTwist'])pose.hands.right[k]=t=>solve(t)[k];
const {base,deltas,tracks}=build(8,pose,{drive:t=>source.timeline.tracks.drive[Math.round(t*30)%240][1]});
s.pose={base,deltas};
s.timeline.tracks=tracks;
export default s;
