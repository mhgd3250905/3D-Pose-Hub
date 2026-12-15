import original from './n-leg-circles-r2-et1.js';
const s=structuredClone(original);
s.id='n-leg-circles-r3';
s.revisionOf=original.id;
s.alignBendPlanes=true;
const {hands,feet}=s.pose.base;

import {leg} from './_home-armfix-r1.mjs';
s.pose.base.pelvis[1]+=.0027;
const T=s.timeline.tracks;
for(const [side,g] of [['left',1],['right',-1]]){
 hands[side].palmAt[1]=.007;
 hands[side].elbowTwist=-9.52*g;
}
feet.left.ankle=[.0815,.092,-.055];
for(const [i,row] of T.k0.entries()){
 const u=Math.min(i,240-i)/120;
  // Smooth reversal at four seconds; each pair spans exactly two turns.
 const q=Math.min(u,1-u),r=.09;
 const phase=(q<r?q*q/(2*r):q-r/2)/(1-r);
 const a=-4*Math.PI*(u<=.5?phase:1-phase);
 const f=62+14*Math.cos(a),ab=12+14*Math.sin(a);
 const {ankle,knee}=leg('right',f,5,[[[0,1,0],-ab]]);
 for(let j=0;j<3;j++){
  T['k'+j][i][1]=ankle[j];
  T['k'+(j+5)][i][1]=knee[j];
 }
 T.k3[i][1]=-f+8;
 T.k4[i][1]=-ab;
 T.work[i][1]=.6+.4*Math.sin(Math.PI*u);
}
s.keyFrames=[.5,2.5,4.5,6.5];


s.pose.base.chest.waist[0][1]=1.05;
feet.left.ankle[2]-=.003;
export default s;
