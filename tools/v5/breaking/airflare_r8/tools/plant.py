import sys;sys.path.insert(0,'/workspace/work/af-r8/tools')
from ld import *
def plants(c,th=7,dy=70):
    K,C,U=kp(c); n=len(K)
    out=np.zeros((n,2),bool); g=[]
    for j,w in enumerate((9,10)):
        p=K[:,w]; v=np.zeros(n); v[1:-1]=np.linalg.norm(p[2:]-p[:-2],axis=1)/2; v[0]=v[1]; v[-1]=v[-2]
        gy=np.percentile(K[:,[9,10],1],97)
        out[:,j]=(v<th)&(p[:,1]>gy-dy)
    return out
if __name__=='__main__':
    for c in sys.argv[1:]:
        o=plants(c); s=''.join('B' if a and b else 'L' if a else 'R' if b else '.' for a,b in o)
        print(c); [print('%4d %s'%(i,s[i:i+100])) for i in range(0,len(s),100)]
