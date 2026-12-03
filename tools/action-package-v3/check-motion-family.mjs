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
  const ids = family.groups.flatMap(group => [...group.newIds, ...(group.reusedIds ?? [])]);
  assert.equal(ids.length, new Set(ids).size, 'Repeated action ID');
  const semanticPath = batch + '/semantic-candidates.json';
  const semantic = fs.existsSync(path.join(repo, semanticPath)) ? readJson(semanticPath) : null;
  const drills = new Map((semantic?.drills ?? []).map(drill => [drill.id, drill]));
  if (semantic) {
    assert.equal(semantic.format, 'pose-hub-semantic-candidates@1');
    assert.equal(semantic.reviewed, false);
    assert.equal(semantic.releaseEligible, false);
    assert.equal(semantic.drills.length, ids.length);
    assert.deepEqual([...drills.keys()].sort(), ids.slice().sort());
  }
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
    const spokenName = family.spokenNames?.[id];
    if (spokenName) {
      assert.equal(recipe.nameZh, spec.name, id + ': authored movement name');
      assert.deepEqual(definition.name, spokenName, id + ': spoken name');
    } else {
      assert.equal(definition.name.zh, recipe.nameZh);
      assert.equal(definition.name.en, spec.nameEn);
    }
    if (semantic) {
      const drill = drills.get(id);
      const textPath = 'catalog/production/v3-text/' + id + '.json';
      const tagPath = 'catalog/ai-tags/actions/' + id + '.json';
      const tags = readJson(tagPath);
      assert.deepEqual(drill.name, definition.name, id + ': semantic name');
      assert.deepEqual(drill.defaultDose, definition.defaultDose, id + ': semantic dose');
      assert.deepEqual(drill.muscleGroups, tags.primaryMuscles, id + ': semantic muscle targets');
      assert.deepEqual(drill.equipment, tags.requiredEquipment, id + ': semantic equipment');
      assert.equal(drill.level, definition.tags.difficulty, id + ': catalog compatibility level');
      assert.equal(drill.trainingLevel, tags.difficulty, id + ': candidate training level');
      assert.equal(drill.source.text, textPath);
      assert.equal(drill.source.textSha256Lf, sha(textPath));
      assert.equal(drill.source.aiTags, tagPath);
      assert.equal(drill.source.recipe, route);
      for (const language of ['zh', 'en']) {
        assert.deepEqual(drill.cues[language], definition.cues.slice(0, 3).map(cue => cue.text[language]));
      }
    }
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
