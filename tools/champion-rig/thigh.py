# python3 thigh.py name : after rig.sh, before mg.sh. The leg lets go of the hip (no blades in a deep kneel) and plain cloth inside the leg closes what lies open behind it. cfg: knee=dict(z=,w=,y=(,),x=,col=,cut=(,top),r=,top=)
import numpy as np,json,sys,cv2
sys.path.insert(0,'/tmp/chm');from cfg import C as CF
n=sys.argv[1];D=f'/tmp/c/{n}/';kc=CF[n]['knee'];S=lambda x,lo,hi:(lambda t:t*t*(3-2*t))(np.clip((x-lo)/(hi-lo),0,1));un=lambda v:v/np.linalg.norm(v)
R=lambda e,t,k:np.fromfile(D+'rf.'+e,t).reshape(-1,k)
P,N,U,F,J,W=R('pos',np.float32,3),R('nrm',np.float32,3),R('uv',np.float32,2),R('idx',np.uint32,3),R('j',np.uint16,4),R('w',np.float32,4)
pl=np.load(D+'parts.npz')['pl'];pl=np.r_[pl,['x']*(len(P)-len(pl))];rf=json.load(open(D+'rf.json'));JN=rf['joints'];I={j['n']:i for i,j in enumerate(JN)};jp=lambda k:np.array(JN[I[k]]['pos'],float)
kny=jp('L_Calf')[1];y0,y1=kc['y'];ym=(y0+y1)/2;plate=np.isin(pl,['legL','legR'])&(abs(abs(P[:,2])-kc['z'])<kc['w'])&(P[:,1]>y0)&(P[:,1]<y1)&(P[:,0]>kc['x'])
kb=.035;tri=lambda y:((lambda h:(1-h,h))(S(-y,-kny-kb,-kny+kb)))# thigh, shin
P0_,pl0=P.copy(),pl.copy()
for s in 'LR':# the inner edge of the leg hung on the hip and was pulled out into blades
    g=pl=='leg'+s;m=g[:,None]&(J==I['Hip'])&(W>0);J=np.where(m,I[s+'_Thigh'],J);print(s,'off the hip',m.sum())
if kc.get('tight'):# trousers: what the cut called skirt goes along with the thigh towards its hem
    a_,b_=kc['tight'];V=np.zeros((len(P),len(JN)))
    for q in range(4):np.add.at(V,(np.arange(len(P)),J[:,q]),W[:,q])
    m=pl=='skirt';h=S(-P[:,1],-b_,-a_)*S(abs(P[:,2]),.02,.05)*m
    for s,g in(('L',P[:,2]<0),('R',P[:,2]>0)):
        o=I[('R' if s=='L' else 'L')+'_Thigh'];mv=h*g;t=(V[:,I['Hip']]+V[:,I['Tail']]+V[:,o])*mv
        for q in(I['Hip'],I['Tail'],o):V[:,q]*=1-mv
        V[:,I[s+'_Thigh']]+=t
    o=np.argsort(-V,1)[:,:4];w=np.take_along_axis(V,o,1);w/=w.sum(1,keepdims=True);w[w<1e-4]=0;o[w==0]=0;J,W=np.where(m[:,None],o,J),np.where(m[:,None],w,W)
gone=np.isin(pl,['legL','legR'])[F].all(1)&(P[F][:,:,1].max(1)>kc['cut'][1]);F=F[~gone];print('hidden leg top gone',gone.sum())
T=cv2.imread(D+'rf.jpg');Z=T.shape[:2];C=T[np.clip((U[:,1]*Z[0]).astype(int),0,Z[0]-1),np.clip((U[:,0]*Z[1]).astype(int),0,Z[1]-1)].astype(float)
np_,nn,uu,jj,ww,ff=[],[],[],[],[],[];b0=len(P);NA=24;col=np.array(kc['col'][::-1],float)
for s,sg in(('L',-1),('R',1)):
    H,K=jp(s+'_Thigh'),jp(s+'_Calf');q=P0_[pl0=='leg'+s].astype(float);iu=np.where(pl=='leg'+s)[0];uv=U[iu[np.argmin(((C[iu]-col)**2).sum(1))]]
    YS=np.linspace(kny+kc.get('low',.025),H[1]+.01,14);cs,rs=[],[]
    for y in YS:
        a=q[abs(q[:,1]-min(y,y1-.01))<.016];lo,hi=np.percentile(a,[4,96],0);cs.append([(lo[0]+hi[0])/2,y,(lo[2]+hi[2])/2]);rs.append([(hi[0]-lo[0])/2,(hi[2]-lo[2])/2])
    cs,rs=np.array(cs),np.array(rs)*(.55+(kc.get('r',.80)-.55)*S(YS,kny+.03,y1))[:,None];t=S(YS,y1-.03,H[1])[:,None];cs[:,[0,2]]=cs[:,[0,2]]*(1-t)+np.array([H[0]*.5+cs[0,0]*.5,H[2]])*t;rs=rs*(1-t)+np.array([.075,.07])*kc.get('top',1)*t
    rows=[]
    for i in range(-1,15):
        k9=min(max(i,0),13);cp=.35 if i in(-1,14) else 1;y=cs[k9,1]+(.02 if i==14 else -.01 if i==-1 else 0);a,b=1.,0.;h=S(y,H[1]-.03,H[1]+.05)*.6;row=[]
        for k in range(NA):an=2*np.pi*k/NA;e=np.array([np.cos(an)*rs[k9,0],0,np.sin(an)*rs[k9,1]]);row.append(b0+len(np_));np_.append([cs[k9,0]+e[0]*cp,y,cs[k9,2]+e[2]*cp]);nn.append(un(e/rs[k9,[0,0,1]]**2/50+[0,(i==14)*1.-(i==-1),0]));uu.append(uv);jj.append([I[s+'_Thigh'],I['Hip'],I[s+'_Calf'],0]);ww.append([a*(1-h),a*h,b,0])
        rows.append(row)
    for a,b in zip(rows,rows[1:]):
        for k in range(NA):k2=(k+1)%NA;ff+=[[a[k],a[k2],b[k2]],[a[k],b[k2],b[k]]]
    print(s,'cloth',rs.round(3)[[0,5,13]].tolist())
if kc.get('nocloth'):
    for e,a,ty in(('j',J,np.uint16),('w',W,np.float32)):a.astype(ty).tofile(D+'rf.'+e)
    F.astype(np.uint32).tofile(D+'rf.idx');sys.exit()
p=np.array(np_);t=np.array(ff)-b0;fn=np.cross(p[t[:,1]]-p[t[:,0]],p[t[:,2]]-p[t[:,0]])
if (fn*np.array(nn)[t[:,0]]).sum()<0:ff=[[a,c,b] for a,b,c in ff]
for e,a,b,ty in(('pos',P,np_,np.float32),('nrm',N,nn,np.float32),('uv',U,uu,np.float32),('j',J,jj,np.uint16),('w',W,ww,np.float32)):np.vstack([a,np.array(b)]).astype(ty).tofile(D+'rf.'+e)
np.vstack([F,np.array(ff)]).astype(np.uint32).tofile(D+'rf.idx')
