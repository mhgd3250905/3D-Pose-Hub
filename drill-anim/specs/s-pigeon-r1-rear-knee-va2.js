import base from './s-pigeon-r1.js';

const pose = structuredClone(base);
pose.id = 's-pigeon-r1-rear-knee-va2';

// Roll the hips about the front hip so the rear knee can rest on the mat.
// Counter-rotate the chest to keep its original opening direction.
const stance = pose.pose.base;
const roll = 18.5;
const forward = 0.036;
stance.pelvis = [0.004821801,0.207654474,0.036000003];
stance.hips.rot.push([[0, 0, 1], -roll]);
stance.chest.body = [[[0, 0, 1], roll]];

// Keep the front leg folded and compensate its bone roll for the hip tilt.
stance.feet.right.at[1] += forward;
stance.feet.right.pole[2] += forward;
stance.feet.right.thighTwist = 88.436985846;
stance.feet.right.kneeTwist = -17.454544594;

// Retain dorsal shoe contact while keeping the toe inside the long mat.
stance.feet.left.ankle = [0.12,0.036014571,-0.814781111];
stance.feet.left.pole = [0.213115312,-0.845224198,-0.002399339];
stance.feet.left.rot[0][1] = 162;

// Slide the stance and its three supports together within the fixed mat.
for (const hand of Object.values(stance.hands)) {
  hand.palmAt[2] += forward;
  hand.pole[2] += forward;
}
for (const prop of pose.props.slice(1)) prop.at[2] += forward;

export default pose;
