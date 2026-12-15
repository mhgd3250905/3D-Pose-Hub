import original from './t-hollow-rock-r4.js';
const s=structuredClone(original);
s.id='t-hollow-rock-r5';
s.revisionOf=original.id;
s.alignBendPlanes=true;
const p=s.pose.base,t=s.timeline.tracks;
for(const [side,g] of [['left',1],['right',-1]]){
 const h=p.hands[side];
 delete h.upperArmTwist;
 h.elbowTwist=-4.42*g;
}
// Pelvis height in micrometres from the lower-back to hip contact arc at 30 fps.
const height=[136374,136297,136066,135681,135143,134455,133615,132628,131502,130235,128840,127329,125706,123988,122257,120541,118786,117107,115482,113972,112505,111094,109798,108668,107886,108202,108457,108653,108792,108875,108903];
t.rock.forEach(([,u],i)=>{
 for(const k of [4,5,7,8,9,11,12,13])t['k'+k][i][1]=t['k'+k][15][1];
 t.k3[i][1]=-28+20*u;
 t.k2[i][1]=.022*(2*u-1);
 t.k1[i][1]=height[30-Math.abs(i%60-30)]/1e6;
});
export default s;


