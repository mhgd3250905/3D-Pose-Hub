import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { inspectModelVersion } from '../model-version.mjs';

const repo = fileURLToPath(new URL('../../', import.meta.url));
const readJson = p => JSON.parse(fs.readFileSync(path.join(repo, p), 'utf8'));
const sha = p => createHash('sha256').update(fs.readFileSync(path.join(repo, p), 'utf8').replaceAll('\r\n', '\n')).digest('hex');
export async function checkMotionFamily(batch) {
  const registry = readJson('drill-anim/data/home-pr-candidates.json').specs;
  const family = readJson(batch + '/family.json');
  const ids = family.groups.flatMap(group => group.newIds);
  assert.equal(ids.length, new Set(ids).size, 'Repeated action ID');
  assert.deepEqual(fs.readdirSync(path.join(repo, batch, 'recipes')).sort(), ids.map(id => id + '.json').sort());
  for (const id of ids) {
    const route = batch + '/recipes/' + id + '.json';
    const recipe = readJson(route);
    const definition = readJson('catalog/production/v3-text/' + id + '.json');
    const { default: spec } = await import(pathToFileURL(path.join(repo, recipe.spec)));
    const signature = sha(recipe.spec);
    assert.ok(spec.id === id || spec.id === path.basename(recipe.spec, '.js') && spec.id.startsWith(id + '-r'), id + ': spec revision');
    assert.ok(definition.sources.includes(recipe.spec), id + ': coaching text must cite the selected spec');
    assert.equal(recipe.id, id);
    assert.equal(definition.id, id);
    assert.equal(definition.name.zh, recipe.nameZh);
    assert.equal(definition.name.en, spec.nameEn);
    assert.equal(recipe.specSha256Lf, signature);
    assert.equal(registry[path.basename(recipe.spec)]?.sha256, signature);
    for (const [dep, hash] of Object.entries(recipe.r2DepsSha256Lf ?? {})) {
      assert.equal(sha(dep), hash, id + ': ' + dep);
    }
    for (const [name, keys] of Object.entries(spec.timeline.tracks)) {
      assert.ok(keys.length > 0, id + ': ' + name);
      let previous = -1;
      for (const [time, value] of keys) {
        assert.ok(Number.isFinite(value) && time >= 0 && time <= spec.timeline.duration && time > previous, id + ': ' + name);
        previous = time;
      }
    }
    const routeInfo = await inspectModelVersion(route);
    assert.equal(routeInfo.model.profile, 'training-human-v3-armfix');
    assert.equal(routeInfo.model.version, '0.1.0-r2');
    console.log(id + '  ' + signature.slice(0, 12) + '  ' + routeInfo.sourceFingerprint.sha256.slice(0, 12));
  }
  console.log(ids.length + ' action recipes, text identities, model routes and source fingerprints verified.');
}
