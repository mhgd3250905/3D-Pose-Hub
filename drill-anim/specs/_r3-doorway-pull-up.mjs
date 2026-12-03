// Full-range doorway pulls. Keep the r2 mounting geometry and frozen 32 mm grip.
import { build, keys, DEG, REST } from './_home-armfix-r1.mjs';
import doorway, { bar } from './h-doorway-bar-negative-pull-up-r2.js';
import { gripPoseFixed } from '../../tools/action-completion-v3-r2/fixed-bar-grip-r1.mjs';

const sides = [['left', 1], ['right', -1]];
const doorwayProps = doorway.props.filter(prop => prop.type !== 'chair')
  .map((prop, index) => index === 3 ? { ...prop, at: [0, 2.10, prop.at[2]] } :
    index === 1 || index === 2 ? { ...prop, size: [prop.size[0], 2.156, prop.size[2]] } : prop);
const step = { type: 'chair', at: [0, 0, 0.14], yaw: 0, height: 0.53, width: 0.56,
  depth: 0.53, back: 0, colour: '#6f5748', padColour: '#8e7360' };

export function doorwayPull({ id, name, nameEn, assisted }) {
  const duration = assisted ? 6 : 7;
  const rise = 0.45;
  const top = assisted ? 2.50 : 2.75;
  const lower = assisted ? 3.15 : 3.4;
  const bottom = duration - 0.55;
  const effort = keys([[0, 0], [rise, 0], [top, 1], [lower, 1], [bottom, 0]], duration);
  const position = (a, b) => t => a + (b - a) * effort(t);
  const depth = position(assisted ? -0.175 : -0.012, assisted ? -0.246 : -0.224);
  const upperLean = position(assisted ? -2 : -1, 1);
  const requestedHeight = position(assisted ? 0.904 : 0.866, 1.404);
  const palms = assisted ? bar.palm : [0, Math.sin(-8 * DEG), Math.cos(-8 * DEG)];
  const handWidth = assisted ? bar.handX : 0.213;
  const grips = Object.fromEntries(sides.map(([side, sign]) => [side, {
    bar: [sign * handWidth, bar.y, bar.z],
    axis: [assisted ? -sign : sign, 0, 0],
    palm: palms,
  }]));
  const pin = (side) => {
    const g = grips[side];
    return gripPoseFixed(side, g.bar, g.axis, g.palm);
  };
  const wrists = Object.fromEntries(sides.map(([side]) => [side, pin(side).wrist]));
  const hand = (side, sign) => ({
    mode: 'free', frame: 'world', relax: 0, ...pin(side),
    // Near the torso for the supinated pull, with a wider elbow route for the pronated grip.
    pole: [sign * (assisted ? 0.58 : 0.25), 1.20, assisted ? -0.17 : 0.04],
  });
  function pelvis(t) {
    const z = depth(t);
    const cos = Math.cos(upperLean(t) * DEG);
    const sin = Math.sin(upperLean(t) * DEG);
    const minY = sides.map(([side]) => {
      const shoulder = REST.shoulder(side);
      const wrist = wrists[side];
      const dy = shoulder[1] - REST.waist[1];
      const dz = shoulder[2] - REST.waist[2];
      const offsetY = REST.waist[1] - REST.pelvis[1] + dy * cos - dz * sin;
      const offsetZ = REST.waist[2] - REST.pelvis[2] + dy * sin + dz * cos;
      const xGap = wrist[0] - shoulder[0];
      const zGap = wrist[2] - offsetZ - z;
      // Leave a small flexion reserve so the hands never fall short of the shaft.
      const reach = 0.48442;
      return wrist[1] - Math.sqrt(reach ** 2 - xGap ** 2 - zGap ** 2) - offsetY;
    });
    return [0, Math.max(requestedHeight(t), ...minY), z];
  }
  const foot = (sign) => ({
    mode: 'floor', at: assisted ? [sign * 0.107, 0.085] : t => [sign * 0.104, depth(t) - 0.196],
    heading: sign * 3, pitch: 0,
    lift: assisted ? step.height + 0.0004 : t => pelvis(t)[1] - 0.790,
    pole: t => [sign * 0.18, pelvis(t)[1] - 0.31, (assisted ? 0.79 : 0.38) + depth(t)],
  });
  const motion = build(duration, {
    pelvis, hips: { up: [0, 1, 0], front: [0, 0, 1] },
    chest: { waist: [[[1, 0, 0], upperLean]] },
    hands: { left: hand('left', 1), right: hand('right', -1) },
    feet: { left: foot(1), right: foot(-1) },
    constraints: [], solve: { vars: [] },
  }, { effort });
  return {
    id, name, nameEn, sourceBatch: 'full-body-gaps-r3', fps: 30, size: 1080,
    alignClavicles: false, v5: { groundShadow: false, hubGraspHands: ['left', 'right'] },
    timeline: { duration, tracks: motion.tracks }, pose: { base: motion.base, deltas: motion.deltas },
    highlight: { groups: ['lats', 'biceps', 'scapular'], pulseTrack: 'effort', pulseBase: 0.3 },
    camera: { ...doorway.camera, dir: [0.82, 0.16, -1], at: top, pad: 0.40 },
    frame: doorway.frame, stillAt: top, keyFrames: [0, rise, (rise + top) / 2, top, lower, (lower + bottom) / 2, bottom, duration],
    props: assisted ? [...doorwayProps, step] : doorwayProps,
    qa: { pins: ['handL', 'handR', ...(assisted ? ['footL', 'footR'] : [])].map(c => ({ c, when: 'always' })), allowContact: [] },
    pullUp: { assisted, rise, top, lower, bottom, grips },
  };
}
