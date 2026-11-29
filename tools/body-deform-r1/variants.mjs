// Entry points shared by the read-only browser, CPU geometry export and full-track audit.
export const variants = {
  bare: {model: 'model/coach-v3r3.glb'},
  layers: {model: 'model/coach-v3r3.glb', layers: true},
  candidate: {
    model: 'assets/coach-v4-candidate.glb',
    rules: 'assets/coach-v4-candidate.rules.json',
    runtime: 'candidate-runtime.mjs',
  },
  r2: {
    model: 'r2/assets/coach-v4-candidate-r2.glb',
    rules: 'r2/assets/coach-v4-candidate-r2.rules.json',
    runtime: 'r2/runtime.mjs',
    layers: true,
  },
};

export async function createDriver(key, THREE, root, readRules) {
  const {rules, runtime} = variants[key];
  if (!runtime) return null;
  const {createCandidateDriver} = await import(new URL(runtime, import.meta.url).href);
  return createCandidateDriver(THREE, root, await readRules(rules));
}
