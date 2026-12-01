// vid-b-squat-knee-valgus 徒手深蹲·膝内扣（错误示范） (video clip library r1, 2026-12-01; tools/vid-library-r1). Not a training action:
// the WRONG half of the B pair vid-b-squat-knee-valgus-{wrong,right}. The RIGHT half is the live h-squat (spec h-squat-lfx1, r2-v40)
// rendered unchanged; this file is h-squat-lfx1 + ONE extra track, so both halves have the same feet, pelvis path, depth, arms,
// timing (2 reps in 8 s) and camera - the only difference is where the knees point.
// Error shown (h-squat poseHubText.commonErrors[0] "蹲到底时两个膝盖往里夹" / dynamic knee valgus): as the hips go down the knees drift
// inside the line of the 2nd-3rd toe, so at the bottom each knee sits inside its foot (seen from the front the shins slant outward
// from knee to ankle). Feet stay flat and turned out 20 deg exactly as h-squat-lfx1.
// How: h-squat-lfx1 aims each knee at a fixed world pole 2 m ahead along its foot (heading +-20 deg). Track 'vg' (= the 'down' depth
// track, 0 standing -> 1 bottom) blends that pole toward a point 2 m ahead and VG_DEG inside the body midline-parallel line, so the knee
// swings in only while the squat goes down and comes back out on the way up; standing frames are identical to h-squat-lfx1.
import base from './h-squat-lfx1.js';
const s = structuredClone(base);
s.id = 'vid-b-squat-knee-valgus';
s.name = '徒手深蹲·膝内扣（错误示范）'; s.nameEn = 'Bodyweight Squat - Knees Caving In (wrong)';
const VG_DEG = 4, D = 2, A = VG_DEG * Math.PI / 180;
s.timeline.tracks.vg = s.timeline.tracks.down.map(k => [...k]);
s.pose.deltas.vg = { feet: Object.fromEntries([['left', 1], ['right', -1]].map(([side, sx]) => {
  const f = s.pose.base.feet[side];
  return [side, { pole: [+(sx * (Math.abs(f.at[0]) - D * Math.sin(A))).toFixed(4), {}, +(D * Math.cos(A)).toFixed(4)] }];
})) };
s.vid = { library: 'vid-library-r1', pair: 'vid-b-squat-knee-valgus', half: 'wrong', base: 'h-squat-lfx1', status: 'draft-sample', reviewed: false, releaseEligible: false };
export default s;
