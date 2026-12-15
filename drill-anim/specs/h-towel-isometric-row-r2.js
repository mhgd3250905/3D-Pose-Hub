// Keep the original entry/exit ramps but allow a full six seconds under tension.
// The hand and gaze tracks use frame indices, not seconds.
import original from './h-towel-isometric-row.js';
const s=structuredClone(original);
s.id='h-towel-isometric-row-r2';
s.revisionOf=original.id;
s.timeline.duration=8;
const indices=Array.from({length:240},(_,i)=>i<30?i+8:i<=210?38:i-68);
if(original.timeline.tracks.effort[38][1]!==1 || original.timeline.tracks.effort[142][1]!==1)
  throw Error('Unknown isometric row hold');
for(const [name,rows] of Object.entries(original.timeline.tracks)){
  if(rows.length!==180 || rows.slice(38,143).some(r=>r[1]!==rows[38][1]))throw Error('Changed hold '+name);
  s.timeline.tracks[name]=indices.map((src,i)=>[+(i/30).toFixed(4),...rows[src].slice(1)]);
}
const resample=rows=>indices.map(i=>rows[i].slice());
s.v5r2.head=resample(original.v5r2.head);
for(const side of ['left','right'])s.v5r2.hands[side]=resample(original.v5r2.hands[side]);
s.keyFrames=[0,.55,1,4,7,7.45,7.9667];
s.camera.at=s.stillAt=4;
export default s;
