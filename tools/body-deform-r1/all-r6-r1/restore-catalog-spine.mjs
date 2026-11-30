// Replay the pinned V5 descriptor for archived spine translations in batches.
import fs from 'node:fs';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {createRequire} from 'node:module';
import path from 'node:path';
import vm from 'node:vm';

const {repo, requests, rest} = JSON.parse(fs.readFileSync(0, 'utf8'));
const THREE = createRequire(path.join(repo, 'package.json'))('three');
const references = new Map();
const engines = new Map();
const results = {};

function gitText(commit, file) {
  return execFileSync('git', ['show', commit + ':' + file], {
    cwd: repo, encoding: 'utf8', maxBuffer: 16 * 1024 * 1024,
  });
}

function moduleUrl(commit, file) {
  const key = commit + ':' + file;
  if (!references.has(key)) {
    const source = gitText(commit, file).replace(/(\bfrom\s+)(['"])(\.[^'"]+)\2/g,
      (_, prefix, quote, relative) => prefix + quote + moduleUrl(commit,
        path.posix.join(path.posix.dirname(file), relative)) + quote);
    references.set(key, 'data:text/javascript;base64,' + Buffer.from(source).toString('base64'));
  }
  return references.get(key);
}

function engineAt(commit) {
  if (!engines.has(commit)) {
    const globals = {window: {__toonT: THREE}, structuredClone};
    vm.runInNewContext(gitText(commit, 'drill-anim/page/engine.js'), globals);
    const engine = globals.window.__drill;
    engine.R = {pelvis: rest.pelvis, waist: rest.pelvis.map((x, i) => x + (rest.torso[i] - x) * 0.30)};
    engines.set(commit, engine);
  }
  return engines.get(commit);
}

const readQ = values => new THREE.Quaternion().fromArray(values).normalize();
const vec = values => new THREE.Vector3().fromArray(values);
const axis = vec(rest.torso).sub(vec(rest.pelvis));
const lower = vec(rest.spineLower).sub(vec(rest.pelvis));
const upper = vec(rest.spineUpper).sub(vec(rest.spineLower));
const torso = vec(rest.torso).sub(vec(rest.spineUpper));

for (const {actionId, renderCommit, spec, rows} of requests) {
  try {
    if (!/^[0-9a-f]{40}$/.test(renderCommit) || !spec.path.startsWith('drill-anim/specs/')) {
      throw Error('Unexpected descriptor source');
    }
    const raw = gitText(renderCommit, spec.path).replaceAll('\r\n', '\n');
    if (createHash('sha256').update(raw).digest('hex') !== spec.sha256) throw Error('Recipe hash mismatch');
    const {default: desc} = await import(moduleUrl(renderCommit, spec.path));
    const engine = engineAt(renderCommit);
    const offsets = {};
    let maxResidualErrorM = 0, maxTorsoAngleRad = 0, maxStretchM = 0;
    let recoveredWaistFrames = 0;
    for (const row of rows) {
      const pose = engine.blend(desc.pose.base, desc.pose.deltas, engine.sample(desc.timeline, row.time));
      const orientationVars = (pose.solve?.vars ?? []).map(v => typeof v === 'string' ? v : v.name)
        .filter(name => /^[bc][0-9]+$/.test(name));
      if (orientationVars.length > 1 || orientationVars.some(name => name.startsWith('b'))) {
        throw Error(`frame ${row.frame}: body and waist orientation are underdetermined from the archive`);
      }
      const body = engine.body(pose, {});
      const qp = readQ(row.rotations[0]);
      const ql = qp.clone().multiply(readQ(row.rotations[1]));
      const qu = ql.clone().multiply(readQ(row.rotations[2]));
      const qt = qu.clone().multiply(readQ(row.rotations[3]));
      const qb = body.qB.clone().multiply(body.qP.clone().invert()).multiply(qp);
      const withBody = state => state.qUpper.clone().multiply(state.qB.clone().invert()).multiply(qb);
      let predictedTorso = withBody(body);
      if (orientationVars.length === 1) {
        // A solved waist angle changes qUpper without changing qB. Determine
        // its world axis from the pinned descriptor and recover the angle from
        // the recorded torso. Cross-check both torsion and the archived eRot.
        const [name] = orientationVars;
        const inv = predictedTorso.clone().invert();
        const step = withBody(engine.body(pose, {[name]: 1})).multiply(inv);
        const axisOfStep = new THREE.Vector3(step.x, step.y, step.z);
        if (axisOfStep.length() < 0.008) throw Error(`frame ${row.frame}: degenerate solved waist axis`);
        const observed = qt.clone().multiply(inv);
        const projected = new THREE.Vector3(observed.x, observed.y, observed.z).dot(axisOfStep.normalize());
        let angleDegrees = THREE.MathUtils.radToDeg(2 * Math.atan2(projected, observed.w));
        angleDegrees = THREE.MathUtils.euclideanModulo(angleDegrees + 180, 360) - 180;
        predictedTorso = withBody(engine.body(pose, {[name]: angleDegrees}));
        recoveredWaistFrames++;
      }
      const angle = predictedTorso.angleTo(qt);
      if (angle > 1e-5) throw Error(`frame ${row.frame}: torso rotation differs (${angle} rad)`);

      const target = axis.clone().multiplyScalar(0.3).applyQuaternion(qb)
        .add(axis.clone().multiplyScalar(0.7).applyQuaternion(qt));
      const fk = lower.clone().applyQuaternion(qp).add(upper.clone().applyQuaternion(ql))
        .add(torso.clone().applyQuaternion(qu));
      const residual = target.sub(fk);
      const distance = residual.length();
      const error = Math.abs(distance - row.archiveERot);
      if (error > 0.000001) throw Error(`frame ${row.frame}: spine eRot differs (${error} m)`);
      const stretch = Math.min(distance, 0.03);
      const half = residual.setLength(stretch / 2);
      offsets[row.frame] = {spineUpper: half.clone().applyQuaternion(ql.clone().invert()).toArray(),
        torso: half.clone().applyQuaternion(qu.clone().invert()).toArray()};
      maxResidualErrorM = Math.max(maxResidualErrorM, error);
      maxTorsoAngleRad = Math.max(maxTorsoAngleRad, angle);
      maxStretchM = Math.max(maxStretchM, stretch);
    }
    results[actionId] = {offsets, evidence: {frames: rows.length, maxResidualErrorM, maxTorsoAngleRad, maxStretchM,
      recoveredWaistFrames}};
  } catch (error) {
    results[actionId] = {error: error instanceof Error ? error.message : String(error)};
  }
}
process.stdout.write(JSON.stringify(results));
