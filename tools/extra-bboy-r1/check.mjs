import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {Vector3, Quaternion} from 'three';
import {createRigSampler} from '../full-body-gaps-r1/sample-rig.mjs';
import {prepareRecipe} from '../action-completion-v3-r2/recipe.mjs';

const root = fileURLToPath(new URL('../../', import.meta.url));
const ids = ['t-crab-reach', 't-spanish-squat', 't-plyo-pushup'];
const sides = ['left', 'right'];
const v = a => new Vector3(...a);
const angle = (a, b, c) => v(a).sub(v(b)).angleTo(v(c).sub(v(b))) * 180 / Math.PI;
const distance = (a, b) => v(a).distanceTo(v(b));
const rig = await createRigSampler();

function digest(file, normaliseText) {
  const data = fs.readFileSync(resolve(root, file));
  return createHash('sha256').update(normaliseText ? data.toString('utf8').replaceAll('\r\n', '\n') : data).digest('hex');
}

function sampleBands(spec) {
  const world = point => {
    if (Array.isArray(point)) return point;
    const bone = rig.scene.getObjectByName(point.bone);
    return v(point.offset).applyQuaternion(bone.getWorldQuaternion(new Quaternion()))
      .add(bone.getWorldPosition(new Vector3())).toArray();
  };
  const bands = spec.props.filter(prop => prop.type === 'band');
  assert.equal(bands.length, 8);
  return sides.map((side, index) => {
    const segments = bands.slice(index * 4, index * 4 + 4);
    for (const [a, b] of [[0, 1], [1, 2], [2, 3], [3, 0]]) {
      assert.deepEqual(segments[a].to, segments[b].from);
    }
    assert.equal(segments[1].to.bone, side + 'Shin');
    return world(segments[1].to);
  });
}

for (const id of ids) {
  const {spec, recipe, handSetup} = await prepareRecipe(resolve(root, 'catalog/production/extra-bboy-r1/recipes', id + '.json'));
  for (const [file, expected] of Object.entries(recipe.r2DepsSha256Lf)) assert.equal(digest(file, true), expected, file);
  const production = recipe.source.v5;
  assert.equal(digest(production.mesh, false), production.meshSha256);
  assert.equal(digest(production.renderer, true), production.rendererSha256Lf);
  const mode = id === 't-spanish-squat' ? 'native' : 'support';
  assert.deepEqual(handSetup.modes, {left:mode, right:mode});
  const count = Math.round(spec.timeline.duration * 30);
  const frames = [];
  let footDrift = 0;
  for (let frame = 0; frame <= count; frame++) {
    const j = rig.sample(spec, frame / 30);
    const row = {j, elbows:[], knees:[]};
    for (const side of sides) {
      row.elbows.push(angle(j[side+'Shoulder'], j[side+'Elbow'], j[side+'Wrist']));
      row.knees.push(angle(j[side+'Hip'], j[side+'Knee'], j[side+'Ankle']));
      for (const key of ['Ankle', 'Toe']) {
        const name = side + key;
        if (frames.length) footDrift = Math.max(footDrift, distance(j[name], frames[0].j[name]));
      }
    }
    if (id === 't-spanish-squat') {
      row.bands = sampleBands(spec);
      sides.forEach((side, i) => {
        const knee = j[side+'Knee'];
        assert.ok(knee[2] - row.bands[i][2] > 0.048, 'band stays behind knee');
        // The attachment is 30 mm distal in shin space. Its vertical projection
        // changes as the lower leg inclines during entry and exit.
        assert.ok(row.bands[i][1] < knee[1] - 0.005, 'band stays below the knee');
      });
    }
    frames.push(row);
  }
  assert.ok(footDrift < 0.001, 'plant drift');
  const first = frames[0].j, last = frames.at(-1).j;
  const loop = Math.max(...['pelvis','head',...sides.flatMap(side => ['Palm','Shoulder','Knee','Toe'].map(n=>side+n))].map(n=>distance(first[n],last[n])));
  assert.ok(loop < 0.001, 'loop closure');
  let result;
  if (id === 't-crab-reach') {
    let supportDrift = 0;
    for (let frame = 0; frame < count; frame++) {
      const side = frame < count / 2 ? 'left' : 'right';
      supportDrift = Math.max(supportDrift, distance(frames[frame].j[side+'Palm'], first[side+'Palm']));
      assert.ok(Math.min(...frames[frame].elbows) > 159, 'arms remain long');
    }
    assert.ok(supportDrift < 0.002);
    for (const [f, side] of [[90,'right'],[270,'left']]) {
      const j=frames[f].j;
      assert.ok(j[side+'Palm'][1] - first[side+'Palm'][1] > 0.85);
      assert.ok(j.pelvis[1]-first.pelvis[1] > 0.033);
      const key=side+'Palm';
      assert.ok(distance(frames[f-30].j[key],j[key])<0.001, 'one second overhead hold');
      assert.ok(distance(frames[f+45].j[key],first[key])<0.001, 'hand replants after the sweep');
    }
    result={rightPalmRiseM:frames[90].j.rightPalm[1]-first.rightPalm[1],leftPalmRiseM:frames[270].j.leftPalm[1]-first.leftPalm[1],supportDrift};
  } else if (id === 't-plyo-pushup') {
    let maxWidthChange=0;
    for (const {j} of frames) {
      const width=Math.abs(j.leftPalm[2]-j.rightPalm[2]);
      maxWidthChange=Math.max(maxWidthChange,Math.abs(width-Math.abs(first.leftPalm[2]-first.rightPalm[2])));
    }
    assert.ok(maxWidthChange < 0.003);
    for (let base=0;base<count;base+=90) {
      assert.ok(Math.max(...frames[base+30].elbows) < 105);
      assert.ok(Math.max(...frames[base+69].elbows) < 156);
      for (const side of sides) assert.ok(frames[base+58].j[side+'Palm'][1]-first[side+'Palm'][1] > 0.075);
    }
    result={palmRiseM:frames[58].j.leftPalm[1]-first.leftPalm[1],maxWidthChange,bottomElbow:frames[30].elbows[0],catchElbow:frames[69].elbows[0]};
  } else {
    const hold=frames.slice(78,199), knee=hold[0].knees[0];
    const hipShift=first.pelvis[2]-hold[0].j.pelvis[2];
    assert.ok(knee>80 && knee<100 && hipShift>0.28 && frames[0].knees[0]>171);
    for (const row of hold) assert.ok(Math.abs(row.knees[0]-knee)<0.2);
    const leg=v(hold[0].j.leftKnee).sub(v(hold[0].j.leftAnkle));
    const tilt=leg.angleTo(new Vector3(0,1,0))*180/Math.PI;
    assert.ok(tilt<18);
    result={holdKneeDeg:knee,shinTiltDeg:tilt,hipShiftM:hipShift};
  }
  console.log(JSON.stringify({id,samples:frames.length,footDrift,loop,...result}));
}

// Geometry receipts from the production V5 mesh. minY is already measured in mm above the top of the mat.
if (process.argv[2]) {
  for (const id of ids) {
    const data=JSON.parse(fs.readFileSync(resolve(process.argv[2],id+'.json'),'utf8'));
    assert.equal(data.id,id); assert.equal(data.summary.pageErrors,0);
    assert.equal(data.summary.solverWarnFrames,0);
    const at=frame=>{const row=data.samples.find(s=>s.f===frame);assert.ok(row,'missing frame '+frame);return row;};
    if (id==='t-plyo-pushup') {
      for (const region of ['handL','handR']) {
        for(const f of [0,30,48,69,89,159,179]) assert.ok(at(f).minY[region]>=-2 && at(f).minY[region]<=8);
        assert.ok(at(58).minY[region]>70 && at(58).minY[region]<95);
        assert.ok(at(148).minY[region]>70 && at(148).minY[region]<95);
      }
    } else if (id==='t-crab-reach') {
      for (const [frame,reach,plant] of [[90,'handR','handL'],[270,'handL','handR']]) {
        assert.ok(at(frame).minY[reach]>800);
        assert.ok(at(frame).minY[plant]>=-2 && at(frame).minY[plant]<=8);
      }
    } else {
      assert.ok(at(135).ang.leftKnee>80 && at(135).ang.leftKnee<100);
    }
    console.log(id+' V5 mesh contacts checked at '+data.samples.length+' frames');
  }
}
