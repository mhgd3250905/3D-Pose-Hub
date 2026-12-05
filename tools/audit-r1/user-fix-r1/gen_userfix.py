#!/usr/bin/env python3
"""Generate plan.json sentences into /workspace/work/user-fix-r1-voice/<id>/ with audit-r1-voice/gen.py run_id
(voice_fill_r2_v42.checked_clip: zh-CN-XiaoxiaoNeural +6% / en-US-JennyNeural +4%, -16 LUFS, HipLab audit,
tail-punctuation-only retry). Sequential; ids that already have result.json are skipped."""
import json, sys, time
from pathlib import Path
OUT = Path('/workspace/work/user-fix-r1-voice')
sys.path.insert(0, '/workspace/work/audit-r1-voice')
import gen as G  # noqa: E402
G.OUT = OUT
t0 = time.time()
for p in json.load(open(OUT / 'plan.json')):
    if (OUT / p['id'] / 'result.json').exists():
        continue
    r = G.run_id(p)
    print(json.dumps({'id': p['id'], 'n': len(r['sentences']),
                      'fail': [f"{s['lang']}:{s['clip']}:{s['fails']}" for s in r['sentences'] if s['status'] != 'pass'],
                      'common': r['commonFitNotes'], 't': round(time.time() - t0)}, ensure_ascii=False), flush=True)
print('DONE', flush=True)
