import json,base64,sys
import numpy as np
for tag in sys.argv[1:]:
  d={m:json.load(open(f'm_{tag}_{m}.json')) for m in ['off','on','def']}
  print(tag,'module loaded: off',d['off']['cf2'],'on',d['on']['cf2'],'default',d['def']['cf2'])
  for f in d['off']['frames']:
    a=np.frombuffer(base64.b64decode(d['off']['frames'][f]),np.float32).reshape(-1,3)
    for m in ['on','def']:
      b=np.frombuffer(base64.b64decode(d[m]['frames'][f]),np.float32).reshape(-1,3); dd=np.linalg.norm(a-b,axis=1)
      print(f'  f{f} {m}: s={d[m]["s"][f]} max={dd.max()*1000:.3f}mm moved>0.1mm={int((dd>1e-4).sum())}')
