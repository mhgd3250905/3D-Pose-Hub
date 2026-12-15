import original from './h-rock-to-stand.js';
const s=structuredClone(original);
s.id='h-rock-to-stand-r2';
s.revisionOf=original.id;
s.alignBendPlanes=true;
// Keep the feet planted until the seat supports the roll. Retrace the
// transition on the way up so the feet catch the weight before lift-off.
const T=s.timeline.tracks;
const smooth=v=>{const u=Math.min(1,Math.max(0,v));return u*u*(3-2*u)};
const key=(k,i)=>T['k'+k][i];
// Sampled V6 support correction, millimetres from the seated pose through
// the shoulder-blade hold. Apply to the entire body, including free feet.
const drop=[0,0,.3,.7,1.7,3.1,5.1,7.8,11.4,14.9,18.8,22.2,26,29.7,31.7,30.5,28.3,26.2,23.6,21.1,22.2,28.1,31.9,30.3,29.6,29.5];
for(let i=0;i<180;i++){
 const f=Math.min(i,180-i);
 const tuck=smooth((f-60)/12);
 for(const [sign,k,arm] of [[1,29,5],[-1,37,17]]){
  for(let j=0;j<5;j++){
   const v=key(k+j,i),start=[.145*sign,.08435,.34,8*sign,0][j];
   v[1]=start+(v[1]-start)*tuck;
  }
  const read=j=>key(arm+j,i)[1];
  const [x,y,z]=[3,4,5].map(read),[a,b,c]=[6,7,8].map(read);
  const thumb=[b*z-c*y,c*x-a*z,a*y-b*x];
  for(let j=0;j<3;j++)key(arm+9+j,i)[1]=read(j)-.234*read(j+3)-sign*.18*thumb[j];
 }
 const dy=(drop[Math.min(drop.length-1,f-61)]||0)/1000;
 for(const k of [1,30,35,38,43])key(k,i)[1]-=dy;
}
s.pose.base.hands.left.elbowTwist=-9.5;
s.pose.base.hands.right.elbowTwist=9.5;
export default s;
