// h-block-deficit-pushup 瑜伽砖深幅俯卧撑 (deficit push-up, hands on two yoga blocks) · fitness-b9 (Hark, 2026-12-04, branch
// qua/fitness-b9-hark). Straight-body push-up with each hand flat on a yoga block laid flat (10 cm high, long side along the body),
// so the chest can lower further than in the floor push-up (deeper range); body one straight line from head to
// heels, head and neck neutral, elbows about 30-45 deg from the body; 2 reps in 8 s, last frame = first frame.
// Copy of drill-anim/specs/_floor-pushup-r1.mjs (main, h-standard-pushup) with three changes: the hands are 'fingertips' hand mode on
// the block tops (as t-tuck-lsit-hold, main) instead of floor hands; the pelvis seed and elbow pole are raised by the block height;
// the bottom lowers the shoulder line further (joint shoulderCenter value SC_DOWN instead of -0.055) and the bottom elbow angle is
// BOTTOM. Blocks = mat props with block:true (measured as boxes by the check). Solver and everything else as the floor push-up.
// Round 2: round 1 passed warnings 0 / pins 0 / palms on the blocks (0.7, 1.6 mm) but read V5 elbow pinch 0.75 with a V5 elbow twist
// growing with the depth to L +87.6 / R -87.6 deg at the bottom: a hub forearm roll (elbowTwist) 0 at the top and -side x ETW at the
// bottom (base + down-track delta, linear in the depth like the measured twist) cancels it, as the b8 band row's elbowTwist.
export const CAL = { BH: 0.102, HAND_CLEAR: 0.0055, SC_DOWN: -0.11, BOTTOM: 72, ETW: 88 };
function blockPushup({
  id, name, nameEn, halfWidth = 0.215, stagger = 0, fingerIn = 0,
  elbowFlare = 0.30, bottomAngle = 78, down = 1.55, hold = 0.20,
  press = 1.20, reps = 2, view = [-0.56, 0.34, 1],
}) {
  const duration = 8;
  const period = duration / reps;
  const topRest = (period - down - hold - press) / 2;
  const depthKeys = [[0, 0]];
  for (let rep = 0; rep < reps; rep++) {
    const start = rep * period + topRest;
    depthKeys.push([start, 0], [start + down, 1],
      [start + down + hold, 1], [start + down + hold + press, 0]);
  }
  const bottom = topRest + down + hold / 2;
  const hand = (sign, depth = 0) => ({
    mode: 'fingertips', elbowTwist: +(-sign * CAL.ETW * depth).toFixed(3), at: [-sign * stagger, sign * halfWidth], floor: CAL.BH, clear: CAL.HAND_CLEAR,
    finger: [-1, 0, -sign * fingerIn], normal: [0, -1, 0], pole: [0.42, 0.29 + CAL.BH, sign * (halfWidth + elbowFlare)],
  });
  const foot = (sign, depth) => ({
    mode: 'floor', at: [1.245 - 0.047 * depth, sign * 0.10], heading: -90,
    pitch: 76.2 + 13.8 * depth,
  });
  const reach = (limb, angle, weight) => ({ type: 'reach', limb, angle, weight });
  const fit = ['head', 'leftPalm', 'rightPalm', 'leftElbow', 'rightElbow',
    'leftToe', 'rightToe', 'pelvis', 'leftShoulder', 'rightShoulder'];
  return {
    id, name, nameEn, sourceBatch: 'fitness-b9', fps: 30, size: 1080, alignClavicles: false,
    modelProfile: 'training-human-v2plus',
    v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
    timeline: { duration, tracks: { down: depthKeys } },
    pose: {
      base: {
        pelvis: [0.44, 0.40 + CAL.BH * 0.75, 0],
        hips: { up: [-1, 0, 0], front: [0, -1, 0], rot: [[[0, 0, 1], -15]] },
        hands: { left: hand(1), right: hand(-1) },
        feet: { left: foot(1, 0), right: foot(-1, 0) },
        constraints: [
          reach('leftArm', 178.5, 5), reach('rightArm', 178.5, 5),
          reach('leftLeg', 178, 4), reach('rightLeg', 178, 4),
          { type: 'legAlign', limb: 'leftLeg', flex: 0, weight: 0.3 },
          { type: 'legAlign', limb: 'rightLeg', flex: 0, weight: 0.3 },
          { type: 'joint', joint: 'shoulderCenter', axis: [1, 0, 0], value: 0, weight: 0.3 },
        ],
        solve: { vars: ['px', 'py', 'h0'], reg: { px: 1, py: 1, h0: 0.01 } },
      },
      deltas: { down: {
        constraints: [{ angle: bottomAngle + stagger * 32 }, { angle: bottomAngle - stagger * 32 },
          {}, {}, {}, {}, { value: CAL.SC_DOWN }],
        feet: { left: foot(1, 1), right: foot(-1, 1) },
        hands: { left: hand(1, 1), right: hand(-1, 1) },
      } },
    },
    highlight: { groups: ['chest', 'triceps'], side: 'both', pulseTrack: 'down', pulseBase: 0.3 },
    camera: { dir: view, fit, pad: 0.12, k: 1, drift: 0, at: bottom },
    frame: { mode: 'fit', width: 800, cx: 512, cy: 520 },
    keyFrames: [0, topRest + down / 2, bottom, topRest + down + hold + press],
    stillAt: bottom,
    props: [{ type: 'mat', at: [0.49, 0, 0], size: [1.93, Math.max(0.69, 2 * halfWidth + 0.19), 0.006] },
      ...[1, -1].map(sign => ({ type: 'mat', block: true, required: true, at: [0.02, CAL.BH, sign * halfWidth], size: [0.229, 0.152, CAL.BH], colour: '#c9a26a', edgeColour: '#b48d58' }))],
    qa: {
      pins: ['handL', 'handR', 'footL', 'footR'].map(c => ({ c, when: 'always' })),
      straight: ['left', 'right'].flatMap(side => [
        { j: 'knee.' + side, min: 171 },
        { j: 'elbow.' + side, min: 170, when: 'params.down<0.001' },
      ]),
      allowContact: ['upperArmR|torso', 'upperArmL|torso', 'forearmR|torso', 'forearmL|torso'],
    },
    status: { reviewed: false, releaseEligible: false, qaStatus: 'sandbox-preview-awaiting-render-and-user-review' },
  };
}

export default blockPushup({ id: 'h-block-deficit-pushup', name: '瑜伽砖深幅俯卧撑', nameEn: 'Deficit Push-Up on Yoga Blocks', bottomAngle: CAL.BOTTOM });
