import json,base64,numpy as np,glob
def load(tag):
    out={}
    for fn in sorted(glob.glob(f'scan/{tag}_*.json')):
        d=json.load(open(fn)); NS=d['sub']; A=np.frombuffer(base64.b64decode(d['data']),np.int16).reshape(len(d['frames']),NS,3).astype(np.float32)/1e4
        for k,f in enumerate(d['frames']): out[f]=A[k]
    return out
o=load('off'); R={}
for tag in ('v30','v31'):
    b=load(tag); F=sorted(b); D={f:b[f]-o[f] for f in F}
    jump=np.array([0]+[np.linalg.norm(D[F[i]]-D[F[i-1]],axis=1).max() for i in range(1,len(F))])
    mag=np.array([np.linalg.norm(D[f],axis=1).max() for f in F])
    i=np.argsort(-jump)[:8]; R[tag]={'top':[(int(F[k]),round(float(jump[k]*1000),1)) for k in i],'p99':float(np.percentile(jump,99)*1000),'max':float(mag.max()*1000),'maxf':int(F[mag.argmax()])}
    print(tag,'max corr %.1f mm @f%d'%(mag.max()*1000,F[mag.argmax()]),'| top per-frame change:',R[tag]['top'],'p99 %.1f'%R[tag]['p99'])
json.dump(R,open('temporal.json','w'))
