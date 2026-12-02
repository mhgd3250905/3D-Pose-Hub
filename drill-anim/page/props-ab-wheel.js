// Kneeling ab-wheel: translate along its axle-normal direction and roll at v/r.
(function installAbWheel() {
  const props = window.__props;
  if (!props) return;
  const getThree = () => window.__toonT;
  const addExisting = props.add;
  const placeExisting = props.place;

  props.add = function addProp(theme, spec) {
    if (spec.type !== 'abWheel') return addExisting(theme, spec);
    const { radius, width, gripX, gripLength, gripRadius, startZ, travelParam } = spec;
    const wheelEdge = width / 2;
    if (![radius, width, gripX, gripLength, gripRadius].every(value => Number.isFinite(value) && value > 0)
      || !Number.isFinite(startZ) || !travelParam || gripX - gripLength / 2 <= wheelEdge) {
      throw new Error('Invalid abWheel dimensions or travel parameter');
    }

    const T = getThree();
    const wheel = new T.Group();
    const rotor = new T.Group();
    wheel.name = 'prop_abWheel';
    rotor.name = 'abWheelRotor';
    wheel.add(rotor);
    const rubber = props.mat(theme.props, { base: '#333640', rimK: 0.35 });
    const sidewall = props.mat(theme.props, { base: '#477579', rimK: 0.55 });
    const steel = props.mat(theme.props, { base: '#828d94', rimK: 0.55 });
    const mark = props.mat(theme.props, { base: '#a3cfd0', rimK: 0.35 });
    const cylinder = (parent, name, r, length, x, material, segments = 48) => {
      const mesh = new T.Mesh(new T.CylinderGeometry(r, r, length, segments), material);
      mesh.name = name;
      mesh.rotation.z = -Math.PI / 2;
      mesh.position.x = x;
      parent.add(mesh);
      return mesh;
    };

    cylinder(rotor, 'abWheelTire', radius, width, 0, rubber, 96);
    for (const side of [-1, 1]) {
      cylinder(rotor, 'abWheelSidewall', radius * 0.74, 0.004, side * (wheelEdge + 0.002), sidewall);
      cylinder(rotor, 'abWheelHub', radius * 0.18, 0.006, side * (wheelEdge + 0.005), steel);
      for (const angle of [0, 2.2, 4.25]) {
        const indicator = cylinder(rotor, 'abWheelRotationMark', radius * 0.065, 0.003,
          side * (wheelEdge + 0.0045), mark, 16);
        indicator.position.y = Math.cos(angle) * radius * 0.54;
        indicator.position.z = Math.sin(angle) * radius * 0.54;
      }
      cylinder(wheel, 'abWheelGrip', gripRadius, gripLength, side * gripX, rubber, 32);
      cylinder(wheel, 'abWheelEndCap', gripRadius * 1.06, 0.006,
        side * (gripX + gripLength / 2 + 0.003), sidewall, 32);
    }
    cylinder(wheel, 'abWheelAxle', gripRadius * 0.55, (gripX + gripLength / 2) * 2, 0, steel, 24);

    wheel.userData.spec = spec;
    wheel.userData.rotor = rotor;
    wheel.userData.qaPrims = [-1, 1].map(side => ({
      a: [side * gripX - gripLength / 2, 0, 0],
      b: [side * gripX + gripLength / 2, 0, 0],
      r: gripRadius,
    }));
    wheel.traverse(object => { object.frustumCulled = false; });
    flareInspector.viewer.scene.add(wheel);
    props.list.push(wheel);
    props.place(wheel);
    return wheel;
  };

  props.place = function placeProp(object) {
    const spec = object.userData.spec;
    if (spec.type !== 'abWheel') return placeExisting(object);
    const travel = window.__drill?.currentDescriptor?.[spec.travelParam] ?? 0;
    object.position.set(0, (spec.floorY ?? 0) + spec.radius, spec.startZ + travel);
    object.userData.rotor.rotation.x = travel / spec.radius;
    object.updateMatrixWorld(true);
  };

  props.types = [...new Set([...props.types, 'abWheel'])];
})();
