import base from './t-crab-walk-in-place.js';

// Set only cranial flexion. Keep the neck bone, contacts and gait from the accepted cycle.
const frameCount = Math.round(base.timeline.duration * base.fps);
const head = Array.from({ length: frameCount }, () => [0, 0, 0, 0, 50]);

export default {
  ...base,
  v5r2: { fps: base.fps, head },
};
