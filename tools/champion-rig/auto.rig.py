# Skeleton, weights and weapon of any of the new champions, from cfg.py and the joints that auto.seg.py found; runs inside chrig.py
sys.path[:0]=['/tmp/chm','/mnt/project-files/next-champion/many/weapons'];from cfg import C as _C,W as _W;import re
c0_=_C[n_];ST=int(n_[-1]);HERO=n_[:-1];Jt={k:np.array(v,float) for k,v in json.load(open(f'/tmp/c/{n_}/jt.json')).items()};Jt.update({k:np.array(v,float) for k,v in c0_.get('rj',{}).items()})
BELT=c0_['belt'];HEM=c0_['hem'] or BELT[0]-.05;nk_=c0_['nk'][0] if isinstance(c0_['nk'],tuple) else c0_['nk'];ns_=c0_['nk'][1] if isinstance(c0_['nk'],tuple) else 0.;b1_=BELT[1];hipy=min(Jt['th'][1]+.045,BELT[0]);top_=nk_-.05
for _x9,_t9 in c0_.get('relab',[]):# (where, which part it really is): pieces that the first cut gave to the wrong part. is_('padL padR'), x y z az, R G B
    _R,_G,_B=Cp.T;_e9=np.vstack([f[:,[0,1]],f[:,[1,2]],f[:,[2,0]]]);_A9=coo_matrix((np.ones(len(_e9)*2),(np.r_[_e9[:,0],_e9[:,1]],np.r_[_e9[:,1],_e9[:,0]])),shape=(n,n)).tocsr()
    _m=eval(_x9,dict(np=np,x=P[:,0],y=P[:,1],z=P[:,2],az=abs(P[:,2]),R=_R,G=_G,B=_B,is_=lambda q:np.isin(lab,[kk(k) for k in q.split() if k in K]),by=lambda q:_A9@np.isin(lab,[kk(k) for k in q.split() if k in K]).astype(float)>0))
    if _t9[-1]=='*':# the side it lies on
        lab[_m&(P[:,2]>0)]=kk(_t9[:-1]+'R');lab[_m&(P[:,2]<0)]=kk(_t9[:-1]+'L')
    else:lab[_m]=kk(_t9)
    print('given to',_t9,_m.sum())
if 'cuffto' in c0_:# the cuff begins only here on the forearm (0 elbow, 1 wrist); what was called cuff before it is sleeve
    for _s,_g in(('L',-1),('R',1)):
        _e,_w=[Jt[k]*[1,1,_g] for k in('el','wr')];_t=(P-_e)@(_w-_e)/((_w-_e)@(_w-_e));_m=(lab==kk('cuff'+_s))&(_t<c0_['cuffto']);lab[_m]=kk('arm'+_s);print('sleeve again',_s,_m.sum())
if 'padadd' in c0_:# a rim of the plate that was called sleeve
    _R,_G,_B=Cp.T;_px,_py,_pz=P.T
    for _s,_g in(('L',-1),('R',1)):
        _d=KT(P[lab==kk('pad'+_s)]).query(P)[0];_m=(lab==kk('arm'+_s))&(_d<.03)&eval(c0_['padadd']);_e=np.vstack([f[:,[0,1]],f[:,[1,2]],f[:,[2,0]]]);_A=coo_matrix((np.ones(len(_e)*2),(np.r_[_e[:,0],_e[:,1]],np.r_[_e[:,1],_e[:,0]])),shape=(n,n)).tocsr();lab[_m]=kk('pad'+_s)
        for _ in range(3):_a=(lab==kk('arm'+_s));_q=(_A@(lab==kk('pad'+_s)).astype(float))/np.maximum(np.asarray(_A.sum(1)).ravel(),1);lab[_a&(_q>.55)]=kk('pad'+_s)
        print('rim again',_s,_m.sum())
if 'padcol' in c0_:# only what has the plate's own color belongs to it; the rest is cloth
    _R,_G,_B=Cp.T;_px,_py,_pz=P.T
    for _s in 'LR':
        _m=(lab==kk('pad'+_s))&~eval(c0_['padcol'])
        for _ in range(3):# only whole patches, no freckles
            _e=np.vstack([f[:,[0,1]],f[:,[1,2]],f[:,[2,0]]]);_A=coo_matrix((np.ones(len(_e)*2),(np.r_[_e[:,0],_e[:,1]],np.r_[_e[:,1],_e[:,0]])),shape=(n,n)).tocsr();_q=(_A@_m.astype(float))/np.maximum(np.asarray(_A.sum(1)).ravel(),1);_m=(lab==kk('pad'+_s))&(_q>.5)
        lab[_m]=kk('torso')
        from scipy.sparse.csgraph import connected_components as _cc
        _pd=lab==kk('pad'+_s);_k=(_pd[_e]).all(1);_nc,_c=_cc(coo_matrix((np.ones(_k.sum()),(_e[_k,0],_e[_k,1])),shape=(n,n)),False);_z=np.bincount(_c[_pd]);_sm=_pd&(_c!=_z.argmax());lab[_sm]=kk('torso');print('cloth again',_s,_m.sum(),'loose',_sm.sum())
R3=lambda v:tuple(np.array(v,float));sR,eR,wR,FI=[Jt[k] for k in('sh','el','wr','fi')];fa_=un(wR-eR)
FD=c0_.get('fd');FDn=un(np.array(FD,float)) if FD else un(np.array([1,0,0])-fa_*fa_[0]);FI=FI+np.array(c0_.get('fo',(0,0,0)),float)
HX=c0_.get('hx',-.005);nkj=(nk_-.050,nk_-.015,nk_+.020);sp_=(b1_-.0,b1_+(top_-b1_)*.42,b1_+(top_-b1_)*.80);clv=(sR[0]-.012,min(sR[1]+.012,nk_-.06),.055)
J_=dict(BoneRoot=(None,(0,hipy,0)),Hip=('BoneRoot',(0,hipy,0)),Waist=('Hip',(0,sp_[0],0)),Spine01=('Waist',(0,sp_[1],0)),Spine02=('Spine01',(0,sp_[2],0)),NeckTwist01=('Spine02',(HX*.5,nkj[0],0)),NeckTwist02=('NeckTwist01',(HX,nkj[1],0)),Head=('NeckTwist02',(HX,nkj[2],0)))
def pct(part,ax,q,f=None):
    m=lab==kk(part)
    if f is not None:m&=f
    return np.percentile(P[m][:,ax],q)
bk_=pct('skirt',0,3,abs(P[:,2])<.08) if 'skirt' in K else pct('torso',0,3);fr_=pct('skirt',0,97,abs(P[:,2])<.08) if 'skirt' in K else pct('torso',0,97)
J_['Tail']=('Hip',(bk_+.015,BELT[0]-.012,0))# the back of the coat
J_['Flap']=('Hip',(fr_-.015,BELT[0]-.020,0))
if 'tail' in K:# a chain along the middle of the tail, from the root to the tip
    m9=lab==kk('tail');q9=P[m9];root=q9[np.argsort(q9[:,0]*-1+(.55-q9[:,1])*1.0+abs(q9[:,2])*.4)[:200]].mean(0);import heapq
    from scipy.sparse.csgraph import dijkstra as _dj
    ig=np.where(m9)[0];mp=np.full(n,-1);mp[ig]=np.arange(len(ig));ed=np.vstack([f[:,[0,1]],f[:,[1,2]],f[:,[2,0]]]);ed=ed[(mp[ed]>=0).all(1)];ln=np.linalg.norm(P[ed[:,0]]-P[ed[:,1]],axis=1)+1e-7;g9=coo_matrix((ln,(mp[ed[:,0]],mp[ed[:,1]])),shape=(len(ig),)*2);s9=np.argsort(np.linalg.norm(q9-root,axis=1))[:60];dT=_dj(g9,directed=False,indices=s9,min_only=True);dT=np.where(np.isfinite(dT),dT,np.nan);L9=np.nanpercentile(dT,99);NT=c0_.get('nt',4);tk=[root]
    for i in range(1,NT+1):tk.append(np.nanmean(np.where((abs(dT-L9*i/NT)<L9*.05)[:,None],q9,np.nan),0))
    for i in range(NT):J_['Tl%d'%(i+1)]=('Hip' if i==0 else 'Tl%d'%i,tuple(tk[i]))
    TLd=np.full(n,0.);TLd[ig]=np.where(np.isfinite(dT),dT,0)/L9;TKT=tk;G9T=tuple(map(float,tk[-1]));print('tail length',L9.round(3),[t.round(2).tolist() for t in tk])
if 'cape' in K:
    m9=lab==kk('cape');yt,yb=np.percentile(P[m9][:,1],[99,1]);CY=[yt-.01,yt-(yt-yb)*.36,yt-(yt-yb)*.68]
    for i,y9 in enumerate(CY):q=P[m9&(abs(P[:,1]-y9)<.02)&(abs(P[:,2])<.09)];J_['Cape%d'%(i+1)]=(c0_.get('capeP','Spine02') if i==0 else 'Cape%d'%i,(np.median(q[:,0]) if len(q) else -.1,y9,0))
wc=_W[HERO];SM=wc.get('sm',.34);sc_=wc['s'][ST-1] if isinstance(wc['s'],tuple) else wc['s'];GR_,GL_=wc['g'][ST-1] if isinstance(wc['g'],list) else wc['g']
J_['Saw']=('BoneRoot',tuple(FI+FDn*(SM-GR_)))
_wm=__import__(wc.get('mod','weapons')).make(wc['w'],ST);_tg=_wm[5] if len(_wm)>5 else None;_ro=np.radians(wc.get('ro',0));_Rm=np.array([[np.cos(_ro),0,np.sin(_ro)],[0,1,0],[-np.sin(_ro),0,np.cos(_ro)]]);PARTS=[]
if wc.get('two'):J_['SawL']=('BoneRoot',tuple((FI+FDn*(SM-GR_))*[1,1,-1]))
if _tg is not None:# every moving part gets a bone of its own, child of the weapon; it turns about its middle, or about wc['pv']
    _o=FI+FDn*(SM-GR_)-np.array([0,SM,0]);PARTS=[str(t) for t in dict.fromkeys(_tg.tolist()) if t!='main']
    for t in PARTS:
        q=_wm[0][_tg==t]*sc_+np.array(wc.get('off',(0,0,0)));c=(q.min(0)+q.max(0))/2
        if t[:4]=='half':c=np.array([0,wc['pv']*sc_,0.])
        if t=='pouch':v=_wm[0][(_tg==t)&(_wm[6]>.999)]*sc_+np.array(wc.get('off',(0,0,0)));c=(v.min(0)+v.max(0))/2
        J_['P_'+t]=('Saw',tuple(_o+_Rm@c))
LEG=dict(th=Jt['th'],kn=Jt['kn'],an=Jt['an'])
toe=max(P[(lab==kk('legR'))&(P[:,1]<.05)][:,0]);
G=dict(zc=0.,J=J_,J2={},S=dict(Clavicle=('Spine02',clv),Upperarm=('Clavicle',tuple(sR)),Forearm=('Upperarm',None),Hand=('Forearm',None),Thigh=('Hip',tuple(LEG['th'])),Calf=('Thigh',tuple(LEG['kn'])),Foot=('Calf',tuple(LEG['an'])),ToeBase=('Foot',(LEG['an'][0]+.55*(toe-LEG['an'][0]),.024,LEG['an'][2]+.012))),
 elbow=dict(R=tuple(eR),L=tuple(eR*[1,1,-1])),wrist=dict(R=tuple(wR),L=tuple(wR*[1,1,-1])),butt=tuple(FI-FDn*GR_),tip=tuple(FI+FDn*(1-GR_)),grip=tuple(FI),lgrip=tuple(FI*[1,1,-1]),ldir=tuple(FDn*[1,1,-1]),neck=(nk_-.045,nk_+.02),spine=(b1_-.01,top_-.03),wrb=(-.012,.022),shb=c0_.get('shb',(-.050,.050)),kb=(-.030,.030),capy=.014,
 body=[.135,.15,.140,-.01,0],fr=.05,hd=[.17,.15,.16,.12],ball=float(toe-LEG['an'][0])*.62,rim={},rimy=.0,near=[(a+s,b+s,r) for s in 'LR' for a,b,r in(('arm','cuff',.016),('hand','cuff',.008),('arm','pad',.02)) if b+s in K])
JOIN='armL-torso armR-torso armL-cuffL armR-cuffR cuffL-handL cuffR-handR armL-handL armR-handR skirt-torso flap-torso flap-skirt legL-skirt legR-skirt legL-flap legR-flap legL-legR legL-torso legR-torso head-torso '+c0_.get('join','');JOIN=' '.join(q for q in JOIN.split() if all(p in K for p in q.split('-')))
if c0_.get('droparm'):G['drop']=lambda c,l:np.isin(l,[kk('armL'),kk('armR')])# the arm is built anew (sleeve)
PADRIG=c0_.get('padrig')
if PADRIG and c0_.get('nonear'):G['near']=[q for q in G['near'] if q[1][:3]!='pad']
open(f'/tmp/c/{n_}/rf.flag','w').write('padrig' if PADRIG else '');json.dump(PADRIG if isinstance(PADRIG,dict) else {},open(f'/tmp/c/{n_}/padk.json','w'))
HARD=' '.join(k for k in('cuffL','cuffR','padL','padR') if k in K and (PADRIG or k[0]=='c')) or ' '.join(k for k in('cuffL','cuffR') if k in K);OWN=' '.join(k for k in('head','armL','armR','padL','padR','tail','cape') if k in K)
if c0_.get('skin'):G['skin']=c0_['skin'];OWN=' '.join(k for k in OWN.split() if k not in('head','armL','armR'))
MED={k:np.median(Cp[lab==kk(k)],0) for k in K if (lab==kk(k)).any()}
UC=c0_.get('uc')
def capcol(pq,part,im):
    n9=np.sin(pq[...,1:2]*160+3*np.sin(pq[...,2:3]*50))
    if part[:4]=='cuff' and c0_.get('cufflid'):return np.ones_like(im)*np.array(c0_['cufflid'])*(.95+.05*n9)
    if part[:3]=='pad' and c0_.get('padlid'):return np.ones_like(im)*np.array(c0_['padlid'])*(.95+.05*n9)# the inside of the plate
    if UC and (part[:3] in('pad','arm') or part=='torso'):return np.ones_like(im)*np.array(UC)*(.92+.05*np.sin(pq[...,1:2]*160+3*np.sin(pq[...,2:3]*50)))
    if part[:3]=='pad' or part in('torso','cape','tail') or part[:3]=='arm' and part[:3]+'L' in MED and 'padL' in K:return np.ones_like(im)*MED[part]*(.80+.05*n9)
    return im
G['capcol']=capcol;G['sink']={k:v for k,v in dict(padL=.008,padR=.008,torso=.004,tail=.004,cape=.003).items() if k in K}
G['tailtip']=G9T if 'tail' in K else None
for k_ in c0_.get('G',{}):G[k_]=c0_['G'][k_]
rimy_=lambda x:nk_+ns_*np.clip(x,-.12,.14)
def weights():
    a,b=BELT[0]-.012,HEM
    for s in 'LR':
        if 'skirt' in K:m=L('leg'+s);u9=S(y,HEM-.02,HEM+.03);X[m]-=(Np[nodeP]*(.014*u9)[:,None])[m]
    if 'skirt' in K:
        ln_=max(a-b,.06);fr=S(x,.0,.05);k=(.74+.16*fr)*S(-y,-a+.035-.02*fr,-b-.06*fr) if ln_>.1 else .55*S(-y,-a+.02,-b);sR_=S(z,-.05,.05);tb=S(-x,.02,.10)*S(-y,-a+.01,-a+.10)
        put(L('skirt'),Hip=(1-k)*(1-tb),Tail=tb*(1-.45*k),L_Thigh=(k*(1-tb)+.45*k*tb)*(1-sR_),R_Thigh=(k*(1-tb)+.45*k*tb)*sR_)
    if 'flap' in K:h=S(-y,-a+.006,-a+.05);put(L('flap'),Hip=1-h,Flap=h)
    for s in 'LR':
        if 'pad'+s in K:a_,b_,c_=c0_.get('padw',(.10,.35,.55));put(L('pad'+s),**({s+'_Clavicle':1.} if PADRIG else {'Spine02':a_,s+'_Clavicle':b_,s+'_Upperarm':c_}))
    if 'tail' in K:
        m=L('tail');t=TLd[nodeP]*NT;w=np.zeros((nn,NT));
        for i in range(NT):w[:,i]=S(t,i-.35,i+.35)*(1-(S(t,i+.65,i+1.35) if i<NT-1 else 0))
        r0=1-S(t,-.0,.45);w[:,0]=np.maximum(w[:,0],1e-6);w/=w.sum(1,keepdims=True);put(m,Hip=r0,**{'Tl%d'%(i+1):w[:,i]*(1-r0) for i in range(NT)})
    if 'cape' in K:
        m=L('cape');e=.05;h1=S(-y,-CY[0]-.0,-CY[0]+.06);h2=S(-y,-CY[1]-e,-CY[1]+e);h3=S(-y,-CY[2]-e,-CY[2]+e);put(m,**{c0_.get('capeP','Spine02'):1-h1},Cape1=h1*(1-h2),Cape2=h1*h2*(1-h3),Cape3=h1*h2*h3)
    m=L('head');D[m]=0;dy=y-rimy_(x);h=S(dy,-.045,.012);h=np.where((x>c0_['fx']-.02)&(dy>-.04),1,h);put(m,Spine02=1-h,Head=h);G['hardhead']=m&(h>.995)
def sleeve(r0,r1,col,to=.30):# an upper arm of plain cloth inside the plates, from the shoulder over the elbow into the forearm
    global T2,ky
    y0=T2.shape[0];T2=np.vstack([T2,np.zeros((16,T2.shape[1],3),T2.dtype)]);T2[y0:]=np.clip(np.array(col),0,255)
    for s in 'LR':
        A_,E_,H_=jp(s+'_Upperarm'),jp(s+'_Forearm'),jp(s+'_Hand');d1,d2=un(E_-A_),un(H_-E_);l1,l2=np.linalg.norm(E_-A_),np.linalg.norm(H_-E_)*to;e3=un(np.cross(d1,[0,0,1.] if abs(d1[2])<.9 else [1.,0,0]));rows=[];NA_=20
        st=[(A_-d1*r0*np.cos(a),r0*np.sin(a),d1,-(a<1.4)*1.) for a in(.15,.5,.9,1.25)]+[(A_+d1*l1*t,r0+(r1-r0)*t,d1,0) for t in np.linspace(0,.82,7)]+[(E_+un(d1+d2)*0+(-d1*.12*l1*(1-t)+d2*.12*l1*t),r1*1.0,un(d1*(1-t)+d2*t),0) for t in(0,.25,.5,.75,1)]+[(E_+d2*l2*t,r1*(1-.10*t),d2,0) for t in(.5,1)]
        for p,r,d,_ in st:
            u=un(e3-d*(e3@d));v=np.cross(d,u);b=S(np.array((p-E_)@un(d1+d2)),-.040,.035);a=S(np.array((p-A_)@d1),-.045,.02)
            w=np.zeros(nj);w[I('Spine02')]=(1-a)*(1-b);w[I(s+'_Upperarm')]=a*(1-b);w[I(s+'_Forearm')]=b;row=[]
            for i in range(NA_):q=2*np.pi*i/NA_;o9=np.cos(q)*u+np.sin(q)*v;row.append(add(p+o9*r,np.array([20+i*8,y0+8.])/Sz,un(o9-d1*max(0,(A_-p)@d1)/r0),w))
            rows.append(row)
        if c0_.get('cuffloft'):# the last rings run onto the cuff's own rim, so a straight arm shows no gap between sleeve and bracer
            Lc=max((q for q in loops if K[np.bincount(nodeL[q]).argmax()]=='cuff'+s and np.linalg.norm(X[q].mean(0)-E_)<.09),key=len);rp=X[Lc];rc=rp.mean(0);u=un(e3-d2*(e3@d2));v=np.cross(d2,u);an=np.arctan2((rp-rc)@v,(rp-rc)@u);del rows[-2:];last=np.array([np_[i] for i in rows[-1]]);lw=np.array([vw[i] for i in rows[-1]]);wf_=np.eye(nj)[I(s+'_Forearm')]
            rim=[];
            for i in range(NA_):w9=np.exp(-((an-2*np.pi*i/NA_+np.pi)%(2*np.pi)-np.pi)**2/.12**2/2)+1e-12;p=(w9@rp)/w9.sum();rim.append(rc+(p-rc)*.955+d2*.008)
            rim=np.array(rim);print('sleeve onto the rim',s,np.linalg.norm(rim-last,axis=1).round(3).tolist())
            for t in(.25,.5,.75,1.):
                q9=last+(rim-last)*t;c9=q9.mean(0);rows.append([add(q9[i],np.array([20+i*8,y0+8.])/Sz,un(q9[i]-c9),lw[i]*(1-t)**1.5+wf_*(1-(1-t)**1.5)) for i in range(NA_)])
        for a,b in zip(rows,rows[1:]):
            for i in range(NA_):j=(i+1)%NA_;ex.extend([[a[i],a[j],b[j]],[a[i],b[j],b[i]]])
    ky=Sz/T2.shape[0]
def extra():
    global T2,ky
    if c0_.get('sleeve'):sleeve(*c0_['sleeve'])
    M=__import__(wc.get('mod','weapons'));P_,N_,U_,F_,Ts,*tg=_wm;P_=P_*sc_;P_=P_+np.array(wc.get('off',(0,0,0)));y0=T2.shape[0];h9=int(np.ceil(Ts.shape[0]*1024/Ts.shape[1]));Ts=cv2.resize(Ts[...,:3].astype(np.uint8),(1024,h9),interpolation=cv2.INTER_AREA) if Ts.shape[1]!=1024 else Ts[...,:3];pad=np.zeros((h9,T2.shape[1],3),T2.dtype);pad[:,:1024]=np.clip(Ts,0,255);ws_=np.eye(nj)[I('Saw')]
    ro=np.radians(wc.get('ro',0));Rm=np.array([[np.cos(ro),0,np.sin(ro)],[0,1,0],[-np.sin(ro),0,np.cos(ro)]]);o_=FI+FDn*(SM-GR_)-np.array([0,SM,0]);uk=1024 if U_.max()<=1.001 else 1;hk=h9 if U_.max()<=1.001 else 1
    WS=np.tile(ws_,(len(P_),1))
    if tg:
        for t in PARTS:m_=tg[0]==t;f_=tg[1][m_] if t=='pouch' else np.ones(m_.sum());WS[m_]=np.outer(1-f_,np.eye(nj)[I('Saw')])+np.outer(f_,np.eye(nj)[I('P_'+t)])
    ids=np.array([add(o_+Rm@p,np.array([u[0]*uk,y0+u[1]*hk])/Sz,Rm@m,w_) for p,m,u,w_ in zip(P_,N_,U_,WS)]);ex.extend(ids[F_].tolist())
    if wc.get('two'):
        ol=o_*[1,1,-1];ids=np.array([add(ol+Rm@p,np.array([u[0]*uk,y0+u[1]*hk])/Sz,Rm@m,np.eye(nj)[I('SawL')]) for p,m,u in zip(P_,N_,U_)]);ex.extend(ids[F_].tolist())
    T2=np.vstack([T2,pad]);ky=Sz/T2.shape[0]
    q=P_@Rm.T;print('weapon',wc['w'],len(P_),len(F_),'uv',U_.max().round(3),'tex',Ts.shape,'box',q.min(0).round(2),q.max(0).round(2));pw=(q if not tg else q[np.isin(tg[0],['main','half0','half1','tube1','tube2'])])+np.array([0,-SM,0]);sel=[0];d9=np.full(len(pw),9.)
    for _ in range(70):d9=np.minimum(d9,np.linalg.norm(pw-pw[sel[-1]],axis=1));sel.append(int(d9.argmax()))
    G['wpts']=np.round(pw[sel],3).tolist();G['wbox']=(q.min(0).tolist(),q.max(0).tolist())
if 'paint' in c0_:exec(c0_['paint'])
