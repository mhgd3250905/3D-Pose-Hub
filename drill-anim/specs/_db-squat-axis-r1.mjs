// Calibrate the bend plane for the shoulder-width, planted DB squat family.
// The positions, foot heading and squat timing are carried over from each take.
import { add, sub, mul, dot, cross, nrm, midJoint, bodyX, bisect, TH, SH, sg } from './_fb4a-body.mjs';
import { DEG, track, r4 } from './_home-armfix-r1.mjs';

export function alignSquat(s, probe, bottomTime) {
  const b = s.pose.base;
  for (const side of ['left','right']) {
    const foot = b.feet[side], sign = sg(side), ankle = foot.ankle;
    const at = t => {
      const pitch = +probe.lean(t).toFixed(3);
      const hips = { ...b.hips, rot: [[[1,0,0],pitch]] };
      return {pitch, hip:bodyX(r4(probe.pel(t)), hips).hip(side)};
    };
    const bottom = at(bottomTime).hip;
    const yaw = foot.rot[0][1]*DEG;
    const lateral = [Math.cos(yaw),0,-Math.sin(yaw)];
    const pole = a => add(ankle, [sign*Math.sin(a),0,Math.cos(a)]);
    const sideError = a => dot(lateral, sub(midJoint(bottom, ankle, TH, SH, pole(a)), ankle));
    foot.pole = pole(bisect(sideError, 0, Math.PI / 4));
    function angle(t, key) {
      const {hip, pitch} = at(t);
      const knee = midJoint(hip, ankle, TH, SH, foot.pole);
      const a = nrm(sub(knee, hip)), c = nrm(sub(ankle, knee));
      const normal = nrm(cross(a, c)), v = key==='thighTwist' ? a : c;
      const down = [0,-Math.cos(pitch*DEG),-Math.sin(pitch*DEG)];
      const x = sub([1,0,0], mul(add(down,v), v[0]/(1+dot(down,v))));
      return Math.atan2(dot(cross(x,normal), v), dot(x,normal))/DEG;
    }
    for (const key of ['thighTwist','kneeTwist']) {
      foot[key] = 0;
      s.timeline.tracks[side+key] = track(s.timeline.duration, t => angle(t,key));
      s.pose.deltas[side+key] = {feet:{[side]:{[key]:1}}};
    }
  }
}
