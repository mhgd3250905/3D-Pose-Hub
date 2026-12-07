#!/usr/bin/env python3
"""Generate the one stale clip: h-db-farmer-walk zh name (renamed in release/fitness-meta-r1)."""
import json, sys
from pathlib import Path
REPO = Path('/workspace/work/ph-rc')
OUT = Path('/workspace/work/pack-r1-audit-rc-src/extra')
sys.path.insert(0, str(REPO / 'tools/app-pack')); sys.path.insert(0, str(REPO / 'tools/action-package-v3'))
import voice_fill_r2_v42 as VF
rows = []
for aid, lang, clip, text in [('h-db-farmer-walk', 'zh', 'name', json.load(open(REPO / 'catalog/production/v3-text/h-db-farmer-walk.json'))['name']['zh'])]:
    r = VF.checked_clip(OUT, text, lang, OUT / aid / lang / f'{clip}.m4a')
    rows.append({'id': aid, 'lang': lang, 'clip': clip, 'text': text, 'status': 'pass' if r['audit']['status'] == 'passed' else 'fail',
                 'fails': r['audit']['fails'], 'lufs': r['audit']['lufs'], 'truePeak': r['audit']['truePeak'],
                 'path': r['ref']['path'], 'sha256': r['ref']['sha256'], 'durationSeconds': r['ref']['durationSeconds'],
                 'ttsInput': r['provenance'].get('ttsInput'), 'provenance': r['provenance']})
    print(json.dumps({k: rows[-1][k] for k in ('id', 'clip', 'status', 'lufs', 'durationSeconds')}, ensure_ascii=False))
(OUT / 'result.json').write_text(json.dumps(rows, ensure_ascii=False, indent=1) + '\n')
