import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from '../vendor/meshopt_decoder.module.js';
import { NAMES } from '../v5-hub.js';
import { installJointFix } from './jointfix.js';
import { installWristFix } from './wristfix-r3.js';
import { applyToon } from './toon-r6.js';

const TOES = ['leftToe', 'rightToe'];
const SHOULDERS = ['leftScapula', 'rightScapula'];
const CONTACTS = ['leftHand', 'rightHand', 'leftFoot', 'rightFoot'];
const RIG_JOINTS = [...NAMES, ...TOES];
const TOE_AXIS = new THREE.Vector3(1, 0, 0);

export async function installV6({ glb, rig, toePitch = null }) {
  const driver = window.__v5;
  if (!driver) throw Error('V6 requires the solved recipe pose driver');
  if (window.__v6) throw Error('V6 is already installed in this scene');
  if (driver.grip || driver.hubGrasp) throw Error('This V5 grip mesh cannot be transferred to V6');

  const { scene, renderer, camera } = flareInspector.viewer;
  const gltf = await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(glb, '');
  const root = gltf.scene;
  root.name = 'V6_Coach';
  scene.add(root);
  root.updateMatrixWorld(true);

  const bones = {};
  const skinned = [];
  root.traverse(object => {
    if (object.isBone) bones[object.name] = object;
    if (object.isSkinnedMesh) {
      skinned.push(object);
      object.frustumCulled = false;
    }
  });
  for (const name of RIG_JOINTS) {
    if (!bones[name] || (NAMES.includes(name) && !driver.bones[name])) {
      throw Error('Missing V6 pose bone ' + name);
    }
  }
  if (TOES.some(name => rig.parent[name] !== name.replace('Toe', 'Foot'))) {
    throw Error('Unexpected V6 forefoot parent');
  }
  const parents = { ...rig.parent };
  for (const { name, parent } of gltf.parser.json.extras.jointFix.helpers) parents[name] = parent;
  for (const name of Object.keys(bones)) {
    const wristHelper = /^(left|right)(ForearmTwist|WristBend)[1-8]$/.exec(name);
    if (wristHelper) parents[name] = wristHelper[1] + 'Forearm';
  }
  for (const [child, parent] of Object.entries(parents)) {
    if (!bones[child] || !bones[parent]) throw Error('Missing V6 rig link for ' + child);
    if (bones[child].parent !== bones[parent]) bones[parent].attach(bones[child]);
  }
  for (const bone of Object.values(bones)) bone.quaternion.identity();
  root.updateMatrixWorld(true);

  // Run the corrections on demand so internal renderer passes cannot overwrite
  // recipe shoulder translations. The wrapper also updates outline morph weights.
  const jointRenderer = {
    render() {
      for (const name of SHOULDERS) bones[name].position.copy(driver.bones[name].position);
      root.updateMatrixWorld(true);
    },
  };
  const wrist = installWristFix({ bones, renderer: { render() {} } });
  const joint = installJointFix({ bones, renderer: jointRenderer, skinned, json: gltf.parser.json });
  if (wrist?.sides.length !== 2 || !joint) throw Error('V6 correction runtime did not initialize');

  const background = scene.background;
  const toon = applyToon({ scene, root, bones, skinned, grid: null, floor: null, renderer, camera });
  scene.background = background;
  const outline = await toon.outlineReady;
  for (const mesh of skinned) mesh.castShadow = true;
  driver.root.visible = false;

  const solve = driver.pose;
  const posed = new THREE.Vector3();
  const target = new THREE.Vector3();
  driver.pose = (solved, pitch = toePitch) => {
    const pose = solve(solved);
    for (const name of NAMES) {
      bones[name].position.copy(driver.bones[name].position);
      bones[name].quaternion.copy(driver.bones[name].quaternion);
    }
    for (const name of TOES) {
      const degrees = pitch?.[name] ?? 0;
      if (!Number.isFinite(degrees) || degrees < -90 || degrees > 40) {
        throw Error('V6 forefoot pitch out of range for ' + name);
      }
      bones[name].quaternion.setFromAxisAngle(TOE_AXIS, degrees * Math.PI / 180);
    }
    root.updateMatrixWorld(true);
    wrist.update();
    jointRenderer.render(scene, camera);
    const q = Object.fromEntries(RIG_JOINTS.map(name => [
      name, bones[name].quaternion.toArray().map(value => +value.toFixed(7)),
    ]));
    const contact = Object.fromEntries(CONTACTS.map(name => [
      name + 'Mm',
      +(1000 * bones[name].getWorldPosition(posed).distanceTo(driver.bones[name].getWorldPosition(target))).toFixed(3),
    ]));
    return { ...pose, q, contact, wrist: {
      ...pose.wrist, theta: { ...wrist.stats.theta }, swing: { ...wrist.stats.swing },
      wraps: wrist.stats.wraps, seeks: wrist.stats.seeks,
    } };
  };

  const setup = {
    ...driver.info,
    hair: toon.hair,
    outfit: toon.outfit,
    outlines: toon.outlines,
    outline,
    wristSides: wrist.sides,
    jointHelpers: joint.info.helpers,
    dqsVertices: joint.info.dqsVerts,
    joints: RIG_JOINTS,
    contactPolicy: 'recipe shoulder offsets retained after shape corrections',
  };
  window.__v6 = { root, bones, skinned, setup };
  return setup;
}
