import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { checkMotionFamily } from '../action-package-v3/check-motion-family.mjs';

const repo = fileURLToPath(new URL('../../', import.meta.url));
await checkMotionFamily('catalog/production/home-essentials-r3');
for (const name of ['arm-core-check', 'leg-check', 'whole-body-check', 'stretch-check']) {
  const file = fileURLToPath(new URL('./' + name + '.mjs', import.meta.url));
  const result = spawnSync(process.execPath, [file], { cwd: repo, stdio: 'inherit' });
  if (result.error) throw result.error;
  if (result.status !== 0) process.exit(result.status ?? 1);
}
