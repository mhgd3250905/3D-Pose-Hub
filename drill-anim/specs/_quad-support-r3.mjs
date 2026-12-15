// Quadruped support on R3. +X toward the head, +Z to the right.
// The specified knee height determines trunk pitch. Neither the wrists
// nor the knee has to move when the opposite leg leaves the mat.
import { bodyX, TH, SH, bisect } from './_fb4a-body.mjs';

export const forefoot = -64;
export const ankleY = .17934;
export function support(kneeY) {
  const hipsAt = pitch => ({ up:[1,0,0], front:[0,-1,0], rot:[[[0,0,1],pitch]] });
  const pitch = bisect(a => {
    const body = bodyX([0,0,0], hipsAt(a));
    return .5142 - body.shoulder('left')[1] + body.hip('left')[1] - TH - kneeY;
  }, -14, 14);
  const hips = hipsAt(pitch);
  const [x,y] = bodyX([0,0,0], hips).shoulder('left');
  const pelvis = [-x,.5142-y,0];
  const body = bodyX(pelvis, hips);
  const hand = sign => ({
    mode:'free',frame:'world',wrist:[0,.02975,sign*.175],
    normal:[0,-1,0],finger:[1,0,-sign*.12],pole:[-.41,.22,sign*.28],relax:0,
  });
  function leg(side, lift) {
    const [kx,,z] = body.hip(side);
    const ankle = y => [kx-Math.sqrt(SH*SH-(y-kneeY)**2),y,z];
    return {
      mode:'free',frame:'world',pole:[kx,kneeY,z],
      ankle:lift ? t=>ankle(ankleY+lift(t)) : ankle(ankleY),
      rot:[[[1,0,0],-forefoot],[[0,1,0],90]],
    };
  }
  const base = {pelvis, hips, hands:{left:hand(-1),right:hand(1)},constraints:[],solve:{vars:[],reg:{}}};
  return {base,body,leg,pitch};
}
