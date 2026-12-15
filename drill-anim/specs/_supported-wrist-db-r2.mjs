import { P, wristDbDrill } from './_wrist-db-r1.mjs';
import { keys } from '../lib/home-anim.mjs';

// Flat stool beside the bench. Leave the wrist past the front edge and the rear feet clear of the bench feet.
export function supportedWristDb(kind, id, name, nameEn, camera) {
  const E = [-0.31, 0.694, 0.205];
  const phase = keys([[0, 0], [2, 1], [2.5, 1]], 4.5);
  const turn = 84;
  // Match the forearm to the hand throughout the roll. For the lever only the hand changes orientation.
  const roll = kind === 'pro' ? -turn : turn;
  const s = wristDbDrill(kind, id + '-r2', name, nameEn, {
    camera,
    E, pole: E, W: [-0.31, 0.675, 0.432], rollDrop: 0,
    radial: 25, turn,
    elbowTwistR: kind === 'lever' ? 122 : t => 122 + roll * phase(t),
    stool: { ...P.stool, top: 0.646, z0: 0.125 },
    restL: { wrist: [0.26, 0.54, 0.18], finger: [0.05, -0.9, 0.4], normal: [-1, 0, 0] },
    elbowTwistL: -65,
  });
  return {...s, revisionOf:id, reviewed:false, releaseEligible:false};
}
