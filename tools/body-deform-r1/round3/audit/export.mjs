// The authoritative exporter records candidate matrices under its "r2" slot.
// Point that slot at an explicit R3 artifact in this process for an identical measurement.
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {variants} from '../../variants.mjs';

const [mode, samples, output, model, rules, runtime] = process.argv.slice(2);
if (!['bare', 'layers', 'r2', 'r3'].includes(mode) || !samples || !output) {
  throw Error('Expected bare|layers|r2|r3, samples, output; R3 also requires model, rules, runtime.');
}
if (mode === 'r3') {
  if (!model || !rules || !runtime) throw Error('R3 requires all three source files.');
  const root = fileURLToPath(new URL('../../', import.meta.url));
  const relative = file => path.relative(root, path.resolve(file)).split(path.sep).join('/');
  variants.r2 = {model: relative(model), rules: relative(rules), runtime: relative(runtime), layers: true};
}
process.argv.splice(2, process.argv.length, mode === 'r3' ? 'r2' : mode, samples, output);
await import('../../export-geometry.mjs');
