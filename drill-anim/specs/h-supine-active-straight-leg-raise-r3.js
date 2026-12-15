import original from './h-supine-active-straight-leg-raise-r2.js';
const s=structuredClone(original);
s.id='h-supine-active-straight-leg-raise-r3';
s.revisionOf=original.id;
s.alignBendPlanes=true;
const {hands,feet}=s.pose.base;

s.pose.base.pelvis[1]+=.0042;
for(const [side,g] of [['left',1],['right',-1]]){
 Object.assign(hands[side],{finger:[-1,0,-.10*g],pole:[.17,.037,.40*g],elbowTwist:1.6*g});
}
// Rotate the whole raised leg about its hip to keep the heel on the mat at rest.
const t=s.timeline.tracks;
for(let i=0;i<t.k0.length;i++){
 const degrees=.79*(1-t.effort[i][1]);
 const r=degrees*Math.PI/180;
 for(const [X,Y] of [[t.k0,t.k1],[t.k3,t.k4]]){
  const x=X[i][1]+.04759,y=Y[i][1]-.10727;
  X[i][1]=-.04759+x*Math.cos(r)-y*Math.sin(r);
  Y[i][1]=.11147+x*Math.sin(r)+y*Math.cos(r);
 }
 t.k6[i][1]+=degrees;
}
export default s;

