// Keep both knee poles below the hips throughout the press. The original
// neutral poles crossed the hip-ankle line and rolled the near-straight
// legs backwards while the feet stayed planted on the chair.
import original from './h-feet-elevated-pike-pushup.js';
const spec = structuredClone(original);
spec.id = 'h-feet-elevated-pike-pushup-r2';
const {base,deltas} = spec.pose;
for (const [s,sign] of [['left',1],['right',-1]]) {
  // Anchor the R3 forefoot, not the very end of the rigid shoe.
  base.feet[s] = {
    mode:'free', frame:'world', ankle:[.87,.62165,sign*.10],
    rot:[[[1,0,0],48],[[0,1,0],-90]], pole:[.32,.10,sign*.09],
  };
  base.hands[s] = {
    mode:'free', frame:'world', wrist:[0,sign === 1 ? .0298 : .029,sign*.17],
    finger:[-1,0,.12*sign], normal:[0,-1,0], poleUp:base.hands[s].poleUp,
  };
}
spec.timeline.tracks.hinge = [[0,-48]];
spec.v6 = {forefoot:{left:'hinge',right:'hinge'}};
for (const c of deltas.down.constraints.slice(0,2)) c.angle = 95;
export default spec;
