// Feet-on-chair bridge. Keep the original chair and two 4-second lifts.
import source from './w-feet-on-chair-bridge-r2.js';
import { build, keys, rot, REST, sub } from './_home-armfix-r1.mjs';

const s = structuredClone(source);
s.id = 'w-feet-on-chair-bridge-r3';
s.revisionOf = source.id;
s.fps = 30;
s.alignBendPlanes = true;
s.reviewed = false;
s.releaseEligible = false;
const duration = s.timeline.duration;
const lift = keys(s.timeline.tracks.lift, duration);
const Z = [0,0,1];

// Let the hips lead on the way up and the upper back settle first on
// the way down. Every segment keeps the same 1.4 s hold and rest beats.
const arc = (t,k) => {
  const u = lift(t);
  return u + k*u*(1-u);
};
const lower = t => .32 + 66.91*lift(t);
const upper = t => .4 + 23.6*arc(t,-.17);
const hips = t => 44*arc(t,.17);

// Calibrate the shoulder pivot and neck to the V6 contact surfaces.
// The small correction near quarter lift follows the shoulder blend.
const load = t => 1 - (1-arc(t,-.17))**1.7;
const head = t => -7.5 + 40.5*arc(t,-.17) + 4.5*load(t);
const sx = -.445;
const sy = t => .1014 - .0115*load(t) + .00035*Math.exp(-((lift(t)-.25)**2)/.018);
const offset = (a,b,d) => {
  const [,y,z] = sub(b,a);
  return rot([-y,z,0], Z, d);
};
const pelvis = t => {
  const low = offset(REST.pelvis,REST.waist,lower(t));
  const up = offset(REST.waist,REST.shoulderCenter,upper(t));
  return [sx-low[0]-up[0], sy(t)-low[1]-up[1], 0];
};

const base = s.pose.base;
base.pelvis = pelvis;
base.hips.rot = [[Z,hips]];
base.chest = { body:[[Z,t=>lower(t)-hips(t)]], waist:[[Z,t=>upper(t)-lower(t)]] };
base.constraints = [];
base.solve = { vars:[], reg:{} };
const seat = s.props.find(p => p.type === 'chair');
for (const side of ['left','right']) {
  const sign = side === 'left' ? -1 : 1;
  // Open palms beside the trunk. Both arm rolls use the new bend plane.
  base.hands[side] = {
    mode:'fingertips', at:[sx+.468,sign*.274], floor:0, clear:sign < 0 ? .00485 : .00405, relax:0,
    finger:[1,0,sign*.05], normal:[0,-1,0], pole:[-.19,.03,sign*.35],
    upperArmTwist:sign*41, elbowTwist:-sign*10,
  };
  // Fixed heel on the pad. Keep the toe up as the shin approaches horizontal.
  base.feet[side] = {
    mode:'floor', at:[.62,sign*.10], floor:seat.height+.00025, heading:90, pitch:-68,
    pole:[-.13,1.1,sign*.09],
  };
}
const controls = build(duration, base, { lift });
s.pose = { base:controls.base, deltas:controls.deltas };
s.timeline.tracks = controls.tracks;
s.v5r2 = { fps:30, head:Array.from({length:duration*30},(_,i)=>[head(i/30),0,0]) };
s.props[0] = { type:'mat', at:[-.20,0,0], size:[1.4,.79,.006] };
export default s;
