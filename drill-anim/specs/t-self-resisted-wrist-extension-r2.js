import old from './t-self-resisted-wrist-extension.js';

// Keep both wrist arcs and the original slow return. Match the R3 bench,
// thigh and opposing hand surfaces without driving the elbow twice.
export function supportedWrist(source,flex){
  const s=structuredClone(source);
  s.id=source.id+'-r2';
  s.revisionOf=source.id;
  s.alignBendPlanes=true;
  const {base,deltas}=s.pose;
  base.pelvis[1]+=.0124;
  base.chest.waist[0][1]+=flex ? 2.45:3.35;
  const lift=flex ? .014:.012;
  base.hands.right.wrist[1]+=lift;
  for(const hand of Object.values(base.hands)){
    hand.upperArmTwist=hand.elbowTwist=0;
  }
  for(const [key,d] of Object.entries(deltas)){
    if(d.hands?.left?.upperArmTwist||d.hands?.left?.elbowTwist){
      delete deltas[key];
      delete s.timeline.tracks[key];
    }
  }
  // The left wrist uses absolute coordinate tracks. In flexion, also
  // bring the resisting palm 3 mm closer along its local normal.
  const tracks=s.timeline.tracks;
  for(let axis=0;axis<3;axis++){
    const find=part=>tracks[Object.keys(deltas).find(k=>deltas[k].hands?.left?.[part]?.[axis]===1)];
    const normal=find('normal');
    find('wrist').forEach((row,i)=>{
      row[1]+=(axis===1?lift:0)+(flex ? .003:0)*normal[i][1];
    });
  }
  s.reviewed=s.releaseEligible=s.userAccepted=false;
  return s;
}
export default supportedWrist(old,false);
