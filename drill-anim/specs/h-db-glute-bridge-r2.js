import previous from './h-db-glute-bridge.js';
import { build, keys, rot, sub, add, REST } from './_home-armfix-r1.mjs';
import { perFrame } from '../lib/flare2-r3.mjs';

const s = structuredClone(previous);
s.id = 'h-db-glute-bridge-r2';
s.revisionOf = previous.id;
s.reviewed = false;
s.releaseEligible = false;

const z = [0, 0, 1];
const { base, deltas } = s.pose;
const lift = keys(s.timeline.tracks.lift, 8);
// Derive the pelvis from a fixed shoulder point and the two back segments.
const tilt = t => -22.4 + 76.4 * lift(t);
const flat = ([x, y, z]) => [-y, z, -x];
const lowerBack = flat(sub(REST.waist, REST.pelvis));
const upperBack = flat(sub(REST.shoulderCenter, REST.waist));
const shoulder = [-.47, .0925, 0];
const upperTilt = 10.23;
base.pelvis = t => sub(shoulder, add(rot(lowerBack, z, tilt(t)), rot(upperBack, z, upperTilt)));
base.chest = { body: [[z, t => tilt(t) - 29 * lift(t)]], waist: [[z, t => upperTilt - tilt(t)]] };
base.constraints = [];
base.solve = { vars: [], reg: {} };
delete deltas.lift.chest;
delete deltas.lift.constraints;
// A light chin tuck lets the rear of the head rest on the same mat.
s.v5r2.head = perFrame(8, () => [13, 0, 0]);

// Keep both original palm targets on the same bar. Re-seat the plates
// above the revised pelvis at the top. The dbz track uses 0.1 m units.
s.timeline.tracks.dbz = s.timeline.tracks.dbz.map(([t, h, ease]) => [t, h + .062 * lift(t), ease]);

for (const [side, sign] of [['left', 1], ['right', -1]]) {
  const foot = base.feet[side];
  foot.floor = .0002;
  foot.at[0] = .507;
  foot.pole = t => [.26, .72, -sign * (.139 - .018 * lift(t) + .009 * lift(t) ** 2)];
  foot.thighTwist = t => -sign * (1.5 - 1.7 * lift(t));
  foot.kneeTwist = -sign * 5.65;
  delete foot.poleLow;
  base.hands[side].pole = [-.35, .32, -sign * .31];
  delete base.hands[side].poleUp;
  base.hands[side].upperArmTwist = t => sign * (90 - 35 * lift(t));
  base.hands[side].elbowTwist = t => sign * (82 - 28 * lift(t) ** 2);
}

const baked = build(8, base);
s.pose = { base: baked.base, deltas: { ...deltas, ...baked.deltas } };
Object.assign(s.timeline.tracks, baked.tracks);
export default s;



