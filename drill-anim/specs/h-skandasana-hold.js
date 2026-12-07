// h-skandasana-hold 侧弓步深蹲停留 (Skandasana Side Lunge Hold) · fitness-b10 (2026-12-04, sandbox draft, Hark).
// Pose = adductors-A-lfx1 (Cossack squat, legacy-fix r1; file unchanged): wide stance, hips travel sideways over the squatting foot
// and sit down there (heel flat, knee over the toes), the other leg straight with its heel down and the toes turned up (the foot
// pivots about its heel), arms straight forward, torso leans forward with the head riding on the chest. What is new here is the
// timing: instead of a down-and-up the squat is HELD at the bottom, then the other side - a static side-lunge hold.
// Implementation: every track of lfx1 is time-warped (piecewise linear new->old time, sampled at 30 fps), so each pose of the loop
// is one lfx1 already has; only how long each part lasts changes. Old (8 s): right 0.3-1.6 down, 1.6-2.3 bottom, 2.3-3.6 up,
// left 4.3-5.6 down, 5.6-6.3 bottom, 6.3-7.6 up. New (12 s): stand 0.4, right down 1.5, hold 2.6, up 1.5, stand 0.4, left down 1.5,
// hold 2.6, up 1.5 (the hold is 2.6 s per side, not 5 s, to keep the loop within 12 s).
import base from './adductors-A-lfx1.js';
import { track } from '../lib/ss-geo.mjs';
const s = structuredClone(base);
s.id = 'h-skandasana-hold'; s.name = '侧弓步深蹲停留'; s.nameEn = 'Skandasana Side Lunge Hold';
s.modelProfile = 'training-human-v2plus-hands-native';
s.runtimeModel = { profile: 'training-human-v3-armfix', version: '0.1.0-r2' };
s.nativeHands = { twistShare: 1 };
const DUR = 12, OLD = base.timeline.duration;
const W = [[0, 0], [0.4, 0.3], [1.9, 1.6], [4.5, 2.3], [6.0, 3.6], [6.4, 4.3], [7.9, 5.6], [10.5, 6.3], [12, 7.6]];
const warp = t => { for (let i = 1; i < W.length; i++) if (t <= W[i][0]) { const [a, x] = W[i - 1], [b, y] = W[i]; return x + (y - x) * (t - a) / (b - a); } return 7.6; };
const at = K => u => { if (u <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (u <= K[i][0]) { const [a, x] = K[i - 1], [b, y] = K[i]; return x + (y - x) * (u - a) / (b - a); }
  const [a, x] = K[K.length - 1]; return x + (K[0][1] - x) * (u - a) / (OLD - a); };   // wrap to t=0 value
const tr = {};
for (const [k, K] of Object.entries(base.timeline.tracks)) { const f = at(K); tr[k] = track(DUR, t => f(warp(t))); }
s.timeline = { duration: DUR, tracks: tr };
s.highlight = { ...s.highlight, pulseAt: [3.2, 9.2], pulseWidth: 2.0 };
s.keyFrames = [0, 3.2, 9.2];
s.stillAt = 0;
s.reviewed = false; s.releaseEligible = false; s.qaStatus = 'fitness-b10-sandbox-draft';
export default s;
