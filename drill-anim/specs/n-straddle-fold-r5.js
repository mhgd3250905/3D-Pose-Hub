import source from './n-straddle-fold-r4.js';

const s = structuredClone(source);
s.id = 'n-straddle-fold-r5';
s.revisionOf = source.id;
const b = s.pose.base;
// Keep the hip sockets fixed as the pelvis rolls over the thighs.
const tracks = s.timeline.tracks;
const rad = Math.PI/180;
s.props = [{...s.props[0],at:[0,0,.375],size:[1.86,1.45,.006]}];
s.qa.pins = [{c:'footL',when:'always'},{c:'footR',when:'always'}];
const height = .1526, hipZ = -.013;
b.pelvis = [0,0,0];
s.pose.deltas.py = {pelvis:[{},1]};
s.pose.deltas.pz = {pelvis:[{},{},1]};
tracks.py = []; tracks.pz = [];
for (const row of tracks.k0) {
  const [t,p] = row, a = (p-10)/6;
  row[1] = 49+16*a;
  const r = row[1]*rad;
  tracks.py.push([t,height-.04759+.04759*Math.cos(r)-.00453*Math.sin(r),'linear']);
  tracks.pz.push([t,hipZ+.04759*Math.sin(r)+.00453*Math.cos(r),'linear']);
}
for (const k of tracks.k1) k[1] = 7+(k[1]-20)*.25;
for (const [side,g] of [['left',1],['right',-1]]) {
  const f = b.feet[side], psi = g*53*rad, radius = .825;
  f.ankle = [.081543*g+radius*Math.sin(psi),.06317,hipZ+radius*Math.cos(psi)];
  f.pole = [.081543*g+.4*Math.sin(psi),1,hipZ+.4*Math.cos(psi)];
  f.thighTwist = -g*105;
  f.kneeTwist = -g*106;
  const hand = b.hands[side];
  hand.palmAt = [.114*g,.00453,.655];
  hand.pole = [.245*g,.26,.03];
  Object.assign(hand, {upperArmTwist:-g*42, elbowTwist:-g*16});
}
tracks.foldRoll = tracks.k0.map(([t,deg]) => [t,(deg-49)/16,'linear']);
s.pose.deltas.foldRoll = {feet:{}, hands:{}};
for (const [side,g] of [['left',1],['right',-1]]) {
  s.pose.deltas.foldRoll.feet[side] = {thighTwist:-g*130,kneeTwist:-g*131};
  // Alternate the leading hand twice without a discontinuity at the hold.
  const reach = 'advance'+side;
  tracks[reach] = tracks.foldRoll.map(([t,q]) =>
    [t,q+g*Math.sin(4*Math.PI*q)/(4*Math.PI),'linear']);
  s.pose.deltas[reach] = {hands:{[side]:{palmAt:[.114*g,.00453,.86]}}};
  s.pose.deltas.foldRoll.hands[side] = {upperArmTwist:-g*97,elbowTwist:-g*55};
}
export default s;
