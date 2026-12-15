// Match the step height to the actual standing leg. Retain the two
// opposite leads and the toe-first descent from the original choreography.
import original from './h-chair-step-up-lfx1.js';
import { TH, SH, bodyX, reach } from './_fb4a-body.mjs';

const s=structuredClone(original);
s.id='h-chair-step-up-r4';
s.revisionOf=original.id;
const t=s.timeline.tracks;
const seat=s.props[0];
// Keep the front edge clear of the trailing shin and leave heel room.
seat.at[2]=.52;
const onSeat=.39, room=reach(TH,SH,175);
const smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);};
for (const [i,[,up]] of t.up.entries()) {
  const lead=Math.max(t.onL[i][1],t.onR[i][1]);
  const z=.006+.04*lead+(onSeat-.04)*up;
  const hips={...s.pose.base.hips,rot:[[[1,0,0],t.k3[i][1]]]};
  const [hx,hy,hz]=bodyX([0,0,z],hips).hip('left');
  const standing=.084021 + Math.sqrt(room**2-(.105-hx)**2-(hz-onSeat*up)**2) - hy;
  t.k1[i][1]=standing+seat.height*up-.050*lead*(1-up);
  t.k2[i][1]=z;
  for(const [name,k] of [['onL',5],['onR',12]]) {
    // Undo the cosine ease before easing height and travel separately.
    // Repeated easing used to compress most of the descent into four frames.
    const phase=t[name][i][1], time=Math.acos(1-2*phase)/Math.PI;
    const move=smooth((time-.395)/.605);
    const toeShift=t['k'+k][i][1]-.34*smooth((phase-.35)/.65);
    t['k'+k][i][1]=onSeat*move+toeShift;
    t['k'+(k+2)][i][1]=(seat.height+.00025)*smooth(time/.58)+.037*Math.sin(Math.PI*smooth(time));
    t['k'+(k+5)][i][1]=1+onSeat*move;
  }
}
delete s.pose.deltas.kn1y;
delete t.kn1y;
export default s;
