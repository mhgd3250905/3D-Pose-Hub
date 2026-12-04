import { keys } from '../lib/home-anim.mjs';

export const duration = 4;
export const sideSign = side => side === 'left' ? -1 : 1;
const rightHandTravel = keys([[0, 0], [0.17, 0], [0.83, 1], [2.17, 1], [2.83, 0]], duration);
const leftHandTravel = keys([[0, 0], [1.17, 0], [1.83, 1], [3.17, 1], [3.83, 0]], duration);

export function crawlStride(distance, shift) {
  function handTravel(side, time) {
    return distance * (side === 'right' ? rightHandTravel(time) : leftHandTravel(time));
  }
  function handLift(side, time) {
    const t = (time % duration + duration) % duration;
    const step = Math.floor(t);
    if ((step % 2 === 0) !== (side === 'right')) return 0;
    const u = Math.min(1, Math.max(0, (t - step - 0.045) / 0.91));
    return Math.sin(Math.PI * u) ** 2;
  }
  return {
    handTravel,
    handLift,
    footTravel: (side, time) => handTravel(side === 'left' ? 'right' : 'left', time),
    footLift: (side, time) => handLift(side === 'left' ? 'right' : 'left', time),
    advance: time => (handTravel('left', time) + handTravel('right', time)) / 2,
    lateral: time => shift * (handLift('left', time) - handLift('right', time)),
  };
}

export function floorPalm({ at, pole, direction, lift, weight }) {
  return {
    plant: { mode: 'floor', at, finger: direction, pole },
    free: { mode: 'free', frame: 'world', relativeToPlant: true, wrist: [0, lift, 0],
      finger: [direction[0], 0, direction[1]], normal: [0, -1, 0], pole },
    w: weight,
    relax: 0,
  };
}
