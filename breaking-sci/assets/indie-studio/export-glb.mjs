import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createProp, PALETTES, PROP_IDS, STUDIO_LIGHT, VERSION, recoatChair } from './props.mjs';

// Use the same Three revision as Pose Studio. The npm package lives outside this archive.
const [dependency] = process.argv.slice(2);
if (!dependency) throw new Error('Usage: node export-glb.mjs <directory of the Three.js 0.170.0 npm package>');
const threeRoot = path.resolve(dependency);
const moduleAt = file => pathToFileURL(path.join(threeRoot, file)).href;
const T = await import(moduleAt('build/three.module.js'));
assert.equal(T.REVISION, '170');
const { GLTFExporter } = await import(moduleAt('examples/jsm/exporters/GLTFExporter.js'));
const { GLTFLoader } = await import(moduleAt('examples/jsm/loaders/GLTFLoader.js'));

// No textures are exported. The r170 exporter uses FileReader for the generated binary blobs.
globalThis.FileReader ??= class {
  readAsArrayBuffer(blob) {
    blob.arrayBuffer().then(result => {
      this.result = result;
      this.onloadend?.();
    });
  }
};

const root = path.dirname(fileURLToPath(import.meta.url));
const files = path.join(root, 'glb');
await mkdir(files, { recursive: true });
const exporter = new GLTFExporter();
const importer = new GLTFLoader();
const digest = data => createHash('sha256').update(data).digest('hex');
const metres = number => Number(number.toFixed(6));
const bounds = node => {
  const box = new T.Box3().setFromObject(node);
  return { min: box.min.toArray().map(metres), max: box.max.toArray().map(metres) };
};
const meshes = node => {
  const all = [];
  node.traverse(item => { if (item.isMesh) all.push(item); });
  return all;
};
function compareBounds(original, imported) {
  const a = bounds(original), b = bounds(imported);
  for (const key of ['min', 'max']) {
    for (let axis = 0; axis < 3; axis++) assert.ok(Math.abs(a[key][axis] - b[key][axis]) < .000003);
  }
}
function checkContacts(imported, model) {
  const contacts = model.userData.contacts;
  if (!contacts) return;
  const candidate = imported.getObjectByName(model.name);
  assert.deepEqual(candidate.userData.contacts, contacts);
  if (model.name === 'mat') {
    assert.ok(Math.abs(bounds(imported.getObjectByName('contact-mat')).max[1] - contacts.topY) < .000003);
  } else {
    assert.ok(Math.abs(bounds(imported.getObjectByName('seat')).max[1] - contacts.seat.y) < .000003);
    for (const post of ['rear-left-post', 'rear-right-post']) {
      const expected = contacts.rearPostTops.find(({ centre }) => post.includes('left') === (centre[0] < 0));
      if (!expected) continue;
      const piece = imported.getObjectByName(post);
      const box = new T.Box3().setFromObject(piece);
      assert.ok(Math.abs(box.max.y - expected.centre[1]) < .000003);
      const local = box.getCenter(new T.Vector3());
      assert.ok(Math.abs(local.x - expected.centre[0]) < .000003 && Math.abs(local.z - expected.centre[2]) < .000003);
    }
    if (contacts.backrestTop) {
      assert.ok(Math.abs(bounds(imported.getObjectByName('backrest')).max[1] - contacts.backrestTop.y) < .000003);
    }
    const original = meshes(model).map(part => ({ geometry: part.geometry, matrix: part.matrixWorld.toArray() }));
    recoatChair(model, model.name, { three: T });
    model.updateMatrixWorld(true);
    for (const [i, part] of meshes(model).entries()) {
      assert.equal(part.geometry, original[i].geometry);
      assert.deepEqual(part.matrixWorld.toArray(), original[i].matrix);
    }
  }
}

const assets = [];
for (const id of PROP_IDS) {
  const model = createProp(T, id);
  model.updateMatrixWorld(true);
  const data = await exporter.parseAsync(model, { binary: true });
  const bytes = Buffer.from(data);
  assert.equal(bytes.readUInt32LE(0), 0x46546c67);
  assert.equal(bytes.readUInt32LE(4), 2);
  assert.equal(bytes.readUInt32LE(8), bytes.length);
  const { scene } = await importer.parseAsync(data, '');
  const opened = meshes(scene);
  assert.ok(opened.length > 0);
  assert.equal(opened.length, meshes(model).length);
  assert.ok(opened.every(part => part.material.userData.indieProp?.id === id));
  compareBounds(model, scene);
  checkContacts(scene, model);
  const controls = id === 'clock' ? ['clock-hour', 'clock-minute'] : id === 'floor-timer' ? ['timer-pointer'] : [];
  assert.ok(controls.every(control => scene.getObjectByName(control)));
  const file = id + '.glb';
  await writeFile(path.join(files, file), bytes);
  assets.push({
    id,
    path: 'glb/' + file,
    sha256: digest(bytes),
    bytes: bytes.length,
    meshCount: opened.length,
    boundsM: bounds(scene),
    palette: PALETTES[id],
    controls,
    contacts: model.userData.contacts ?? null,
  });
}

const manifest = {
  version: VERSION,
  units: 'metres',
  up: '+Y',
  source: 'EP948 rotation-flow-v7, shared graphite studio and procedural props',
  style: {
    programme: 'Pose Studio indie',
    artStyle: 2,
    upstream: 'site/photo-scenes.js',
    approvedUpstreamSha256: 'e216515dabfc55419beaee1f3014e8704476e103115dce99db3340f796080bb4',
    environmentSha256: digest(await readFile(path.join(root, 'native-environment.glsl'))),
    lighting: STUDIO_LIGHT,
  },
  build: { threeRevision: T.REVISION, validation: 'Reloaded by GLTFLoader; bounds, scene parts, palette roles and contact geometry checked' },
  assets,
};
await writeFile(path.join(root, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n');
for (const asset of assets) console.log(asset.id, asset.meshCount + ' meshes', asset.bytes + ' bytes');
