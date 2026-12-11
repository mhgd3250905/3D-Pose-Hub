/**
 * PoseHub indie studio props. Procedural source in metres, right-handed +Y up.
 * All materials can be provided by the caller's Pose Studio indie paint hook.
 */

export const VERSION = '1.1.0';

export const PALETTES = Object.freeze({
  cyclorama: Object.freeze({ surface: '#2b2c32' }),
  clock: Object.freeze({ shell: '#d15f4a', stand: '#9a513d', rim: '#e7a25b', face: '#ffe5a8', ink: '#345658', minute: '#b94c49' }),
  mat: Object.freeze({ textile: '#58a3a0', edge: '#315e72', seam: '#bdd7bd' }),
  'rolled-towel': Object.freeze({ cloth: '#f3c886', weave: '#d69a64', stripe: '#a94c67', fold: '#995b63' }),
  'dark-chair': Object.freeze({ frame: '#386664', seat: '#9eb485' }),
  'wood-chair': Object.freeze({ frame: '#ad7245', seat: '#dfaa62' }),
  speaker: Object.freeze({ shell: '#317a88', grille: '#51899b', nickel: '#e4aa5b', cone: '#415983', centre: '#d88854' }),
  'floor-lamp': Object.freeze({ metal: '#815870', linen: '#ecc373', trim: '#c47859', diffuser: '#fce3a3' }),
  'floor-timer': Object.freeze({ body: '#a1b960', edge: '#648651', face: '#fff0b8', ticks: '#36666a', marker: '#d76e4d' }),
  'training-bag': Object.freeze({ shell: '#ae86be', caps: '#7d629f', strap: '#624f79', zip: '#d3a966', lining: '#e7a6a0' }),
});

export const PROP_IDS = Object.freeze(Object.keys(PALETTES));
export const STUDIO_LIGHT = Object.freeze({
  backdrop: '#181920',
  light: Object.freeze([0, 3.8, 0, 17.8]),
  tint: '#9299a2',
  hemisphere: '#eee9e8',
  ground: '#73737d',
  key: '#fff6ec',
  fill: '#ccd4e1',
  fillIntensity: .37,
});
export const CHAIR_DEFAULTS = Object.freeze({
  'dark-chair': Object.freeze({ height: .45, width: .44, depth: .42, back: .42 }),
  'wood-chair': Object.freeze({ height: .45, width: .48, depth: .45, back: .48 }),
});
export const MAT_DEFAULTS = Object.freeze({ width: 2.12, depth: 1.08, thickness: .022, centreY: .004 });
export const STUDIO_DIMENSIONS = Object.freeze({ floorRadius: 11, coveRadius: 4.4, height: 13, floorY: -.013 });

export function chairContacts(id, dimensions = {}) {
  const defaults = CHAIR_DEFAULTS[id];
  if (!defaults) throw new RangeError('Unknown chair: ' + id);
  const { height, width, depth, back } = { ...defaults, ...dimensions };
  const postHalfWidth = .017;
  const postX = width / 2 - postHalfWidth - .01;
  const backZ = -(depth / 2 - postHalfWidth - .01);
  return {
    seat: { y: height, x: [-width / 2, width / 2], z: [-depth / 2, depth / 2] },
    rearPostTops: back < .01 ? [] : [-postX, postX].map(x => ({
      centre: [x, height + back, backZ],
      halfExtentsXZ: [postHalfWidth, postHalfWidth],
    })),
    backrestTop: back < .01 ? null : {
      y: height + .93 * back,
      x: [.01 - width / 2, width / 2 - .01],
      z: [backZ - .011, backZ + .011],
    },
  };
}

function materials(three, id, { paint, palette = {} }) {
  const colors = { ...PALETTES[id], ...palette };
  const cache = new Map();
  return (role, kind = 0, local = true) => {
    if (!cache.has(role)) {
      const color = colors[role];
      const strength = local ? .70 : .68;
      const result = paint
        ? paint(color, { kind, local, strength, role, asset: id })
        : new three.MeshStandardMaterial({ color, roughness: .94, metalness: 0 });
      result.name = id + '/' + role;
      result.userData = { ...result.userData, indieProp: { id, role, kind, local, strength } };
      cache.set(role, result);
    }
    return cache.get(role);
  };
}

function groupAt(T, name, parent, x = 0, y = 0, z = 0) {
  const group = new T.Group();
  group.name = name;
  group.position.set(x, y, z);
  parent?.add(group);
  return group;
}

function meshAt(T, parent, name, geometry, surface, x = 0, y = 0, z = 0) {
  const mesh = new T.Mesh(geometry, surface);
  mesh.name = name;
  mesh.position.set(x, y, z);
  parent.add(mesh);
  return mesh;
}

function box(T, group, name, size, position, surface) {
  return meshAt(T, group, name, new T.BoxGeometry(...size), surface, ...position);
}

function disc(T, group, name, radius, depth, position, surface) {
  const mesh = meshAt(T, group, name, new T.CylinderGeometry(radius, radius, depth, 48), surface, ...position);
  mesh.rotation.z = Math.PI / 2;
  return mesh;
}

function roundedShape(T, width, height, radius) {
  const x = width / 2, y = height / 2, r = radius;
  const out = new T.Shape();
  out.moveTo(-x + r, -y);
  out.lineTo(x - r, -y); out.quadraticCurveTo(x, -y, x, -y + r);
  out.lineTo(x, y - r); out.quadraticCurveTo(x, y, x - r, y);
  out.lineTo(-x + r, y); out.quadraticCurveTo(-x, y, -x, y - r);
  out.lineTo(-x, -y + r); out.quadraticCurveTo(-x, -y, -x + r, -y);
  return out;
}

function roundedBlock(T, parent, name, [w, h, d], r, bevel, centre, surface) {
  const shape = roundedShape(T, w - 2 * bevel, h - 2 * bevel, r - bevel);
  const geometry = new T.ExtrudeGeometry(shape, {
    depth: d - 2 * bevel, bevelEnabled: true, bevelThickness: bevel,
    bevelSize: bevel, bevelSegments: 2, curveSegments: 10,
  });
  geometry.translate(0, 0, -d / 2 + bevel);
  return meshAt(T, parent, name, geometry, surface, ...centre);
}

function makeCyclorama(T, root, paint, options) {
  const { floorRadius, coveRadius, floorY, height } = { ...STUDIO_DIMENSIONS, ...options.dimensions };
  if (floorRadius <= 0 || coveRadius <= 0 || height <= floorY + coveRadius) {
    throw new RangeError('The studio wall must extend beyond a positive floor and cove');
  }
  const profiles = [2 / 11, 5 / 11, 8 / 11, 1].map(t => [floorRadius * t, floorY]);
  for (let i = 1; i <= 24; i++) {
    const angle = Math.PI * i / 48;
    profiles.push([floorRadius + coveRadius * Math.sin(angle), floorY + coveRadius * (1 - Math.cos(angle))]);
  }
  const wallRadius = floorRadius + coveRadius;
  profiles.push([wallRadius, (floorY + coveRadius + height) / 2], [wallRadius, height]);
  const rings = 128, positions = [0, floorY, 0], uv = [.5, .5], faces = [];
  for (const [radius, y] of profiles) {
    for (let i = 0; i < rings; i++) {
      const angle = 2 * Math.PI * i / rings;
      positions.push(radius * Math.cos(angle), y, radius * Math.sin(angle));
      uv.push(i / rings, y / height);
    }
  }
  for (let i = 0; i < rings; i++) faces.push(0, 1 + (i + 1) % rings, 1 + i);
  for (let row = 0; row < profiles.length - 1; row++) {
    for (let i = 0; i < rings; i++) {
      const a = 1 + row * rings + i, b = 1 + row * rings + (i + 1) % rings;
      faces.push(a, b, a + rings, b, b + rings, a + rings);
    }
  }
  const geometry = new T.BufferGeometry();
  geometry.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  geometry.setIndex(faces);
  geometry.computeVertexNormals();
  meshAt(T, root, 'shared-graphite-cyclorama', geometry, paint('surface', .8, false));
}

function makeClock(T, root, paint) {
  const dial = groupAt(T, 'clock-dial', root, 0, 1.43, 0);
  box(T, root, 'stand', [.055, 1.16, .039], [.064, .58, 0], paint('stand', 1));
  roundedBlock(T, root, 'foot', [.26, .045, .21], .013, .004, [.063, .0225, 0], paint('stand', 1));
  disc(T, dial, 'clock-shell', .336, .053, [0, 0, 0], paint('shell', 1));
  disc(T, dial, 'bezel', .322, .013, [-.028, 0, 0], paint('rim'));
  disc(T, dial, 'paper-face', .307, .024, [-.033, 0, 0], paint('face', 1));
  const ink = paint('ink');
  for (let i = 0; i < 12; i++) {
    const angle = Math.PI * i / 6;
    const tick = box(T, dial, 'index-' + String(i + 1).padStart(2, '0'),
      [.005, i % 3 === 0 ? .035 : .017, i % 3 === 0 ? .012 : .008],
      [-.047, .261 * Math.cos(angle), .261 * Math.sin(angle)], ink);
    tick.rotation.x = angle;
  }
  const minute = groupAt(T, 'clock-minute', dial, -.053);
  const hour = groupAt(T, 'clock-hour', dial, -.058);
  box(T, minute, 'minute-pointer', [.008, .202, .011], [0, .083, 0], paint('minute'));
  box(T, hour, 'hour-pointer', [.008, .129, .017], [0, .051, 0], ink);
  minute.rotation.x = .52;
  hour.rotation.x = -1.05;
  disc(T, dial, 'axle', .013, .011, [-.064, 0, 0], paint('rim'));
}

function makeMat(T, root, paint, options) {
  const { width, depth, thickness, centreY } = { ...MAT_DEFAULTS, ...options.dimensions };
  const edge = Math.min(width, depth, thickness) * .07;
  box(T, root, 'contact-mat', [width, thickness, depth], [0, centreY, 0], paint('textile', 2));
  const seam = paint('seam', 2), binding = paint('edge', 2);
  const y = centreY + thickness / 2;
  for (const sign of [-1, 1]) {
    box(T, root, 'woven-long-edge', [width - .007, edge, .004],
      [0, y - edge / 2, sign * (depth / 2 - .006)], binding);
    box(T, root, 'woven-short-edge', [.004, edge, depth - .007],
      [sign * (width / 2 - .006), y - edge / 2, 0], binding);
    box(T, root, 'stitched-end', [.013, edge, depth - .025],
      [sign * (width / 2 - .025), y - edge / 2, 0], seam);
  }
  root.userData.contacts = { topY: y, x: [-width / 2, width / 2], z: [-depth / 2, depth / 2] };
}

function makeTowel(T, root, paint) {
  const y = .082;
  disc(T, root, 'linen-roll', .081, .274, [0, y, 0], paint('cloth', 2));
  disc(T, root, 'woven-band', .0814, .028, [.080, y, 0], paint('stripe', 2));
  for (const edge of [-1, 1]) {
    disc(T, root, 'roll-end', .072, .014, [edge * .138, y, 0], paint('weave', 2));
    disc(T, root, 'outer-fold', .056, .012, [edge * .143, y + .004, .003], paint('cloth', 2));
    disc(T, root, 'inner-fold', .038, .008, [edge * .150, y - .001, .003], paint('weave', 2));
    disc(T, root, 'fold-centre', .018, .007, [edge * .155, y + .004, .005], paint('fold', 2));
  }
}

function makeChair(T, root, paint, options) {
  const { height: H, width: W, depth: D, back: BK } = { ...CHAIR_DEFAULTS[root.name], ...options.dimensions };
  const seatThickness = .045, legWidth = .034, hasBack = BK >= .01;
  const frame = paint('frame', 1), seat = paint('seat', 1);
  const postX = W / 2 - legWidth / 2 - .01, postZ = D / 2 - legWidth / 2 - .01;
  box(T, root, 'seat', [W, seatThickness, D], [0, H - seatThickness / 2, 0], seat);
  box(T, root, 'apron', [W - .03, .06, D - .03], [0, H - seatThickness - .03, 0], frame);
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const rise = sz < 0 && hasBack ? H + BK : H - seatThickness;
      box(T, root, (sz < 0 ? 'rear' : 'front') + (sx < 0 ? '-left-post' : '-right-post'),
        [legWidth, rise, legWidth], [sx * postX, rise / 2, sz * postZ], frame);
    }
  }
  for (const sign of [1, -1]) {
    box(T, root, sign < 0 ? 'rear-rail' : 'front-rail', [W - .04, .02, .02],
      [0, .16, sign * postZ], frame);
  }
  if (hasBack) {
    box(T, root, 'backrest', [W - .02, BK * .42, .022], [0, H + BK * .72, -postZ], seat);
  }
  root.userData.contacts = chairContacts(root.name, options.dimensions);
}

function makeSpeaker(T, root, paint) {
  const cabinet = roundedBlock(T, root, 'wood-cabinet', [.60, .87, .26], .118, .009,
    [-.022, .476, 0], paint('shell', 1));
  cabinet.rotation.y = -Math.PI / 2;
  const grille = meshAt(T, root, 'acoustic-cloth', new T.ShapeGeometry(roundedShape(T, .539,.803,.092), 14),
    paint('grille', 2), -.164, .476, 0);
  grille.rotation.y = -Math.PI / 2;
  disc(T, root, 'woofer-ring', .198, .025, [-.175, .397, 0], paint('nickel'));
  disc(T, root, 'woofer-cone', .171, .024, [-.189, .397, 0], paint('cone', 2));
  disc(T, root, 'woofer-cap', .054, .030, [-.205, .397, 0], paint('centre'));
  disc(T, root, 'tweeter-rim', .049, .017, [-.177, .704, -.077], paint('nickel'));
  disc(T, root, 'tweeter', .038, .014, [-.187, .704, -.077], paint('cone', 2));
  for (const z of [-.193, .193]) {
    box(T, root, 'rubber-foot', [.176, .034, .053], [-.024, .020, z], paint('shell', 1));
  }
}

function makeLamp(T, root, paint) {
  const metal = paint('metal', 1);
  meshAt(T, root, 'base', new T.CylinderGeometry(.125, .146, .041, 32), metal, 0, .021, 0);
  meshAt(T, root, 'stem', new T.CylinderGeometry(.019, .025, 1.23, 16), metal, 0, .646, 0);
  meshAt(T, root, 'neck', new T.SphereGeometry(.044, 18, 12), metal, 0, 1.267, 0);
  const shade = groupAt(T, 'lamp-shade', root, .024, 1.369, .013);
  shade.rotation.z = -.12;
  shade.rotation.y = -.11;
  meshAt(T, shade, 'linen-cone', new T.CylinderGeometry(.084, .170, .248, 48), paint('linen', 2));
  meshAt(T, shade, 'sewn-top-band', new T.CylinderGeometry(.086, .088, .010, 48), paint('trim', 2), 0, .122, 0);
  meshAt(T, shade, 'sewn-bottom-band', new T.CylinderGeometry(.168, .171, .009, 48), paint('trim', 2), 0, -.121, 0);
  const diffuser = paint('diffuser');
  diffuser.emissive.set('#946c42');
  diffuser.emissiveIntensity = .30;
  meshAt(T, shade, 'diffusing-paper', new T.CylinderGeometry(.157, .157, .008, 40), diffuser, 0, -.122, 0);
}

function frontCylinder(T, group, name, radius, depth, position, surface) {
  const mesh = meshAt(T, group, name, new T.CylinderGeometry(radius, radius, depth, 48), surface, ...position);
  mesh.rotation.x = Math.PI / 2;
  return mesh;
}

function makeTimer(T, root, paint) {
  const body = paint('body', 1), edge = paint('edge', 1), ticks = paint('ticks');
  roundedBlock(T, root, 'stable-foot', [.223, .032, .113], .014, .004, [0, .016, -.009], edge);
  roundedBlock(T, root, 'timer-body', [.258, .266, .085], .036, .007, [0, .159, 0], body);
  frontCylinder(T, root, 'dial-collar', .107, .012, [0, .165, .046], edge);
  frontCylinder(T, root, 'dial-paper', .096, .010, [0, .165, .052], paint('face'));
  const hand = groupAt(T, 'timer-pointer', root, 0, .165, .062);
  hand.rotation.z = -.68;
  box(T, hand, 'needle', [.008, .070, .004], [0, .030, 0], paint('marker'));
  frontCylinder(T, root, 'needle-pivot', .009, .006, [0, .165, .065], ticks);
  for (let i = 0; i < 12; i++) {
    const angle = Math.PI * i / 6;
    const mark = box(T, root, 'dial-index', [.004, i % 3 === 0 ? .011 : .006, .002],
      [-.077 * Math.sin(angle), .165 + .077 * Math.cos(angle), .058], ticks);
    mark.rotation.z = angle;
  }
  roundedBlock(T, root, 'timer-button', [.062, .026, .052], .009, .002,
    [0, .298, -.004], paint('marker'));
}

function makeBag(T, root, paint) {
  roundedBlock(T, root, 'cloth-body', [.468, .223, .242], .061, .014, [0, .117, 0], paint('shell', 2));
  for (const sign of [-1, 1]) {
    const cap = roundedBlock(T, root, (sign < 0 ? 'left' : 'right') + '-end-panel',
      [.219, .194, .017], .049, .005, [sign * .224, .113, 0], paint('caps', 2));
    cap.rotation.y = Math.PI / 2;
    roundedBlock(T, root, 'strap-anchor', [.026, .120, .011], .005, .002,
      [sign * .102, .128, .120], paint('strap', 2));
  }
  roundedBlock(T, root, 'zipper-tape', [.336, .012, .018], .004, .0015,
    [0, .228, .002], paint('zip', 2));
  roundedBlock(T, root, 'zipper-tab', [.034, .010, .014], .004, .0015,
    [.148, .239, .009], paint('lining', 1));
  for (const z of [.063, -.063]) {
    const curve = new T.QuadraticBezierCurve3(new T.Vector3(-.102, .206, z),
      new T.Vector3(0, .410, z), new T.Vector3(.102, .206, z));
    meshAt(T, root, z > 0 ? 'front-handle' : 'rear-handle',
      new T.TubeGeometry(curve, 24, .0105, 8), paint('strap', 2));
  }
}

const builders = {
  cyclorama: makeCyclorama,
  clock: makeClock,
  mat: makeMat,
  'rolled-towel': makeTowel,
  'dark-chair': makeChair,
  'wood-chair': makeChair,
  speaker: makeSpeaker,
  'floor-lamp': makeLamp,
  'floor-timer': makeTimer,
  'training-bag': makeBag,
};

export function createProp(three, id, options = {}) {
  if (!Object.hasOwn(builders, id)) throw new RangeError('Unknown studio prop: ' + id);
  const root = groupAt(three, id);
  root.userData = { propId: id, assetVersion: VERSION, units: 'metres' };
  builders[id](three, root, materials(three, id, options), options);
  return root;
}

/** Refresh an approved chair's palette while retaining every local transform and contact mesh. */
export function recoatChair(chair, id, options = {}) {
  if (!Object.hasOwn(CHAIR_DEFAULTS, id)) throw new RangeError('Unknown chair: ' + id);
  const seat = chair.getObjectByName('seat') ?? chair.children.find(part => {
    const size = part.geometry?.parameters;
    return part.isMesh && size?.height === .045 && size.width >= .3 && size.depth >= .3;
  });
  if (!seat?.material) throw new Error('Seat slab is missing from the approved chair geometry');
  const three = options.three;
  if (!three && !options.paint) throw new Error('Supply the native paint hook or the Three module');
  const finish = materials(three, id, options);
  const originalSeat = seat.material;
  chair.traverse(part => {
    if (!part.isMesh) return;
    const seatOrBack = part.material === originalSeat || part.name === 'backrest';
    part.material = finish(seatOrBack ? 'seat' : 'frame', 1);
  });
  return chair;
}
