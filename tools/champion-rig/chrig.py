# python3 rigsol.py N : Kai's own skeleton and clean weights on the bare Tripo model (no paid rig). Parts come from kaiseg.py, cuts and hole filling from riglysa.py.
# The trident and the fist that holds it are 100% one bone, and the shell is one solid piece.
import numpy as np,json,sys,cv2
from scipy.sparse import coo_matrix
from scipy.spatial import cKDTree as KT
n_=sys.argv[1];a,o=f'/tmp/c/{n_}/r',f'/tmp/c/{n_}/rf'
P0=np.fromfile(a+'.pos',np.float32).reshape(-1,3).astype(float);F=np.fromfile(a+'.idx',np.uint32).reshape(-1,3).astype(int);N0=np.fromfile(a+'.nrm',np.float32).reshape(-1,3);U=np.fromfile(a+'.uv',np.float32).reshape(-1,2)
T=cv2.imdecode(np.fromfile(a+'.tex',np.uint8),1)[...,::-1];Sz=T.shape[0];C0=T[np.clip((U[:,1]*Sz).astype(int),0,Sz-1),np.clip((U[:,0]*Sz).astype(int),0,Sz-1)].astype(float)
Z=np.load(f'/tmp/c/{n_}/seg.npz');lab,K,P,wid=Z['lab'].copy(),[str(k) for k in Z['K']],Z['P'],Z['wid'];n=len(P);f=wid[F];kk=K.index
ok_=(f[:,0]!=f[:,1])&(f[:,1]!=f[:,2])&(f[:,2]!=f[:,0]);print('flat faces dropped',(~ok_).sum());F,f=F[ok_],f[ok_]# a face with two equal corners would tie a leg to point 0
Cp=np.zeros((n,3));Cp[wid]=C0;fn=np.cross(P[f[:,1]]-P[f[:,0]],P[f[:,2]]-P[f[:,0]]);Np=np.zeros((n,3));[np.add.at(Np,f[:,k],fn) for k in range(3)];Np/=np.maximum(np.linalg.norm(Np,axis=1,keepdims=True),1e-12)
un=lambda v:v/np.linalg.norm(v);S=lambda x,lo,hi:(lambda t:t*t*(3-2*t))(np.clip((x-lo)/(hi-lo),0,1))
# ---- per stage numbers (z is given from his middle; right side as written, left mirrored unless a side is named)
exec(open('/tmp/chm/auto.rig.py').read())# G (joints: J and S z from the middle; elbow, wrist and weapon as read off the pictures), JOIN, HARD, OWN, COL, weights()
LEGX=G.get('legx',{})
if 'capecut' in G:exec(open('/tmp/chm/capecut.py').read());_flc=fl.copy()
if 'paint' in globals():# shine that was painted into the picture (white streaks in hair, pale patches on cloth) is toned down: paint(colors, part name map, place map) gives the new colors
    lm=np.full((Sz,Sz),255,np.uint8);pm=np.zeros((Sz,Sz,3),np.float32);uvp_=U*Sz
    for t_ in range(len(F)):
        q_=np.round(uvp_[F[t_]]).astype(np.int32);b_=_flc[t_] if 'capecut' in G else np.bincount(lab[f[t_]]).argmax();c3=P[f[t_]].mean(0);cv2.fillConvexPoly(lm,q_,int(b_));cv2.polylines(lm,[q_],True,int(b_));x0_,y0_=np.maximum(q_.min(0)-1,0);x1_,y1_=np.minimum(q_.max(0)+2,Sz);b0=np.zeros((y1_-y0_,x1_-x0_),np.uint8);cv2.fillConvexPoly(b0,q_-[x0_,y0_],1);cv2.polylines(b0,[q_-[x0_,y0_]],True,1);yy_,xx_=np.where(b0);A_=np.c_[uvp_[F[t_]],np.ones(3)];co=np.linalg.pinv(A_)@P[f[t_]] if abs(np.linalg.det(A_))>.3 else np.vstack([np.zeros((2,3)),c3]);v3=np.c_[xx_+x0_,yy_+y0_,np.ones(len(xx_))]@co;pm[yy_+y0_,xx_+x0_]=np.clip(v3,P[f[t_]].min(0)-.004,P[f[t_]].max(0)+.004)
    i_=cv2.distanceTransformWithLabels((lm==255).astype(np.uint8),cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL)[1];kn=np.zeros(i_.max()+1,int);kn[i_[lm<255]]=np.where(lm.ravel()<255)[0];lm,pm=lm.ravel()[kn[i_]],pm.reshape(-1,3)[kn[i_]]# the edge round each piece belongs to it too
    T=paint(T.astype(np.float32),lm,pm);cv2.imwrite(f'/tmp/c/{n_}/paint.jpg',T[...,::-1])
zc=G['zc'];JN=[];ix={};M=np.array([0,0,zc])
def addj(nm,par,p):
    m=np.eye(4);m[:3,3]=p;ix[nm]=len(JN);JN.append(dict(n=nm,p=ix[par] if par else -1,w=m.T.ravel().tolist(),pos=list(map(float,p))))
for k,(par,p) in G['J'].items():addj(k,par,np.array(p)+M)
for s in 'LR':
    for k,(par,p) in G['S'].items():
        q=np.array(p,float)*[1,1,1 if s=='R' else -1] if p else np.array(G['elbow' if k=='Forearm' else 'wrist'][s],float)-M
        if s+'_'+k in G.get('sj',{}):q=np.array(G['sj'][s+'_'+k],float)-M# a joint that is not the mirror of the other side's (he stands in a stride)
        addj(s+'_'+k,s+'_'+par if par in G['S'] else par,q+M)
for k,(par,p) in G.get('J2',{}).items():addj(k,par,np.array(p,float))
I=lambda k:ix[k];jp=lambda k:np.array(JN[ix[k]]['pos']);nj=len(JN)
# ---- which parts may stay joined; everything else that touches is cut
OK=np.eye(len(K),dtype=bool)
for q in JOIN.split():
    u,v=q.split('-');OK[kk(u),kk(v)]=OK[kk(v),kk(u)]=1
fl=np.array([np.bincount(t,minlength=len(K)).argmax() if len(set(t))<3 else t[0] for t in lab[f]])
if 'capecut' in G:fl=_flc
if 'padcut' in G:exec(open('/tmp/chm/padcut.py').read())
vf=[[] for _ in range(n)]
for t in range(len(f)):
    for k in range(3):vf[f[t,k]].append(t)
nodeP,nodeL,cn=[],[],np.zeros_like(f)
for v in range(n):
    ls=sorted({fl[t] for t in vf[v]});g={l:l for l in ls}
    def r(q):
        while g[q]!=q:q=g[q]
        return q
    for u in ls:
        for w in ls:
            if OK[u,w]:g[r(u)]=r(w)
    ids={}
    for l in ls:
        q=r(l)
        if q not in ids:grp=[u for u in ls if r(u)==q];ids[q]=len(nodeP);nodeP.append(v);nodeL.append(lab[v] if lab[v] in grp else grp[0])
    for t in vf[v]:cn[t,list(f[t]).index(v)]=ids[r(fl[t])]
if 'turn' in G:# the back of the pot was grown into the body: that part goes and is turned anew from the pot's own outline
    q_=G['turn'];t_=q_['t'];xb=np.array([np.cos(t_),np.sin(t_),0]);ub=np.array([-np.sin(t_),np.cos(t_),0]);c3=P[f].mean(1)-[q_['cx'],.5,q_['cz']];hb=c3@ub;rb=np.linalg.norm(c3-hb[:,None]*ub,axis=1);gone=(fl==kk('pot'))&(c3@xb<q_['cut'])&(hb<q_['top'])&(abs(c3[:,2])<q_['side']);
    if q_.get('disc'):gone|=(fl==kk('pot'))&(hb<q_['prof'][0][0]+.0025)&(rb<q_['prof'][2][1]+.02)
    from scipy.sparse.csgraph import connected_components as cc_
    for _ in range(2):
        kf=np.where((fl==kk('pot'))&~gone)[0];_n,cl_=cc_(coo_matrix((np.ones(len(kf)*2),(np.r_[f[kf,0],f[kf,1]],np.r_[f[kf,1],f[kf,2]])),shape=(n,n)),False);bc=np.bincount(cl_[f[kf,0]]);gone[kf[bc[cl_[f[kf,0]]]<150]]=1
    print('turned anew, old faces gone',gone.sum())
else:gone=np.zeros(len(f),bool)
if 'drop' in G:gone|=G['drop'](P[f].mean(1),fl);print('dropped faces',gone.sum())# old pieces that a piece built in code replaces
nodeP,nodeL=np.array(nodeP),np.array(nodeL);nn=len(nodeP);print('points',n,'after cuts',nn)
X=P[nodeP].copy()
if 'wrap' in G:exec(open('/tmp/chm/wrap.py').read());G.setdefault('fill',{'':{}});SUNK=wrap_sink(X)
if 'limb' in G:exec(open('/tmp/chm/limb.py').read());G['drop']=1
x,y,z=X.T;az=abs(z-zc);L=lambda *k:np.isin(nodeL,[kk(q) for q in k if q in K]);D=np.zeros((nn,nj))
def put(m,**w):
    for k,h in w.items():D[m,I(k)]+=np.broadcast_to(h,(nn,))[m]
s2=S(y,*G['spine']);hn=S(y,*G['neck']);w1=s2*(1-s2)*1.2
put(L('torso'),Hip=(1-s2)*(1-w1),Spine01=w1,Spine02=s2*(1-w1));put(L('head'),Spine02=1-hn,Head=hn)
weights()
for s,sg in(('L',-1),('R',1)):
    T_,C_,F_,B_=[jp(s+'_'+k) for k in('Thigh','Calf','Foot','ToeBase')];m=L('leg'+s)
    ht=S(-y,-T_[1]-.035,-T_[1]+.065)*S(sg*(z-zc),.0,.05);hc=S(-y,-C_[1]+G.get('kb',(-.035,.035))[0],-C_[1]+G.get('kb',(-.035,.035))[1]);hf=S(-y,-F_[1]-.018,-F_[1]+.012) if 'instep' not in G else S(-(y-G['instep']*np.maximum(0,x-F_[0]-.03)),-F_[1]-.028,-F_[1]+.012);hb=S(x+sg*(z-zc)*.35,B_[0]+.0+.06,B_[0]+.03+.06)*hf
    put(m,Hip=1-ht,**{s+'_Thigh':ht*(1-hc),s+'_Calf':ht*hc*(1-hf),s+'_Foot':ht*hc*hf*(1-hb),s+'_ToeBase':ht*hc*hf*hb})
    A_,E_=jp(s+'_Upperarm'),jp(s+'_Forearm');d1=un(E_-A_);hs=S((X-A_)@d1,*G.get('shb',(-.045,.045)));hs=hs*G['soft'] if 'soft' in G else hs;m=L('arm'+s);d2=un(jp(s+'_Hand')-E_);hf=S((X-E_)@un(d1+d2),*G.get('eb',(-.035,.03)))
    put(m,Spine02=1-hs,**{s+'_Upperarm':hs*(1-hf),s+'_Forearm':hs*hf});put(L('cuff'+s),**{s+'_Forearm':1.})
for s in 'LR':# the wrist gives way over a short band
    W_,E_=jp(s+'_Hand'),jp(s+'_Forearm');h=S((X-W_)@un(W_-E_),*G.get('wrb',(-.025,.03)));m=L('hand'+s);put(m,**{s+'_Hand':h,s+'_Forearm':1-h})
put(L('weapon'),R_Hand=1.)
for kn_,ci,ti in G.get('kn',{}).values():
    if 'knmid' in G:# the plate rides halfway between thigh and shin: it neither sinks into the thigh nor leaves the shin
        sm_=D[:,ci]+D[:,ti];D[:,ci]=D[:,ci]*(1-kn_)+sm_*kn_*(1-G['knmid']);D[:,ti]=sm_-D[:,ci];continue
    add_=np.maximum(0,kn_-D[:,ci]);take=np.minimum(add_,D[:,ti]);D[:,ci]+=take;D[:,ti]-=take# stiff knee plates
for so,ha,rr in G.get('near',[]):# skin next to a hard part goes along with it, so nothing tears at the edge of a plate
    a_,b_=np.where(L(so))[0],np.where(L(ha))[0];d_,j_=KT(X[b_]).query(X[a_]);h=S(-d_,-rr,-.002)[:,None];Dn=D[b_[j_]]/np.maximum(D[b_[j_]].sum(1,keepdims=True),1e-9);Da=D[a_]/np.maximum(D[a_].sum(1,keepdims=True),1e-9);D[a_]=Da*(1-h)+Dn*h
s_=D.sum(1);print('without weight',(s_<.5).sum());D/=s_[:,None]
E=np.vstack([cn[:,[0,1]],cn[:,[1,2]],cn[:,[2,0]]]);A=coo_matrix((np.ones(len(E)),(E[:,0],E[:,1])),shape=(nn,nn)).tocsr();A=((A+A.T)>0).astype(float);dg=np.asarray(A.sum(1)).ravel()
hard=L(*HARD.split())|(L('head')&(y>G['neck'][1]+.02))|(L('legL','legR')&(y<.045))
if 'hardhead' in G:hard|=G['hardhead']
for _ in range(6):M_=(A@D)/dg[:,None];D=np.where(hard[:,None],D,.5*D+.5*M_)
key={};np_,nu,nr,vw,F2=[],[],[],[],F.copy()
for t in range(len(F)):
    for k in range(3):
        q=(F[t,k],cn[t,k])
        if q not in key:key[q]=len(np_);np_.append(X[q[1]] if 'moved' in G and G['moved'][q[1]] else P0[q[0]]);nu.append(U[q[0]]);nr.append(N0[q[0]]);vw.append(D[q[1]])
        F2[t,k]=key[q]
def add(p,uv,nv,w):np_.append(p);nu.append(uv);nr.append(nv);vw.append(w);return len(np_)-1
# ---- close the holes the cuts left, on both sides
kp_=~gone;es={(cn[t,k],cn[t,(k+1)%3]):fl[t] for t in range(len(cn)) if kp_[t] for k in range(3)};bd={};own={kk(q) for q in OWN.split()}
for u,v in es:
    if (v,u) not in es:bd.setdefault(v,[]).append(u)
loops=[];shut=[]
while bd:
    s0=next(iter(bd));Lp=[s0];c=bd[s0].pop()
    if not bd[s0]:del bd[s0]
    while c!=s0 and c in bd:
        Lp.append(c);e=bd[c].pop()
        if not bd[c]:del bd[c]
        c=e
    m_=len(Lp);sd=[(es[(Lp[(i+1)%m_],Lp[i])] in own) if (Lp[(i+1)%m_],Lp[i]) in es else None for i in range(m_)]
    if G.get('skin') and len(set(sd))==1 and m_>90 and sd[0] is False:# one opening over both shoulders and the neck: a half for each side
        zl=X[Lp][:,2]
        if zl.max()>.10 and zl.min()<-.10 and X[Lp][:,1].mean()>jp('R_Upperarm')[1]-.06:sd=[X[Lp[i]][2]+X[Lp[(i+1)%m_]][2]>0 for i in range(m_)]
    if len(set(sd))==1:loops.append(Lp);shut.append(1);continue
    i0=next(i for i in range(m_) if sd[i]!=sd[i-1]);run=[Lp[i0]]
    for e in range(m_):
        i=(i0+e)%m_;run.append(Lp[(i+1)%m_])
        if e==m_-1 or sd[(i+1)%m_]!=sd[i]:loops.append(run);shut.append(0);run=[Lp[(i+1)%m_]]
mv={}
for Lp,sh_ in zip(loops,shut):
    if len(Lp)<12:continue
    q=X[Lp].copy()
    for _ in range(14):e_=q[[0,-1]].copy();q=.5*q+.25*(np.roll(q,1,0)+np.roll(q,-1,0));q[[0,-1]]=q[[0,-1]] if sh_ else e_
    for u_,p_ in zip(Lp,q):mv.setdefault(u_,[]).append(p_)
for u_,p_ in mv.items():X[u_]=np.mean(p_,0)
# where something lay fused on a part, what is left of it sticks out: draw that patch tight like a skin
newn={}
if 'wrap' in G:
    for v in SUNK:mv.setdefault(v,[])
if 'turn' in G:# a straight edge where the turned part begins
    pv=np.unique(cn[(fl==kk('pot'))&~gone]);w3=(X[pv]-[q_['cx'],.5,q_['cz']])@xb;pv,w3=pv[(w3<q_['cut'])&((X[pv]-[q_['cx'],.5,q_['cz']])@ub<q_['top'])],w3[(w3<q_['cut'])&((X[pv]-[q_['cx'],.5,q_['cz']])@ub<q_['top'])]
    for v,w_ in zip(pv,w3):X[v]+=(q_['cut']-w_)*xb;mv.setdefault(v,[])
if 'after' in globals():after()
if 'shaft' in G:# a handle that came out lumpy where it lay on the body: every point goes onto one straight round pole. (a, b, side shift at 0 and per length for both directions, radius, from, to, fade)
    a_,b_,cu,cv_,rr,t0,t1,fd=G['shaft'];a_,b_=np.array(a_,float),np.array(b_,float);d_=b_-a_;tq=(X-a_)@d_/(d_@d_);q_=X-a_-tq[:,None]*d_;u_=un(np.array([1,0,0])-d_*d_[0]/(d_@d_));v_=np.cross(un(d_),u_)
    qu,qv=q_@u_-(cu[0]+cu[1]*tq),q_@v_-(cv_[0]+cv_[1]*tq);rq=np.hypot(qu,qv);m=L('weapon')&(tq>t0)&(tq<t1+fd)&(rq<rr*np.where(tq<G.get('shaftin',-9),2.6,1.35));h=(1-S(tq,t1,t1+fd))*m;k_=(rr/np.maximum(rq,1e-6)-1)*h;dr=(qu*k_)[:,None]*u_+(qv*k_)[:,None]*v_
    print('handle straightened',m.sum(),'moved up to',np.linalg.norm(dr,axis=1).max().round(4))
    for v in np.where(m)[0]:X[v]+=dr[v];nn_=un(qu[v]*u_+qv[v]*v_);newn[v]=un(nn_*h[v]+Np[nodeP[v]]*(1-h[v])+1e-9);mv.setdefault(v,[])
for part,a_,b_,rr in G.get('flat',[]):
    a_,b_=np.array(a_,float),np.array(b_,float);d_=b_-a_;tq=np.clip((X-a_)@d_/(d_@d_),0,1);m=L(*part.split())&(np.linalg.norm(X-a_-tq[:,None]*d_,axis=1)<rr);m&=~G['keep'](X) if 'keep' in G else True;im=np.where(m)[0];As=A[im];A2=As@coo_matrix((L(*part.split()).astype(float),(range(nn),range(nn))),shape=(nn,nn)).tocsr();dd=np.asarray(A2.sum(1)).ravel();lw=[q for q in loops if len(q)>=3 and nodeL[q[0]] in [kk(p_) for p_ in part.split()]];pos={v:i for i,v in enumerate(im)}
    for _ in range(G.get('flatn',400)):
        Y_=A2@X;dv=dd.copy()
        for q in lw:
            c=X[q].mean(0)
            for v in q:
                if v in pos:Y_[pos[v]]+=c*2;dv[pos[v]]+=2
        X[im]=Y_/dv[:,None]
    fn2=np.cross(X[cn[:,1]]-X[cn[:,0]],X[cn[:,2]]-X[cn[:,0]]);NN=np.zeros((nn,3));[np.add.at(NN,cn[:,k],fn2) for k in range(3)]
    for v in im:newn[v]=un(NN[v]+1e-12);mv.setdefault(v,[])
    print('drawn tight',part,len(im))
for Lp in loops:# the edge of a cut runs smoothly instead of in spikes; the points next to it follow
    it_=G.get('rim',{}).get(K[np.bincount(nodeL[Lp]).argmax()],0) if len(Lp)>30 and X[Lp][:,1].mean()>G.get('rimy',-9) else 0
    if it_:
        o_=X[Lp].copy();Y_=o_.copy()
        for q in range(it_):Y_=.4*Y_+.3*(np.roll(Y_,1,0)+np.roll(Y_,-1,0))
        d_=Y_-o_;same=np.where(nodeL==np.bincount(nodeL[Lp]).argmax())[0];ds,ix_q=KT(o_).query(X[same],k=4);wf=np.exp(-(ds/.012)**2);mvv=(d_[ix_q]*wf[...,None]).sum(1)/np.maximum(wf.sum(1),1)[:,None];inr=~np.isin(same,Lp)
        for v,dv in zip(same[inr],mvv[inr]):
            if np.linalg.norm(dv)>2e-4:X[v]+=dv;mv.setdefault(v,[])
        for v,y_ in zip(Lp,Y_):X[v]=y_;mv.setdefault(v,[])
        print('rim smoothed',K[nodeL[Lp[0]]],len(Lp),'moved up to',np.linalg.norm(d_,axis=1).max().round(4))
for (c_,u_),k_ in key.items():
    if u_ in mv:np_[k_]=X[u_]
    if u_ in newn:nr[k_]=newn[u_]
# each closed hole gets its own round picture in a strip under the texture: the colours of its own edge, run together towards the middle
TP=max(64,Sz//32);GN=Sz//TP;big=[q for q in loops if len(q)>=3];rows=-(-len(big)//GN)+(1 if G.get('rodpaint') else 0);BT=512 if G.get('fill') else 0;Ht=Sz+rows*TP+BT;strip=np.zeros((rows*TP+BT,Sz,3),np.uint8);ky=Sz/Ht;nbig=0;tr_=KT(X);ex=[]
yy,xx=np.mgrid[0:TP,0:TP]/(TP-1)*2-1;ang=np.arctan2(yy,xx);rad=np.hypot(xx,yy)
for h_,Lp in enumerate(big):
    pp=X[Lp];m_=len(Lp);l0=np.bincount(nodeL[Lp]).argmax()
    if 'nolid' in G and G['nolid'](K[l0],pp):continue
    if 'limb' in G and limb_lid(K[l0],pp):continue
    if 'wrap' in G and any(K[l0]==p_ and pp[:,1].mean()>q[2]-.004 and q[4]<pp[:,2].mean()<q[5] for p_,q in _w['scrap']):continue
    # closed by its own mirror image
    rim=np.array(Lp);print('hole',K[l0],m_,pp.min(0).round(2).tolist(),pp.max(0).round(2).tolist())
    col=[]
    for q in Lp:
        nb=[v for v in tr_.query_ball_point(X[q],.028) if nodeL[v]==nodeL[q] and v not in rim] or [q];col.append(np.median(Cp[nodeP[nb]],0))
    col=np.array(col)
    for _ in range(3):col=.5*col+.25*(np.roll(col,1,0)+np.roll(col,-1,0))
    ti=(ang/(2*np.pi)%1)*m_;i0=ti.astype(int)%m_;fr=(ti%1)[...,None];r_=np.clip(rad,0,1)[...,None];pc=pp.mean(0);pq=(pp[i0]*(1-fr)+pp[(i0+1)%m_]*fr)*r_+pc*(1-r_)# where each spot of the picture lies; stripes such as a belt run on across it at their own height
    dl=pq[:,:,None]-pp[None,None];ww=np.exp(-(dl[...,1]/G.get('capy',.012))**2-((dl**2).sum(-1)/.06**2))+1e-9;im=(ww[...,None]*col).sum(2)/ww.sum(2)[...,None];im=G['capcol'](pq,K[l0],im) if 'capcol' in G else im;r0,c0=h_//GN*TP,h_%GN*TP;strip[r0:r0+TP,c0:c0+TP]=np.clip(im,0,255)
    ctr=np.array([c0+TP/2,Sz+r0+TP/2]);uvc=lambda i:np.array([ctr[0]+np.cos(2*np.pi*i/m_)*(TP/2-3),ctr[1]+np.sin(2*np.pi*i/m_)*(TP/2-3)])/[Sz,Ht]/[1,ky]
    c=pp.mean(0);w=D[Lp].mean(0);nv=np.zeros(3)
    for i in range(m_):nv+=np.cross(pp[i]-c,pp[(i+1)%m_]-c)
    nv=nv/max(np.linalg.norm(nv),1e-9)
    ci=len(np_);uvs=lambda i,q:np.array([ctr[0]+np.cos(2*np.pi*i/m_)*(TP/2-3)*q,ctr[1]+np.sin(2*np.pi*i/m_)*(TP/2-3)*q])/[Sz,Ht]/[1,ky]
    zs_=np.sign(pp[:,2].mean());onsh=G.get('skin') and not(K[l0] in G.get('puff',{}) and len(set(nodeL[Lp]))==1) and m_>45 and abs(pp[:,2]).max()>.10 and (pp[:,2]*zs_>0).mean()>.9 and pp[:,1].mean()>jp(('R' if zs_>0 else 'L')+'_Upperarm')[1]-.06 and set(K[q] for q in nodeL[Lp])<={'torso','head','armL','armR','cuffL','cuffR','skirt'}
    if onsh:# under a shoulder plate chest, arm and collar stay one skin: a curved piece from edge to edge that stretches with them, so no move opens a gap
        c=pp.mean(0);J_=jp(('R' if zs_>0 else 'L')+'_Upperarm');sk_=G['skin'] if isinstance(G['skin'],dict) else {};bl=sk_.get('bulge',.012);dr=un(np.array([0,.75,.65*zs_]));NR=9
        nr_=np.linalg.norm(pp[:,None]-pp[None],axis=2);RW=D[Lp];rad_=np.linalg.norm(pp-c,axis=1).mean()
        def wt9(p_,q3):
            d_=((pp-p_)**2).sum(1);w_=np.exp(-(d_-d_.min())/(.012+.05*(1-q3))**2);return w_@RW/w_.sum()
        dl=pq[:,:,None]-pp[None,None];d2=(dl**2).sum(-1);ww=np.exp(-(d2-d2.min(-1,keepdims=True))/.02**2);im=(ww[...,None]*col).sum(2)/ww.sum(2)[...,None]
        if 'col' in sk_:im=im*0+np.array(sk_['col'])*(.93+.06*np.sin(pq[...,1:2]*160+3*np.sin(pq[...,2:3]*50)))
        strip[r0:r0+TP,c0:c0+TP]=np.clip(im,0,255);np_[ci:]=[];nu[ci:]=[];nr[ci:]=[];vw[ci:]=[]
        gp=[pp]+[c+(pp-c)*(1-k3/NR)+dr*bl*(1-(1-k3/NR)**2)**.8 for k3 in range(1,NR)];gp=np.array(gp)
        for _ in range(6):gp[1:]=.5*gp[1:]+.25*(np.roll(gp[1:],1,1)+np.roll(gp[1:],-1,1))
        a3=np.roll(gp,-1,1)-np.roll(gp,1,1);b3=np.gradient(gp,axis=0);gn=np.cross(a3,b3);gn/=np.maximum(np.linalg.norm(gn,axis=-1,keepdims=True),1e-9);gn=gn if (gn.reshape(-1,3)@nv).sum()>0 else -gn
        rowi=[[add(gp[k3,i],ctr*0+uvs(i,1-k3/NR),un(gn[k3,i]+(np.array(newn.get(Lp[i],Np[nodeP[Lp[i]]])) if k3==0 else 0)),RW[i] if k3==0 else wt9(gp[k3,i],1-k3/NR)) for i in range(m_)] for k3 in range(NR)]
        ce=add(c+dr*bl,uvs(0,0),un(gn[-1].mean(0)),wt9(c,0))
        for k3 in range(NR-1):
            for i in range(m_):j3=(i+1)%m_;ex+=[[rowi[k3][i],rowi[k3][j3],rowi[k3+1][j3]],[rowi[k3][i],rowi[k3+1][j3],rowi[k3+1][i]]]
        for i in range(m_):ex.append([rowi[-1][i],rowi[-1][(i+1)%m_],ce])
        print('   one skin',K[l0],m_,sorted(set(K[q] for q in nodeL[Lp])));continue
    if K[l0] in G.get('lid',{}):# (bone, direction): this lid belongs to one bone, so a moving arm never drags it out, and it is lit like a plain inside
        bn,dv=G['lid'][K[l0]];w=np.eye(nj)[I(bn)];nv=un(np.array(dv,float));ci=add(c,ctr/[Sz,Ht]/[1,ky],nv,w);ids=[add(X[q],uvc(i),nv,w) for i,q in enumerate(Lp)]
    else:ci=add(c,ctr/[Sz,Ht]/[1,ky],nv,w);ids=[add(X[q],uvc(i),un(nv+.8*newn.get(q,Np[nodeP[q]])+1e-6),D[q]) for i,q in enumerate(Lp)]
    if 'turn' in G and K[l0]=='pot' and (m_>60 or G['turn']['skip'](pp)):continue
    if K[l0] in G.get('fill',{}) and m_>G['fill'][K[l0]].get('min',G.get('fillmin',100)):# a big opening where two things were one: closed by a curved piece that goes on like the skin round it, with a picture of its own
        md=G['fill'][K[l0]];NR=12;par=[kk(q) for q in md['parts']];c2=pp.mean(0);tb=(yy,xx)=np.mgrid[0:BT,0:BT]/(BT-1)*2-1;an2=(np.arctan2(yy,xx)/(2*np.pi)%1)*m_;j0=an2.astype(int)%m_;f0=(an2%1)[...,None];r2=np.clip(np.hypot(xx,yy),0,1)[...,None]*(BT/2)/(BT/2-4);r2=np.minimum(r2,1)
        near=np.array([v for v in np.where(np.isin(nodeL,par))[0] if v not in set(Lp)]);dn=KT(pp).query(X[near])[0];near=near[dn<.05];bw=D[near]
        if 'lathe' in md:q_=md['lathe'];t_=q_['t'];ud=np.array([-np.sin(t_),np.cos(t_),0]);bd=-np.array([np.cos(t_),np.sin(t_),0]);o_=np.array([q_['cx'],.5,q_['cz']]);sd_=np.array([0,0,1.]);to=lambda p:np.stack([(p-o_)@sd_,(p-o_)@ud],-1);hgt=lambda uv:np.sqrt(np.maximum(np.interp(uv[...,1],q_['h'],q_['r'])**2-uv[...,0]**2,1e-6))
        else:
            from scipy.interpolate import RBFInterpolator
            bd=un(np.array(md['dir'](pp) if callable(md['dir']) else md['dir'],float));sd_=np.array(md.get('axis',[0,0,1.]),float);sd_=un(sd_-bd*(sd_@bd));ud=np.cross(sd_,bd);o_=c2;to=lambda p:np.stack([(p-o_)@sd_,(p-o_)@ud],-1);sm=near[(Np[nodeP[near]]@bd>.15)];sm=sm[::max(1,len(sm)//260)];sm=np.r_[sm,np.array(Lp)[::2]];Xs=X[sm];Xs=np.vstack([Xs,md['more'](pp,to(pp),to)]) if 'more' in md else Xs;rb=RBFInterpolator(to(Xs),(Xs-o_)@bd,kernel='thin_plate_spline',smoothing=md.get('smooth',1e-4));hgt=lambda uv:np.minimum(rb(uv.reshape(-1,2)).reshape(uv.shape[:-1]),md.get('max',9))
        L2=to(pp);e2=(pp-o_)@bd-hgt(L2);cc2=L2.mean(0);prev=ids;gp=[];ctr=np.array([nbig*BT+BT/2,Sz+rows*TP+BT/2]);uvb=lambda i,q:(ctr+np.array([np.cos(2*np.pi*i/m_),np.sin(2*np.pi*i/m_)])*(BT/2-4)*q)/[Sz,Ht]/[1,ky];surf=lambda uv,e:o_+uv[...,:1]*sd_+uv[...,1:]*ud+(hgt(uv)+e)[...,None]*bd
        for k3 in range(NR+1):q3=1-k3/NR;uv3=cc2+(L2-cc2)*q3;gp.append(surf(uv3,e2*q3**2+md.get('bulge',0)*(1-q3**2)) if k3 else pp.copy())
        gp=np.array(gp);gn=np.zeros_like(gp);a3=np.roll(gp,-1,1)-np.roll(gp,1,1);b3=np.gradient(gp,axis=0);gn=np.cross(a3,b3);gn*=np.sign((gn@bd))[...,None];gn/=np.maximum(np.linalg.norm(gn,axis=-1,keepdims=True),1e-9);gn[-1]=bd
        def wt(p):
            d_=((X[near]-p)**2).sum(1);w_=np.exp(-(d_-d_.min())/.025**2);return w_@bw/w_.sum()
        fixw=np.eye(nj)[I(md['bone'])] if 'bone' in md else None;rowi=[]
        for k3 in range(NR+1):rowi.append([add(gp[k3,i],uvb(i,1-k3/NR),gn[k3,i] if k3 else un(gn[0,i]+newn.get(Lp[i],Np[nodeP[Lp[i]]])),(fixw if fixw is not None else D[Lp[i]] if k3==0 else wt(gp[k3,i]))) for i in range(m_)])
        G.setdefault('fill_at',{})[K[l0]]=(rowi[0][0],rowi[-1][-1]+1)
        for k3 in range(NR):
            for i in range(m_):
                j3=(i+1)%m_;A1,B1,C1,D1=rowi[k3][i],rowi[k3][j3],rowi[k3+1][j3],rowi[k3+1][i];ex+=[[A1,B1,C1],[A1,C1,D1]]
        tx_=np.array([[np_[v] for v in q9] for q9 in ex[-NR*m_*2:]]);fl_=(np.cross(tx_[:,1]-tx_[:,0],tx_[:,2]-tx_[:,0])@bd).sum()# all of it decides which way round, one triangle can lie
        print('   big fill',K[l0],m_,'winding',np.sign(fl_),'edge step',abs(e2).max().round(4))
        if fl_<0:ex[-NR*m_*2:]=[[a,c_,b] for a,b,c_ in ex[-NR*m_*2:]]
        gq=(L2[j0]*(1-f0)+L2[(j0+1)%m_]*f0-cc2)*r2+cc2;e3=(e2[j0]*(1-f0[...,0])+e2[(j0+1)%m_]*f0[...,0])*r2[...,0]**2+md.get('bulge',0)*(1-r2[...,0]**2);pq=surf(gq,e3)
        im=md['col'](pq,col,pp) if 'col' in md else None
        if im is None:
            dl=pq[:,:,None]-pp[None,None];ww=np.exp(-(dl[...,1]/G.get('capy',.012))**2-((dl**2).sum(-1)/.06**2))+1e-9;im=(ww[...,None]*col).sum(2)/ww.sum(2)[...,None]
        strip[rows*TP:,nbig*BT:(nbig+1)*BT]=np.clip(im,0,255);nbig+=1;yy,xx=np.mgrid[0:TP,0:TP]/(TP-1)*2-1
        continue
    if K[l0] in G.get('round',{}) and m_>60:# a smooth round lid that goes on from the edge like the skin below it. (middle, height, bone, 1 outside or -1 inside)
        J_,H_,bn,sg_=G['round'][K[l0]];J_=np.array(J_);wd=np.eye(nj)[I(bn)];u3=pp-J_;r3=np.hypot(u3[:,0],u3[:,2]);hz=u3*[1,0,1]/r3[:,None];y3=u3[:,1];NR=9;prev=ids;top=J_+np.array([0,H_,0]);np_[ci]=top;vw[ci]=wd;nr[ci]=np.array([0,sg_,0.]);rm=r3.mean()
        for i in range(m_):nr[ids[i]]=un(hz[i]*sg_+[0,.12*sg_,0]);vw[ids[i]]=wd
        for k3 in range(1,NR):
            th=np.pi/2*k3/NR;c3,s3=np.cos(th),np.sin(th);rr3=(r3*(1-s3)+rm*s3)*c3;cur=[]
            for i in range(m_):an_=2*np.pi*i/m_;fr3=1-k3/NR;uv3=np.array([ctr[0]+np.cos(an_)*(TP/2-3)*fr3,ctr[1]+np.sin(an_)*(TP/2-3)*fr3])/[Sz,Ht]/[1,ky];cur.append(add(J_+hz[i]*rr3[i]+[0,y3[i]*(1-s3)+H_*s3,0],uv3,un(hz[i]*c3/rm+np.array([0,s3/H_,0]))*sg_,wd))
            for i in range(m_):j3=(i+1)%m_;ex.extend([[prev[i],prev[j3],cur[j3]],[prev[i],cur[j3],cur[i]]])
            prev=cur
        for i in range(m_):ex.append([prev[i],prev[(i+1)%m_],ci])
        continue
    if K[l0] in G.get('dome',{}) and m_>60:# instead of a flat lid: rings from the edge up to a ball round the shoulder
        J_,r_d,bn=G['dome'][K[l0]];wd=w if bn is None else np.eye(nj)[I(bn)];u3=pp-J_;hz=u3*[1,0,1];hz/=np.maximum(np.linalg.norm(hz,axis=1,keepdims=True),1e-6)
        rg=[pp];lv=[(.5*pp+.5*(J_+r_d*hz),.8),(J_+r_d*hz,.6),(J_+r_d*(.75*hz+[0,.66,0]),.4),(J_+r_d*(.4*hz+[0,.92,0]),.2)];prev=ids;top=J_+np.array([0,r_d,0]);np_[ci]=top;vw[ci]=wd;sgn=1 if bn else -1;nr[ci]=np.array([0,sgn,0.])
        for q3,fr3 in lv:
            cur=[]
            for i in range(m_):an_=2*np.pi*i/m_;uv3=np.array([ctr[0]+np.cos(an_)*(TP/2-3)*fr3,ctr[1]+np.sin(an_)*(TP/2-3)*fr3])/[Sz,Ht]/[1,ky];cur.append(add(q3[i],uv3,un((q3[i]-J_)*sgn+1e-6),wd))
            for i in range(m_):j3=(i+1)%m_;ex.extend([[prev[i],prev[j3],cur[j3]],[prev[i],cur[j3],cur[i]]])
            prev=cur
        for i in range(m_):nr[ids[i]]=un((pp[i]-J_)*sgn+1e-6)# the rim is lit like the ball, or its edge shows light stripes
        for i in range(m_):ex.append([prev[i],prev[(i+1)%m_],ci])
        continue
    if K[l0] in G.get('puff',{}) and m_>12:# a rounded heel instead of a flat lid
        hq=G['puff'][K[l0]]*np.linalg.norm(pp-c,axis=1).mean();NR=6;prev=ids;np_[ci]=c+nv*hq;nr[ci]=nv
        for i in range(m_):nr[ids[i]]=un(Np[nodeP[Lp[i]]]+.5*nv)
        for k3 in range(1,NR):
            q3=1-k3/NR;cur=[]
            for i in range(m_):o3=pp[i]-c;an_=2*np.pi*i/m_;cur.append(add(c+o3*q3+nv*hq*np.sqrt(1-q3**2),np.array([ctr[0]+np.cos(an_)*(TP/2-3)*q3,ctr[1]+np.sin(an_)*(TP/2-3)*q3])/[Sz,Ht]/[1,ky],un(nv*(1-q3**2)+un(o3)*q3),D[Lp[i]]*q3+w*(1-q3)))
            for i in range(m_):j3=(i+1)%m_;ex.extend([[prev[i],prev[j3],cur[j3]],[prev[i],cur[j3],cur[i]]])
            prev=cur
        for i in range(m_):ex.append([prev[i],prev[(i+1)%m_],ci])
        continue
    if K[l0] in G.get('sink',{}):# this lid lies a little under the skin of its own part, so it never comes through a rim that bends
        sd=G['sink'][K[l0]];nn=np.array([Np[nodeP[q]] for q in Lp]);nn=sum(np.roll(nn,j9,0) for j9 in range(-3,4));nn/=np.maximum(np.linalg.norm(nn,axis=1,keepdims=True),1e-9);uc=ctr/[Sz,Ht]/[1,ky];pn_=nn.mean(0)
        i2=[add(pp[i]*.93+c*.07-nn[i]*sd,uvc(i)*.9+uc*.1,nv,D[Lp[i]]) for i in range(m_)];np_[ci]=np.array(np_[ci])-pn_*sd
        for i in range(m_):j3=(i+1)%m_;ex+=[[ids[i],ids[j3],i2[j3]],[ids[i],i2[j3],i2[i]]]
        ids=i2
    for i in range(m_):ex.append([ids[i],ids[(i+1)%m_],ci])
if 'turn' in G:
    F2=F2[~gone];pr=np.array(q_['prof']);xb0=q_['cut']+q_['lap'];NA_=40;rowi=[];al=np.r_[0,np.cumsum(np.linalg.norm(np.diff(pr,axis=0),axis=1))];al/=al[-1];wp=np.eye(nj)[I('Pot')];o_=np.array([q_['cx'],.5,q_['cz']]);dp=np.gradient(pr,axis=0);nn2=np.c_[-dp[:,1]*0+dp[:,0]*-1,dp[:,1]]# outline as (h, r), from the bottom up
    # the old half is never perfectly round: at the join the turned part has exactly its width, further back its own
    kv=np.unique(cn[(fl==kk('pot'))&~gone]);v3=X[kv]-[q_['cx'],.5,q_['cz']];w4,h4=v3@xb,v3@ub;r4=np.linalg.norm(v3-h4[:,None]*ub,axis=1);e4=r4-np.interp(h4,pr[:,0],pr[:,1]);ok=(w4<q_['cut']+.022)&(abs(v3[:,2])>.03)&(abs(e4)<.009)&(h4>pr[4,0])&(h4<pr[-3,0]);dl4=np.array([np.average(e4[ok],weights=np.exp(-((h4[ok]-a)/.005)**2/2)+1e-9) if (abs(h4[ok]-a)<.01).sum()>3 else 0. for a in pr[:,0]]);dl4*=S(pr[:,1],.02,.04);print('turned part made to fit',np.abs(dl4).max().round(4))
    for i,(h_,r_) in enumerate(pr):
        a_=np.arccos(np.clip(xb0/max(r_,1e-4),-1,1)) if r_>abs(xb0) else (0. if xb0>0 else np.pi);n2=un(np.array([dp[i,0],-dp[i,1]]))# (out, up)
        row=[]
        for j in range(NA_+1):ph=a_+(2*np.pi-2*a_)*j/NA_;d_=np.cos(ph)*xb+np.sin(ph)*np.array([0,0,1.]);row.append(add(o_+h_*ub+d_*max(r_+(dl4[i]*(1-.75*np.sin(np.pi*j/NA_)) if r_>.02 else 0)-q_['under']*np.clip(1-abs(np.cos(ph)*r_-xb0)/.02,0,1),0),np.array([nbig*BT+4+(BT-8)*j/NA_,Sz+rows*TP+4+(BT-8)*al[i]])/[Sz,Ht]/[1,ky],un(d_*n2[0]+ub*n2[1]),wp))
        rowi.append(row)
    for i in range(len(pr)-1):
        for j in range(NA_):A1,B1,C1,D1=rowi[i][j],rowi[i][j+1],rowi[i+1][j+1],rowi[i+1][j];ex+=[[A1,C1,B1],[A1,D1,C1]]
    if q_.get('disc'):# the underside, whole
        ce=add(o_+(pr[0,0]-.0004)*ub,np.array([(nbig)*BT+BT/2,Sz+rows*TP+5])/[Sz,Ht]/[1,ky],-ub,wp);ri=[];rb_=pr[2,1]
        for j in range(NA_):ph=2*np.pi*j/NA_;ri.append(add(o_+(pr[0,0]-.0004)*ub+(np.cos(ph)*xb+np.sin(ph)*np.array([0,0,1.]))*rb_,np.array([nbig*BT+4+(BT-8)*j/NA_,Sz+rows*TP+5])/[Sz,Ht]/[1,ky],-ub,wp))
        dsc=[[ce,ri[j],ri[(j+1)%NA_]] for j in range(NA_)];p3=[np_[v] for v in dsc[0]];s3=np.cross(p3[1]-p3[0],p3[2]-p3[0])@ub;dsc=dsc if s3<0 else [[a,c,b] for a,b,c in dsc];
        rr_=[[],[]]# and a low rim up to the old edge
        for i,(h_,r_) in enumerate(((pr[0,0]-.0004,rb_),(pr[0,0]+.010,np.interp(pr[0,0]+.010,pr[2:,0],pr[2:,1])-.0007))):
            for j in range(NA_):ph=2*np.pi*j/NA_;d_=np.cos(ph)*xb+np.sin(ph)*np.array([0,0,1.]);rr_[i].append(add(o_+h_*ub+d_*r_,np.array([nbig*BT+4+(BT-8)*j/NA_,Sz+rows*TP+4+(BT-8)*np.interp(pr[0,0]+.009,pr[2:,0],al[2:])])/[Sz,Ht]/[1,ky],d_,wp))
        for j in range(NA_):k_=(j+1)%NA_;A1,B1,C1,D1=rr_[0][j],rr_[0][k_],rr_[1][k_],rr_[1][j];q3=[np_[v] for v in(A1,C1,B1)];o3=np.cross(q3[1]-q3[0],q3[2]-q3[0])@(q3[0]-o_-(q3[0]-o_)@ub*ub);dsc+=[[A1,C1,B1],[A1,D1,C1]] if o3>0 else [[A1,B1,C1],[A1,C1,D1]]
        ex=dsc+ex
    q1_=np.array([np_[v] for v in ex[len(ex)-NA_*len(pr)]]);print('pot winding',np.sign(np.cross(q1_[1]-q1_[0],q1_[2]-q1_[0])@(q1_[0]-o_)))
    gv=(np.arange(BT)-4)/(BT-8);hv=np.interp(gv,al,pr[:,0]);im=q_['colh'](hv)[:,None]*np.ones((1,BT,1));strip[rows*TP:,nbig*BT:(nbig+1)*BT]=np.clip(im,0,255);nbig+=1
T2=np.vstack([T,strip])
if 'extra' in globals():extra()
if 'rod' in G:# the handle goes on inside the fists, so a hand can slide along it
    t0,t1,rr=G['rod'];a_,b_=np.array(G['butt'],float),np.array(G['tip'],float);d_=b_-a_;u_=un(np.cross(d_,[0,1,0]));v_=un(np.cross(d_,u_));tq=(P-a_)@d_/(d_@d_);rq=np.linalg.norm(P-a_-tq[:,None]*d_,axis=1);cand=np.where((lab==kk('weapon'))&(rq<rr*1.6)&(G['rodcand'](tq) if 'rodcand' in G else True))[0];uvp=np.zeros((n,2));uvp[wid]=U;wr_=np.zeros(nj);wr_[I('R_Hand')]=1;M1=16;NL=14;sh_c=lambda t:0
    # it lies on the true middle line of the handle and well inside it, or it shows as a second pole; and it takes one single wood colour, because points from far places in the picture would smear stripes over it
    if 'shaft' in G:
        A0,B0=(np.array(q,float) for q in G['shaft'][:2]);cu,cv_=G['shaft'][2:4];D0=B0-A0;us_=un(np.array([1,0,0])-D0*D0[0]/(D0@D0));vs_=np.cross(un(D0),us_);rr=min(rr,G['shaft'][4]*.86)
        def sh_c(t):
            p=a_+d_*t;w_=(p-A0)@D0/(D0@D0);return A0+D0*w_+(cu[0]+cu[1]*w_)*us_+(cv_[0]+cv_[1]*w_)*vs_-p
    elif 'rodc' in G:
        us_=un(np.array([1,0,0])-d_*d_[0]/(d_@d_));vs_=np.cross(un(d_),us_);sh_c=lambda t:G['rodc'][0]*us_+G['rodc'][1]*vs_
    md=np.percentile(Cp[cand],G.get('rodpc',50),0);one=cand[np.argmin(np.abs(Cp[cand]-md).sum(1))]
    if G.get('rodpaint'):# the pole wears the wood's own colours, place by place, on a strip of its own; stains on the wood get the same colours
        W_=512;pw=P[cand]-a_;tw=pw@d_/(d_@d_);aw=np.arctan2(pw@v_,pw@u_);cw=Cp[cand];hi_=np.percentile(cw,G.get('rodpc',60),0);print('wood colour',hi_.round());ok=(np.abs(cw-hi_).sum(1)<G['rodpaint'])&(tw>t0+.06)&(tw<.9);tw,aw,cw=tw[ok],aw[ok],cw[ok]
        def woodc(t,an):
            t,an=np.ravel(t),np.ravel(an);out=np.zeros((len(t),3))
            for s0 in range(0,len(t),4096):
                e_=(t[s0:s0+4096,None]-tw)**2;e_-=e_.min(1,keepdims=True);w_=np.exp(-e_/.03**2)*np.exp((np.cos(an[s0:s0+4096,None]-aw)-1)*2);out[s0:s0+4096]=w_@cw/w_.sum(1)[:,None]
            return out
        gx,gy=np.meshgrid(np.linspace(0,1,W_),np.linspace(0,1,TP));pc=woodc(t0+(t1-t0)*gx,gy*2*np.pi).reshape(TP,W_,3);T2[Sz+rows*TP-TP:Sz+rows*TP]=np.clip(cv2.resize(pc.astype(np.float32),(Sz,TP)),0,255);rr=G['shaft'][4]*G.get('rodk',.96)
        tf=(P-a_)@d_/(d_@d_);nf=0
        rl_=np.linalg.norm(P-a_-tf[:,None]*d_,axis=1)
        for q in np.where((fl==kk('weapon'))&(tf[f]>G.get('rodfrom',t0+.06)).all(1)&(tf[f]<G.get('rodto',.9)).all(1)&~((Cp[f,0]-Cp[f,1]>60)&(np.abs(tf[f]-.42)>.22)).any(1)&((tf[f]<.62)|(rl_[f]<G['shaft'][4]*1.3)).all(1))[0]:
            uv_=U[F[q]]*Sz;x0,y0=np.floor(uv_.min(0)-1).astype(int).clip(0,Sz-1);x1,y1=np.ceil(uv_.max(0)+2).astype(int).clip(1,Sz);mk=np.zeros((y1-y0,x1-x0),np.uint8);cv2.fillConvexPoly(mk,np.round(uv_-[x0,y0]).astype(np.int32),1);mk=mk>0
            c_=P[f[q]].mean(0)-a_;w1=woodc(tf[f[q]].mean(),np.arctan2(c_@v_,c_@u_))[0];r_=T2[y0:y1,x0:x1].astype(float);bad=np.abs(r_-w1).sum(-1);h_=np.clip((bad-40)/40,0,1)*mk;T2[y0:y1,x0:x1]=r_*(1-h_[...,None])+w1*h_[...,None];nf+=(h_>.5).sum()
        print('stains painted over',nf)
        if 'knuckles' in globals():knuckles()
    ids=np.zeros((NL+1,M1),int)
    for i_ in range(NL+1):
        t_=t0+(t1-t0)*i_/NL
        for j_ in range(M1):
            an=j_/M1*2*np.pi;q_=np.cos(an)*u_+np.sin(an)*v_;p_=a_+d_*t_+q_*(rr if t_<G.get('rodto',9) else min(rr,G['rod'][2]*.86))+sh_c(t_);best=one if 'rodin' not in G or not G['rodin'](p_) else np.argmin(np.abs(Cp-G['rodincol']).sum(1)+1e3*~np.isin(lab,[kk('handR'),kk('handL')]));ids[i_,j_]=add(p_,uvp[best] if not G.get('rodpaint') else np.array([.002+.996*i_/NL,(Sz+rows*TP-TP+2+(TP-5)*(j_/M1))/Ht/ky]),q_,wr_)
    for i_ in range(NL):
        for j_ in range(M1):A1,B1,C1,D1=ids[i_,j_],ids[i_+1,j_],ids[i_+1,(j_+1)%M1],ids[i_,(j_+1)%M1];ex+=[[A1,C1,B1],[A1,D1,C1]]
if 'axle' in G:# a short peg from the end of the handle to the back of the hub, so the wheel visibly sits on something
    a_,b_,rr,cl_=G['axle'];a_,b_=np.array(a_,float),np.array(b_,float);d_=un(b_-a_);u_=un(np.cross(d_,[0,1,0]));v_=np.cross(d_,u_);uvp=np.zeros((n,2));uvp[wid]=U;cand=np.where(lab==kk('wheel'))[0];one=cand[np.argmin(np.abs(Cp[cand]-cl_).sum(1))];wr_=np.zeros(nj);wr_[I('R_Hand')]=1;M1=14;rg_=[[add(p_+(np.cos(q_)*u_+np.sin(q_)*v_)*r1,uvp[one],np.cos(q_)*u_+np.sin(q_)*v_,wr_) for q_ in np.arange(M1)/M1*2*np.pi] for p_,r1 in((a_,rr),(b_,rr))];e0=add(a_,uvp[one],-d_,wr_);c0=[add(np_[q],uvp[one],-d_,wr_) for q in rg_[0]]
    for j_ in range(M1):k_=(j_+1)%M1;ex+=[[rg_[0][j_],rg_[1][k_],rg_[1][j_]],[rg_[0][j_],rg_[0][k_],rg_[1][k_]],[e0,c0[k_],c0[j_]]]
# core: one plain body (middle, radius, parts to take the dark color from), or a list of them
for c_,r_c,src,*bx in([G['core']] if len(G.get('core',[]))==3 and not isinstance(G['core'],list) else G.get('core',[])):# his back was never modelled where the shell covers it: a plain body in there, so no daylight shows between belly and shell when he bends
    c_,r_c=np.array(c_,float),np.array(r_c,float);cand=np.where(np.isin(lab,[kk(q) for q in src]))[0];l3=Cp[cand];ok=(l3[:,0]<l3[:,1]+4)|bool(bx);cand,l3=cand[ok],l3[ok];md=np.percentile(l3,bx[0][1] if bx else 18,0);one=cand[np.argmin(np.abs(l3-md).sum(1))];uvp=np.zeros((n,2));uvp[wid]=U;R1,R2=14,28;gr=[]
    t3=P0[F];e1,e2=t3[:,1]-t3[:,0],t3[:,2]-t3[:,0];s3=c_-t3[:,0];q3_=np.cross(s3,e1);tn=np.einsum('ij,ij->i',e2,q3_)
    def under(d3,far):# how far the real skin is in this direction; the plain body stays just under it, so it never shows through
        h3=np.cross(d3,e2);a_3=np.einsum('ij,ij->i',e1,h3);a_3=np.where(abs(a_3)<1e-12,1e-12,a_3);u3=np.einsum('ij,ij->i',s3,h3)/a_3;v3=q3_@d3/a_3;t_3=tn/a_3;ok3=(u3>-.01)&(v3>-.01)&(u3+v3<1.01)&(t_3>.02);return far if bx and len(bx[0])>2 else (min(far,max(.03,t_3[ok3].min()-.014)) if ok3.any() else far)# a third entry: as big as asked
    rd=np.zeros((R1+1,R2));dr3=np.zeros((R1+1,R2,3))
    for a3 in range(R1+1):
        for b3 in range(R2):th,ph=np.pi*a3/R1,2*np.pi*b3/R2;d3=np.array([np.sin(th)*np.cos(ph),np.cos(th),np.sin(th)*np.sin(ph)])*r_c;l3_=np.linalg.norm(d3);dr3[a3,b3]=d3/l3_;rd[a3,b3]=under(d3/l3_,l3_)
    rd=np.minimum(rd,np.minimum(np.roll(rd,1,1),np.roll(rd,-1,1))+.02)# no spikes
    for a3 in range(R1+1):
        row=[]
        for b3 in range(R2):
            th,ph=np.pi*a3/R1,2*np.pi*b3/R2;d3=np.array([np.sin(th)*np.cos(ph),np.cos(th),np.sin(th)*np.sin(ph)]);p3=c_+rd[a3,b3]*dr3[a3,b3];h2=S(np.array(p3[1]),*G['spine']);k1=h2*(1-h2)*1.2;w3=np.zeros(nj);w3[I('Hip')]=(1-h2)*(1-k1);w3[I('Spine01')]=k1;w3[I('Spine02')]=h2*(1-k1)
            if bx:w3[:]=0;w3[I(bx[0][0])]=1# a plain body that follows one bone (inner head, inner neck)
            row.append(add(p3,uvp[one],un(d3/r_c),w3))
        gr.append(row)
    for a3 in range(R1):
        for b3 in range(R2):A1,B1,C1,D1=gr[a3][b3],gr[a3][(b3+1)%R2],gr[a3+1][(b3+1)%R2],gr[a3+1][b3];ex+=[[A1,B1,C1],[A1,C1,D1]]
if 'limb' in G:limb_add(ex)
if 'capecut' in G:cape_lining(ex)
if 'wrap' in G:wrap_add(strip,rows*TP,ex);gone|=wrap_drop();print('ragged faces gone',gone.sum());G['drop']=1
if 'drop' in G:F2=F2[~gone]
F3=np.vstack([F2,np.array(ex,int)]) if ex else F2;V=np.array(vw)
if 'crumbs' in G:# tiny loose bits that hang in the air: they go (at most so many faces, no larger than this)
    from scipy.sparse import coo_matrix;from scipy.sparse.csgraph import connected_components
    q9=np.array(np_);_,w_=np.unique((q9*2e4).round().astype(int),axis=0,return_inverse=True);w_=w_.ravel();e9=np.vstack([w_[F3][:,[0,1]],w_[F3][:,[1,2]]]);c9=connected_components(coo_matrix((np.ones(len(e9)),e9.T),shape=(w_.max()+1,)*2),False)[1][w_[F3[:,0]]];m9=np.bincount(c9)[c9];cand=np.unique(c9[m9<=G['crumbs'][0]]);bad=np.isin(c9,[c for c in cand if np.ptp(q9[F3[c9==c]].reshape(-1,3),0).max()<G['crumbs'][1]]);F3=F3[~bad];print('crumbs dropped',bad.sum())
if 'sliver' in G:# thin faces that tie the chin to a shoulder plate (they only touched in the model) would be pulled out into blades: they go
    hw=V[:,I('Head')][F3];zz=abs(np.array(np_)[F3][...,2]).max(1);bad=(hw.max(1)-hw.min(1)>G['sliver'][0])&(zz>G['sliver'][1]);F3=F3[~bad];print('slivers cut',bad.sum())
print('points',len(np_),'faces',len(F3))
o4=np.argsort(-V,1)[:,:4];w4=np.take_along_axis(V,o4,1);w4/=w4.sum(1,keepdims=True);o4[w4<1e-4]=0
o4.astype(np.uint16).tofile(o+'.j');w4.astype(np.float32).tofile(o+'.w');json.dump(dict(joints=JN),open(o+'.json','w'))
(np.array(nu)*[1,ky]).astype(np.float32).tofile(o+'.uv');np.array(nr,np.float32).tofile(o+'.nrm');F3.astype(np.uint32).tofile(o+'.idx');np.array(np_,np.float32).tofile(o+'.pos')
json.dump({k:list(G[k]) for k in('butt','tip','grip','lgrip')}|dict(ldir=G['ldir'],headr=G.get('headr',0),headl=G.get('headl',0),hd=G.get('hd'),body=G.get('body',[.13,.16,.14]),fr=G.get('fr',0),back=G.get('back',0),ball=G.get('ball',0),den=G.get('den'),lpeg=G.get('lpeg'),wpts=G.get('wpts'),tailtip=G.get('tailtip')),open(f'/tmp/c/{n_}/bow.json','w'))
cv2.imwrite(o+'.jpg',T2[...,::-1],[cv2.IMWRITE_JPEG_QUALITY,94]);np.savez(f'/tmp/c/{n_}/parts.npz',pl=np.array([K[nodeL[q[1]]] for q in key]))
