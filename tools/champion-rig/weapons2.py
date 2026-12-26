# The second seven weapons, three forms each, in code. python3 weapons2.py name... -> /tmp/w/<name>.jpg
# Every point also gets the name of its moving part (k.tag) and how much it follows that part (k.wt), for the bones.
import sys,numpy as np,cv2
from props import Kit,show
from weapons import GOLD,BRASS,STEEL,IRON,COP,PEARL,WOOD,DARK,c_,s_,pi,circ,spike,star,grip
X=np.array([1.,0,0]);Y=np.array([0,1.,0]);Z=np.array([0,0,1.]);A3=lambda *a:np.array(a,float)
class K2(Kit):
    def __init__(s,seed=7):super().__init__(seed);s.tag='main';s.w=0.;s.tags=[];s.wts=[];s.pre=None
    def put(s,P,N,U,F):
        P=np.asarray(P,float);s.tags+=[s.tag]*len(P);s.wts+=list(np.broadcast_to(s.w(P) if callable(s.w) else s.w,(len(P),)))
        super().put(P,N,U,F)
def face(k,d):# the last grid looks towards d
    if (k.N[-1]@np.array(d,float)).mean()<0:k.N[-1]=-k.N[-1]
def ring(k,o,ax,R,r,m,M=20,mm=8,sc=(1,1)):# closed round ring whose hole looks along ax
    ax=np.array(ax,float);a=np.cross(ax,[0.03,1,.02]);a/=np.linalg.norm(a);b=np.cross(ax,a);t=np.linspace(0,2*pi,M+1);k.tube(np.array(o)+R*(c_(t)[:,None]*a*sc[0]+s_(t)[:,None]*b*sc[1]),r,m,M=mm,closed=True,up=ax)
def flame(k,o,s,m,d=1):# a flat golden flame standing on o
    p=[(-.30,0),(.30,0),(.46,.28),(.40,.62),(.52,.98),(.20,.78),(.10,1.12),(.18,1.62),(-.16,1.20),(-.28,.82),(-.48,1.02),(-.50,.46)]
    n=len(k.P);k.plate(np.array(p)*s,.13*s,m,bev=.05*s)
    for i in range(n,len(k.P)):k.P[i]=k.P[i]+o
def flail(st):
    k=K2(21);g=((118,86,60),BRASS,GOLD)[st-1];k.mat('iron',(58,58,64));k.mat('iron2',(84,85,92));k.mat('grip',(44,38,38),'wrap');k.mat('gold',g);k.mat('gold2',np.array(g)*.7);k.mat('spike',(104,104,112) if st<3 else GOLD);r=.0265;L=1.0
    grip(k,.06,L-.06,r,'iron');k.lathe((0,0,0),Y,[(0,0),(0,r*1.3),(.05,r*1.45),(.06,r)],'iron2',M=12)
    for a,b in((.08,.28),(.56,.80)):k.lathe((0,0,0),Y,[(a,r),(a+.004,r*1.14),(b-.004,r*1.14),(b,r)],'grip',M=12)
    for y in(.07,.29,.55,.81,L-.05):k.lathe((0,y,0),Y,[(-.011,r),(-.008,r*1.4),(.008,r*1.4),(.011,r)],'gold',M=12)
    ring(k,(0,L+.018,0),Z,.040,.017,'iron2');k.lathe((0,0,0),Y,[(L-.045,r*1.1),(L-.035,r*1.5),(L-.015,r*1.3),(L-.010,r*.7)],'gold',M=12)
    if st>1:flame(k,(0,L+.050,0),(.085,.100)[st-2],'gold')
    # chain: seven links, each a part of its own, hanging down from the ring; then the furnace ball
    t=np.linspace(0,2*pi,17);y=L-.012;pit=.066
    for i in range(6):
        k.tag=f'link{i}';c=A3(0,y-.030-i*pit,0);q=X if i%2 else Z;q=Z if i%2==0 else X;k.tube(c+c_(t)[:,None]*q*.030+(s_(t)*.028+np.sign(s_(t))*.022*np.minimum(1,abs(s_(t))*3))[:,None]*Y,.0125,'iron2',M=7,closed=True,up=np.cross(q,Y))
    R=(.155,.165,.185)[st-1];O=A3(0,y-.030-6*pit-R-.018,0);k.tag='ball';ring(k,O+Y*(R+.018),Z,.030,.0135,'gold' if st>1 else 'iron2',M=14)
    S=256;I=np.zeros((S,S,3),np.float32);I[:]=(58,58,65);n=cv2.GaussianBlur(k.rng.normal(0,1,(S,S)).astype(np.float32),(0,0),8);I*=(1+.05*n/n.std())[...,None];yy,xx=np.mgrid[0:S,0:S]/(S-1.);bars=[]
    n2=cv2.GaussianBlur(k.rng.normal(0,1,(S,S)).astype(np.float32),(0,0),5);n2/=n2.std();glow=np.float32((226,52,22))*(1+.0*n2[...,None])+np.float32((26,54,20))*n2[...,None]
    if st<3:w=[(c,.5,.040,.20) for c in(.36,.50,.64)]
    else:w=[(.5,.47,.175,.21)]
    for cx,cy,hw,hh in w:
        rr=np.clip(1-((np.clip((cy-hh*.30)-yy,0,1))/(hh*.72))**2,0,1)**.5 if st==3 else 1;d=np.minimum(hw*rr-abs(xx-cx),hh-abs(yy-cy));I[d>-.012]=(26,24,28);I[d>0]=glow[d>0]*(.55+.45*np.clip(d[d>0]/.03,0,1))[...,None]
    k.art('ball',I)
    p=np.linspace(-pi/2,pi/2,17);tt=np.linspace(0,2*pi,33);G=np.stack([O[0]+R*c_(p)[:,None]*s_(tt),O[1]+R*s_(p)[:,None]+0*tt,O[2]+R*c_(p)[:,None]*c_(tt)],-1);u=1-abs(((tt+pi/2)/pi)%2-1);k.grid(G,'ball',np.tile(u,(17,1)),np.tile((.5-p/pi)[:,None],(1,33)),True)
    ew=R*c_(0);k.lathe(O,Y,[(-.020,R*.985),(-.018,R*1.055),(.018,R*1.055),(.020,R*.985)],'gold',M=28)
    pt=lambda u,v,f=1.03:[O+R*f*A3(c_((.5-v)*pi)*s_(a),s_((.5-v)*pi),c_((.5-v)*pi)*c_(a)) for a in((u-.5)*pi,pi-(u-.5)*pi)]
    if st==3:
        for sd in(0,1):
            q=[pt(.5+.195*c_(a),.42-.17*s_(a))[sd] for a in np.linspace(pi,0,11)];q=[pt(.305,.70)[sd]]+q+[pt(.695,.70)[sd],pt(.305,.70)[sd]];q=np.array(q);dense=[];[dense.extend([a+(b-a)*f for f in(0,.34,.67)]) for a,b in zip(q,q[1:])];dense=np.array(dense+[q[-1]]);dd=dense-O;dense=O+dd/np.linalg.norm(dd,axis=1,keepdims=True)*R*1.03;k.tube(dense,.0165,'gold',M=7,closed=True,up=(0,0,1.) if sd==0 else (0,0,-1.))
            for u in(.41,.5,.59):k.tube([pt(u,v)[sd] for v in np.linspace(.25,.70,7)],.0085,'iron2',M=6)
    n_=(0,8,10)[st-1]
    for i in range(n_):
        for lat in((.62,-.62) if st>1 else ()):
            a=(i+(.5 if lat<0 else 0))*2*pi/n_;d=A3(c_(lat)*s_(a),s_(lat),c_(lat)*c_(a))
            if abs(c_(a))>.55 and st==3 or abs(c_(a))>.80:continue
            spike(k,O+d*R*.97,d,.070,.026,'spike')
    if st>1:[spike(k,O+Y*0+a*R*1.03,a,.075,.028,'spike') for a in(X,-X)]
    [k.ball(O+R*1.05*A3(s_(a),0,c_(a)),.009,'gold2',M=6) for a in np.linspace(0,2*pi,12,endpoint=False)+.13]
    return k
def boar(k,o,s,m,m2,tusk,eye):# boar's head looking along +z
    n0=len(k.P);o=np.array(o,float);b=lambda p,r,mm,sc=(1,1,1),M=12:k.ball(o+A3(*p)*s,r*s,mm,sc,M=M)
    b((0,.05,.10),.62,m,(1,1.02,.62),16);b((0,-.20,.42),.34,m,(1.12,.82,1.0),14);b((0,-.20,.72),.23,m2,(1.15,.88,.45));[b((x*.10,-.19,.83),.062,eye,(.8,1.25,.5),8) for x in(-1,1)]
    for x in(-1,1):
        b((x*.24,.16,.50),.085,eye,(1.2,.75,.5),8);k.tube([o+A3(x*.08,.18,.60)*s,o+A3(x*.26,.27,.55)*s,o+A3(x*.44,.38,.40)*s],[.07*s,.085*s,.03*s],m,M=6)
        k.tube([o+A3(x*.24,-.36,.52)*s,o+A3(x*.42,-.34,.62)*s,o+A3(x*.52,-.14,.62)*s,o+A3(x*.50,.06,.56)*s],np.array([.085,.095,.07,.012])*s,tusk,M=8)
        k.tube([o+A3(x*.40,.48,.10)*s,o+A3(x*.54,.74,.10)*s,o+A3(x*.60,1.0,.06)*s],np.array([.17,.15,.02])*s,m,M=7,flat=(.5,1),up=(0,0,1.))
    for i in range(n0,len(k.P)):k.P[i][:,2]=np.maximum(k.P[i][:,2],o[2]-.008)
def shield(st):# middle at 0, looks along +z; straps behind
    k=K2(22);k.mat('steel',(124,128,136) if st<3 else GOLD);k.mat('steel2',(92,96,104) if st<3 else np.array(GOLD)*.72);k.mat('back',(74,48,36),'wood');k.mat('strap',(78,48,36));k.mat('tusk',(238,226,196),edge=.1);k.mat('eye',(34,28,30));k.mat('snout',(104,108,116) if st<3 else (196,130,74));k.mat('head',(134,138,146) if st<3 else GOLD)
    S=256;I=np.zeros((S,S,3),np.float32);n=cv2.GaussianBlur(k.rng.normal(0,1,(S,S)).astype(np.float32),(0,0),1.2,sigmaY=26);n/=n.std();xx=np.arange(S)/S;b=(xx*7)%1;tone=1+.10*np.array([.3,-.6,.5,-.2,.7,-.5,.1])[(xx*7).astype(int)];I[:]=(112,68,42);I*=(1+.10*n)[...,None]*tone[None,:,None];I[:,np.minimum(b,1-b)<.035]*=.42;k.art('planks',I)
    R=(.335,.350,.355)[st-1];h=.030
    # slightly domed wooden face as a grid of rings
    rr=np.linspace(.02,.93,7);t=np.linspace(0,2*pi,37);f=lambda q:.055*(1-q*q)
    for sg,m in((1,'planks'),(-1,'back')):G=np.stack([R*rr[:,None]*c_(t),R*rr[:,None]*s_(t),f(rr)[:,None]+sg*h*.5+0*t],-1);k.grid(G,m,.5+.5*rr[:,None]*c_(t),.5-.5*rr[:,None]*s_(t),True);face(k,Z*sg)
    k.lathe((0,0,0),Z,[(-h*.9,R*.86),(-h*.9,R*.99),(-h*.4,R*1.02),(h*.7,R*1.02),(h*1.15,R*.985),(h*1.15,R*.87),(h*.6,R*.855)],['steel2','steel','steel','steel','steel','steel2'],M=40)
    if st<3:
        for a in range(4):
            d=A3(c_(a*pi/2),s_(a*pi/2),0);e=np.cross(Z,d);q=np.linspace(.20,.90,6);P=np.array([[d*R*x+e*w*.030+Z*(f(x)+h*.5+zz) for w,zz in((-1.15,-.004),(-1,.013),(1,.013),(1.15,-.004))] for x in q]);k.grid(P,'steel',np.tile([0,.2,.8,1],(6,1)),np.tile(np.linspace(0,1,6)[:,None],(1,4)));face(k,Z)
    if st<3:
        for i in range(12):a=i*pi/6+(pi/12 if st==2 else 0);k.ball((R*.93*c_(a),R*.93*s_(a),h*1.2),.015,'steel2',(1,1,.7),M=8)
        k.lathe((0,0,.05),Z,[(-.02,R*.40),(.022,R*.38),(.040,R*.32),(.044,0)],'steel2',M=24);[k.ball((R*.345*c_(a),R*.345*s_(a),.082),.010,'steel',(1,1,.7),M=6) for a in np.linspace(0,2*pi,8,endpoint=False)+.39];boar(k,(0,-.004,.080),R*.33,'head','snout','tusk','eye')
    else:
        boar(k,(0,-.01,.062),R*.56,'head','snout','tusk','eye')
        for i in range(8):d=A3(c_(i*pi/4),s_(i*pi/4),0);k.lathe(d*R*.985,d,[(-.012,0),(-.012,.036),(.020,.034),(.085,0)],'steel',M=4,ref=(.02,.01,1.));k.lathe(d*R*.93+Z*h,Z,[(0,.030),(.022,.0)],'steel',M=4,ref=d)
    # arm loop and hand grip behind, strong enough to see
    for x,w,rh in((.105,.030,.062),(-.105,.016,.050)):
        a=np.linspace(0,pi,9);k.tube(np.c_[0*a+x,rh*1.15*c_(a),-h*.2-rh*s_(a)],w*.5 if w<.02 else .010,'strap',M=8,flat=(1,1) if w<.02 else (.6,2.2),up=(1.,0,0));[k.ball((x,sg*rh*1.15,-h*.3),.014,'steel2',M=8) for sg in(-1,1)]
    return k
def scissors(st):# two halves around one pivot, closed; handles low, blades up; each half is a part
    k=K2(23);k.mat('steel',(196,200,208),edge=.06,var=.03);k.mat('steel2',(142,146,156),edge=.08,var=.03);k.mat('edge',(224,228,234),edge=.03,var=.02);k.mat('iron',(62,62,70));k.mat('wrap',(94,42,86) if st<3 else (92,42,116),'wrap');k.mat('cop',COP if st>1 else (160,104,80));k.mat('cop2',np.array(COP)*.68);k.mat('dark',(52,40,46))
    yp=(.60,.60,.60)[st-1];L=(.80,.82,.86)[st-1];w=(.092,.100,.112)[st-1];hr=.0250;h=.013;RR=(.052,.056,.076)[st-1]
    for i,sg in enumerate((-1,1)):
        k.tag=f'half{i}';z=sg*h*1.02;hx=-sg*(.046 if st<3 else .058)
        # blade: straight inner edge at the middle, round outer edge
        yy=np.linspace(0,1,13);out=w*np.interp(yy,[0,.10,.30,.52,.74,.90,1],[.62,.88,1,.98,.70,.34,.0]);bl=[(sg*o,yp+.02+L*a) for a,o in zip(yy,out)]+[(-sg*.020*np.interp(a,[0,.6,1],[1,.6,0]),yp+.02+L*a) for a in(.9,.6,.3,.0)];bl=np.array(bl);k.plate(bl,z+h,'steel',side='edge',bev=.007,z0=z-h)
        fz=z+sg*h  # raised rib or copper border on the outside face
        if st==2:
            q=np.c_[sg*out[1:]*1.0,yp+.02+L*yy[1:],0*yy[1:]+z];k.tube(q,np.interp(yy[1:],[0,.9,1],[.014,.012,.004]),'cop',M=7,flat=(1.15,.8))
        if st==3 and True:
            y3=np.linspace(.06,.62,8);o3=np.interp(y3,yy,out);a=np.c_[sg*o3*.90,yp+.02+L*y3];b=np.c_[sg*o3*.90-sg*(.052*np.interp(y3,[.06,.62],[1,.42])),yp+.02+L*y3]
            for q in(a,b,np.array([a[0],b[0]]),np.array([a[-1],b[-1]])):k.tube(np.c_[q,0*q[:,0]+fz],.0072,'cop',M=6)
            for j in range(7):p,q=(a[j],b[j+1]) if j%2 else (b[j],a[j+1]);k.tube([(*p,fz),(*q,fz)],.0046,'cop',M=5)
        else:k.tube(np.c_[sg*out[1:-2]*.42,yp+.02+L*yy[1:-2],0*yy[1:-2]+fz],.0050,'steel2',M=5)
        # shoulder plate to the handle, then shaft, wrap, ring
        k.plate([(-.050,yp-.010),(0,yp-.050),(.050,yp-.010),(.054,yp+.050),(0,yp+.070),(-.054,yp+.050)],z+h*1.1,'steel2',side='steel',bev=.006,z0=z-h*1.1)
        P=[(sg*.004,yp+.01,z),(hx*.62,yp-.055,z*.8),(hx,yp-.11,0),(hx,.30,0),(hx*1.0,.10,0)];k.tube(P[:3],[.024,.026,hr],'iron' if st<3 else 'steel2',M=8);o=(hx,0,0);k.lathe(o,Y,[(.095,hr*.92),(yp-.105,hr*.92)],'iron',M=10)
        k.lathe(o,Y,[(.17 if st==1 else .13,hr*.9),(.174 if st==1 else .134,hr*1.18),(yp-.13,hr*1.18),(yp-.125,hr*.9)],'wrap',M=12)
        for y in((.17,yp-.13) if st<3 else (.125,.33,yp-.125)):k.lathe((hx,y,0),Y,[(-.012,hr),(-.009,hr*1.42),(.009,hr*1.42),(.012,hr)],'cop' if st>1 else 'cop2',M=12)
        ring(k,(hx-sg*(.004 if st<3 else .022),.095-RR,0),Z,RR*.76,RR*.27,'cop',M=22,mm=9)
    k.tag='main'
    for sg in(-1,1):R=(.032,.044,.046)[st-1];k.lathe((0,yp+.018,0),Z*sg,[(h*2.0,R*1.35),(h*2.5,R*1.35),(h*2.7,R),(h*3.2,R*.95),(h*3.7,R*.6),(h*3.9,0)],['cop2','cop2','cop','cop','cop'],M=16)
    return k
def anchor(st):# pole along y, ring at the foot, arms at the top bending down
    k=K2(24);k.mat('shell',(236,224,204),edge=.10,var=.03);k.mat('shell2',(206,190,168));k.mat('coral',(222,76,60),var=.05);k.mat('coral2',(176,50,44));k.mat('gold',(176,122,68) if st==1 else GOLD);k.mat('pearl',(246,244,240),edge=.05,var=.01);r=.031;L=1.20
    k.lathe((0,0,0),Y,[(.02,r*.85),(L*.5,r),(L,r*1.15)],'shell',M=14);ring(k,(0,-.035,0),Z,.050,.019,'gold' if st==2 else 'shell',M=20)
    if st>1:k.lathe((0,.035,0),Y,[(-.016,r*.9),(-.012,r*1.4),(.012,r*1.4),(.016,r*.9)],'gold',M=12)
    k.lathe((0,L-.03,0),Y,[(-.030,r*1.0),(-.024,r*1.62),(.024,r*1.62),(.030,r*1.1)],'gold',M=14)
    if st==2:k.lathe((0,L+.075,0),Y,[(-.030,r),(-.024,r*1.7),(.020,r*1.7),(.026,r*1.1)],'gold',M=14);[k.ball((0,L+.022,sg*.020),.030,'pearl') for sg in(-1,1)];k.lathe((0,L,0),Y,[(-.01,r*.9),(.06,r*.9)],'gold',M=10)
    top=L+(.13 if st==2 else .06);am='shell' if st==1 else 'coral' if st==2 else 'gold';RA=(.34,.35,.35)[st-1];cy=top-RA
    a=np.linspace(-1.12,1.12,23);wd=np.interp(abs(a),[0,.5,1.12],[.052,.046,.030] if st!=2 else [.060,.054,.036])
    k.tube(np.c_[RA*s_(a),cy+RA*c_(a),0*a],wd,am,M=10,flat=(.62,1),up=(0,0,1.))
    k.lathe((0,0,0),Y,[(L-.02,r*1.2),(top-.01,r*1.35)],am,M=12)
    if st==2:k.tube(np.c_[(RA+.050)*s_(a),cy+(RA+.050)*c_(a),0*a],.011,'gold',M=6)
    for sg in(-1,1):# flukes: a barbed arrow head going on along the bend
        d=A3(sg*c_(1.30),-s_(1.30),0);e=A3(-d[1]*sg,d[0]*sg,0);p=A3(sg*RA*s_(1.12),cy+RA*c_(1.12),0)-d*.012;q=[(0,.034),(-.022,.108),(.050,.086),(.150,.040),(.235,-.034),(.110,-.052),(.020,-.066),(.030,-.034),(0,-.030)]
        pl=np.array([(p+d*x+e*y)[:2] for x,y in q]);k.plate(pl,.030,'coral',side='coral2',bev=.014)
        if st==2:k.tube(np.c_[np.r_[pl[1:7]],np.zeros(6)],.0085,'gold',M=6)
    if st==3:
        for sg in(-1,1):k.lathe((0,top+.005,0),Z*sg,[(.0,.070),(.036,.070),(.046,.060),(.046,.048)],'gold',M=20);k.ball((0,top+.005,sg*.040),.049,'pearl',(1,1,.7),M=14)
        for b in(-.55,.55):o=A3(RA*s_(b),cy+RA*c_(b),0);d=A3(c_(b),-s_(b),0);k.lathe(o,d,[(-.016,.044),(-.012,.060),(.012,.060),(.016,.044)],'gold',M=12)
    return k
def cymbal(st):# middle at 0, looks along +z; leather loop behind. Made twice, one for each hand
    k=K2(25);g=((196,146,58),(204,152,56),(212,160,60))[st-1];k.mat('gold',g);k.mat('gold2',np.array(g)*.74);k.mat('red',(112,30,38));k.mat('ray',(246,204,112),edge=.05);k.mat('strap',(84,34,36));R=(.235,.290,.300)[st-1]
    S=256;yy,xx=(np.mgrid[0:S,0:S]-127.5)/127.5;q=np.hypot(xx,yy);a=np.arctan2(yy,xx);I=np.float32(g)*(1+.13*c_(2*a+.7)**3+.030*s_(q*95))[...,None]
    if st>1:
        for lo,hi in(((.86,.95),(.33,.37)) if st==2 else ((.84,.94),)):I[(q>lo)&(q<hi)]=(112,30,38);I[abs(q-lo)<.008]*=.6;I[abs(q-hi)<.008]*=.6
    k.art('face',I);rr=np.array([.004,.10,.20,.27,.31,.36,.60,.86,1.0]);zz=np.array([.300,.285,.235,.160,.112,.098,.060,.022,0])*R*.9;t=np.linspace(0,2*pi,37)
    for sg,dz in((1,.006),(-1,-.006)):G=np.stack([R*rr[:,None]*c_(t),R*rr[:,None]*s_(t),zz[:,None]+dz+0*t],-1);k.grid(G,'face',.5+.49*rr[:,None]*c_(t),.5-.49*rr[:,None]*s_(t),True);face(k,Z*sg)
    k.lathe((0,0,0),Z,[(-.008,R*.985),(-.006,R*1.010),(.006,R*1.010),(.008,R*.985)],'gold',M=36)
    if st>1:k.tube(np.c_[R*.955*c_(t),R*.955*s_(t),0*t+.012],.0085,'gold',M=6,closed=True)
    if st==3:
        for i in range(10):
            a=i*pi/5+pi/2;d=A3(c_(a),s_(a),0);e=np.cross(Z,d);f=lambda x:np.interp(x,rr,zz)+.006;m_=(.33,.47,.70);p=[d*R*x+Z*f(x) for x in m_];v=[p[0]+e*.012,p[1]+e*.034,p[2],p[1]-e*.034,p[0]-e*.012];top=p[1]+Z*.018
            for x_,y_ in zip(v,v[1:]):n=np.cross(x_-top,y_-top);n*=np.sign(n[2]);k.put([top,x_,y_],[n]*3,k.uv('ray',A3(.5,.2,.8),A3(.4,.7,.7)),[[0,1,2]])
            k.tube([v[0]+Z*.002,v[1]+Z*.002,p[2],v[3]+Z*.002,v[4]+Z*.002],.0035,'gold2',M=4)
    a=np.linspace(0,pi,11);k.tube(np.c_[0*a,.062*c_(a),.050*R/.29-.020-.064*s_(a)],.0125,'strap',M=8,flat=(.7,1.5),up=(1.,0,0));k.lathe((0,0,.03),-Z,[(0,.090),(.020,.090),(.026,.080),(.026,0)],'strap',M=20)
    return k
def slingshot(st):# fork in the xy plane, band and pouch hang behind (-z) a little; the stone is a part of its own
    k=K2(26);wood=((134,90,58),(126,84,54),GOLD)[st-1];k.mat('wood',wood,'wood' if st<3 else 'metal');k.mat('wood2',np.array(wood)*.74,'wood' if st<3 else 'metal');k.mat('wrap',(62,84,48) if st<3 else (70,46,38),'wrap');k.mat('band',(62,44,40));k.mat('pouch',(76,52,44));k.mat('gold',BRASS if st==1 else GOLD);k.mat('gem',(24,150,84),edge=.3);k.mat('gem2',(110,220,150));k.mat('stone',(150,150,146),edge=.06,var=.10)
    r=.030;yf=.44;W=(.165,.150,.185)[st-1];H=(.86,.90,.92)[st-1]
    k.lathe((0,0,0),Y,[(0,0),(.004,r*.9),(.03,r*1.25),(.055,r*1.15),(.07,r*.95),(yf-.03,r*1.1)],['gold' if st>1 else 'wood2']*4+['wood'],M=12);k.lathe((0,0,0),Y,[(.075,r),(.08,r*1.22),(.295,r*1.22),(.30,r)],'wrap',M=12)
    if st>1:[k.lathe((0,y,0),Y,[(-.011,r),(-.008,r*1.45),(.008,r*1.45),(.011,r)],'gold',M=12) for y in(.075,.305)]
    tips=[]
    for sg in(-1,1):
        t=np.linspace(0,1,11);x=sg*W*s_(np.clip(t*1.25,0,1)*pi/2)**(1.0 if st<3 else .8);y=yf-.05+(H-yf+.05)*t**1.0;Q=np.c_[x,y,0*t];rr=np.interp(t,[0,.2,.7,1],[r*1.15,r*1.12,r*.95,r*.88])*(1.1 if st==3 else 1);k.tube(Q,rr,'wood',M=10)
        if st==3:# feather pattern: small raised scales up both arms
            for i in range(2,9):
                p=Q[i];d=Q[i+1]-Q[i-1];d/=np.linalg.norm(d);o=A3(sg,-sg*d[0]/max(d[1],.2),0)
                for zz in(-.6,.6):k.tube([p-d*.018+Z*zz*r*1.2+X*sg*.012,p+d*.012+Z*zz*r*1.35+X*sg*.020,p+d*.044+Z*zz*r*1.2+X*sg*.026],[.012,.015,.003],'wood2',M=5)
        e=Q[-1];b=Q[-2]+(Q[-1]-Q[-2])*.35;tips.append(b);d=Q[-1]-Q[-2];d/=np.linalg.norm(d);k.lathe(b,d,[(-.026,r*.9),(-.022,r*1.22),(.022,r*1.22),(.026,r*.9)],'band',M=10)
        if st==1:ring(k,e+d*.034,Z,.026,.0095,'gold',M=16)
        else:k.lathe(e,d,[(-.022,r*.85),(-.018,r*1.2),(.004,r*1.25),(.030,r*1.15),(.046,r*.6),(.050,0)],'gold',M=12)
    if st==3:
        for sg in(-1,1):k.lathe((0,yf+.015,sg*.030),Z*sg,[(-.02,.050),(.008,.050),(.014,.040)],'gold',M=4,ref=(1.,0,0.));k.lathe((0,yf+.015,sg*.042),Z*sg,[(0,.036),(.012,.026),(.016,0)],['gem','gem2'],M=6)
    # band: two straight straps from the tips to the pouch; they follow the pouch in even steps
    k.tag='pouch';P=A3(0,H-.20,-.050)
    for sg,b in zip((-1,1),tips):
        q0=A3(b[0],b[1],-r*1.0);q1=P+A3(sg*.050,.012,0);k.w=lambda p,q0=q0,q1=q1:np.clip((p-q0)@(q1-q0)/((q1-q0)@(q1-q0)),0,1);k.tube([q0+(q1-q0)*f for f in np.linspace(0,1,7)],.0085,'band',M=6,flat=(1.6,.7))
    k.w=1.;k.ball(P,.058,'pouch',(1.0,.82,.42),M=14);k.w=0.
    k.tag='stone';k.w=0.;SR=(.070,.070,.078)[st-1];k.ball((.0,-.16,0),SR,'stone',M=16);k.tag='main';return k
def telescope(st):# lens at the top, eye piece at 0; three tubes that slide into each other are parts
    k=K2(27);k.mat('gold',GOLD);k.mat('gold2',np.array(GOLD)*.72);k.mat('blue',(28,48,106) if st>1 else (30,46,92),edge=.12);k.mat('glass2',(210,236,246),edge=.05,var=.01);k.mat('dark',(34,32,42))
    S=256;yy,xx=(np.mgrid[0:S,0:S]-127.5)/127.5;q=np.hypot(xx,yy);I=np.float32((128,190,214))*(1.08-.30*q[...,None]);I[(xx+yy*1.2<-.30)&(xx+yy*1.2>-.62)&(q<.80)]=(206,234,244);k.art('lens',I)
    T=[('main',0,.40,.032),('tube1',.36,.74,.040),('tube2',.70,(1.02,1.02,1.04)[st-1],(.062,.068,.074)[st-1])]# slim enough for a fist to close round it
    for nm,a,b,r in T:
        k.tag=nm;k.lathe((0,0,0),Y,[(a,r*.6),(a,r),(b,r)],['dark','blue'],M=20)
        for y,w in((a+.016,.016),(b-.014,.014),((a+b)/2,.009)):k.lathe((0,y,0),Y,[(-w,r),(-w*.8,r*1.16),(w*.8,r*1.16),(w,r)],['gold2','gold','gold2'],M=20)
        if st>1:
            for i in range(5):
                a_=i*2*pi/5+a*9;d=A3(c_(a_),0,s_(a_))
                if st==3:
                    for v in(.30,.72):aa=a_+v*4;d=A3(c_(aa),0,s_(aa));star(k,d*r*.995+Y*(a+(b-a)*v),d,.022,.007,'gold',4,.36)
    k.tag='main';k.lathe((0,0,0),Y,[(-.045,.022),(-.045,.044),(-.030,.050),(-.004,.050),(.004,.032)],['dark','gold','gold','gold2'],M=18);k.lathe((0,-.040,0),-Y,[(0,.024),(.001,0)],'dark',M=14);k.lathe((0,.10,0),Y,[(-.010,.032),(-.007,.041),(.007,.041),(.010,.032)],'gold',M=18)
    k.tag='tube2';b,r=T[2][2:];R=(1.28,1.42,1.40)[st-1]*r;k.lathe((0,b,0),Y,[(-.030,r),(-.014,R),(.030,R*1.03),(.040,R*.98),(.040,R*.80),(.022,R*.77)],['gold2','gold','gold','gold','gold2'],M=26);t=np.linspace(0,2*pi,25);G=np.array([[[R*.79*f*c_(a),b+.024+.014*(1-f*f),R*.79*f*s_(a)] for a in t] for f in(.001,.5,1)]);f=np.array([.001,.5,1])[:,None];k.grid(G,'lens',.5+.49*f*c_(t),.5+.49*f*s_(t),True);face(k,Y)
    if st==2:
        for i in range(8):d=A3(c_(i*pi/4),0,s_(i*pi/4));k.lathe((0,b+.010,0),d,[(R*.95,.013),(R*1.28,.012),(R*1.30,.019),(R*1.46,.019),(R*1.48,.012),(R*1.48,0)],'gold',M=8)
    if st==3:
        for i in range(14):d=A3(c_(i*pi/7),0,s_(i*pi/7));spike(k,A3(0,b+.012,0)+d*R*.97,d,.055 if i%2 else .078,.024,'gold',M=5)
    if st>1:# small finder scope on the side
        o=A3(0,0,r*1.0+.040);k.lathe(o,Y,[(b-.27,0),(b-.27,.020),(b-.10,.024),(b-.09,.030),(b-.075,.030),(b-.075,0)],['gold2','gold','gold','gold','dark'],M=12);[k.tube([(0,y,r),(0,y,r+.040)],.010,'gold2',M=6,up=(1.,0,0)) for y in(b-.23,b-.13)]
    k.tag='main';return k
ALL=dict(flail=flail,shield=shield,scissors=scissors,anchor=anchor,cymbal=cymbal,slingshot=slingshot,telescope=telescope)
def make(name,st):k=ALL[name](st);D=k.done();return (*D,np.array(k.tags),np.array(k.wts))
if __name__=='__main__':
    for nm in sys.argv[1:] or ALL:
        im=[]
        for st in(1,2,3):
            D=make(nm,st);assert len(D[5])==len(D[0]);print(nm,st,len(D[0]),len(D[3]),D[0].min(0).round(2),D[0].max(0).round(2),sorted(set(D[5])));fr={'shield':.95,'cymbal':.75,'slingshot':1.2,'telescope':1.3,'anchor':1.5,'scissors':1.6,'flail':1.35}[nm];im.append(np.vstack([show(*D[:5],an=a,el=e,S=560,fit=fr) for a,e in((0,0),(215 if nm in('shield','cymbal') else 50,60 if nm=='telescope' else 15))]))
        cv2.imwrite(f'/tmp/w/{nm}.jpg',np.hstack(im)[...,::-1],[1,88])
