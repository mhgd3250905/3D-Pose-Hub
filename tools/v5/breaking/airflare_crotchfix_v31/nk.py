import sys, numpy as np, json
sys.argv=[sys.argv[0]]+sys.argv[1:]
from xsec import load, prof, neck
tags=sys.argv[1].split(','); frames=[int(x) for x in (sys.argv[2] if len(sys.argv)>2 else '136,201,576,303,401').split(',')]
for tg in tags:
    d=load(tg); row=[]
    for f in frames:
        for s in 'LR':
            nk,at=neck(prof(d,f,s)[:,0]); row.append(f'f{f}{s} {nk*100:.2f}')
    print(tg.ljust(6),' | '.join(row))
