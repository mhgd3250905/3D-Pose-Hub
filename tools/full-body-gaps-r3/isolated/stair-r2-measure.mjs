import * as T from 'three';

const soleNames = new Set(['CoachV3r3_6', 'CoachV3r3_7', 'CoachV3r3_8']);
const degree = 180 / Math.PI;
const world = bone => bone.getWorldPosition(new T.Vector3());

function usedVertices(mesh) {
  const geometry = mesh.geometry;
  const result = new Set();
  const start = geometry.drawRange.start;
  const end = Math.min(geometry.index?.count ?? geometry.attributes.position.count, start + geometry.drawRange.count);
  for (let index = start; index < end; index++) result.add(geometry.index?.getX(index) ?? index);
  return [...result];
}

function isVisible(mesh) {
  for (let object = mesh; object; object = object.parent) if (!object.visible) return false;
  return !mesh.userData.__outline;
}

function dominantBone(mesh, index) {
  const { skinIndex, skinWeight } = mesh.geometry.attributes;
  let s = 0;
  for (let i = 1; i < skinWeight.itemSize; i++) {
    if (skinWeight.getComponent(index, i) > skinWeight.getComponent(index, s)) s = i;
  }
  return mesh.skeleton.bones[skinIndex.getComponent(index, s)]?.name;
}

function gapBox(pos, bounds) {
  const n = Math.max(bounds.min.x - pos.x, pos.x - bounds.max.x);
  const y = Math.max(bounds.min.y - pos.y, pos.y - bounds.max.y);
  const z = Math.max(bounds.min.z - pos.z, pos.z - bounds.max.z);
  return Math.hypot(Math.max(n, 0), Math.max(y, 0), Math.max(z, 0)) + Math.min(Math.max(n, y, z), 0);
}

function gapCylinder(pos, radius, length, segments) {
  const sector = 2 * Math.PI / segments;
  const angle = Math.atan2(pos.x, pos.z);
  const nearestFace = (angle % sector + sector) % sector - sector / 2;
  const radial = Math.hypot(pos.x, pos.z) * Math.cos(nearestFace) - radius * Math.cos(sector / 2);
  const axial = Math.abs(pos.y) - length / 2;
  return Math.hypot(Math.max(radial, 0), Math.max(axial, 0)) + Math.min(Math.max(radial, axial), 0);
}

/** Use the same posterior outsole vertex IDs at every time, in actual V5 world space. */
export function createStairR2Measurement(v5, props) {
  const boxes = props.filter(o => o.userData.spec.type === 'wall').map(object => {
    const mesh = object.children.find(child => child.isMesh);
    mesh.geometry.computeBoundingBox();
    return {
      bounds: mesh.geometry.boundingBox, inverse: mesh.matrixWorld.clone().invert(),
      worldBox: mesh.geometry.boundingBox.clone().applyMatrix4(mesh.matrixWorld).expandByScalar(0.025),
    };
  });
  const tread = props[0].userData.spec;
  const [width, top, depth] = tread.size;
  const [center, , lip] = tread.at;
  const rail = props.find(o => o.userData.spec.type === 'cable');
  const railGeometry = rail.geometry.parameters;
  const railInverse = rail.matrixWorld.clone().invert();
  const railBounds = new T.Box3().setFromObject(rail, true).expandByScalar(0.025);
  const meshes = [];
  v5.root.traverse(mesh => {
    if (!mesh.isSkinnedMesh || !isVisible(mesh)) return;
    const shoe = soleNames.has(mesh.name);
    const vertices = [];
    for (const index of usedVertices(mesh)) {
      const name = dominantBone(mesh, index);
      const rightShoe = shoe && name === 'rightFoot';
      const leftShoe = shoe && name === 'leftFoot';
      const leftHand = name?.startsWith('leftHand') || name?.startsWith('leftWristBend');
      if (shoe || leftHand || index % 2 === 0) vertices.push({ index, rightShoe, leftShoe, leftHand });
    }
    meshes.push({ mesh, vertices });
  });
  const heel = [];
  const position = new T.Vector3();
  const local = new T.Vector3();
  let edgeMarker0;

  return () => {
    const rig = v5.pose();
    v5.root.updateMatrixWorld(true);
    const { rightFoot, rightShin, leftHand, leftForearm, torso } = v5.bones;
    const footFrame = rightFoot.matrixWorld;
    const footInverse = footFrame.clone().invert();
    const ankle = world(rightFoot);
    const shinUp = world(rightShin).sub(ankle).setX(0).normalize();
    const soleFront = new T.Vector3(0, 0, 1).transformDirection(footFrame).setX(0).normalize();
    const handPoint = world(leftHand);
    const gripCenter = new T.Vector3(0.085, -0.0265, 0).applyMatrix4(leftHand.matrixWorld);
    const gripAxis = new T.Vector3(0, 0, 1).transformDirection(leftHand.matrixWorld);
    const shaftAxis = new T.Vector3(0, 1, 0).transformDirection(rail.matrixWorld);
    const edgeMarker = new T.Vector3(0, -0.0838, 0.165).applyMatrix4(footFrame);
    const forearm = handPoint.clone().sub(world(leftForearm)).normalize();
    const finger = new T.Vector3(0.98253144, 0.05483374, 0.17783482).transformDirection(leftHand.matrixWorld);
    edgeMarker0 ??= edgeMarker.clone();

    const initializeHeel = heel.length === 0;
    let minFootTread = Infinity;
    let minFloor = Infinity;
    let workingShoeMaxX = -Infinity;
    let freeShoeMinX = Infinity;
    let minGripRail = Infinity;
    let minOtherRail = Infinity;
    const boxGaps = boxes.map(() => Infinity);
    for (const { mesh, vertices } of meshes) {
      mesh.skeleton.update();
      for (const { index, rightShoe, leftShoe, leftHand: gripping } of vertices) {
        mesh.getVertexPosition(index, position).applyMatrix4(mesh.matrixWorld);
        minFloor = Math.min(minFloor, position.y);
        if (leftShoe) freeShoeMinX = Math.min(freeShoeMinX, position.x);
        if (rightShoe) {
          workingShoeMaxX = Math.max(workingShoeMaxX, position.x);
          if (position.z >= lip && position.z <= lip + depth && Math.abs(position.x - center) <= width / 2) {
            minFootTread = Math.min(minFootTread, position.y - top);
          }
          if (initializeHeel) {
            local.copy(position).applyMatrix4(footInverse);
            if (local.z <= -0.035 && local.y <= -0.062) heel.push({ mesh, index });
          }
        }
        for (let b = 0; b < boxes.length; b++) {
          const box = boxes[b];
          if (box.worldBox.containsPoint(position)) {
            boxGaps[b] = Math.min(boxGaps[b], gapBox(local.copy(position).applyMatrix4(box.inverse), box.bounds));
          }
        }
        if (railBounds.containsPoint(position)) {
          const gap = gapCylinder(local.copy(position).applyMatrix4(railInverse), railGeometry.radiusTop,
            railGeometry.height, railGeometry.radialSegments);
          if (gripping) minGripRail = Math.min(minGripRail, gap);
          else minOtherRail = Math.min(minOtherRail, gap);
        }
      }
    }
    if (!heel.length) throw Error('No working shoe heel vertices fell within the visible outsole patch');
    const heelLevels = [];
    let heelFrontZ = -Infinity;
    for (const { mesh, index } of heel) {
      mesh.getVertexPosition(index, position).applyMatrix4(mesh.matrixWorld);
      heelLevels.push(position.y - top);
      heelFrontZ = Math.max(heelFrontZ, position.z);
    }
    const lowerHeel = Math.min(...heelLevels);
    return {
      ...rig, heelPatch: initializeHeel ? heel.map(({ mesh, index }) => [mesh.name, index]) : undefined,
      heelLevels, metric: {
        heelPatchLowest: lowerHeel, heelRearClearance: lip - heelFrontZ,
        shoesSeparationInX: freeShoeMinX - workingShoeMaxX, minFootTread, minFloor, minGripRail, minOtherRail,
        boxGaps: boxGaps.map(x => Number.isFinite(x) ? x : null),
        forefootAnchorXZDrift: Math.hypot(edgeMarker.x - edgeMarker0.x, edgeMarker.z - edgeMarker0.z),
        plantarflexion: shinUp.angleTo(soleFront) * degree - 90,
        authoredPitch: -Math.atan2(soleFront.y, soleFront.z) * degree,
        gripShaftCenterGap: Math.hypot(...local.copy(gripCenter).applyMatrix4(railInverse).setY(0).toArray()),
        gripShaftAxisDifference: Math.acos(Math.min(1, Math.abs(gripAxis.dot(shaftAxis)))) * degree,
        gripLeadOfTorso: gripCenter.z - world(torso).z,
        wristLeadOfTorso: handPoint.z - world(torso).z,
        forearmToHandDirectionAngle: forearm.angleTo(finger) * degree,
      },
    };
  };
}
