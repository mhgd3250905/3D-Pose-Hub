// h-pushup 标准俯卧撑 (Push-Up) · fitness-b1 (2026-12-04, sandbox draft).
// High plank, straight arms, hands a little wider than the shoulders, body one line from head to heels. Lower 2 s until the
// chest is about a fist above the mat with the elbows ~45 deg from the torso, no pause, press up 1 s and lock the elbows.
// Planted palms and toes (toes roll over the contact as in _floor-pushup-r1). Loop 8 s = 2 reps of 4 s.
import { floorPushup } from './_floor-pushup-r1.mjs';
const spec = floorPushup({ id: 'h-pushup', name: '标准俯卧撑', nameEn: 'Push-Up', down: 2.0, hold: 0.1, press: 1.0 });
export default spec;
