#!/usr/bin/env python3
"""Generate the 4 shared clips p.di/p.set/u.sets/p.last_set (zh+en) with voice_fill_r2_v42.checked_clip."""
import json, sys, time
from pathlib import Path
REPO = Path('/workspace/work/ph-rc')
OUT = Path('/workspace/work/pack-r1-audit-rc-src/common')
sys.path.insert(0, str(REPO / 'tools/app-pack')); sys.path.insert(0, str(REPO / 'tools/action-package-v3'))
import voice_fill_r2_v42 as VF
script = json.load(open(REPO / 'catalog/voice-v2/script.json'))['common']
rows = []
for key in ('p.di', 'p.set', 'u.sets', 'p.last_set'):
    for lang in ('zh', 'en'):
        text = script[key][lang]
        dest = OUT / lang / f'{key}.m4a'
        try:
            r = VF.checked_clip(OUT, text, lang, dest)
            rows.append({'key': key, 'language': lang, 'text': text, 'status': r['audit']['status'], 'fails': r['audit']['fails'],
                         'lufs': r['audit']['lufs'], 'truePeak': r['audit']['truePeak'], 'ref': r['ref'], 'provenance': r['provenance']})
        except Exception as e:
            rows.append({'key': key, 'language': lang, 'text': text, 'status': 'fail', 'fails': [f'{type(e).__name__}: {e}'[:400]]})
        print(json.dumps({k: rows[-1].get(k) for k in ('key', 'language', 'status', 'fails')}, ensure_ascii=False), flush=True)
(OUT / 'result.json').write_text(json.dumps(rows, ensure_ascii=False, indent=1) + '\n')
