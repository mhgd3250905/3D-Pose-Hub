// Source contracts only. This does not render, import media or edit the App.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {pathToFileURL, fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';
import {createHash} from 'node:crypto';
const root = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(root, '..');
// Pose-Hub commit 1adcab8 = 3D-Body 68043f71651056c57c72a3b8813cbb354979346f (Merge PR #89), rewritten by
// git filter-repo during the 2026-10-17 migration; tools/drill-anim/ became drill-anim/. See MIGRATION.md.
const source = '1adcab8343186c29a36483339ddee6e2725f8ca1';
const legacySource = '68043f71651056c57c72a3b8813cbb354979346f';
// Reviewed candidates are optional while PRs land one by one. These canonical
// text hashes identify the reviewed parameter revision without requiring an
// unmerged audit-worktree Git object on a fresh clone. This is source integrity,
// not acceptance of a full rendered movie or the App's existing 51 videos.
const homeCandidates = JSON.parse(fs.readFileSync(path.join(root, 'data/home-pr-candidates.json'), 'utf8')).specs;
const additions = {
  ...homeCandidates,
  'o-seated-fig4.js': {pr:97, sha256:'66a147a7da04a444f705bcd3e2fd23788a1349c533847bba9f1a36ae32a0ac48'},
  'o-seated-twist.js': {pr:98, sha256:'e4f0c990b184f7999dcfa73c6d505a6486048bcea10fabb81810e5038cdebd6b'},
  'o-seated-ham.js': {pr:99, sha256:'871ccbd2022c8a9d2ce561750d1d75b7a45b2853ff357ca76c133a49db5a6527'},
  'o-stand-lunge.js': {pr:100, sha256:'c2f3984febb97819713bbbbea85196498fa6f95c8cb1a5e869cc89e580b4beaa'},
  'o-stand-quad.js': {pr:101, sha256:'95a4eead342c558dabcac458a0e14cb64dd64a7fc872d552a91b87eaf507ab49'},
  'o-stand-crossreach.js': {pr:102, sha256:'9c79a2e76a8b7f87134ccec346740dc0a7122305579dd839a422056cdb464b3b'},
  'o-stand-sidebend.js': {pr:103, sha256:'971b40526a08ecf039b675f9d3c156b45aad3e3bd332b203fbe866fb0861413e'},
  'o-seated-catcow.js': {pr:104, sha256:'732e8a213f1a4c851b48b9a157b537e79d5ec016f7fe3ee7ae15b7e293ade42a'},
  'w-bird-dog.js': {pr:105, sha256:'58b052b8d254e4ffbab5fd07bcc5945696cb5e26d2d9b9dfdc6c135473c3ca7a'},
  'w-chair-hip-thrust.js': {pr:105, sha256:'85e0e27abe7f323f82858e8206540fa25c1b21c93007fb8a88d695934cdb199a'},
  'w-clamshell.js': {pr:105, sha256:'f3647e83bf4a87521600cbc96d5c124c1e8413bdd06c3f72235ff3cbb9a05ff1'},
  'w-dead-bug.js': {pr:105, sha256:'89c13a96b9cb23f6fe055586ef2990506f65d4b996257f33fffad7d4660a894a'},
  'w-feet-on-chair-bridge.js': {pr:105, sha256:'a1f5f1fd1997ae56a5692ce4c5e9f6aea65db5b20d7715209a104ddde4f65a7d'},
  'w-fire-hydrant.js': {pr:105, sha256:'6b53673cd7026ac41ae02db04ee054c3da4f0090582c9b516b9cfef11c219d9f'},
  'w-prone-swimmer.js': {pr:105, sha256:'d4f9b0a41b0b09e6feacb7c37e9bceb2070c2e583ed82deebc49062a68a55734'},
  'w-wall-sit.js': {pr:105, sha256:'d9e8e0a3ffad2b701c1b7758028f71561e4b65620a03324bc29bd4c111c775fa'},
  // Local revision 4ef5556, visually accepted on 2026-10-13. These remain
  // a separate preview collection; half-straddle is stopped, not accepted.
  't-flare-side-hold.js': {pr:106, sha256:'760349503c03b402fdaceb28888856915053163b6d1070843a5e5288da5d52e2'},
  't-half-straddle.js': {pr:106, sha256:'df59518eb023662e4ae2581418f469e795091a83f8855628316411104f9ca760'},
  't-lsit-open-close.js': {pr:106, sha256:'9c1bba1e5e9a9eec862f748b02fd422b8db9b2b2dcb123c0ee0e3f0ba6990daa'},
  't-lsit-tuck.js': {pr:106, sha256:'2973832f55d1143f5bc8fbe135e99547deaeb5fb85d16674a323e26f3c365f22'},
  't-lsit-vsit-circles.js': {pr:106, sha256:'a799d4804a429f9cf4aa48feb4107afe7b827224a309f44f1c6fa67cec617348'},
  't-lsit-wide.js': {pr:106, sha256:'022a41e08db8222b75f730df7b56e7f5dbdc9bba7de11fc75f697cf3db17b0d2'},
  't-seated-straddle-ext.js': {pr:106, sha256:'b3cc83958d1a9a8abc71877a7b920d34ef1ad831055e8f0aba332f19d9a7fbf9'},
  't-seated-straddle-lift-1leg.js': {pr:106, sha256:'ae5d188dcdda9bc3b9aa446fa14138f41e14b15f2e3d810d76060f4045bd3d30'},
  't-seated-straddle-lifts.js': {pr:106, sha256:'e5424a98d9965ec2b2b3f63cde4bf83ffca5aeb7884d8fede247ef1fd3fd4c41'},
  't-straddle-hold.js': {pr:106, sha256:'2af9da74124b17c1f4a852d7cd87e8e9aa4e6fc2793f8afebe6bb0ea54b84d05'},
  't-tuck-planche.js': {pr:106, sha256:'cf3a12bcc38413a0c9bd93d37533564280175f0e4bec9fc2c39b8e47ecf6c497'},
  't-vsit.js': {pr:106, sha256:'4f51eff6ec4876713da3f10c62269b6026e0fc38d0138f64a7fc24552294e540'},
};
const catalog = JSON.parse(fs.readFileSync(path.join(root, 'data/drills.json'), 'utf8'));
const ids = Object.values(catalog.drills).flatMap(tiers => Object.values(tiers).map(d => d.id));
assert.equal(ids.length, 51);
assert.equal(new Set(ids).size, 51);
const files = fs.readdirSync(path.join(root, 'specs')).filter(f => f.endsWith('.js')).sort();
function specInventory(commit) {
  const listing = spawnSync('git', ['ls-tree', '--name-only', commit, 'drill-anim/specs/'], {cwd:repo,encoding:'utf8',windowsHide:true});
  assert.equal(listing.status, 0, `Spec inventory unavailable: ${commit}`);
  return new Set(listing.stdout.trim().split(/\r?\n/).filter(f => f.endsWith('.js')).map(f => path.basename(f)));
}
const baseline = specInventory(source);
assert.equal(baseline.size, 59, 'Original spec inventory changed');
for (const file of baseline) assert.ok(files.includes(file), `Original action spec missing: ${file}`);

// Main already included specs outside the historical PR registry. Pin those
// exact sources to the fitness-1207 merge; later specs still require a registry entry.
const fitnessBaseline = '96263447b0246667080fce9082ba4aace132822f';
const fitnessSpecs = new Set([...specInventory(fitnessBaseline)].filter(file => !baseline.has(file) && !Object.hasOwn(additions, file)));
for (const file of fitnessSpecs) assert.ok(files.includes(file), `Fitness baseline spec missing: ${file}`);

const canonical = bytes => bytes.toString('utf8').replace(/\r\n/g, '\n');
function verifyPinnedSpec(file, bytes, commit) {
  const original = spawnSync('git', ['show', `${commit}:drill-anim/specs/${file}`], {cwd:repo,windowsHide:true,maxBuffer:8 * 1024 * 1024});
  assert.equal(original.status, 0, `Pinned source missing: ${commit}:${file}`);
  assert.equal(canonical(bytes), canonical(original.stdout), `Pinned action spec changed: ${file}`);
}
const hash = b => createHash('sha256').update(b).digest('hex');
const textHash = file => hash(Buffer.from(fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n')));
assert.equal(textHash(path.join(root, 'specs/_r3-doorway-pull-up.mjs')), '40a255599d4c2c86c213b70841f628d489bfbbe90dcde8c1ef137c5e89fa0397', 'R3 doorway pull-up helper changed');
assert.equal(textHash(path.join(root, 'specs/_r3-doorway-head-clearance-r2.mjs')), '16bef359e163a4ae84aef7e2033507b62dc69e44af0579ab338538b7a20d8ec0', 'R3 review helper changed: specs/_r3-doorway-head-clearance-r2.mjs');
for (const [file, expected] of Object.entries({
  '_supported-wrist-db-r2.mjs': '3499de92443e0dab3b07577bbb5398987dcd0e2fd96f22b137f93f582208e868',
  '_floor-dumbbell-pair-r1.mjs': '4ffbb967628a9850b0c20e612b178dc2ebee4b5729e8b6f19ca2e49b810d23e4',
  '_fixed-dumbbell-pair-r1.mjs': '84e869acdfdfd28000240845176294ed2188645a6d8d410d870d7c5084e78726',
  '_dumbbell-hinge-pair-r1.mjs': '0f442ea6f22bb5705ed3875d78b93295253735a609749a04170175090215ed74',
  '_chair-band-hip-r1.mjs': '41c1f18af4c0551d9da23c55e9cbb3b17fd6efc5d85095017872d798bc2e43b4',
  '_supported-wrist-db-r3.mjs': '13e81f141137cd164030ce26f5fcc901d2538b8c32080bf63bc68854b4ca0bf7',
  '_forefoot-hop-r1.mjs': '89f67e10b92ad19af9ca15fac880538e5ff8b74e48aa021bfe7f915d72802364',
  '_db-squat-axis-r1.mjs': '5528fe9df0b9e14d866e55a3c791436187bd2e0c47c79d5819dc81724ec5556c',
  '_floor-support-r3.mjs': 'e6692ddb745dc9bb6306e64900f8115328cd1b29b96035c162831dc7f411d336',
  '_quad-knee-arc-r1.mjs': '981e17c5ddd715c73bc88c2241e48dfc188b34b880cb7d61e0d9ed1419c4fcdd',
  '_quad-support-r3.mjs': '9f86ea295009ae8cbe2401492425f701151a809cf15529a84be145bd7b7b83e9',
  '_thomas.mjs': '5154ceb449ecaee9aaa8c370f8712bf9778229ac5bf2b77c2d8626dc2b2c6d9a',
  '_thomas-pr106.mjs': 'bb034087440df871aab2854180fcc9680d0b63119feedafeb2312c50e14e36fd',
  '_thomas-mirror.mjs': '478fa7a901007c40c9ed64d6dc0908e622cf60cef4d5f8018229385bc73c847d',
  '_thomas-armfix-r1.mjs': '468a68bea0a4d99e4088eb25ce045b64e0b5d6530882f84022a5ddb7e8936b77',
  '_thomas-pr106-armfix-r1.mjs': 'a722cc2ac8347fc8a879cc5c730bdca3452f52e6f71fb808d4b380dfa974e1a7',
  '_home-armfix-r1.mjs': '669e216877327032b2a568946082015035fa3bc7c3c42e8c9fbd46e0ead7f05c',
  '_fixed-towel-axis-r1.mjs': '3b9972a8bd3800d0a02583559d444c32959b1118de1749bccaf9147ebea716e3',
  // Calibrated Thomas reachability candidates and retained, non-selected CPU trials.
  '_t-lsit-open-close-r6-reach-data.mjs': '2317b56dd72bb1d2a1bda1b7ddb39688d4c8ea2a4c6c919cb126a1ffb9740292',
  '_t-lsit-wide-r6-reach-data.mjs': '414f5c7d9f93e417dde59e92ac1f5c1b6440c1e00793c1fad374ba6a8010264c',
  '_t-seated-straddle-ext-r6-reach-data.mjs': '0e756c64d15b6b438887d090757007a4d7d774ebd37cde672a51a31a179d65e1',
  '_t-tuck-planche-r6-reach-data.mjs': 'eec959136feb5bf3496ccd0e6597eeda789732f04b2f824d6e34782fdb2c387c',
  '_t-lsit-tuck-r5-reach-data.mjs': '4309690b81fd3a99d8186bba5d5f5c9d49d0bf9510984b8c8549aea5d4abc2fc',
  '_thomas-reachable-r1.mjs': 'c446e23f9269609908c5eb38ef37e012e37d501f9a27689602a14cc498269f51',
  '_t-seated-straddle-lifts-r6-reach-data.mjs': '791f1820e6148d5eeb8e370edc887c15e6078880b4690a50e5939ac838630f13',
  '_t-seated-straddle-lifts-r5-reach-data.mjs': 'a2afc522710ae20074cbbe1d4463331f222ddc3ca8e221ecdb15aff152fac1bf',
  '_t-straddle-hold-r6-reach-data.mjs': 'f3d1f51d4d3be1509b84eea61bbe6e61aa9609426c33d92d4b4bc8ce96f808d5',
  '_t-straddle-hold-r5-reach-data.mjs': '7e810983475bdc5f6821c2b695c56ffd977ab946d00bc3b7f0600d0fcd786764',
  '_t-lsit-vsit-circles-r6-reach-data.mjs': '15fe7753f120fd3463b3294c47649c6eab8b4b613350906e11dd3cd4819188be',
  '_t-lsit-vsit-circles-r5-reach-data.mjs': 'e11b6a88f96789cf7df06d40eec601b21dec37911527adb614071276d3758647',
  '_t-vsit-r7-reach-data.mjs': '68f3b9f2245e5650d4cda1e79fbcb056bf2435edff9f967fcde9d90a674444af',
  '_t-vsit-r6-reach-data.mjs': 'ff2e38c176ac71bbffe89c42d84ed42697c59ffac9acd1d9c57dceb31044593f',
  // Thomas supplement r2 batch 3 (2026-11-19): shared seated wrist/forearm builder for t-self-resisted-wrist-*, t-seated-forearm-rotation
  // (replaces _thomas-sup-wrist-r1.mjs, removed: hip-hinge lean the V5 spine can follow, close-up camera).
  // R5 elbow hinge correction (b33b9add); existing drafts remain pending review.
  '_thomas-sup-wrist-r2.mjs': 'c11f519fe1a7fc5458fa1bd1befef57d2e6f9cc6a97f3d3de28d1517d38fe9e8',
  // wrist-db r1 (2026-12-03): shared supported single-head dumbbell wrist builder for t-supported-db-*.
  // r2 (2026-12-03): + kind 'low' (t-supported-db-wrist-lever-low), bigger plate, left hand 8 cm back.
  // r3 (2026-12-03): plate r 7 cm / 3 cm; lever-low grip back on the fist axis, slope 35°, ulnar 25° -> 35°.
  '_wrist-db-r1.mjs': '777fc03cc65d440607bc9f68258e21c57a951fe09d95ee17618dba3422796cbd',
})) assert.equal(textHash(path.join(root, 'specs', file)), expected, `Thomas helper changed: ${file}`);
// Push-up library r1 motion builders, shared by the individually pinned recipes.
for (const [file, expected] of Object.entries({
  '_floor-pushup-r1.mjs': '7635ecc61f85b4b191df790fd1a30108108327e864efb00219b90d45ac032a1d',
  '_pushup-advanced-r1.mjs': 'd68f6ca9f9bbd794aa7b0adaf975bc88d88937fab2e9381d5fa2fd5f4ce3c1ab',
  '_pushup-supported-leg-r2.mjs': 'f76e82c02494c250cea80f657d45c06c64033b9ccdef5651fdff0a501b4d0d17',
})) assert.equal(textHash(path.join(root, 'specs', file)), expected, `Push-up helper changed: ${file}`);
// Shared motion helpers for the reviewed neck, roller and breaking candidates.
for (const [file, expected] of Object.entries({
  'lib/foam-roller-r1.mjs': '7b2eba4faf4997a093e169b655ab4c1509db9c154aa313049b5a35d654e603b1',
  'lib/neck-relief-floor-r1.mjs': '6e8614d4de1a0c95979a8ec8e9ac96e7a46583914da074e694bfc25fe44f5e3b',
  'lib/neck-relief-r1.mjs': 'c3e70b436e2c38d7effa468d2d3c412155eaa6e78607e836b08c4e4249f9ac30',
})) assert.equal(textHash(path.join(root, file)), expected, `Additional action helper changed: ${file}`);
// Shared helpers of the HipLab media-fix r2 revisions (PR #121); their importers are hashed above.
for (const [file, expected] of Object.entries({
  'specs/_9090-feet.mjs': '3e9d1a0bc673d7b1e35e37a3e45d1aac5b7e2c910152b61bdf443358ef88af12',
  'lib/foot-orient.mjs': 'eb7b0452b75ef7701a2baf359908272bd3139a04ef56eacfffc4084b732ce431',
})) assert.equal(textHash(path.join(root, file)), expected, `HipLab media-fix helper changed: ${file}`);
// Selected PR19 motion revisions retain the independently pinned native8 helper.
assert.equal(textHash(path.join(root, 'specs/_draft-native8-r1.mjs')),
  '41ee05e3d6dda7708f851e4cd5a204634f2aa03e47e4873bbeceb65fb2730851',
  'Native8 draft helper changed (make a new helper revision)');
// Highlight v2 soft-v1 (2026-10-18): opt-in runtime patch, its loader and the theme that enables it. Old themes never load it.
for (const [file, expected] of Object.entries({
  'page/soft-highlight.js': '7782d797dcc76f9f4be2372a9768421041f1345b2335a76e3cd095791d69ee32',
  'lib/soft-highlight.mjs': 'dd15110cc2dfa1eefb75bed721a5f815317251c429692524a64108de044f6b80',
  'themes/glow-soft.json': '7f26f07e38a500c565b7dbdb51a4e0b7eedfdf42657feea569fcc026ce85d2db',
})) assert.equal(textHash(path.join(root, file)), expected, `Soft highlight v1 source changed (make a soft-v2 instead): ${file}`);
// training-human-v2plus production candidate (2026-10-21), on top of unchanged training-human-v2 sources.
{ const v2p = JSON.parse(fs.readFileSync(path.join(root, 'models/training-human-v2plus.json'), 'utf8'));
  assert.equal(v2p.id, 'training-human-v2plus'); assert.equal(v2p.defaultForNewDrills, true);
  const hands = JSON.parse(fs.readFileSync(path.join(root, 'models/training-human-v2plus-hands.json'), 'utf8'));
  assert.equal(hands.mesh, 'Coach_Body'); assert.equal(hands.bones.length, 15);
  for (const side of ['left', 'right']) for (const w of hands.weights[side].w) assert.equal(w.reduce((a, b) => a + b, 0), 255, 'v2plus weights must sum to 255');
  // opt-in compression outfit (spec.v2plus.outfit = 'compression'): garment displacements, hem weights, cuff planes
  const outfit = JSON.parse(fs.readFileSync(path.join(root, 'models/training-human-v2plus-outfit.json'), 'utf8'));
  assert.deepEqual(Object.keys(outfit.meshes).sort(), ['Coach_Training_Shorts', 'Mesh005', 'Mesh005_1']);
  for (const m of Object.values(outfit.meshes)) { assert.equal(m.d.length, m.idx.length * 3); assert.equal(m.n.length, m.idx.length * 3); assert.ok(m.d.every(x => Math.abs(x) <= 2500), 'v2plus outfit: displacement > 25 mm'); }
  for (const W of Object.values(outfit.weights)) for (const w of W.w) assert.equal(w.reduce((a, b) => a + b, 0), 255, 'v2plus outfit weights must sum to 255');
  for (const side of ['left', 'right']) assert.equal(outfit.cuffPlanes[side].length, 4); }
// training-human-v2plus 1.0.0-rc2 (PR #12 review, 2026-10-21): the manifest itself is pinned here, and it pins (LF-normalized SHA-256) the
// loader, both page scripts, seven runtime model data files, and the three production configuration/entry files. Changes fail here.
{ const file = 'models/training-human-v2plus.json';
  assert.equal(textHash(path.join(root, file)), 'ec2bc815ded157dbc7673e283ed9b6bb1baa710a39ce3a02f88453e8d7fb0a1d', `training-human-v2plus manifest changed (bump the version): ${file}`);
  const v2p = JSON.parse(fs.readFileSync(path.join(root, file), 'utf8'));
  assert.equal(Object.keys(v2p.sourceSha256).length, 13, 'training-human-v2plus must pin runtime sources and production selection');
  for (const [f, expected] of Object.entries(v2p.sourceSha256)) assert.equal(textHash(path.join(repo, f)), expected, `training-human-v2plus source changed: ${f}`); }
const model = JSON.parse(fs.readFileSync(path.join(root, 'models/training-human-v2.json'), 'utf8'));
assert.equal(model.id, 'training-human-v2');
assert.equal(model.defaultForNewDrills, false);
const production = JSON.parse(fs.readFileSync(path.join(root,'models/current-production.json'),'utf8'));
assert.equal(production.modelProfile,'training-human-v2plus');
assert.equal(production.v2plus.skin,'realistic');
for (const [file, expected] of Object.entries(model.sourceSha256)) {
  const absolute = path.join(repo, file);
  assert.equal(file.endsWith('.glb') ? hash(fs.readFileSync(absolute)) : textHash(absolute), expected, `Training human source changed: ${file}`);
}
const result = [];
for (const file of files) {
  const absolute = path.join(root, 'specs', file);
  const bytes = fs.readFileSync(absolute);
  // Git may check out CRLF on Windows; compare source text in Git's LF form.
  const fitnessSpec = fitnessSpecs.has(file);
  if (baseline.has(file)) {
    verifyPinnedSpec(file, bytes, source);
  } else if (fitnessSpec) {
    verifyPinnedSpec(file, bytes, fitnessBaseline);
  } else {
    assert.ok(Object.hasOwn(additions, file), `Unreviewed action spec: ${file}`);
    assert.equal(hash(Buffer.from(canonical(bytes))), additions[file].sha256, `Registered action spec changed: ${file}`);
  }
  const {default: spec} = await import(pathToFileURL(absolute).href);
  if (fitnessSpec) {
    assert.ok(typeof spec.id === 'string' && spec.id.length > 0, `Missing action ID: ${file}`);
  } else {
    assert.equal(spec.id, additions[file]?.renderId ?? file.slice(0,-3));
  }
  assert.ok(Number.isFinite(spec.timeline.duration) && spec.timeline.duration > 0, `Invalid duration: ${file}`);
  assert.ok(spec.timeline.tracks && typeof spec.timeline.tracks === 'object');
  for (const [track, keys] of Object.entries(additions[file] ? spec.timeline.tracks : {})) {
    assert.ok(Array.isArray(keys) && keys.length > 0, `Empty track ${file}:${track}`);
    let previous = -Infinity;
    for (const [index, key] of keys.entries()) {
      assert.ok(Array.isArray(key) && Number.isFinite(key[0]) && Number.isFinite(key[1]), `Invalid key ${file}:${track}`);
      const terminal = additions[file]?.terminalTracks?.includes(track)
        && index === keys.length - 1 && key[0] === spec.timeline.duration && key[1] === keys[0][1];
      assert.ok(key[0] >= 0 && (key[0] < spec.timeline.duration || terminal) && key[0] > previous, `Invalid key time ${file}:${track}`);
      previous = key[0];
    }
  }
  result.push({id:spec.id,duration:spec.timeline.duration,sha256:hash(Buffer.from(canonical(bytes)))});
}
for (const id of ids) assert.ok(result.some(s => s.id === id), `Missing App drill spec ${id}`);
function checkTree(directory) {
  for (const item of fs.readdirSync(directory,{withFileTypes:true})) {
    if (item.name === 'node_modules' || item.name === 'out' || item.name === '__pycache__') continue;
    const file=path.join(directory,item.name);
    if(item.isDirectory()) checkTree(file);
    else if(item.name === 'handframe-probe.js' || item.name === 'propclear.js') {
      // These are function bodies passed to tools/probe.mjs, not modules.
      new Function('spec',fs.readFileSync(file,'utf8'));
    } else if(/\.(mjs|js)$/.test(item.name)) {
      const check=spawnSync(process.execPath,['--check',file],{encoding:'utf8',windowsHide:true});
      assert.equal(check.status,0,check.stderr);
    } else if(item.name.endsWith('.json')) JSON.parse(fs.readFileSync(file,'utf8'));
  }
}
checkTree(root);
console.log(JSON.stringify({ok:true,source,legacySource,appDrills:ids.length,specs:result.length,fitnessBaseline,fitnessBaselineSpecs:fitnessSpecs.size,defaultSpecs:result.filter(s=>!s.id.startsWith('t-')).length,thomasPreviewSpecs:result.filter(s=>s.id.startsWith('t-')).length,stoppedThomasSpecs:1,modelProfile:production.modelProfile,frozenBaseProfile:model.id,modelSources:Object.keys(model.sourceSha256).length,stretchSpecs:result.filter(s=>s.id.startsWith('s-')).length,reviewedHomeSpecs:result.filter(s=>s.id.startsWith('h-')).length,reviewedOfficeSpecs:result.filter(s=>s.id.startsWith('o-')).length,reviewedSittingSpecs:result.filter(s=>s.id.startsWith('w-')).length,originalSpecHashesPreserved:true},null,2));
