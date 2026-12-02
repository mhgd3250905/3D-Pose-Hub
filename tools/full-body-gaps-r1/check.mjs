import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { checkMotionFamily } from '../action-package-v3/check-motion-family.mjs';

await checkMotionFamily('catalog/production/full-body-gaps-r1');
for (const file of ['home-back-check.mjs', 'core-check.mjs', 'lower-check.mjs', 'stretch-check.mjs']) {
  const result = spawnSync(process.execPath, [fileURLToPath(new URL(file, import.meta.url))], { stdio: 'inherit' });
  if (result.error) throw result.error;
  if (result.status !== 0) process.exit(result.status ?? 1);
}
