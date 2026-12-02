import json,sys,numpy as np
from scipy.spatial.transform import Rotation as Rr
F={'r7':'/workspace/work/af/repo/tools/v5/breaking/release/breaking-airflare.json','r8':'/workspace/work/af-r8/out/breaking-airflare-r8.json','r9':'/workspace/work/af-r9/out/breaking-airflare-r9.json',
'flare':'/workspace/work/3db/app/scene/public/v5/flare-arm8legs-v3r3.json','b2000':'/workspace/work/af/repo/tools/v5/breaking/release/breaking-2000.json'}
if len(sys.argv)>1: F={k:v for k,v in (a.split('=') for a in sys.argv[1:])}
def tw(q,side):
    x,y,z,w=q; t=np.degrees(2*np.arctan2(y,w)); t=(t+180)%360-180
    return t if side=='L' else -t   # +: 外旋
def sw(q):
    x,y,z,w=q; tw=np.array([0,y,0,w])/np.hypot(y,w); r=Rr.from_quat(q)*Rr.from_quat(tw).inv(); return np.degrees(r.magnitude())
def eul(q,side):
    e=Rr.from_quat(q).as_euler('XYZ',degrees=True); return e[1] if side=='L' else -e[1]
out={}
for k,f in F.items():
    d=json.load(open(f)); fr=d['frames']; rows=[]
    for i,a in enumerate(fr):
        P=Rr.from_quat(a['q']['pelvis']); qL=np.array(a['q']['leftThigh']); qR=np.array(a['q']['rightThigh'])
        dl=(P*Rr.from_quat(qL)).apply([0,-1,0]); dr=(P*Rr.from_quat(qR)).apply([0,-1,0]); th=np.degrees(np.arccos(np.clip(dl@dr,-1,1)))
        rows.append((i,th,tw(qL,'L'),tw(qR,'R'),sw(qL),sw(qR),eul(qL,'L'),eul(qR,'R')))
    out[k]=np.array(rows)
np.save('tw.npy',out,allow_pickle=True)
for k,A in out.items():
    print('==',k,'n',len(A),'max split %.1f @f%d'%(A[:,1].max(),A[A[:,1].argmax(),0]))
    big=A[A[:,1]>100]
    for lab,c in (('twL',2),('twR',3)):
        print(' %s all: min %.1f max %.1f | split>100 (%d fr): min %.1f max %.1f mean %.1f'%(lab,A[:,c].min(),A[:,c].max(),len(big),*( (big[:,c].min(),big[:,c].max(),big[:,c].mean()) if len(big) else (0,0,0))))
for f in (136,201,576,303,401,315):
    r=out['r9'][f]; print('r9 f%d split %.1f twL %+.1f twR %+.1f swL %.1f swR %.1f eulYL %+.1f eulYR %+.1f'%(f,*r[1:]))
