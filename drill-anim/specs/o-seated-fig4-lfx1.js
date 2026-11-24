// o-seated-fig4-lfx1 (legacy-fix r2 batch 3b, 2026-11-23, codex/legacy-fix-r2-b3): built on o-seated-fig4-sc1-ft1.js (unchanged file).
// The free right hand (in the air over the right leg) was bent back 86 deg at the wrist (legacy-audit-r2, 14/16 frames > 70; V5 probe
// 68-80 deg). The hand turns 20 deg about its own radial-ulnar axis (finger x normal) toward flexion: finger [-0.5, -0.4, 0.75] ->
// [-0.3995, -0.6938, 0.5992], normal [0, -1, 0] -> [0.3848, -0.7202, -0.5773] (the orthonormalised old pair turned by 20 deg; palm point,
// pole, timing unchanged). Bone-probe estimate: wrist extension 68-80 -> 48-60 deg, deviation unchanged.
import base from './o-seated-fig4-sc1-ft1.js';
const s = structuredClone(base);
s.id = 'o-seated-fig4-lfx1'; s.revisionOf = base.id;
s.pose.base.hands.right.finger = [-0.3995, -0.6938, 0.5992];
s.pose.base.hands.right.normal = [0.3848, -0.7202, -0.5773];
export default s;
