/* EP.05 editorial props, measured in metres.
 * ep05Table: world centre at floor, +Y up, default 0.76 x 0.76 m top at 0.74 m.
 * ep05Broom: local +X points toward the bristles, origin at the lower grasp.
 *            wood shaft 1.20 m long and 0.025 m thick.
 */
(function () {
  const props = window.__props;
  if (!props) return;
  const addBaseProp = props.add;
  const three = window.__toonT;

  function box(group, material, size, position) {
    const mesh = new three.Mesh(new three.BoxGeometry(...size), material);
    mesh.position.set(...position);
    group.add(mesh);
    return mesh;
  }

  function ep05Table(theme, spec) {
    const group = new three.Group();
    const width = spec.width ?? 0.76;
    const height = spec.height ?? 0.74;
    const top = 0.046;
    const leg = 0.055;
    const frame = props.mat(theme, {base: '#866248', rimK: 0.4});
    const surface = props.mat(theme, {base: '#b7885d', rimK: 0.5});
    box(group, surface, [width, top, width], [0, height - top / 2, 0]);
    box(group, frame, [width - .08, .07, width - .08], [0, height - top - .035, 0]);
    for (const sideX of [-1,1]) {
      for (const sideZ of [-1,1]) {
        const inset = width / 2 - leg / 2 - .045;
        box(group, frame, [leg, height-top, leg], [sideX * inset, (height-top) / 2, sideZ * inset]);
      }
    }
    group.userData.qaPrims = [{
      c: [0,height-top/2,0], ax: [[1,0,0],[0,1,0],[0,0,1]], h: [width/2,top/2,width/2],
    }];
    return group;
  }

  function ep05Broom(theme) {
    const group = new three.Group();
    const shaft = props.mat(theme, {base: '#b89466', rimK: .45});
    const band = props.mat(theme, {base: '#54463c', rimK: .35});
    const wood = new three.Mesh(new three.CylinderGeometry(.0125,.0125,1.20,24),shaft);
    wood.rotation.z = Math.PI/2;
    wood.position.x = .545;
    group.add(wood);
    box(group, band, [.076,.264,.054], [1.149,0,0]);
    box(group, band, [.017,.278,.059], [1.186,0,0]);

    const bristleColors = ['#a2794d','#b68e55','#93704b'];
    const bristleMaterials = bristleColors.map(base => props.mat(theme,{base,rimK:.16}));
    for (let tuft = 0; tuft < 21; tuft++) {
      const u = (tuft - 10) / 10;
      const baseY = u * .117;
      const edgeY = u * .205;
      const tipX = 1.369 - .042 * Math.abs(u) + .004 * Math.sin(tuft * 2);
      const shape = new three.Shape();
      shape.moveTo(1.184,baseY-.007);
      shape.lineTo(tipX,edgeY-.011);
      shape.lineTo(tipX+.003,edgeY+.010);
      shape.lineTo(1.184,baseY+.007);
      shape.closePath();
      const geometry = new three.ExtrudeGeometry(shape,{depth:.029,steps:1,bevelEnabled:false});
      geometry.translate(0,0,-.0145);
      group.add(new three.Mesh(geometry,bristleMaterials[tuft % bristleMaterials.length]));
    }
    group.userData.qaPrims = [{a: [-.055,0,0], b: [1.145,0,0], r: .0125}];
    return group;
  }

  const factories = {ep05Table,ep05Broom};
  props.add = function (theme, spec) {
    const factory = factories[spec.type];
    if (!factory) return addBaseProp(theme,spec);
    const group = factory(theme.props,spec);
    group.name = 'prop_' + spec.type;
    group.userData.spec = spec;
    group.traverse(object => { object.frustumCulled = false; });
    flareInspector.viewer.scene.add(group);
    props.list.push(group);
    props.place(group);
    return group;
  };
  props.types = [...new Set([...props.types,...Object.keys(factories)])];
})();
