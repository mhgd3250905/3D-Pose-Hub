import source from './hip-abductors-C-lfx2.js';

const s = structuredClone(source);
s.id = 'hip-abductors-C-r4';
s.revisionOf = source.id;
const b = s.pose.base;
// Rebuild the circular path with this rig's hip, femur and shin lengths.
s.props[0].seatY = .48515;
s.props[0].gap = 0;
s.props[0].back.z = -.14365;
const tracks = s.timeline.tracks;
const hip = [.081543,.572242,.022135], thigh = .40974, shin = .416772;
const theta = q => (8 + 27*q)*Math.PI/180;
const x = q => hip[0] + thigh*Math.sin(theta(q));
const z = q => hip[2] + thigh*Math.cos(theta(q));
// Two four-second cycles with a full second open on each repetition.
tracks.abd = tracks.abd.map(([t]) => {
  const u = t % 4;
  const x = Math.max(0, Math.min(1, Math.min(u-.3,3.7-u)/1.2));
  return [t,(1-Math.cos(Math.PI*x))/2,'linear'];
});
tracks.offX = tracks.abd.map(([t,q]) => [t,x(q)-x(0),'linear']);
tracks.offZ = tracks.abd.map(([t,q]) => [t,z(q)-z(0),'linear']);
const d = s.pose.deltas;
for (const [side,g] of [['left',1],['right',-1]]) {
  const f = b.feet[side];
  f.thighTwist = -g*7;
  f.kneeTwist = -g*8;
  f.ankle = [g*x(0),hip[1]-shin,z(0)];
  f.pole = [g*x(0),hip[1],z(0)];
  d.abd.feet[side] = {thighTwist:-g*30.6,kneeTwist:-g*35,rot:[[[0,1,0],g*35]]};
  d.offX.feet[side] = {ankle:[g*x(0)+g],pole:[g*x(0)+g]};
  d.offZ.feet[side] = {ankle:[g*x(0),hip[1]-shin,z(0)+1],pole:[g*x(0),hip[1],z(0)+1]};
  Object.assign(b.hands[side], {upperArmTwist:g*73,elbowTwist:g*14});
}
export default s;
