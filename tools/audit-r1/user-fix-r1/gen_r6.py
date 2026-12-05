#!/usr/bin/env python3
"""Generate plan.json sentences into /workspace/work/user-fix-r1-voice/<id>/ with audit-r1-voice/gen.py run_id
(voice_fill_r2_v42.checked_clip: zh-CN-XiaoxiaoNeural +6% / en-US-JennyNeural +4%, -16 LUFS, HipLab audit,
tail-punctuation-only retry). Sequential. rc v6: reads plan-r6.json; an id's previous clips are moved to /workspace/work/user-fix-r1-voice.prev-v5/<id>/ first and regenerated."""
import json, shutil, sys, time
from pathlib import Path
OUT = Path('/workspace/work/user-fix-r1-voice')
sys.path.insert(0, '/workspace/work/audit-r1-voice')
import gen as G  # noqa: E402
G.OUT = OUT
t0 = time.time()
PREV = Path('/workspace/work/user-fix-r1-voice.prev-v5')
for p in json.load(open(OUT / 'plan-r6.json')):
    if (OUT / p['id']).exists():
        PREV.mkdir(exist_ok=True)
        assert not (PREV / p['id']).exists(), p['id']
        shutil.move(str(OUT / p['id']), str(PREV / p['id']))
    r = G.run_id(p)
    print(json.dumps({'id': p['id'], 'n': len(r['sentences']),
                      'fail': [f"{s['lang']}:{s['clip']}:{s['fails']}" for s in r['sentences'] if s['status'] != 'pass'],
                      'common': r['commonFitNotes'], 't': round(time.time() - t0)}, ensure_ascii=False), flush=True)
print('DONE', flush=True)
