import original from './t-hollow-rock-r4.js';
const s=structuredClone(original);
s.id='t-hollow-rock-r6';
s.revisionOf=original.id;
s.alignBendPlanes=true;
const p=s.pose.base,t=s.timeline.tracks;
for(const [side,g] of [['left',1],['right',-1]]){
 const h=p.hands[side];
 delete h.upperArmTwist;
 h.elbowTwist=-4.42*g;
}
// Pelvis height in micrometres from the lower-back to hip contact arc at 30 fps.
const height=[153993, 153780, 153144, 152091, 150787, 149278, 147494, 145449, 143427, 141232, 138885, 136537, 134100, 134150, 134154, 134277, 134384, 134440, 134668, 134866, 135017, 135129, 135206, 135248, 135271, 135275, 135269, 135257, 135245, 135236, 135233];
t.rock.forEach(([,u],i)=>{
 for(const k of [4,5,7,8,9,11,12,13])t['k'+k][i][1]=t['k'+k][15][1];
 t.k3[i][1]=-28+20*u;
 t.k2[i][1]=.022*(2*u-1);
 t.k1[i][1]=height[30-Math.abs(i%60-30)]/1e6;
});
export default s;


