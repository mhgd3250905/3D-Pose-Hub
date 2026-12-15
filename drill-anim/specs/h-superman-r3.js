import original from './h-superman-r2.js';
const s=structuredClone(original);
s.id='h-superman-r3';
s.revisionOf=original.id;
s.alignBendPlanes=true;
s.v5={...s.v5,segmentedSpine:true,segmentedSpineAnchor:'chest'};
const {hands,feet}=s.pose.base;

s.pose.base.pelvis[1]-=.007;
const t=k=>s.timeline.tracks['k'+k];
for(let i=0;i<t(0).length;i++){
 const u=t(0)[i][1], r=Math.PI/180;
 const ph=(-20.1+26.4*u)*r, a=14*r, b=(7.16-19.51*u)*r;
 for(const [k,j,g] of [[2,26,1],[14,33,-1]]){
  const S=[.1879*g,1.3702,-.0042];
  const dir=[g*Math.sin(a)*Math.cos(ph),Math.cos(a)*Math.cos(ph),-Math.sin(ph)];
  const n=[0,Math.sin(ph),Math.cos(ph)];
  for(let d=0;d<3;d++){
   t(k+d)[i][1]=S[d]+.4841*dir[d];
   t(k+3+d)[i][1]=dir[d];
   t(k+6+d)[i][1]=n[d];
   t(k+9+d)[i][1]=S[d]+.26*dir[d]+(d===0?.19*g:0);
  }
  t(j+1)[i][1]=.915935-.8255*Math.cos(b);
  t(j+2)[i][1]=.003697+.8255*Math.sin(b);
  t(j+3)[i][1]=-80-19.51*u;
  t(j+5)[i][1]=.5;
  t(j+6)[i][1]=.6;
 }
}

hands.left.elbowTwist=-9.3;
hands.right.elbowTwist=9.3;
export default s;
