// [legacy-fix-r2 b2, 2026-11-23] Implement-grip rule (tool layer, no runtime / renderer / original spec change).
// For one action: reads its live recipe + spec, decides by implement type how V5 should close the hand(s), and (with --write) writes a thin
// lfx spec that imports the live spec unchanged plus a legacy-fix-r2 recipe pointing at it (tools/legacy-fix-r2/mkrecipe.py).
//   node tools/legacy-fix-r2/b2/grip-rules.mjs <id>... [--write] [--json out.json]
// Rules (V5 hand = one rigid open-hand mesh; only v5.hubGraspHands / v5.grip close it, tools/v5/runtime/v5-hub.js):
//  hub  recipe hands dumbbell-grasp / bar-grasp / fixed-grasp (the hub already installs its accepted fixed fist webxr-dumbbell-wrist-r1
//       with the dumbbell / bar / frozen D-handle rigid in that fist): v5.hubGraspHands on every holding side, i.e.
//         dumbbell-grasp: sides with an attached dumbbell; bar-grasp: both; fixed-grasp: dHandle side(s) + gripHand side(s)
//       (a fixed-grasp side holding nothing keeps the V5 open hand). v5.scapulaShift on when the source translates the shoulders
//       anywhere (pose.base or a delta: shoulders.shift != 0), because the hub fist / implement sit on the hub hand and plain V5 copies
//       rotations only (abs-B / abs-C b1: 3 cm off without it).
//  grip1 one hand holds a dumbbell in a native recipe (the hub validator only allows the fixed fist for two-dumbbell / bar / band
//       actions): v5.grip on that side (no V5 dumbbell; r 16 mm = dumbbell handle; centre cx/cy = the hub grip centre used by
//       deltoids-C lfx1, thumb wrap thumbXs -0.06 / lift 0.006), and the spec dumbbell re-aimed onto the wrapped channel: handle axis =
//       hand bone +Z (was 12.3 deg off it), handle centre on (cx, cy) (was 4-5 mm off), along-axis offset kept.
//  none anything else (two native machine handles, kettlebell handle, body grasp): reported, not written.
import fs from 'node:fs'; import path from 'node:path'; import { pathToFileURL, fileURLToPath } from 'node:url'; import { execFileSync } from 'node:child_process';
const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const args = process.argv.slice(2), WRITE = args.includes('--write'), jo = args.indexOf('--json'), JSON_OUT = jo >= 0 ? args[jo + 1] : null;
const ids = args.filter((a, i) => !a.startsWith('--') && !(jo >= 0 && i === jo + 1));
const TSV = Object.fromEntries(fs.readFileSync(path.join(REPO, 'tools/legacy-fix-r2/crotch/actions285.tsv'), 'utf8').trim().split('\n').map(l => l.split('\t').slice(0, 2)));
// recipes already moved to legacy-fix-r2 by batch 1 (at 2e4ed204 / b80768c5)
for (const id of ['abs-B', 'abs-C', 'h-half-kneeling-quad-stretch']) TSV[id] = 'catalog/production/legacy-fix-r2/recipes/' + id + '.json';
export const GRIP1 = { cx: -0.09564, cy: -0.02992, r: 0.016, thumbXs: -0.06, thumbLift: 0.006 };
const GRASP = ['dumbbell-grasp', 'bar-grasp', 'fixed-grasp'];
// 2a closeout (2026-11-23): one-arm dumbbell-grasp actions whose source attaches a dumbbell to each hand but whose hub draws only the
// working side's dumbbell; opening the hub fist on the free hand showed an empty fist (measured: no implement within 15 cm).
const ONE_ARM = { 'h-db-overhead-triceps-extension': ['right'], 'forearms-C': ['right'], 't-seated-forearm-rotation': ['right'] };
// withdrawn after the 2a closeout (hark-sk 2026-11-23 11:45): the hub bar fist on these two hang actions stays off (open hand, live recipe);
// batch 3 redoes them with the bar-insert actions. Re-running the rules must not open it again.
const WITHDRAWN = { 'h-straight-arm-hang-native': 'hub bar fist withdrawn (2a closeout, hark-sk 11:45): live open-hand recipe stays, batch 3', 'h-fixed-bar-vertical-pull': 'hub bar fist withdrawn (2a closeout, hark-sk 11:45): live open-hand recipe stays, batch 3' };
const nz = v => Array.isArray(v) && v.some(x => Math.abs(x) > 1e-9);
function shifts(spec) { const p = spec.pose || {}; if (nz(p.base?.shoulders?.shift)) return true;
  return Object.values(p.deltas || {}).some(d => nz(d?.shoulders?.shift)); }
const sideOf = a => a === 'leftHand' ? 'left' : a === 'rightHand' ? 'right' : null;

export async function decide(id) {
  const recipeRel = TSV[id]; if (!recipeRel) throw Error('no live recipe for ' + id);
  const recipe = JSON.parse(fs.readFileSync(path.join(REPO, recipeRel), 'utf8'));
  const spec = (await import(pathToFileURL(path.join(REPO, recipe.spec)).href)).default;
  const props = spec.props || [], v5 = spec.v5 || {}, h = recipe.hands;
  const out = { id, recipe: recipeRel, spec: recipe.spec, hands: h, v5Before: spec.v5 || null };
  if (WITHDRAWN[id]) return { ...out, rule: 'withdrawn', why: WITHDRAWN[id] };
  if (GRASP.includes(h.left) || GRASP.includes(h.right)) {
    let sides = [];
    if (h.left === 'bar-grasp') sides = ['left', 'right'];
    else if (h.left === 'dumbbell-grasp') sides = props.filter(p => p.type === 'dumbbell').map(p => sideOf(p.attach)).filter(Boolean);
    else if (h.left === 'fixed-grasp') sides = props.filter(p => p.type === 'dHandle' || p.type === 'gripHand').map(p => p.side).filter(s => s === 'left' || s === 'right');
    if (ONE_ARM[id]) sides = ONE_ARM[id];
    sides = [...new Set([...(v5.hubGraspHands || []), ...sides])].sort();
    if (!sides.length) return { ...out, rule: 'none', why: 'grasp recipe but no held implement found' };
    const sc = v5.scapulaShift === true || shifts(spec);
    if (v5.grip && sides.includes(v5.grip.side)) return { ...out, rule: 'none', why: 'v5.grip already on ' + v5.grip.side };
    const v5After = { ...v5, ...(sc ? { scapulaShift: true } : {}), hubGraspHands: sides };
    if (JSON.stringify(v5After) === JSON.stringify(v5)) return { ...out, rule: 'done', why: 'already ' + JSON.stringify(v5) };
    return { ...out, rule: 'hub', sides, scapulaShift: sc, v5After };
  }
  const held = props.map((p, i) => ({ p, i })).filter(({ p }) => ['dumbbell', 'kettlebell', 'grip', 'dHandle', 'landmine'].includes(p.type));
  const db = held.filter(({ p }) => p.type === 'dumbbell' && sideOf(p.attach));
  if (held.length === 1 && db.length === 1 && !v5.grip && !v5.hubGraspHands) {
    const { p, i } = db[0], side = sideOf(p.attach), sx = side === 'left' ? -1 : 1;
    if (h[side] !== 'native') return { ...out, rule: 'none', why: 'one-hand dumbbell on a ' + h[side] + ' hand' };
    const oz = (p.offset || [0, 0, 0])[2];
    const prop = { offset: [+(sx * GRIP1.cx).toFixed(5), GRIP1.cy, oz], rot: [[[0, 1, 0], -90]] };
    return { ...out, rule: 'grip1', side, propIndex: i, propBefore: { offset: p.offset, rot: p.rot }, prop,
      v5After: { ...v5, grip: { side, dumbbell: false, ...GRIP1 } } };
  }
  const why = held.length > 1 && held.every(({ p }) => p.type === 'grip') ? 'two native machine handles (v5.grip is one side only; the hub fixed fist is not allowed for grip props)'
    : held.some(({ p }) => p.type === 'kettlebell') ? 'kettlebell handle (not a straight 32 mm handle on the hand +Z axis)' : held.length ? 'held: ' + held.map(({ p }) => p.type).join('/') : 'no held implement';
  return { ...out, rule: 'none', why };
}

function nextSpec(id) { for (let k = 1; k < 20; k++) { const f = 'drill-anim/specs/' + id + '-lfx' + k + '.js'; if (!fs.existsSync(path.join(REPO, f))) return { f, k }; } throw Error('no free lfx slot'); }

export function writeSpec(d) {
  const { f } = nextSpec(d.id), name = path.basename(f, '.js'), baseFile = './' + path.basename(d.spec);
  const head = d.rule === 'hub'
    ? `// Rule hub (tools/legacy-fix-r2/b2/grip-rules.mjs): recipe hands ${d.hands.left}/${d.hands.right} already install the hub's accepted fixed fist with the\n// implement rigid in it, but V5 drew its own open hand. v5.hubGraspHands ${JSON.stringify(d.sides)} (V5 shows that fist in the V5 look)` +
      (d.scapulaShift ? `;\n// v5.scapulaShift true (the source translates the shoulders, plain V5 copies rotations only, so the fist would sit off the implement).` : '.') +
      `\n// Pose, timeline, props, camera unchanged.`
    : `// Rule grip1 (tools/legacy-fix-r2/b2/grip-rules.mjs): one native hand holds a dumbbell (the hub fixed fist is two-hand only), V5 drew its\n// open hand round the handle. v5.grip ${d.side} (V5 fingers and thumb wrapped once at install round a 32 mm handle on the hand bone +Z axis,\n// centre ${GRIP1.cx}/${GRIP1.cy}, thumb wrap -0.06 / lift 0.006, no V5 dumbbell) and the spec dumbbell (props[${d.propIndex}]) re-aimed onto that channel:\n// offset ${JSON.stringify(d.propBefore.offset)} -> ${JSON.stringify(d.prop.offset)}, rot ${JSON.stringify(d.propBefore.rot)} -> ${JSON.stringify(d.prop.rot)} (axis was 12.3 deg off +Z).\n// Pose, timeline, other props, camera unchanged.`;
  const body = d.rule === 'hub'
    ? `export default { ...base, id: '${name}', revisionOf: base.id, v5: ${JSON.stringify(d.v5After)} };\n`
    : `export default { ...base, id: '${name}', revisionOf: base.id, v5: ${JSON.stringify(d.v5After)},\n  props: base.props.map((p, i) => i === ${d.propIndex} ? { ...p, offset: ${JSON.stringify(d.prop.offset)}, rot: ${JSON.stringify(d.prop.rot)} } : p) };\n`;
  const src = `// ${name} (legacy-fix r2 batch 2, 2026-11-23, codex/legacy-fix-r2-b2): built on ${path.basename(d.spec)} (unchanged file).\n${head}\nimport base from '${baseFile}';\n${body}`;
  fs.writeFileSync(path.join(REPO, f), src);
  return f;
}

export function writeRecipe(d, specRel, why) {
  return execFileSync('python3', [path.join(REPO, 'tools/legacy-fix-r2/mkrecipe.py'), d.id, d.recipe, specRel, why,
    'tools/legacy-fix-r2/b2 (probe.mjs + measure.py, crotchfix r2)'], { cwd: REPO, encoding: 'utf8' }).trim();
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const res = [];
  for (const id of ids) {
    const d = await decide(id);
    if (WRITE && (d.rule === 'hub' || d.rule === 'grip1')) {
      d.lfxSpec = writeSpec(d);
      d.recipeOut = writeRecipe(d, d.lfxSpec, `b2 2a 器械握持规则 ${d.rule}（tools/legacy-fix-r2/b2/grip-rules.mjs）：` +
        (d.rule === 'hub' ? `v5.hubGraspHands ${JSON.stringify(d.sides)}${d.scapulaShift ? ' + scapulaShift' : ''}` : `v5.grip ${d.side} + 哑铃对准握槽`) + '。前后数值见 tools/legacy-fix-r2/b2/RESULTS-b2.md。');
    }
    res.push(d); console.log(JSON.stringify({ id: d.id, rule: d.rule, sides: d.sides || d.side, sc: d.scapulaShift, why: d.why, spec: d.lfxSpec }));
  }
  if (JSON_OUT) fs.writeFileSync(JSON_OUT, JSON.stringify(res, null, 1));
}
