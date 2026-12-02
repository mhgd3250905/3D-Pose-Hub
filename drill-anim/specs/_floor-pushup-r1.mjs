// The planted wrists stay fixed. As the straight body lowers, the ankles roll
// over the toe contact using the pitch/offset pair from t-pseudo-planche-pushup-v2.
export function floorPushup({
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
  const hand = sign => ({
    mode: 'floor', at: [-sign * stagger, sign * halfWidth],
    finger: [-1, -sign * fingerIn], pole: [0.42, 0.29, sign * (halfWidth + elbowFlare)],
  });
  const foot = (sign, depth) => ({
    mode: 'floor', at: [1.245 - 0.047 * depth, sign * 0.10], heading: -90,
    pitch: 76.2 + 13.8 * depth,
  });
  const reach = (limb, angle, weight) => ({ type: 'reach', limb, angle, weight });
  const fit = ['head', 'leftPalm', 'rightPalm', 'leftElbow', 'rightElbow',
    'leftToe', 'rightToe', 'pelvis', 'leftShoulder', 'rightShoulder'];
  return {
    id, name, nameEn, fps: 30, size: 1080, alignClavicles: false,
    modelProfile: 'training-human-v2plus',
    v2plus: { outfit: 'compression', torso: 'base', limbs: 'base', hands: 'base', skin: 'realistic' },
    timeline: { duration, tracks: { down: depthKeys } },
    pose: {
      base: {
        pelvis: [0.44, 0.40, 0],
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
          {}, {}, {}, {}, { value: -0.055 }],
        feet: { left: foot(1, 1), right: foot(-1, 1) },
      } },
    },
    highlight: { groups: ['chest', 'triceps'], side: 'both', pulseTrack: 'down', pulseBase: 0.3 },
    camera: { dir: view, fit, pad: 0.12, k: 1, drift: 0, at: bottom },
    frame: { mode: 'fit', width: 800, cx: 512, cy: 520 },
    keyFrames: [0, topRest + down / 2, bottom, topRest + down + hold + press],
    stillAt: bottom,
    props: [{ type: 'mat', at: [0.49, 0, 0], size: [1.93, Math.max(0.69, 2 * halfWidth + 0.19), 0.006] }],
    qa: {
      pins: ['handL', 'handR', 'footL', 'footR'].map(c => ({ c, when: 'always' })),
      straight: ['left', 'right'].flatMap(side => [
        { j: 'knee.' + side, min: 171 },
        { j: 'elbow.' + side, min: 170, when: 'params.down<0.001' },
      ]),
      allowContact: ['upperArmR|torso', 'upperArmL|torso', 'forearmR|torso', 'forearmL|torso'],
    },
  };
}
