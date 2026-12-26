# scatter of a part by place and color: pt.py name out "expr on lab" view
import numpy as np,cv2,sys
n,o=sys.argv[1:3];D=f'/tmp/c/{n}/';P0=np.fromfile(D+'r.pos',np.float32).reshape(-1,3);U=np.fromfile(D+'r.uv',np.float32).reshape(-1,2);F=np.fromfile(D+'r.idx',np.uint32).reshape(-1,3);T=cv2.imread(D+'r.tex') if 0 else cv2.imdecode(np.fromfile(D+'r.tex',np.uint8),1);S=T.shape[0]
Z=np.load(D+'seg.npz');lab=Z['lab'];K=[str(k) for k in Z['K']];w=Z['wid'];C=T[np.clip((U[:,1]*S).astype(int),0,S-1),np.clip((U[:,0]*S).astype(int),0,S-1)]
ims=[]
for part,(x0,x1,y0,y1,z0,z1) in [(a.split(':')[0],eval(a.split(':')[1])) for a in sys.argv[3:]]:
    l=lab[w];m=np.isin(l,[K.index(q) for q in part.split('+')])&(P0[:,0]>x0)&(P0[:,0]<x1)&(P0[:,1]>y0)&(P0[:,1]<y1)&(P0[:,2]>z0)&(P0[:,2]<z1)
    fm=m[F].all(1);R=600
    for ax,(a,b,sg) in dict(front=(2,1,1),side=(0,1,1),back=(2,1,-1)).items():
        im=np.full((R,R,3),110,np.uint8);d=2 if ax=='side' else 0;q=P0[F[fm]];zz=q[...,d].mean(1)*sg;lo=[(z0,y0),(x0,y0)][ax=='side'];sc=R/max(y1-y0,(z1-z0) if ax!='side' else x1-x0)
        for t in np.argsort(zz):
            u=(q[t,:,a]-lo[0])*sc;v=R-(q[t,:,1]-lo[1])*sc
            if ax=='front':u=(z1-q[t,:,2])*sc
            c=C[F[fm][t]].mean(0);cv2.fillConvexPoly(im,np.c_[u,v].astype(np.int32),c.tolist())
        for g in np.arange(np.ceil(y0*20)/20,y1,.05):yy=int(R-(g-y0)*sc);cv2.line(im,(0,yy),(R,yy),(0,255,255),1);cv2.putText(im,f'{g:.2f}',(2,yy-2),0,.45,(255,255,255),1)
        h0,h1=(z0,z1) if ax!='side' else (x0,x1)
        for g in np.arange(np.ceil(h0*20)/20,h1,.05):xx=int(((g-h0) if ax!='front' else (h1-g))*sc);cv2.line(im,(xx,0),(xx,R),(0,200,200),1);cv2.putText(im,f'{g:.2f}',(xx+2,R-4),0,.45,(255,255,255),1)
        cv2.putText(im,part+' '+ax,(200,16),0,.5,(0,0,255),1);ims.append(im)
cv2.imwrite(o,np.vstack([np.hstack(ims[i:i+3]) for i in range(0,len(ims),3)]))
