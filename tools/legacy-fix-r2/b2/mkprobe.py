# [legacy-fix-r2 b2] mkprobe.py <baseRecipeRel> <newSpecRel> <outRecipe> [json-patch]
# Sandbox-only probe recipe: copy of a live recipe pointing at a new spec (specSha256Lf = sha256 of the LF spec bytes), optional top-level
# JSON patch (e.g. '{"hands":{"left":"dumbbell-grasp","right":"dumbbell-grasp"}}'). Lets the probe run a candidate without touching a
# catalog recipe that a measuring queue may still read.
import json, sys, hashlib, os
R = os.path.abspath(os.path.join(os.path.dirname(__file__), '../../..'))
base, spec, out = sys.argv[1:4]
r = json.load(open(os.path.join(R, base), encoding='utf8'))
r['spec'] = spec; r['specSha256Lf'] = hashlib.sha256(open(os.path.join(R, spec), 'rb').read().replace(b'\r', b'')).hexdigest()
if len(sys.argv) > 4: r.update(json.loads(sys.argv[4]))
json.dump(r, open(out, 'w', encoding='utf8'), ensure_ascii=False, indent=2); print('ok', out)
