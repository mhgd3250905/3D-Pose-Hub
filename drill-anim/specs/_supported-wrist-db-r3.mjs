import { P, wristDbDrill } from './_wrist-db-r1.mjs';

// Keep each elbow a hinge. V5 distributes hand rotation along its forearm twist chain.
export function supportedWristDb(kind, id, name, nameEn, camera) {
  const E = [-0.31, 0.694, 0.205];
  const s = wristDbDrill(kind, id + '-r3', name, nameEn, {
    camera,
    E, pole: E, W: [-0.31, 0.675, 0.432], rollDrop: 0,
    radial: 25, turn: 84,
    upperArmTwistR: 34.62, elbowTwistR: 91.6,
    // The wrist clears the stool front and its rear feet clear the bench feet.
    stool: { ...P.stool, top: 0.646, z0: 0.125 },
    restL: { wrist: [0.26, 0.54, 0.18], finger: [0.05, -0.9, 0.4], normal: [-1, 0, 0] },
    upperArmTwistL: 33.68, elbowTwistL: -6.94,
  });
  return { ...s, revisionOf: id, reviewed: false, releaseEligible: false };
}
