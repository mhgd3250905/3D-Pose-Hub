import assert from 'node:assert/strict';
import { Vector3 } from 'three';
import { createRigSampler } from './sample-rig.mjs';
import { createSideLyingSupportCpu } from '../action-completion-v3-r2/side-lying-support-cpu-r3.mjs';
import quad from '../../drill-anim/specs/h-side-lying-quad-stretch.js';
import hamstring from '../../drill-anim/specs/h-supine-active-hamstring-stretch.js';

const v = p => new Vector3(...p);
const distance = (a, b) => v(a).distanceTo(v(b));
const rig = await createRigSampler();
const meshProbe = await createSideLyingSupportCpu();
for (const spec of [quad, hamstring]) {
  const start = rig.sample(spec, 0);
  const expectedAngles = spec === quad ? [46, 72] : [95, 163];
  const angles = [];
  const strandLengths = [];
  for (let frame = 0; frame <= spec.timeline.duration * spec.fps; frame++) {
    const joints = rig.sample(spec, frame / spec.fps);
    const knee = v(joints.rightKnee);
    const angle = v(joints.rightHip).sub(knee).angleTo(v(joints.rightAnkle).sub(knee)) * 180 / Math.PI;
    angles.push(angle);
    for (const pin of ['pelvis', 'shoulderCenter', 'leftAnkle', 'rightKnee']) {
      assert.ok(distance(start[pin], joints[pin]) < 0.002, spec.id + ': drifting ' + pin);
    }
    assert.ok(Object.values(joints).flat().every(Number.isFinite));
    if (spec === hamstring) {
      for (const side of ['left', 'right']) {
        const hand = v(joints[side + 'Palm']);
        const thigh = knee.clone().sub(v(joints.rightHip));
        const u = hand.clone().sub(v(joints.rightHip)).dot(thigh) / thigh.lengthSq();
        assert.ok(u > 0.5 && u < 0.8, 'Palm must support mid thigh');
        const radius = hand.distanceTo(v(joints.rightHip).addScaledVector(thigh, u));
        assert.ok(radius > 0.048 && radius < 0.075, 'Hand must stay on the thigh');
      }
      assert.ok(distance(start.leftToe, joints.leftToe) < 0.001);
      const shin = v(joints.rightAnkle).sub(knee);
      const foot = v(joints.rightToe).sub(v(joints.rightAnkle));
      assert.ok(Math.abs(foot.angleTo(shin) * 180 / Math.PI - 90) < 1);
    } else {
      const strand = spec.props.find(prop => prop.from?.bone === 'rightHand' && prop.to?.bone === 'rightFoot');
      const end = endpoint => rig.scene.getObjectByName(endpoint.bone).localToWorld(v(endpoint.offset));
      strandLengths.push(end(strand.from).distanceTo(end(strand.to)));
    }
    if ([0, 48, 120, 192, 240].includes(frame)) {
      const { regions } = meshProbe.sample(rig.motion.capturePose());
      for (const [region, vertex] of Object.entries(regions)) {
        assert.ok(vertex.minY >= -0.001, spec.id + ': floor penetration in ' + region);
      }
      const pad = spec.props[1];
      const head = regions.CPU_P2_Head;
      assert.ok(head.minY >= pad.at[1] - 0.001 && head.minY <= pad.at[1] + 0.005);
      assert.ok(Math.abs(head.world[0] - pad.at[0]) < pad.size[0] / 2 && Math.abs(head.world[2] - pad.at[2]) < pad.size[1] / 2);
    }
    if (frame === 240) for (const k of Object.keys(start)) assert.ok(distance(start[k], joints[k]) < 0.0002, 'Loop seam: ' + k);
  }
  const range = [Math.min(...angles), Math.max(...angles)];
  range.forEach((value, i) => assert.ok(Math.abs(value - expectedAngles[i]) < 1));
  assert.ok(Math.abs(angles[75] - angles[165]) < 0.1, 'Stretch hold drift');
  if (strandLengths.length) {
    const variation = Math.max(...strandLengths) - Math.min(...strandLengths);
    assert.ok(variation < 0.06, 'Strap losing tension over the cycle');
    console.log('Strap length variation (mm)', (variation * 1000).toFixed(1));
  }
  console.log(spec.id, '241 samples, knee range', range.map(n => Math.round(n)).join('–'), 'degrees');
}
