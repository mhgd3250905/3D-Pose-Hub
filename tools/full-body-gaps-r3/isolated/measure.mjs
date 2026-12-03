export function installMeasurement() {
    const T = __toonT;
    const V5 = window.__v5;
    const meshes = [];
    V5.root.traverse(mesh => {
      if (!mesh.isSkinnedMesh || !mesh.visible || mesh.userData.__outline) return;
      const { position, skinIndex, skinWeight } = mesh.geometry.attributes;
      if (!skinIndex || !skinWeight) return;
      const boneNames = mesh.skeleton.bones.map(b => b.name);
      const groups = [];
      for (let index = 0; index < position.count; index++) {
        let bone = 0, weight = -1;
        for (let component = 0; component < 4; component++) {
          const w = skinWeight.getComponent(index, component);
          if (w > weight) {
            weight = w;
            bone = skinIndex.getComponent(index, component);
          }
        }
        const name = boneNames[bone];
        if (!name) continue;
        const shoe = /Foot/.test(name);
        if (shoe || index % 2 === 0) groups.push({ index, name });
      }
      if (groups.length) meshes.push({ mesh, groups });
    });
    function boxChildren(object) {
      const boxes = [];
      object.traverse(child => {
        if (!child.isMesh || child.geometry.type !== 'BoxGeometry') return;
        child.geometry.computeBoundingBox();
        boxes.push({ child, box: child.geometry.boundingBox });
      });
      return boxes;
    }
    const props = __props.list.filter(obj => ['chair', 'wall'].includes(obj.userData.spec.type))
      .map(obj => ({ obj, boxes: boxChildren(obj) }));
    const point = new T.Vector3(), local = new T.Vector3(), world = new T.Vector3();
    function sd(p, b) {
      local.copy(p).applyMatrix4(b.inverse);
      const dx = Math.max(b.box.min.x - local.x, local.x - b.box.max.x);
      const dy = Math.max(b.box.min.y - local.y, local.y - b.box.max.y);
      const dz = Math.max(b.box.min.z - local.z, local.z - b.box.max.z);
      return Math.hypot(Math.max(dx, 0), Math.max(dy, 0), Math.max(dz, 0))
        + Math.min(Math.max(dx, dy, dz), 0);
    }
    window.measureIsolatedR3 = function(action) {
      const body = V5.pose();
      V5.root.updateMatrixWorld(true);
      for (const { boxes } of props) for (const b of boxes) { b.inverse = b.child.matrixWorld.clone().invert(); b.bounds = b.box.clone().applyMatrix4(b.child.matrixWorld).expandByScalar(0.07); }
      const metric = {}; const worstProps = {}; const shoeProfile = {}; const wrapSection = [];
      const min = (key, val) => { if (!(key in metric) || val < metric[key]) metric[key] = val; };
      const max = (key, val) => { if (!(key in metric) || val > metric[key]) metric[key] = val; };
      const isCalf = action.includes('calf-raise'), isWrist = action.includes('wrist-ulnar');
      const footInverse = V5.bones.rightFoot.matrixWorld.clone().invert();
      const rightBand = action.includes('ankle-eversion') || action.includes('hip-external');
      const cuff = __props.list.find(o => o.userData.spec.type === 'ankleStrap');
      const cuffInverse = cuff?.matrixWorld.clone().invert();
      const bands = rightBand ? __props.list.filter(o => o.userData.band).map(o => {
        const spec = o.userData.spec;
        const a = __props.pt(spec.from), b = __props.pt(spec.to);
        const d = b.clone().sub(a);
        return { a, d, l2: d.lengthSq(), r: spec.r, bounds: new T.Box3().setFromPoints([a, b]).expandByScalar(0.03) };
      }) : [];
      if (bands.length) metric.freeBandLength = Math.sqrt(bands.at(-1).l2);
      for (const { mesh, groups } of meshes) {
        mesh.skeleton.update();
        for (const { index, name } of groups) {
          mesh.getVertexPosition(index, point).applyMatrix4(mesh.matrixWorld);
          const foot = name.includes('Foot'), left = name.startsWith('left');
          if (foot) {
            min(left ? 'leftShoeFloor' : 'rightShoeFloor', point.y);
            if (action.includes('ankle-eversion') && !left) {
              local.copy(point).applyMatrix4(footInverse);
              if (Math.abs(local.z - 0.126) < 0.004) wrapSection.push([local.x, local.y]);
            }
            if (isCalf && !left) {
              local.copy(point).applyMatrix4(footInverse);
              const key = String(Math.round(local.z * 200));
              if (shoeProfile[key] === undefined || local.y < shoeProfile[key]) shoeProfile[key] = local.y;
              const lip = props[0].obj.userData.spec.at[2];
              if (point.z >= lip && point.z <= lip + 0.3) min('forefootTreadTop', point.y - 0.175);
              if (point.z < lip - 0.09) min('heelVsTreadTop', point.y - 0.175);
            }
          }
          for (const [p, { boxes }] of props.entries()) {
            for (const [b, box] of boxes.entries()) {
              if (!box.bounds.containsPoint(point)) continue;
              const distance = sd(point, box);
              if (p === 0 && b === 0 && !isCalf && /pelvis|Thigh/.test(name)
                && local.x >= box.box.min.x && local.x <= box.box.max.x
                && local.z >= box.box.min.z && local.z <= box.box.max.z && point.y > 0.34) {
                min('seatSupportMinY', point.y);
              }
              if (!worstProps[p] || distance < worstProps[p].distance) {
                worstProps[p] = { distance, vertex: point.toArray(), name, mesh: mesh.name, part: b };
              }
              min('propBody' + p, distance);
              if (p === 0 && b === 0 && !isCalf && /pelvis|Thigh/.test(name)) min('seatBottom', distance);
              if (isCalf && p === 5 && b === 0 && name.startsWith('leftHand')) min('leftRailPalm', distance);
              if (isWrist && p === 1 && b === 0 && name.startsWith('rightForearm')) min('workingForearmTop', distance);
            }
          }
          if (cuff && /^right(?:Shin|Foot)/.test(name)) {
            local.copy(point).applyMatrix4(cuffInverse);
            if (Math.abs(local.y) <= cuff.userData.spec.width / 2) {
              const gap = cuff.userData.r - Math.hypot(local.x, local.z);
              min('cuffGap', gap);
            }
          }
          for (const [i, band] of bands.entries()) {
            if (!band.bounds.containsPoint(point)) continue;
            const d = local.copy(point).sub(band.a).dot(band.d) / band.l2;
            if (d < 0 || d > 1) continue;
            world.copy(band.a).addScaledVector(band.d, d);
            const gap = world.distanceTo(point) - band.r;
            min('bandBody', gap);
            if (i < bands.length - 1) min('wrapSeg' + i, gap);
            if (!(foot && !left && i < bands.length - 1)) min('bandBodyAwayFromWrap', gap);
          }
        }
      }
      if (isWrist) {
        V5.root.getObjectByName('V5_GripDumbbell').traverse(mesh => {
          if (!mesh.isMesh || mesh.userData.__outline) return;
          const points = mesh.geometry.attributes.position;
          for (let i = 0; i < points.count; i++) {
            point.fromBufferAttribute(points, i).applyMatrix4(mesh.matrixWorld);
            for (const box of props[1].boxes) min('dumbbellToTable', sd(point, box));
          }
        });
      }
      if (isCalf) {
        const ankle = V5.bones.rightFoot;
        for (const [name, length] of [['heelMarker', -0.110], ['forefootMarker', 0.165]]) {
          const p = new T.Vector3(0, -0.0838, length).applyMatrix4(ankle.matrixWorld);
          max(name + 'Height', p.y);
          min(name + 'Depth', p.z);
        }
      }
      return { metric, worstProps, shoeProfile, wrapSection, boneAxes: Object.fromEntries(['leftHand', 'rightHand', 'rightFoot', 'rightShin', 'rightThigh']
        .map(k => [k, V5.bones[k].getWorldQuaternion(new T.Quaternion()).toArray()])), ...body };
    };
  }
