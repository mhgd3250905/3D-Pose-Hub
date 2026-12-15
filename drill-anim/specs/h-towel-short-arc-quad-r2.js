import original from './h-towel-short-arc-quad.js';
const s=structuredClone(original);
s.id='h-towel-short-arc-quad-r2';
s.revisionOf=original.id;
s.alignBendPlanes=true;
const b=s.pose.base;
for(const h of Object.values(b.hands))h.wrist[1]=.0297;
b.feet.left.floor=0;
b.feet.right.rot[0][1]=-90;
import {TH,SH} from './_home-armfix-r1.mjs';
const R=Math.PI/180,thigh=8.41,start=-14.69;
const knee=[-.04759-TH*Math.cos(thigh*R),b.pelvis[1]-.00453+TH*Math.sin(thigh*R),-.08154];
b.feet.right.pole=knee;
const {lift,k0,k1,k3}=s.timeline.tracks;
for(let i=0;i<lift.length;i++){
 const a=start+(thigh-3.5-start)*lift[i][1];
 k0[i][1]=knee[0]-SH*Math.cos(a*R);
 k1[i][1]=knee[1]+SH*Math.sin(a*R);
 k3[i][1]=-90-a;
}
s.props[1].at[0]=knee[0]+.02;
s.props[1].at[1]=.06;
export default s;
