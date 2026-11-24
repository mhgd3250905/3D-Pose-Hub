# [legacy-fix-r2 b1, 2026-11-23] mkrecipe.py <id> <baseRecipeRel> <newSpecRel> <why-file|why text> [<audit>]
# Copies the live recipe (unchanged file) to catalog/production/legacy-fix-r2/recipes/<id>.json pointing at the new spec
# (specSha256Lf = sha256 of the spec bytes with CR removed, as every recipe) and adds a legacyFixR2 block with one history entry.
# Re-running keeps earlier history entries and appends/replaces the entry for the same "to" spec.
import json, sys, hashlib, os
R = os.path.abspath(os.path.join(os.path.dirname(__file__), '../..'))
aid, base, spec, why = sys.argv[1:5]
audit = sys.argv[5] if len(sys.argv) > 5 else 'tools/legacy-fix-r2/probe (probe.mjs + contact.py, crotchfix r2)'
if os.path.isfile(why): why = open(why, encoding='utf8').read().strip()
out = os.path.join(R, 'catalog/production/legacy-fix-r2/recipes', aid + '.json')
prev = json.load(open(out, encoding='utf8')) if os.path.exists(out) else None
r = json.load(open(os.path.join(R, base), encoding='utf8'))
old = r['spec']
raw = open(os.path.join(R, spec), 'rb').read().replace(b'\r', b'')
r['spec'] = spec; r['specSha256Lf'] = hashlib.sha256(raw).hexdigest()
hist = [h for h in (prev or {}).get('legacyFixR2', {}).get('history', []) if h['to'] != spec]
frm = hist[-1]['to'] if hist else old
hist.append({'from': frm, 'to': spec, 'why': why, 'date': '2026-11-23'})
r['legacyFixR2'] = {'branch': 'codex/legacy-fix-r2', 'date': '2026-11-23', 'baseRecipe': base, 'from': old, 'to': spec, 'why': why,
                    'audit': audit, 'reviewed': False, 'history': hist}
os.makedirs(os.path.dirname(out), exist_ok=True)
with open(out, 'w', encoding='utf8', newline='\n') as f: json.dump(r, f, ensure_ascii=False, indent=2); f.write('\n')
print('ok', out, r['specSha256Lf'])
