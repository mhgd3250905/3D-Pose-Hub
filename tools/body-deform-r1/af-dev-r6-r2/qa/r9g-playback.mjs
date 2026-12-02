import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
import {createCapture, visibleMeshes} from '/round4/audit/vertex-internals.mjs';
import {loadActor, bindTrack} from '../../round3/playback.mjs';
import {prepare, applySample, primaryJointNames} from '../../rig.mjs';

const sideNames = ['left', 'right'];
const thresholdMm = 0.1;
const packagePrefix = '/r9g-zip/';
const keyFrames = [0, 178, 269, 270, 290, 310, 314, 315, 393, 394, 403, 415, 426, 438, 439,
  517, 518, 528, 550, 562, 563, 660];
const changedWindows = [[270, 314], [394, 438], [518, 562]];

function check(condition, message) {
  if (!condition) throw Error(message);
}

async function json(path) {
  const response = await fetch(path);
  check(response.ok, 'Could not load ' + path);
  return response.json();
}

// Same rest-space witnesses and hand bounds as motion-contact.mjs. Save the
// actual indices so the report can be tied back to the mesh used by playback.
function palmWitnesses(rig, side, index) {
  const sign = index === 0 ? 1 : -1;
  const wrist = rig.bones[side + 'Hand'].getWorldPosition(new THREE.Vector3());
  const hand = [];
  const forearm = [];
  const skin = rig.meshes.filter(mesh => mesh.material.name === 'skin');
  check(skin.length === 2, 'Expected two skin drawables');
  const vertex = ({mesh, i}, out = new THREE.Vector3()) => mesh.getVertexPosition(i, out).applyMatrix4(mesh.matrixWorld);
  for (const mesh of skin) {
    for (let i = 0; i < mesh.geometry.attributes.position.count; i++) {
      const point = {mesh, i};
      const rest = vertex(point);
      if (sign * rest.x <= 0) continue;
      const dx = sign * (rest.x - wrist.x);
      if (dx < -0.035 || Math.abs(rest.y - wrist.y) > 0.085 || Math.abs(rest.z - wrist.z) > 0.09) continue;
      (dx >= 0 ? hand : forearm).push({...point, rest});
    }
  }
  const palm = [];
  for (const dx of [0.028, 0.074]) {
    for (const dz of [-0.018, 0, 0.018]) {
      const x = wrist.x + dx * sign;
      const z = wrist.z + dz;
      const nearby = hand.filter(({rest}) => Math.hypot(rest.x - x, rest.z - z) < 0.007);
      check(nearby.length > 0, side + ' ventral landmark missing');
      palm.push(nearby.reduce((a, b) => a.rest.y < b.rest.y ? a : b));
    }
  }
  const ring = [-1, 1].map(offset => {
    const target = wrist.clone().add(new THREE.Vector3(-0.014 * sign, 0, offset * 0.028));
    return forearm.reduce((a, b) => a.rest.distanceToSquared(target) < b.rest.distanceToSquared(target) ? a : b);
  });
  check(new Set(palm).size === 6 && ring[0] !== ring[1], 'Degenerate hand witnesses');
  const dynamic = [];
  const rigid = new Map();
  for (const point of hand) {
    const {mesh, i, rest} = point;
    const {skinWeight, skinIndex} = mesh.geometry.attributes;
    const weights = [0, 1, 2, 3].map(k => skinWeight.getComponent(i, k));
    const component = weights.indexOf(1);
    const morph = (mesh.geometry.morphAttributes.position ?? []).some(a => a.getX(i) || a.getY(i) || a.getZ(i));
    if (component < 0 || weights.filter(weight => weight !== 0).length !== 1 || morph) {
      dynamic.push(point);
    } else {
      const bone = mesh.skeleton.bones[skinIndex.getComponent(i, component)];
      if (!rigid.has(bone)) rigid.set(bone, []);
      rigid.get(bone).push(bone.worldToLocal(rest.clone()));
    }
  }
  const scratch = new THREE.Vector3();
  const down = new THREE.Vector3(0, -1, 0);
  function observe(verify) {
    const p = palm.map(i => vertex(i));
    const long = p[3].clone().sub(p[0]).add(p[4].clone().sub(p[1])).add(p[5].clone().sub(p[2]));
    const wide = p[2].clone().sub(p[0]).add(p[5].clone().sub(p[3]));
    const normal = long.cross(wide).normalize().multiplyScalar(sign);
    check(normal.lengthSq() > 0.99, 'Collapsed palm witness');
    const handQ = rig.bones[side + 'Hand'].getWorldQuaternion(new THREE.Quaternion());
    const forearmQ = rig.bones[side + 'Forearm'].getWorldQuaternion(new THREE.Quaternion()).invert();
    const band = vertex(ring[1]).sub(vertex(ring[0])).applyQuaternion(forearmQ);
    check(Math.hypot(band.y, band.z) > 1e-6, 'Collapsed wrist witness');
    let min = Infinity;
    for (const [bone, positions] of rigid) {
      const m = bone.matrixWorld.elements;
      for (const {x, y, z} of positions) min = Math.min(min, m[1] * x + m[5] * y + m[9] * z + m[13]);
    }
    for (const point of dynamic) min = Math.min(min, vertex(point, scratch).y);
    if (verify) {
      const direct = hand.reduce((y, point) => Math.min(y, vertex(point, scratch).y), Infinity);
      check(Math.abs(direct - min) <= 1e-5, 'Cached and direct hand-floor probes disagree');
    }
    check(Number.isFinite(min), 'Missing hand vertices');
    return {
      tiltDeg: THREE.MathUtils.radToDeg(normal.angleTo(down)),
      rollDeg: sign * THREE.MathUtils.radToDeg(Math.atan2(-band.y, band.z)),
      wristQ: forearmQ.multiply(handQ), handMinMm: min * 1000,
      palmMinMm: 1000 * Math.min(...p.map(v => v.y)),
      palmMaxMm: 1000 * Math.max(...p.map(v => v.y))
    };
  }
  const identity = ({mesh, i}) => ({mesh: mesh.name, vertex: i});
  return {observe, indices: {side, handVertices: hand.length, palm: palm.map(identity), wristBand: ring.map(identity)}};
}

function palmRow(observed, previous) {
  const {tiltDeg, rollDeg, wristQ, handMinMm, palmMinMm, palmMaxMm} = observed;
  const step = previous ? Math.abs(((rollDeg - previous.rollDeg + 540) % 360) - 180) : null;
  const input = previous ? THREE.MathUtils.radToDeg(wristQ.angleTo(previous.wristQ)) : null;
  return {tiltDeg, handMinMm, palmMinMm, palmMaxMm, rollStepDeg: step, inputWristStepDeg: input,
    excessRollDeg: step === null ? null : Math.max(0, step - input)};
}

function pantsRecords(actor) {
  const pants = actor.rig.pants;
  const ink = pants.children.find(mesh => mesh.userData.__outline);
  check(ink, 'Pants outline missing');
  actor.scene.traverse(object => {
    if (object.isMesh && object !== pants && object !== ink) object.visible = false;
  });
  const records = visibleMeshes(actor);
  check(records.size === 2 && records.get(pants)?.count === 39501 && records.get(ink)?.count === 39501,
    'Expected 39,501 vertices each in the pants and its outline');
  return {records, pants: records.get(pants).output, ink: records.get(ink).output};
}

// Same metric as the archived WebGL comparison. The added step probe compares
// candidate and reference velocities at the same vertices in camera space.
function compareClip(a, b, camera, previousA = null, previousB = null) {
  check(a.length === b.length, 'Pants probe layout differs');
  const p = camera.projectionMatrix.elements;
  let square = -1;
  let vertex = -1;
  let stepError = 0;
  let candidateStep = 0;
  let referenceStep = 0;
  for (let i = 0; i < a.length; i += 4) {
    const x = (a[i] - b[i]) / p[0];
    const y = (a[i + 1] - b[i + 1]) / p[5];
    const z = a[i + 3] - b[i + 3];
    const d = x*x + y*y + z*z;
    check(Number.isFinite(d) && Number.isFinite(a[i + 2] + b[i + 2]) && a[i + 3] && b[i + 3],
      'Nonfinite or degenerate pants vertex');
    if (d > square) {square = d; vertex = i / 4;}
    if (previousA) {
      const ax = (a[i] - previousA[i]) / p[0];
      const ay = (a[i + 1] - previousA[i + 1]) / p[5];
      const az = a[i + 3] - previousA[i + 3];
      const bx = (b[i] - previousB[i]) / p[0];
      const by = (b[i + 1] - previousB[i + 1]) / p[5];
      const bz = b[i + 3] - previousB[i + 3];
      candidateStep = Math.max(candidateStep, ax*ax + ay*ay + az*az);
      referenceStep = Math.max(referenceStep, bx*bx + by*by + bz*bz);
      stepError = Math.max(stepError, (ax-bx)**2 + (ay-by)**2 + (az-bz)**2);
    }
  }
  return {mm: 1000 * Math.sqrt(square), vertex,
    ...(previousA && {stepErrorMm: 1000 * Math.sqrt(stepError), candidateStepMm: 1000 * Math.sqrt(candidateStep),
      referenceStepMm: 1000 * Math.sqrt(referenceStep)})};
}

function compareBones(rig, liveRig, names) {
  const primary = {matrix: 0, translationMm: 0};
  const auxiliary = {matrix: 0, translationMm: 0};
  for (const name of names) {
    const a = rig.bones[name].matrixWorld.elements;
    const b = liveRig.bones[name].matrixWorld.elements;
    const group = primaryJointNames.includes(name) ? primary : auxiliary;
    const matrix = Math.max(...a.map((value, i) => Math.abs(value - b[i])));
    const translationMm = 1000 * Math.hypot(a[12] - b[12], a[13] - b[13], a[14] - b[14]);
    check(Number.isFinite(matrix + translationMm), 'Nonfinite bone matrix ' + name);
    group.matrix = Math.max(group.matrix, matrix);
    group.translationMm = Math.max(group.translationMm, translationMm);
  }
  return {primary, auxiliary};
}

function boneSnapshot(rig, names) {
  return names.flatMap(name => rig.bones[name].matrixWorld.elements);
}

function isKey(clip, i) {
  return clip === 'full' ? keyFrames.includes(i) : keyFrames.includes(i + 246) || [0, 1, 246, 247].includes(i);
}

function maxRow(rows, get) {
  return rows.reduce((worst, row) => get(worst) >= get(row) ? worst : row);
}

export async function run({baseline = false} = {}) {
  const api = await import(packagePrefix + 'runtime/index.mjs');
  const packRoot = new URL(packagePrefix, location.origin);
  const descriptor = await json(packagePrefix + 'af-r6-deformation.json');
  check(descriptor.version === (baseline ? 'af-dev-r6-r1' : 'af-dev-r6-r2'), 'Wrong package version');
  const tracks = await Promise.all([descriptor.full, descriptor.loop].map(section => json(packagePrefix + section.source.path)));
  check(tracks[0].frames.length === 661 && tracks[1].frames.length === 248 && tracks[1].loop.srcRange.join() === '246,493'
    && tracks.every(track => track.fps === 120 && track.frames.every(f => f.lock.length === 2 && f.lock.every(v => typeof v === 'boolean'))),
  'Unexpected track or lock schema');
  const {renderer, gl, frame: capture} = createCapture();
  const cam = tracks[0].cams.v0;
  const camera = new THREE.PerspectiveCamera(cam.f, 1, 0.02, 50);
  camera.position.fromArray(cam.p);
  camera.lookAt(...cam.t);
  camera.updateMatrixWorld(true);
  const root = await api.loadAFModel({packRoot});
  const rig = api.prepareRig(root);
  const scene = new THREE.Scene();
  scene.add(root);
  const candidateHands = sideNames.map((side, i) => palmWitnesses(rig, side, i));
  const productionRoot = (await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
    .loadAsync('/model/coach-v3r3.glb')).scene;
  const productionRig = prepare(productionRoot);
  const productionHands = sideNames.map((side, i) => palmWitnesses(productionRig, side, i));
  const player = await api.createAFPlayback({rig, scene, renderer, camera, packRoot,
    track: descriptor.full.source, helperTrack: descriptor.full.helperTrack});
  const baked = {rig, scene, layers: []};
  const live = await loadActor('palm', renderer, camera);
  const liveLook = await api.installR6(live.rig, renderer, {packRoot});
  const a = pantsRecords(baked);
  const b = pantsRecords(live);
  const names = Object.keys(rig.bones);
  check(names.length === 86 && names.every(name => live.rig.bones[name]) && primaryJointNames.length === 22,
    'Expected 22 primary and 64 auxiliary bones');
  const groups = {};
  for (const [index, clip] of ['full', 'loop'].entries()) {
    const track = tracks[index];
    const spec = descriptor[clip];
    if (index) await player.setTrack(spec.source, spec.helperTrack);
    const livePlayer = bindTrack(live, track);
    const rows = [];
    const palmRows = [];
    const saved = new Map();
    let previousHands = [];
    let previousPants = null;
    function inspect(i, observations) {
      player.setFrame(i);
      livePlayer.advance(i);
      capture(baked, a.records, camera);
      capture(live, b.records, camera);
      const result = {localFrame: i, sourceFrame: index ? i + 246 : i,
        bones: compareBones(rig, live.rig, names),
        pants: compareClip(a.pants, b.pants, camera, previousPants?.a.pants, previousPants?.b.pants),
        pantsOutline: compareClip(a.ink, b.ink, camera, previousPants?.a.ink, previousPants?.b.ink)};
      // Keep only the previous frame's buffers and a small set of seek references.
      const copy = probe => ({pants: probe.pants.slice(), ink: probe.ink.slice()});
      if (observations) previousPants = {a: copy(a), b: copy(b)};
      if (observations) {
        applySample(productionRig, track.frames[i]);
        const currentHands = candidateHands.map(witness => witness.observe(isKey(clip, i)));
        const referenceHands = productionHands.map(witness => witness.observe(isKey(clip, i)));
        for (const [j, side] of sideNames.entries()) {
          const current = palmRow(currentHands[j], previousHands[j]);
          const locked = track.frames[i].lock[j];
          const wasLocked = i === 0 ? null : track.frames[i - 1].lock[j];
          const phase = wasLocked !== null && locked !== wasLocked ? (locked ? 'touchdown' : 'release')
            : locked ? (track.frames[i].lock[1-j] ? 'doubleSupport' : 'singleSupport') : 'unloaded';
          palmRows.push({localFrame: i, sourceFrame: result.sourceFrame, side, phase, locked,
            ...current, productionHandMinMm: referenceHands[j].handMinMm});
        }
        previousHands = currentHands;
        if (isKey(clip, i)) saved.set(i, {...copy(a), bones: boneSnapshot(rig, names)});
      }
      return result;
    }
    for (let i = 0; i < track.frames.length; i++) {
      rows.push(inspect(i, true));
      if ((i + 1) % 100 === 0) console.info(clip + ' ' + (i + 1) + '/' + track.frames.length);
    }
    // The loop's first seek uses the captured final frame as its reference for
    // the wrapped step. The live reference independently rebuilds driver state.
    const schedule = index ? [0, 1, 247, 0, 246, 247, 247, 0, 1]
      : [660, 0, 550, 528, 517, 518, 426, 403, 290, 290, 178, 0];
    const seeks = schedule.map((i, j) => {
      if (!(index && j === 0)) previousPants = null;
      const result = inspect(i, false);
      const old = saved.get(i);
      check(old, 'Seek reference frame not captured: ' + i);
      const bones = boneSnapshot(rig, names);
      return {...result, sameFrame: {
        maxBoneMatrixDifference: Math.max(...bones.map((v, k) => Math.abs(v - old.bones[k]))),
        pants: compareClip(a.pants, old.pants, camera),
        pantsOutline: compareClip(a.ink, old.ink, camera)
      }};
    });
    const loaded = palmRows.filter(row => row.locked);
    const flips = loaded.filter(row => row.tiltDeg >= 90);
    const excessRoll = loaded.filter(row => row.excessRollDeg !== null && row.excessRollDeg > 15);
    const newlyBelowFloor = loaded.filter(row => row.handMinMm < -5 && row.productionHandMinMm >= -5);
    const all = [...rows, ...seeks];
    const peak = get => get(maxRow(all, get));
    const limits = {
      bones: peak(row => row.bones.primary.matrix) === 0 && peak(row => row.bones.auxiliary.translationMm) <= thresholdMm,
      pantsSurface: peak(row => row.pants.mm) <= thresholdMm,
      pantsOutline: peak(row => row.pantsOutline.mm) <= thresholdMm,
      stepContinuity: peak(row => row.pants.stepErrorMm ?? 0) <= 2 * thresholdMm
        && peak(row => row.pantsOutline.stepErrorMm ?? 0) <= 2 * thresholdMm,
      seekContinuity: seeks.every(row => row.sameFrame.maxBoneMatrixDifference === 0
        && row.sameFrame.pants.mm <= thresholdMm && row.sameFrame.pantsOutline.mm <= thresholdMm),
      loadedPalmOrientation: !flips.length,
      loadedWristRoll: !excessRoll.length,
      noNewLoadedFloorPenetration: !newlyBelowFloor.length
    };
    groups[clip] = {frames: rows.length, passed: Object.values(limits).every(Boolean),
      frozenCriteriaPassed: limits.bones && limits.pantsSurface && limits.pantsOutline
        && limits.loadedPalmOrientation && limits.loadedWristRoll && limits.noNewLoadedFloorPenetration,
      limits,
      peakPrimaryMatrixDifference: peak(row => row.bones.primary.matrix),
      peakAuxiliaryMatrixDifference: peak(row => row.bones.auxiliary.matrix),
      peakAuxiliaryTranslationMm: peak(row => row.bones.auxiliary.translationMm),
      pantsWorst: maxRow(all, row => row.pants.mm), pantsOutlineWorst: maxRow(all, row => row.pantsOutline.mm),
      stepWorst: maxRow(all, row => row.pants.stepErrorMm ?? 0),
      outlineStepWorst: maxRow(all, row => row.pantsOutline.stepErrorMm ?? 0),
      loadedPalm: {observations: loaded.length, flips, excessRoll, newlyBelowFloor,
        peakTilt: maxRow(loaded, row => row.tiltDeg), peakExcessRoll: maxRow(loaded, row => row.excessRollDeg ?? 0),
        lowestHand: maxRow(loaded, row => -row.handMinMm)},
      samples: rows.filter(row => isKey(clip, row.localFrame)), rows, palmRows, seeks};
    console.info(clip + ' checks ' + JSON.stringify(limits));
  }
  const gpuInfo = gl.getExtension('WEBGL_debug_renderer_info');
  const gpu = gl.getParameter(gpuInfo?.UNMASKED_RENDERER_WEBGL ?? gl.RENDERER);
  player.dispose();
  liveLook.dispose();
  renderer.dispose();
  return {mode: baseline ? 'frozen-r9f' : 'candidate-r9g',
    passed: Object.values(groups).every(group => group.passed),
    frozenCriteriaPassed: Object.values(groups).every(group => group.frozenCriteriaPassed), gpu, three: THREE.REVISION,
    pantsVerticesPerDrawable: 39501, primaryBones: 22, auxiliaryBones: 64, camera: cam, thresholds: {
      samePoseMm: thresholdMm, stepErrorMm: 2*thresholdMm, palmFlipDeg: 90, excessWristRollDeg: 15, newFloorPenetrationMm: -5
    }, changedSourceWindows: changedWindows, witnesses: {
      package: candidateHands.map(witness => witness.indices), production: productionHands.map(witness => witness.indices)
    }, groups};
}
