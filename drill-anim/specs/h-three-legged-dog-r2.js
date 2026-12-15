import original from './h-three-legged-dog.js';
const s=structuredClone(original);
s.id='h-three-legged-dog-r2';
s.revisionOf=original.id;
s.alignBendPlanes=true;
const {hands,feet}=s.pose.base;
const t=s.timeline.tracks;

Object.assign(feet.left,{pitch:27,floor:.001,pole:[.4,0,.09]});
hands.left.elbowTwist=6.6;
hands.right.elbowTwist=-6.6;
feet.left.at[0]=1.2459;

// Sweep the knee guide and the ankle around the same hip, starting at the support foot height.
feet.right.rot[1][1]=27;
const hx=.652663,hy=.750322,dx=feet.left.at[0]-hx,dy=.17655-hy;
t.lift.forEach(([,u],i)=>{
 const a=95*u*Math.PI/180;
 const x=dx*Math.cos(a)-dy*Math.sin(a),y=dx*Math.sin(a)+dy*Math.cos(a);
 t.k0[i][1]=hx+x;
 t.k1[i][1]=hy+y;
 t.k3[i][1]=95*u;
 t.k4[i][1]=hx+.5*x+.55*y;
 t.k5[i][1]=hy+.5*y-.55*x;
 t.k6[i][1]=-.091;
});
export default s;
