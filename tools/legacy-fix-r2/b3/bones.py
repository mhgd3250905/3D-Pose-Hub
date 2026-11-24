# [legacy-fix-r2 b3, 2026-11-23] bones.py <probeb dump> : per frame wrist dev / ext (measure.py / contact.py convention) both sides, posErr.
import json, sys
sys.path.insert(0, __file__.rsplit('/', 2)[0] + '/probe')
from contact import wrist
D = json.load(open(sys.argv[1])); rows = []
for s in D['samples']:
    eL, dL = wrist(s, 'left'); eR, dR = wrist(s, 'right')
    rows.append(dict(f=s['f'], L=[round(float(dL), 1), round(float(eL), 1)], R=[round(float(dR), 1), round(float(eR), 1)], posErr=s.get('posErr')))
print(json.dumps(dict(id=D['id'], spec=D['spec'], rows=rows)))
