import old from './t-self-resisted-wrist-extension-r2.js';
import {rotV,nrm} from './_fb4a-body.mjs';

// Roll the thumb away and seat the broad palm on the resisting surface.
export function press(source,depth,reach){
  const s=structuredClone(source);
  s.id=source.id.replace(/-r2$/,'-r3');
  s.revisionOf=source.id;
  const {base,deltas}=s.pose;
  const axis=nrm(base.hands.left.finger);
  const channels=part=>[0,1,2].map(i=>s.timeline.tracks[Object.keys(deltas).find(k=>deltas[k].hands?.left?.[part]?.[i]===1)]);
  const wrist=channels('wrist'),normal=channels('normal');
  for(let i=0;i<normal[0].length;i++){
    const n=nrm(normal.map(rows=>rows[i][1]));
    const next=rotV(n,axis,-16);
    for(let k=0;k<3;k++){
      wrist[k][i][1]+=depth*n[k]+reach*axis[k];
      normal[k][i][1]=next[k];
    }
  }
  return s;
}
export default press(old,.0119,.048);
