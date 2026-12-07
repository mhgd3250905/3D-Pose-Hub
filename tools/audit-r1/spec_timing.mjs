// Print {specPath: {duration, stillAt}} for the spec paths given on argv (repo-relative). Used by build_rc.py.
import { pathToFileURL } from "node:url";
import path from "node:path";
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "../..");
const out = {};
for (const p of process.argv.slice(2)) {
  const m = await import(pathToFileURL(path.join(root, p)).href);
  const s = m.default;
  out[p] = { duration: s.timeline.duration, stillAt: s.stillAt ?? null };
}
process.stdout.write(JSON.stringify(out));
