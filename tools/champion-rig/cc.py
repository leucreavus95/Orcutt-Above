import numpy as np,sys,json
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components as cc
for n in sys.argv[1:]:
    D=f'/tmp/c/{n}/r';P=np.fromfile(D+'.pos',np.float32).reshape(-1,3);Z=np.load(f'/tmp/c/{n}/seg.npz');w=Z['wid'];lab=Z['lab'];K=[str(k) for k in Z['K']];Q=Z['P'];F=np.fromfile(D+'.idx',np.uint32).reshape(-1,3);f=w[F]
    same=(lab[f[:,0]]==lab[f[:,1]])&(lab[f[:,1]]==lab[f[:,2]]);g=f[same];N=len(Q);k,c=cc(coo_matrix((np.ones(len(g)*2),(np.r_[g[:,0],g[:,1]],np.r_[g[:,1],g[:,2]])),shape=(N,N)),False)
    cnt=np.bincount(c)
    print('==',n)
    for i in np.argsort(-cnt):
        if cnt[i]<8:break
        q=Q[c==i];print(K[lab[c==i][0]],cnt[i],q.min(0).round(3),q.max(0).round(3))
