"""Write catalog/production/v3-text/<id>.json for r2-v44 actions that had no v3-text, reconstructed from the
candidate pack record (poseHubText + voiceGuide authoring form), so later edits flow through build_rc's text path."""
import json, sys, os
from copy import deepcopy
REPO = '/workspace/work/ph-userfix'
c = json.load(open('/workspace/work/pack-r1-audit-rc/catalog.json'))
A = {a['id']: a for a in c['actions']}
def recon(i):
    a = A[i]
    t = deepcopy(a['poseHubText'])
    vg = deepcopy(a['voiceGuide'])
    vg['status'] = 'script-only'
    if vg.get('phaseCues') == 'first-2-reps':
        vg['phaseCues'] = 'none'
    for sec in ('set', 'reminders', 'steps'):
        for x in vg.get(sec, []):
            if isinstance(x, dict): x.pop('clipId', None)
    t['voiceGuide'] = vg
    # review block from the original source file, if any
    p = a['rhythm'].get('executionSource', {}).get('path')
    if p and os.path.exists(f'{REPO}/{p}'):
        src = json.load(open(f'{REPO}/{p}'))
        if 'review' in src: t['review'] = src['review']
    return t
if __name__ == '__main__':
    for i in sys.argv[1:]:
        out = f'{REPO}/catalog/production/v3-text/{i}.json'
        assert not os.path.exists(out), out
        open(out, 'w').write(json.dumps(recon(i), ensure_ascii=False, indent=1) + '\n')
