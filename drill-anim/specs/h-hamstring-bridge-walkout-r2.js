// One-second setup, then walk out, hold, walk back, lower and rest.
import source from './h-hamstring-bridge-walkout.js';
import { build, keys, rot, REST, sub } from './_home-armfix-r1.mjs';

const s = structuredClone(source);
s.id = 'h-hamstring-bridge-walkout-r2';
s.revisionOf = source.id;
s.fps = 30;
s.alignBendPlanes = true;
s.reviewed = false;
s.releaseEligible = false;
const duration = s.timeline.duration;
const rise = keys([[0,0],[1,0],[53/30,1],[217/30,1],[8,0]],duration);
// Limit the spine arc so the far stance forms a shoulder-hip-knee line.
const lift = t => .45 * rise(t);
const Z = [0,0,1];

// Let the hips lead on the way up and the upper back settle first on
// the way down. Keep the pelvis level until both heels have returned.
const arc = (t,k) => {
  const u = lift(t);
  return u + k*u*(1-u);
};
const lower = t => -.12 + 30.55*rise(t);
const upper = t => .4 + 23.6*arc(t,-.17);
const hips = t => 44*arc(t,.17);

// Calibrate the shoulder pivot and neck to the V6 contact surfaces.
// The small correction near quarter lift follows the shoulder blend.
const load = t => 1 - (1-arc(t,-.17))**1.7;
const head = t => -7.5 + 40.5*arc(t,-.17) + 4.5*load(t);
const mat = s.props[0].at[1], sx = -.445;
const sy = t => mat + .1014 - .0115*load(t) + .00035*Math.exp(-((lift(t)-.25)**2)/.018);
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
const steps = [56,75,94,113,144,162,180,198];
function foot(side,t) {
  let n = 0, h = 0;
  for (const [k,start] of steps.entries()) {
    if ((k%2 ? 'left' : 'right') !== side) continue;
    const u = Math.max(0, Math.min(1, (t*s.fps-start)/16));
    n += (k<4 ? 1 : -1) * (1-Math.cos(Math.PI*u))/2;
    h += .05 * Math.sin(Math.PI*u)**2;
  }
  // Offset the ankle by the rolled heel to advance its center 110 mm,
  // while the toe angle follows the shin during each airborne step.
  const pitch = 24+14*n, r = pitch*Math.PI/180;
  const x = .535 + n*.11 - .082*Math.sin(r) + .002*Math.cos(r);
  return {x,h,pitch};
}
for (const side of ['left','right']) {
  const sign = side === 'left' ? -1 : 1;
  // Open palms beside the trunk. Both arm rolls use the new bend plane.
  base.hands[side] = {
    mode:'fingertips', at:[sx+.468,sign*.274], floor:mat, clear:sign < 0 ? .00485 : .00405, relax:0,
    finger:[1,0,sign*.05], normal:[0,-1,0], pole:[-.19,mat+.03,sign*.35],
    upperArmTwist:sign*41, elbowTwist:-sign*10,
  };
  base.feet[side] = {
    mode:'floor', at:t=>[foot(side,t).x,sign*.11], floor:mat+.0002, heading:90,
    pitch:t=>-foot(side,t).pitch, lift:t=>foot(side,t).h,
    pole:[-.13,mat+1.1,sign*.11],
  };
}
const controls = build(duration, base, { lift:rise });
s.pose = { base:controls.base, deltas:controls.deltas };
s.timeline.tracks = controls.tracks;
s.v5r2 = { fps:30, head:Array.from({length:duration*30},(_,i)=>[head(i/30),0,0]) };
s.keyFrames = [0,1,53/30,64/30,83/30,102/30,121/30,4.3,4.8,152/30,206/30,217/30,8];
s.stillAt = 4.5;
export default s;
