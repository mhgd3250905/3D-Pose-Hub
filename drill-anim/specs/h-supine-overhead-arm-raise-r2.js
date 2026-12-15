import original from './h-supine-overhead-arm-raise.js';
const s=structuredClone(original);
s.id='h-supine-overhead-arm-raise-r2';
s.revisionOf=original.id;
s.alignBendPlanes=true;
const {hands,feet}=s.pose.base;

const t=k=>s.timeline.tracks['k'+k];
s.pose.base.pelvis[1]+=.005;
for(const [side,k,g] of [['left',0,1],['right',9,-1]]){
 feet[side].floor=0;
 hands[side].poleUp=[0,0,0];
 const axes=[0,1,2].map(j=>{
  const key=side+'Pole'+j;
  s.pose.deltas[key]={hands:{[side]:{poleUp:Array.from({length:j+1},(_,n)=>j===n?1:{})}}};
  return s.timeline.tracks[key]=[];
 });
 for(const [i,[time,u]] of s.timeline.tracks.raise.entries()){
  const v=j=>t(k+j)[i][1];
  const [x,y,z]=[v(3),v(4),v(5)], [a,b,c]=[v(6),v(7),v(8)];
  const r=Math.max(0,1-u/.3);
  const y0=v(1)-1.3702,z0=v(2)+.0042;
  const tilt=.029*r;
  t(k+1)[i][1]=1.3702+y0*Math.cos(tilt)-z0*Math.sin(tilt);
  t(k+2)[i][1]=-.0042+z0*Math.cos(tilt)+y0*Math.sin(tilt);
  const turn=.84*Math.max(0,1-u/.5);
  const thumb=[b*z-c*y,c*x-a*z,a*y-b*x];
  for(let j=0;j<3;j++)axes[j].push([time,v(j)-.234*v(j+3)-.18*g*thumb[j]*Math.cos(turn)+.18*[a,b,c][j]*Math.sin(turn),'linear']);
 }
}


const roll={"left":[[0,40.3],[17,40.1],[24,35.8],[29,29.4],[34,20.5],[40,8.7],[48,-9.3],[51,-9.3],[144,-9.3],[153,10.8],[160,24.2],[165,32.3],[170,37.6],[176,40.3],[210,40.3]],"right":[[0,-40.3],[17,-40.1],[24,-35.8],[29,-29.4],[34,-20.5],[40,-8.7],[48,9.3],[51,9.3],[144,9.3],[153,-10.8],[160,-24.2],[165,-32.3],[170,-37.6],[176,-40.3],[210,-40.3]]};
for(const side of ['left','right']){
 const key=side+'Roll';
 hands[side].elbowTwist=0;
 s.pose.deltas[key]={hands:{[side]:{elbowTwist:1}}};
 s.timeline.tracks[key]=roll[side].map(([i,v])=>[i/30,v,'linear']);
}
export default s;
