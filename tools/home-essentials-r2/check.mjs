// From the repository root: node tools/home-essentials-r2/check.mjs
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { checkMotionFamily } from '../action-package-v3/check-motion-family.mjs';

const repo = fileURLToPath(new URL('../../', import.meta.url));
await checkMotionFamily('catalog/production/home-essentials-r2');
for (const name of ['aerobic-check', 'balance-check', 'legs-check', 'flex-check']) {
  const script = fileURLToPath(new URL('./' + name + '.mjs', import.meta.url));
  const {status, error} = spawnSync(process.execPath, [script], { cwd: repo, stdio: 'inherit' });
  if (error) throw error;
  if (status !== 0) process.exit(status ?? 1);
}
