# python3 repivot.py name : after padpost.mjs. The knee joint sat at the back edge of the leg, so every bend pulled the knee plate long. It moves to cfg knee['kx'] (x of the new joint); hips, ankles and feet stay exactly where every move had them
import numpy as np,json,sys
from scipy.spatial.transform import Rotation as Ro,Slerp
sys.path.insert(0,'/tmp/chm');from cfg import C as CF
n=sys.argv[1];D=f'/tmp/c/{n}/';kc=CF[n]['knee'];rf=json.load(open(D+'rf.json'));JN=rf['joints'];I={j['n']:i for i,j in enumerate(JN)};B=[np.array(j['pos'],float) for j in JN];par=[j['p'] for j in JN]
un=lambda v:v/np.maximum(np.linalg.norm(v,axis=-1,keepdims=True),1e-9)
def frame(d,f):d=un(d);f=un(f-d*(f*d).sum(-1,keepdims=True));return np.stack([d,f,np.cross(d,f)],-1)
C=json.load(open(D+'clips2.json'));worst=0;NK={}
for s in 'LR':NK[s]=np.array([kc['kx'],B[I[s+'_Calf']][1]+kc.get('ky',0),B[I[s+'_Calf']][2]])
for c in C:
    N=len(c['t']);tr={(t[0],t[1]):t for t in c['tr']};assert (I['L_Calf'],'translation') not in tr and (I['L_Foot'],'translation') not in tr
    WR,WP=[],[]
    for i in range(len(JN)):
        q=Ro.from_quat(np.array(tr[i,'rotation'][2]).reshape(-1,4)) if (i,'rotation') in tr else Ro.identity(N);t=np.array(tr[i,'translation'][2]).reshape(-1,3) if (i,'translation') in tr else np.tile(B[i]-(B[par[i]] if par[i]>=0 else 0),(N,1))
        if par[i]<0:WR.append(q);WP.append(t)
        else:WR.append(WR[par[i]]*q);WP.append(WP[par[i]]+WR[par[i]].apply(t))
    for s in 'LR':
        t,k,f=[I[s+'_'+q] for q in('Thigh','Calf','Foot')];H,K,A=WP[t],WP[k],WP[f];l1,l2=np.linalg.norm(NK[s]-B[t]),np.linalg.norm(B[f]-NK[s]);d=A-H;L=np.linalg.norm(d,axis=1);worst=max(worst,(L-(l1+l2)*.999).max());Lc=np.minimum(L,(l1+l2)*.999);u=un(d);pole=K-H;pole=un(pole-u*(pole*u).sum(1,keepdims=True))
        ca=(l1*l1+Lc*Lc-l2*l2)/(2*l1*Lc);K2=H+u*(l1*ca)[:,None]+pole*(l1*np.sqrt(np.maximum(1-ca*ca,0)))[:,None];x=np.array([1.,0,0])
        nw=np.cross(u,pole);n0=un(np.cross(un(B[f]-B[t]),x));fr=lambda d,m:frame(d,np.cross(m,d))# measured from the plane of the bend, so a deep fold never flips
        RT=Ro.from_matrix(fr(K2-H,nw)@fr(NK[s]-B[t],n0).T);RC=Ro.from_matrix(fr(A-K2,nw)@fr(B[f]-NK[s],n0).T)
        def out(i,q):
            q=q.as_quat()
            for j in range(1,N):
                if q[j]@q[j-1]<0:q[j]*=-1
            tr[i,'rotation'][2]=q.round(5).ravel().tolist()
        if (k,'rotation') not in tr:raise SystemExit('no shin track')
        out(t,WR[par[t]].inv()*RT);out(k,RT.inv()*RC);out(f,RC.inv()*WR[f])
json.dump(C,open(D+'clips2.json','w'))
for s in 'LR':j=JN[I[s+'_Calf']];m=np.eye(4);m[:3,3]=NK[s];j['w']=m.T.ravel().tolist();j['pos']=NK[s].tolist()
json.dump(rf,open(D+'rf.json','w'));print('knee moved; a leg too short by at most',round(float(worst),4))
