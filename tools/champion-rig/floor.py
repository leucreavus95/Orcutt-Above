import numpy as np,json,sys
from scipy.spatial.transform import Rotation as Ro
def load(n):
    D=f'/tmp/c/{n}/';R=lambda e,t,k:np.fromfile(D+'rf.'+e,t).reshape(-1,k);P,J,W=R('pos',np.float32,3).astype(float),R('j',np.uint16,4),R('w',np.float32,4);JN=json.load(open(D+'rf.json'))['joints'];B=[np.array(j['pos'],float) for j in JN];par=[j['p'] for j in JN];out={}
    saw=[i for i,j in enumerate(JN) if j['n'][:3]=='Saw' or j['n'][:2]=='P_'];ok=~np.isin(J[:,0],saw);P,J,W=P[ok],J[ok],W[ok]
    for c in json.load(open(D+'clips2.json')):
        N=len(c['t']);tr={(t[0],t[1]):t[2] for t in c['tr']};WR,WP=[],[]
        for i in range(len(JN)):
            q=Ro.from_quat(np.array(tr[i,'rotation']).reshape(-1,4)) if (i,'rotation') in tr else Ro.identity(N);t=np.array(tr[i,'translation']).reshape(-1,3) if (i,'translation') in tr else np.tile(B[i]-(B[par[i]] if par[i]>=0 else 0),(N,1))
            if par[i]<0:WR.append(q);WP.append(t)
            else:WR.append(WR[par[i]]*q);WP.append(WP[par[i]]+WR[par[i]].apply(t))
        M=np.stack([q.as_matrix() for q in WR],1);T=np.stack(WP,1);r=[]
        for f in range(0,N,2):
            y=np.zeros(len(P))
            for k in range(4):b=J[:,k];y+=W[:,k]*(((P-np.array(B)[b])*M[f,b,1,:]).sum(1)+T[f,b,1])
            r.append(y.min())
        out[c['name']]=(np.array(r),c['t'])
    return out
for n in sys.argv[1:]:
    a,b=load(n+'-ok2'),load(n)
    print(n,*[f"{k}: old {a[k][0].min()*100:.1f}..{a[k][0].max()*100:.1f} new {b[k][0].min()*100:.1f}..{b[k][0].max()*100:.1f} cm, sinks at {b[k][1][2*int(b[k][0].argmin())]}" for k in b],sep='\n  ')
