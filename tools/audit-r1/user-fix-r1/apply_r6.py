#!/usr/bin/env python3
"""user-fix-r1 rc v6 (2026-12-05): h-breaking-six-step-slow 每次用时 12 s → 10 s，对齐演示循环 10 s（约 1.67 s 一步）。
只改这一条：training.phases go/back 5.6 → 4.6（rest 0.8 不变），voiceGuide.repSeconds 同步；ai-tags textSha256Lf、changes.json 跟着更新。"""
import hashlib, json
from pathlib import Path
ROOT = Path(__file__).resolve().parents[3]
I = 'h-breaking-six-step-slow'
TXT = ROOT / f'catalog/production/v3-text/{I}.json'
TAG = ROOT / f'catalog/ai-tags/actions/{I}.json'
CH = ROOT / 'tools/audit-r1/user-fix-r1/changes.json'
a = json.loads(TXT.read_text('utf-8'))
ph = {p['id']: p for p in a['training']['phases']}
assert (ph['go']['seconds'], ph['back']['seconds'], ph['rest']['seconds']) == (5.6, 5.6, 0.8), ph
assert a['voiceGuide']['repSeconds'] == 12.0 and not a['training'].get('repUnit')
ph['go']['seconds'], ph['back']['seconds'] = 4.6, 4.6
rep = round(sum(p['seconds'] for p in a['training']['phases']), 3)
assert rep == 10.0, rep
a['voiceGuide']['repSeconds'] = rep
msg = "rc v6：training.phases {'go': 5.6, 'back': 5.6, 'rest': 0.8} → {'go': 4.6, 'back': 4.6, 'rest': 0.8}，一下 12.0 → 10.0 s，对齐演示循环 10 s（约 1.67 s 一步）；voiceGuide.repSeconds 同步"
a['review']['userFixR1']['changes'].append(msg)
TXT.write_text(json.dumps(a, ensure_ascii=False, indent=1) + '\n', 'utf-8')
tg = json.loads(TAG.read_text('utf-8'))
tg['source']['textSha256Lf'] = hashlib.sha256(TXT.read_bytes().replace(b'\r\n', b'\n')).hexdigest()
TAG.write_text(json.dumps(tg, ensure_ascii=False, indent=2) + '\n', 'utf-8')
ch = json.loads(CH.read_text('utf-8'))
ch[I].append(msg)
CH.write_text(json.dumps(ch, ensure_ascii=False, indent=1) + '\n', 'utf-8')
print('ok', rep, tg['source']['textSha256Lf'])
