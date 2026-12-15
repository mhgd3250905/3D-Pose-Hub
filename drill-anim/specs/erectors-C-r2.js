import base from './erectors-C-et1-va1.js';
const s = structuredClone(base);
s.id = 'erectors-C-r2';
s.revisionOf = 'erectors-C-et1';
// Keep the extended rail. Offset the thigh pads 2.55 mm along the chair normal.
s.props[0].pad[1] -= .0018;
s.props[0].pad[2] += .0018;
// Stagger the crossed hands in chest space. The wrists travel with the trunk.
s.pose.base.hands = {
  left: { mode: 'free', frame: 'chest', wrist: [-.05, 1.29, .26], poleUp: [.16, 1.08, .55],
    finger: [-.8, .43, -.22], normal: [0, -.25, -1], elbowTwist: -125 },
  right: { mode: 'free', frame: 'chest', wrist: [.07, 1.35, .184], poleUp: [-.14, 1.13, .33],
    finger: [.8, .43, -.17], normal: [0, -.25, -1], elbowTwist: -86 },
};
export default s;
