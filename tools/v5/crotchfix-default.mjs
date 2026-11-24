// V5 crotch patch: global default (legacy-fix r2 batch 1, 2026-11-23, codex/legacy-fix-r2; hark-sk 2026-11-23 01:54, 开哥批准).
// Until r2-v23 the crotch weight patch crotchfix-v5-r2 (tools/v5/runtime/crotchfix-v5-r1.js applier + model/crotchfix-v5-r2.weights.json,
// see tools/legacy-fix-r1/CHANGES.md 第 3r2 批) was opt-in: only the r1 list rendered with tools/v5/render-masters-v5-cf2.mjs --crotchfix r2.
// Every other action (Flare 2.0 moves etc.) still showed the old hard-split crotch weights (e.g. t-floor-tuck-hold: a lump hanging between
// the legs in the seated start). From here the two production V5 renderers apply it by DEFAULT:
//   tools/v5/render-masters-v5.mjs, tools/flare2-moves-r3/v5/render-masters-v5r2.mjs
// Switches (first match wins):
//   1. CLI   --crotchfix off|r1|r2|default            (one render)
//   2. recipe  "v5CrotchFix": false | "r1" | "r2"      (one action, in its recipe)
//   3. spec    v5: { crotchFix: false | 'r1' | 'r2' }  (one action, in its spec)
//   4. tools/v5/crotchfix-off.json  ids: [...]          (per-action off list, one place)
//   4b. tools/v5/crotchfix-variants.json  ids: {id: version}  (per-action patch variant, e.g. the seat-edge r2s-* patches)
//   5. CROTCHFIX_DEFAULT below                         (global; set to false = every action renders exactly as before this change)
// Weights only (no geometry, no bones): the skeleton, joints and every bone matrix are identical with and without it. The applier
// refuses a different model (mesh name, vertex count, bone table, original-weights checksum). Full-library regression (285 actions,
// mesh only): tools/legacy-fix-r2/crotch-regression.md.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
export const CROTCHFIX_DEFAULT = 'r2';
export const CROTCHFIX_OFF_LIST = 'tools/v5/crotchfix-off.json';
export const CROTCHFIX_VARIANTS = 'tools/v5/crotchfix-variants.json';
export const CROTCHFIX_MODULE = 'crotchfix-v5-r1.js';   // applier (browser module, tools/v5/runtime/)
export const CROTCHFIX_PATCHES = { r1: 'model/crotchfix-v5-r1.weights.json', r2: 'model/crotchfix-v5-r2.weights.json',
  // [legacy-fix-r2, 2026-11-23] r2 with the patch faded toward the original weights on the seat-contact buttock vertices, one per action
  // (r2 alone sank them into the seat: n-seated-squeeze +2.2 mm, t-seated-straddle-lift-1leg +7.6 mm). tools/legacy-fix-r2/crotch/seatedge.py
  'r2s-squeeze': 'model/crotchfix-v5-r2s-squeeze.weights.json', 'r2s-straddle1': 'model/crotchfix-v5-r2s-straddle1.weights.json' };   // tools/v5/runtime/
/** Files a renderer lists in its rendererSha256 (always, whether the patch is on or off for this action). */
export const CROTCHFIX_SOURCES = ['tools/v5/crotchfix-default.mjs', CROTCHFIX_OFF_LIST, CROTCHFIX_VARIANTS, 'tools/v5/runtime/' + CROTCHFIX_MODULE,
  ...Object.values(CROTCHFIX_PATCHES).map(p => 'tools/v5/runtime/' + p)];
const norm = (v, where) => {
  if (v === false || v === 'off') return false;
  if (typeof v === 'string' && Object.hasOwn(CROTCHFIX_PATCHES, v)) return v;
  throw Error('bad crotchfix value ' + JSON.stringify(v) + ' in ' + where + ' (false|"off"|' + Object.keys(CROTCHFIX_PATCHES).map(k => '"' + k + '"').join('|') + ')');
};
export function offList() {
  const d = JSON.parse(fs.readFileSync(path.join(REPO, CROTCHFIX_OFF_LIST), 'utf8'));
  if (d.format !== 'v5-crotchfix-off@1' || !Array.isArray(d.ids) || d.ids.some(x => typeof x !== 'string')) throw Error('bad ' + CROTCHFIX_OFF_LIST);
  return d.ids;
}
export function variants() {
  const d = JSON.parse(fs.readFileSync(path.join(REPO, CROTCHFIX_VARIANTS), 'utf8'));
  if (d.format !== 'v5-crotchfix-variants@1' || !d.ids || typeof d.ids !== 'object') throw Error('bad ' + CROTCHFIX_VARIANTS);
  return d.ids;
}
/** -> { version: 'r1'|'r2'|false, by: 'cli'|'recipe'|'spec'|'off-list'|'variant-list'|'default' } */
export function resolveCrotchFix({ id, recipe, source, cli }) {
  if (cli !== undefined && cli !== null && cli !== 'default') return { version: norm(cli, '--crotchfix'), by: 'cli' };
  if (recipe && recipe.v5CrotchFix !== undefined) return { version: norm(recipe.v5CrotchFix, 'recipe v5CrotchFix'), by: 'recipe' };
  if (source?.v5 && source.v5.crotchFix !== undefined) return { version: norm(source.v5.crotchFix, 'spec v5.crotchFix'), by: 'spec' };
  if (offList().includes(id)) return { version: false, by: 'off-list' };
  const vr = variants();
  if (Object.hasOwn(vr, id)) return { version: norm(vr[id], CROTCHFIX_VARIANTS), by: 'variant-list' };
  return { version: CROTCHFIX_DEFAULT === false ? false : norm(CROTCHFIX_DEFAULT, 'CROTCHFIX_DEFAULT'), by: 'default' };
}
/** Node side: module source + parsed patch for the resolved version (null when off). */
export function loadCrotchFix(version, runtimeDir = path.join(REPO, 'tools/v5/runtime')) {
  if (version === false) return null;
  return { version, module: fs.readFileSync(path.join(runtimeDir, CROTCHFIX_MODULE), 'utf8'), patchFile: 'tools/v5/runtime/' + CROTCHFIX_PATCHES[version],
    patch: JSON.parse(fs.readFileSync(path.join(runtimeDir, CROTCHFIX_PATCHES[version]), 'utf8')) };
}
