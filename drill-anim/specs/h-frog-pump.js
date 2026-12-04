// h-frog-pump 青蛙泵臀桥 (Frog Pump) · fitness-b1 (2026-12-04, sandbox draft).
// Supine, arms long on the mat; the soles pressed together with the heels about a foot from the glutes and the knees dropped out
// to the sides (hips abducted / externally rotated, feet rolled onto their outer edges). Drive through the outer edges of the feet
// and squeeze the glutes to lift the pelvis until shoulders-hips form a line (no lumbar arch, ribs down), hold 1 s, lower 2 s.
// The feet stay pinned (fixed ankle targets, nothing slides); shoulders and head stay on the mat.
// Trunk / arms / solve of o-floor-glute-bridge (head -X, face up +Y, body left -Z); only the feet and the cadence change.
// Loop 8 s = 2 reps of 4 s, tempo 1-1-2: 0.2 s down, 1.0 s up, 1.0 s top hold, 1.8 s down.
import bridge from './o-floor-glute-bridge.js';
const spec = structuredClone(bridge);
spec.id = 'h-frog-pump'; spec.name = '青蛙泵臀桥'; spec.nameEn = 'Frog Pump';
const AX = 0.36, AY = 0.097, AZ = 0.052, ROLL = 68;
const foot = s => ({ // s = -1 left (-Z), +1 right (+Z); toes point away from the head (+X), sole turned toward the other foot
  mode: 'free', frame: 'world', ankle: [AX, AY, s * AZ],
  rot: [[[0, 1, 0], 90], [[1, 0, 0], s * ROLL]],
  poleLow: [-s * 0.9, -0.1, 0.6],   // body-local (as o-floor-glute-bridge): knee out to the side and up
});
spec.pose.base.feet = { left: foot(-1), right: foot(1) };
// bottom: glutes resting on (not sunk into) the mat
Object.assign(spec.pose.base.constraints.find(c => c.joint === 'pelvis'), { value: 0.152, weight: 2 });
// bottom (r2): the back of the head rests on the mat (was 13 mm above it): the hub rig keeps the head rigid with the chest, so the
// V5 head bone is extended a little (occiput down onto the mat, face to the ceiling, see tools/v5/runtime/v5-hub.js headFlexDeg)
spec.v5 = { ...(spec.v5 ?? {}), headFlexDeg: -8 };
// top (r2, Hark review): the pelvis clearly lifts off the mat, shoulders-hips close to one line (hip joint ~0.30 m, pelvis ~0.22 m clear)
spec.pose.deltas.lift.hips = { rot: [[[0, 0, 1], 34]] };
spec.pose.deltas.lift.chest = { waist: [[[0, 0, 1], -20.5]] };
spec.pose.deltas.lift.constraints[3] = { value: 0.31, weight: 3 };
const rep = st => [[st + 0.2, 0], [st + 1.2, 1], [st + 2.2, 1], [st + 3.9, 0]];
spec.timeline.tracks.lift = [[0, 0], ...rep(0), ...rep(4).slice(0, 3), [7.9, 0]];
spec.qa = { pins: [{ c: 'handR', when: 'always' }, { c: 'handL', when: 'always' }], allowContact: bridge.qa?.allowContact ?? [] };
spec.highlight = { groups: ['glute-max', 'adductors'], side: 'both', pulseTrack: 'lift', pulseBase: 0.3 };
spec.camera = { dir: [0.55, 0.55, 0.75], fit: ['head', 'pelvis', 'leftKnee', 'rightKnee', 'leftToe', 'rightToe', 'leftPalm', 'rightPalm'], pad: 0.13, k: 1, drift: 0, at: 1.7 };
spec.keyFrames = [0.1, 0.7, 1.7, 3.1];
spec.stillAt = 1.7;
export default spec;
