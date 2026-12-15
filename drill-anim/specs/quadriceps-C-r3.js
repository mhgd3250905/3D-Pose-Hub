import source from './quadriceps-C-lfx1.js';

// Build both ankle arcs from the current hip centre and leg lengths.
// The thigh, pivot and hands do not move during the two-second hold.
const s = structuredClone(source);
s.id = 'quadriceps-C-r3';
s.revisionOf = source.id;
const b = s.pose.base;
const ky = .572242, kz = .022135 + .40974, shin = .416772;
const tracks = {ext:s.timeline.tracks.ext, rise:[], reach:[]};
for (const [time,q] of tracks.ext) {
  const angle = q * 88 * Math.PI/180;
  tracks.rise.push([time,shin*(1-Math.cos(angle)),'linear']);
  tracks.reach.push([time,shin*Math.sin(angle),'linear']);
}
const d = {rise:{feet:{}},reach:{feet:{}},ext:{feet:{}}};
for (const [side,g] of [['left',1],['right',-1]]) {
  const x = g*.081543, y = ky-shin;
  b.feet[side] = {mode:'free',frame:'world',ankle:[x,y,kz],pole:[x,ky,kz],rot:[[[1,0,0],0]]};
  d.rise.feet[side] = {ankle:[x,y+1,kz]};
  d.reach.feet[side] = {ankle:[x,y,kz+1]};
  d.ext.feet[side] = {rot:[[[1,0,0],-88]]};
  Object.assign(b.hands[side], {wrist:[g*.271,.6212,.08],finger:[-.53*g,-.52,.68],normal:[.02*g,-.81,-.58],elbowTwist:g*56,upperArmTwist:g*24,pole:[g*.465,.8,-.27]});
}
const m = s.props[0];
m.seatY = .4699;
m.back.z = -.142;
m.gap = -.0033;
s.timeline.tracks = tracks;
s.pose.deltas = d;
export default s;
