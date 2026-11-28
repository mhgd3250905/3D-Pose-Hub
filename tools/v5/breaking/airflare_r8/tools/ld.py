import json,numpy as np,os
D='/workspace/work/af-r8/data/'
NF={'AF1':308,'AF2':496,'AF3':715,'AF4':154,'AF5':234,'AF6':405,'AF7':300}
def kp(c):
    cache=D+c+'_kp.npz'
    if os.path.exists(cache): z=np.load(cache); return z['K'],z['C'],z['U']
    n=NF[c]; K=np.zeros((n,133,2)); C=np.zeros((n,133)); U=np.zeros(n)
    for f in range(n):
        a=json.load(open(D+f'{c}/{c}/kp2d/{f:05d}.json')); U[f]=a['side_review']=='uncertain'
        for k in a['keypoints']:
            if k['id']<133 and k['x'] is not None: K[f,k['id']]=(k['x'],k['y']); C[f,k['id']]=k['confidence']
    np.savez(cache,K=K,C=C,U=U); return K,C,U
