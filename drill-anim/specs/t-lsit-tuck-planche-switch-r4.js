import previous from './t-lsit-tuck-planche-switch-r2.js';
import { leg, legFields, R, rotX, smooth } from './_thomas-armfix-r1.mjs';

// Preserve the eight-second rhythm and reverse the same path on the return.
const d = structuredClone(previous);
const { tracks } = d.timeline;
const { base } = d.pose;
const frame = t => { const f = Math.round(30*t); return Math.min(f,210-f); };
const read = path => path.split('.').reduce((o,k) => o[k],base);
for (const hand of [0,1]) {
  const side = hand ? 'left' : 'right', sign = hand ? 1 : -1;
  // Fixed, slightly turned-out palms. Keep the elbow pole behind the wrist
  // as the trunk rotates so that the forearm does not spin with the chest.
  base.hands[side] = {
    mode:'free', frame:'world', wrist:[sign*.27,.02978,0], relax:0,
    finger:[sign*.86, hand ? 0 : -.005,1], normal:[0,-1,0],
    pole:[sign*.51,.31,-.55], elbowTwist:sign*4,
  };
  base.constraints[hand].weight = 30;
  for (const entry of tracks['constraints.'+hand+'.angle']) entry[1] = 0;

  // Keep pressing down while folding the knees, then protract the
  // shoulders to carry the feet between the arms with room to spare.
  for (const entry of tracks['shoulders.'+side+'.1']) {
    const k = frame(entry[0]);
    const press = smooth((k-23)/14) * smooth((61-k)/11);
    entry[1] = entry[1]*(1-press) - .037*press;
  }
  for (const entry of tracks['shoulders.'+side+'.2']) {
    const k = frame(entry[0]);
    entry[1] += .021*smooth((k-54)/9)*smooth((73-k)/8);
  }

  for (const entry of tracks['shoulders.'+side+'.0']) {
    const k = frame(entry[0]);
    entry[1] += sign*(.058*smooth((k-53)/12)*smooth((93-k)/8)+.006*smooth((k-45)/6)*smooth((57-k)/4));
  }
  // Bring both knees inside the elbows with the ankles slightly wider
  // than the knees. Share the inward rotation with the shins during
  // peak flexion, releasing it before the planche hold.
  const foot = base.feet[side];
  const at = (path,i) => read(path) + tracks[path][i][1];
  for (const [i,entry] of tracks['feet.'+side+'.rot.3.1'].entries()) {
    const pf = foot.rot[3][1] + entry[1];
    if (pf < -15) entry[1] = -15 + 18*Math.tanh((pf+15)/18) - foot.rot[3][1];

    const k=frame(entry[0]);
    if (k >= 48) {
      const u=smooth((k-56)/7)*smooth((93-k)/6);
      if (!u) continue;
      const pitch=at('hips.rot.0.1',i);
      const rel=rotX(R.hip[side].map((v,k) => at('feet.'+side+'.ankle.'+k,i)-v),pitch);
      const rf=[rel[0]*(1-u)-sign*.002*u,rel[1],rel[2]];
      const ku=rotX(R.hip[side].map((v,k) => at('feet.'+side+'.poleLow.'+k,i)-v),pitch);
      ku[0]=-sign*.021*u+ku[0]*(1-u);
      tracks['feet.'+side+'.kneeTwist'][i][1] = -sign*15*u;
      const fields = legFields(side,leg(side,null,pitch,foot.rot[3][1]+entry[1],178,ku,rf));
      for (const [path,value] of Object.entries(fields)) tracks[path][i][1]=value-read(path);
      continue;
    }
    // Parallel legs in the L-sit with the original hip-to-ankle reach.
    const pitch = at('hips.rot.0.1',i);
    const rel = rotX(R.hip[side].map((v,k) => at('feet.'+side+'.ankle.'+k,i)-v),pitch);
    const straight = [0,rel[1],Math.hypot(rel[0],rel[2])];
    const fields = legFields(side,leg(side,null,pitch,pf,178,[0,1,.2],straight));
    for (const [path,value] of Object.entries(fields)) tracks[path][i][1] = value-read(path);
  }
}
// Share the underpass clearance between ankle and forefoot.
tracks.toeLift = tracks.up.map(([t,,ease]) => {
  const k = frame(t);
  return [t,-22*smooth((k-55)/8)*smooth((72-k)/7),ease];
});
d.v6 = {forefoot:{left:'toeLift',right:'toeLift'}};
d.id = 't-lsit-tuck-planche-switch-r4';
d.revisionOf = previous.id;
d.alignBendPlanes = true;
d.qa.straight.forEach(rule => { rule.min = 177; });
d.flareDrills = {version:'r4',status:'motion-review-candidate',reviewed:false,releaseEligible:false};
d.reviewed = d.userAccepted = d.releaseEligible = false;
export default d;
