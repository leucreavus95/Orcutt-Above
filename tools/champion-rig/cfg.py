# Measured on the front (z, y) and side pictures of norm.py; right side, left mirrored. x of every joint is taken from the model itself (middle of the limb there)
# sh el wr fi = shoulder elbow wrist fist; ar = arm's radius; cu = where the cuff begins on the forearm (0..1, None without); belt (low, high); hem; th kn an = thigh knee ankle; nk = collar line; fx = from this x on the face hangs over the collar
# flap (half width, lowest) front cloth; tail (x below which, highest y); pad (z0,z1,y0,y1) shoulder plates; cape (x at the top, lowest y)
C={}
C['kasim1']=dict(sh=(.118,.540),el=(.190,.455),wr=(.248,.392),fi=(.285,.348),ar=.042,cu=.05,belt=(.390,.432),hem=.232,th=(.070,.335),kn=(.165,.175),an=(.200,.070),nk=.605,fx=.135,flap=(.040,.215),tail=(-.050,.390))
C['kasim2']=dict(sh=(.120,.545),el=(.190,.440),wr=(.250,.385),fi=(.288,.345),ar=.042,cu=.05,belt=(.370,.425),hem=.230,th=(.070,.325),kn=(.165,.175),an=(.200,.070),nk=.600,fx=.095,flap=(.040,.185),tail=(-.062,.370),pad=(.085,.185,.495,.605))
C['kasim3']=dict(sh=(.130,.550),el=(.225,.475),wr=(.345,.415),fi=(.415,.395),ar=.045,cu=.10,belt=(.385,.430),hem=.235,th=(.075,.330),kn=(.170,.175),an=(.200,.070),nk=.600,fx=.150,flap=(.040,.140),tail=(-.030,.300),pad=(.085,.270,.530,.720),cape=(-.02,.100),
 seg="teal=(G>R*1.35)&(G>B*.95);wing=(x>.072)&(az>.105)&(y>.53)&(y<.73);sd['head']|=(y>.60)&(x<.050)&(az<.19);sd['head']&=~wing\nfor s_,g in(('L',-1),('R',1)):sd['pad'+s_]=(z*g>0)&wing\nfor k_ in sd:\n    if k_!='cape':sd[k_]=sd[k_]&~(teal&(x<-.045)&(y<.56))&~(teal&(az>.20)&(y<.40))\nsd['cape']=(sd['cape']|teal&((x<-.045)&(y<.56)|(az>.20)&(y<.40)))&~sd['head']&~inarm")
C['maren1']=dict(sh=(.190,.655),el=(.300,.555),wr=(.375,.475),fi=(.425,.430),ar=.065,cu=None,belt=(.455,.525),hem=.300,th=(.100,.350),kn=(.160,.180),an=(.180,.080),nk=(.785,-.23),fx=.150,pad=(.135,.260,.645,.750),tail=(-.070,.300),tc='brown',hu=.035,seg="gold=(R>B*1.9)&(lum>95);sd['padL']&=gold;sd['padR']&=gold")
C['maren2']=dict(sh=(.180,.640),el=(.275,.520),wr=(.345,.440),fi=(.400,.375),ar=.062,cu=.35,belt=(.445,.500),hem=.265,th=(.090,.340),kn=(.155,.180),an=(.180,.070),nk=(.775,-.25),fx=.180,pad=(.120,.255,.605,.740),tail=(-.100,.340),tc='brown',hu=.03)
C['maren3']=dict(sh=(.180,.655),el=(.250,.530),wr=(.320,.455),fi=(.370,.385),ar=.055,cu=.0,belt=(.455,.515),hem=.155,th=(.080,.340),kn=(.120,.210),an=(.145,.070),nk=(.760,-.35),fx=.140,pad=(.105,.285,.615,.820),tail=(-.080,.370),tc='brown',hu=.03,long=(.250,.175,-.055))
C['bruna1']=dict(sh=(.165,.665),el=(.240,.550),wr=(.310,.485),fi=(.355,.450),ar=.068,cu=None,belt=(.460,.510),hem=.385,th=(.100,.350),kn=(.170,.190),an=(.200,.080),nk=(.735,-.35),fx=.140,flap=(.155,.215),flapx=.085,tail=(-.115,.400),tailw=.40,tc='gray')
C['bruna2']=dict(sh=(.180,.660),el=(.260,.560),wr=(.330,.475),fi=(.375,.410),ar=.062,cu=.05,belt=(.440,.500),hem=.375,th=(.100,.345),kn=(.190,.190),an=(.220,.070),nk=(.735,-.35),fx=.145,flap=(.155,.260),flapx=.095,pad=(.105,.275,.640,.790),tail=(-.110,.400),tailw=.40,tc='gray')
C['bruna3']=dict(sh=(.165,.600),el=(.235,.495),wr=(.310,.415),fi=(.360,.355),ar=.055,cu=.15,belt=(.390,.440),hem=.215,th=(.090,.330),kn=(.165,.180),an=(.180,.060),nk=(.660,-.25),fx=.125,flap=(.070,.150),pad=(.105,.265,.515,.690),tail=(-.110,.360),tailw=.40,tc='gray')
C['mirelle1']=dict(sh=(.135,.600),el=(.220,.470),wr=(.285,.405),fi=(.345,.365),ar=.052,cu=None,belt=(.400,.445),hem=.225,th=(.080,.320),kn=(.145,.160),an=(.170,.070),nk=(.655,-.20),fx=.095,tail=(-.080,.420),tailw=.40,tc='green')
C['mirelle2']=dict(sh=(.150,.600),el=(.240,.490),wr=(.300,.420),fi=(.360,.390),ar=.052,cu=.25,belt=(.395,.445),hem=.225,th=(.080,.320),kn=(.150,.170),an=(.170,.060),nk=(.660,-.20),fx=.095,pad=(.105,.250,.560,.690),tail=(-.080,.420),tailw=.40,tc='green')
C['mirelle3']=dict(sh=(.145,.600),el=(.225,.490),wr=(.290,.415),fi=(.340,.365),ar=.048,cu=.0,belt=(.390,.450),hem=.165,th=(.075,.320),kn=(.140,.170),an=(.175,.060),nk=(.655,-.25),fx=.085,flap=(.055,.165),pad=(.095,.255,.545,.680),tail=(-.080,.420),tailw=.40,tc='green')
C['rowan1']=dict(sh=(.130,.685),el=(.185,.575),wr=(.240,.505),fi=(.275,.455),ar=.045,cu=.0,belt=(.530,.565),hem=.335,th=(.075,.430),kn=(.135,.235),an=(.160,.080),nk=(.770,-.50),fx=.060,flap=(.050,.225),pad=(.085,.185,.665,.760),cape=(-.055,.220),caps=.02,hu=.035,hd=.0,seg="red=(R>G*1.9)&(x<-.055)&(y<.70)\nfor k_ in sd:sd[k_]=sd[k_]&~red\nsd['cape']=red&(az<.13);sil=(abs(R-B)<30)&(lum>70)\nfor s_ in'LR':sd['pad'+s_]&=sil")

C['rowan2']=dict(sh=(.135,.690),el=(.195,.570),wr=(.265,.470),fi=(.300,.420),ar=.045,cu=.10,belt=(.520,.560),hem=.415,th=(.080,.420),kn=(.140,.240),an=(.165,.080),nk=(.775,-.50),fx=.070,flap=(.052,.200),pad=(.075,.215,.600,.785),hu=.035,hd=.0)
C['rowan3']=dict(sh=(.145,.670),el=(.230,.555),wr=(.320,.470),fi=(.370,.430),ar=.048,cu=.0,belt=(.495,.535),hem=.290,th=(.080,.400),kn=(.135,.240),an=(.165,.080),nk=(.770,-.50),fx=.115,flap=(.052,.185),pad=(.075,.255,.590,.800),cape=(-.055,.090),caps=.02,hu=.035,hd=.0,seg="q_=~inarm&(((y<.45)&(x<.012)&(y>.10))|((y<.62)&(x<-.055))|((az>.185)&(y>.10)&(y<.5)&(x<.06))|((az>.24)&(y<.5)&(x<.06)))\nfor k_ in sd:\n    if k_!='cape':sd[k_]=sd[k_]&~q_\nsd['cape']=sd['cape']|q_")
C['aurelle1']=dict(sh=(.085,.580),el=(.160,.480),wr=(.225,.405),fi=(.262,.365),ar=.035,cu=None,belt=(.450,.485),hem=.255,th=(.075,.330),kn=(.120,.195),an=(.150,.065),nk=(.668,-.30),fx=.110,flap=(.055,.185),tail=(-.050,.400),hu=.03,seg="q_=~inarm&(y>.50)&((x<.004)|((az>.085)&(x<.02)&(G>R*1.35)))\nfor k_ in sd:\n    if k_!='head':sd[k_]=sd[k_]&~q_\nsd['head']=sd['head']|q_")
C['aurelle2']=dict(sh=(.090,.590),el=(.165,.480),wr=(.225,.410),fi=(.262,.365),ar=.040,cu=.05,belt=(.455,.500),hem=.245,th=(.075,.330),kn=(.130,.200),an=(.150,.065),nk=(.660,-.30),fx=.110,flap=(.060,.160),pad=(.055,.150,.540,.660),tail=(-.040,.420),hu=.03,seg="sd['tail']&=(y>.268)\nq_=~inarm&(y>.50)&(x<-.012)&(G>R*1.35)\nfor k_ in sd:\n    if k_!='head':sd[k_]=sd[k_]&~q_\nsd['head']=sd['head']|q_")
C['aurelle3']=dict(sh=(.095,.585),el=(.165,.480),wr=(.220,.420),fi=(.258,.385),ar=.038,cu=.05,belt=(.455,.500),hem=.330,th=(.075,.330),kn=(.125,.200),an=(.145,.065),nk=(.675,-.30),fx=.110,flap=(.052,.055),pad=(.070,.205,.540,.680),cape=(-.030,.030),hu=.03,seg="q_=~inarm&(y>.505)&(x<-.012)&(G>R*1.35)\nfor k_ in sd:\n    if k_!='head':sd[k_]=sd[k_]&~q_\nsd['head']=sd['head']|q_\nq_=~inarm&(y<.505)&(((x<-.012)&(y>.08))|((x<-.045)&(y<.09))|((az>.155)&(y<.36)&(y>.06)&(x<.03)&(G>R*1.35)))\nfor k_ in sd:\n    if k_!='cape':sd[k_]=sd[k_]&~q_\nsd['cape']=sd['cape']|q_")
C['marla1']=dict(sh=(.120,.630),el=(.190,.530),wr=(.240,.470),fi=(.270,.425),ar=.045,cu=.15,belt=(.480,.515),hem=.310,th=(.090,.340),kn=(.170,.230),an=(.215,.070),nk=(.705,-.25),fx=.095,flap=(.055,.215),pad=(.090,.215,.590,.700),hu=.035,seg="q_=(x<-.035)&(y>.19)&(y<.36)\nfor k_ in sd:\n    if k_!='skirt':sd[k_]=sd[k_]&~q_\nsd['skirt']=sd['skirt']|q_")
C['marla2']=dict(sh=(.120,.630),el=(.200,.530),wr=(.260,.450),fi=(.300,.410),ar=.045,cu=.10,belt=(.485,.525),hem=.330,th=(.090,.340),kn=(.160,.250),an=(.205,.070),nk=(.700,-.25),fx=.095,flap=(.050,.285),pad=(.085,.215,.590,.715),hu=.035)
C['marla3']=dict(sh=(.135,.640),el=(.220,.540),wr=(.305,.470),fi=(.350,.430),ar=.048,cu=.05,belt=(.480,.530),hem=.230,th=(.090,.330),kn=(.165,.240),an=(.215,.070),nk=(.695,-.25),fx=.095,flap=(.055,.235),pad=(.080,.270,.590,.735),hu=.035,seg="q_=(y>.13)&(y<.30)&((x<-.03)|(az<.058)&(x<.075))\nfor k_ in sd:\n    if k_!='skirt':sd[k_]=sd[k_]&~q_\nsd['skirt']=sd['skirt']|q_")

# the weapons: w = name in weapons.py, s = size per form, g = places of the right and left fist along the handle, ro = turn about the handle, off = where its zero lies
W={}
W['kasim']=dict(w='hammer',s=(.92,.92,.88),g=(.18,.42))
W['rowan']=dict(w='banner',s=.95,g=(.36,.54))
W['bruna']=dict(w='pan',s=.95,g=(.10,.29),ro=90)
W['mirelle']=dict(w='brush',s=.92,g=(.18,.42))
W['maren']=dict(w='wheel',s=(.80,.76,.74),g=(.34,.34),ro=90,off=(0,.34,0),z=(.300,.335,.365))
W['marla']=dict(w='rod',s=.92,g=(.17,.42))
W['aurelle']=dict(w='harp',s=(.86,.82,.78),g=(.34,.34),ro=-90,off=(0,.34,-.032),z=(.290,.315,.340),zl=(-.03,-.03,-.03))
# cloth that shows under a shoulder plate where it lifts
for k_,v_ in dict(kasim2=(43,58,84),kasim3=(48,42,38),rowan1=(34,39,50),rowan2=(34,39,50),rowan3=(34,39,50),maren1=(18,48,88),maren2=(18,48,88),maren3=(18,48,88),bruna2=(196,182,152),bruna3=(48,70,38),mirelle2=(200,188,160),mirelle3=(30,52,110),aurelle2=(24,96,86),aurelle3=(24,96,86),marla1=(56,64,32),marla2=(56,64,32),marla3=(42,54,34)).items():C[k_]['uc']=v_
C['maren2'].update(padw=(.50,.30,.20),padin=.02);C['maren1'].update(padw=(.35,.35,.30));C['maren3'].update(padw=(.40,.35,.25));C['bruna2'].update(padw=(.35,.35,.30),padin=.02)
C['maren2'].update(tailw=.17,seg="gold=(R>B*1.7)&(lum>80);blue=(B>R*1.25)\nfor s_,g in(('L',-1),('R',1)):\n    S=z*g>0;sd['pad'+s_]&=gold&(az>.135);sd['arm'+s_]|=S&blue&(az>.185)&(y>.55)&(y<.66)&inarm\nsd['torso']|=(blue|gold)&(y>.70)&(az<.155)&(x<.12)&~sd['head']&~sd['padL']&~sd['padR']|blue&(y>.60)&(az<.150)&~cape\nfor k_ in('padL','padR','armL','armR','head'):sd[k_]&=~sd['torso']")
C['bruna2'].update(uc=(216,198,160),seg="cop=(R>G*1.30)&(R>B*1.5)&(lum>45)\nfor s_,g in(('L',-1),('R',1)):\n    S=z*g>0;sd['pad'+s_]&=cop;sd['arm'+s_]|=S&(R<G*1.2)&(lum>120)&(az>.19)&(y>.52)&(y<.64)&inarm\nsd['torso']|=(R<G*1.25)&(R>70)&(y>.58)&(y<.75)&(az<.125)&~sd['head']\nfor k_ in('padL','padR','armL','armR','head'):sd[k_]&=~sd['torso']")
C['maren2']['seg']=C['maren2']['seg'].replace("(y>.70)&(az<.155)","(y>.70)&(y<.83)&(az<.155)").replace("sd['pad'+s_]&=gold&(az>.135);","sd['pad'+s_]=(sd['pad'+s_]|S&(y>.555)&(y<.64)&(az>.175)&(az<.30)&(t1<.75))&gold&(az>.135);sd['arm'+s_]&=~(gold&(y>.55));")+"\nsd['tail']|=(x<-.15)&(y<.30)|(x<-.095)&(y<.24)\nfor k_ in('legL','legR','skirt'):sd[k_]&=~sd['tail']"
C['bruna2']['seg']+="\nsd['tail']|=(x<-.17)&(y<.36)\nfor k_ in('legL','legR','skirt'):sd[k_]&=~sd['tail']"
C['bruna2']['paint']="""
def paint(T,lm,pm):# dark spots on the back of the bandana
    X_,Y_,Z_=pm[...,0],pm[...,1],pm[...,2];h=(lm==kk('head'))&(X_<.03)&(Y_>.845)&(abs(Z_)<.092);ye=(T[...,0]>T[...,2]*2.2)&(T[...,0]>110);s=h&~ye
    from scipy.spatial import cKDTree as KT_
    a=np.where(h&ye);p=pm[a];c=T[a];tr=KT_(p[::7]);q=np.where(s);print('bandana',len(q[0]),len(a[0]))
    d,i=tr.query(pm[q],24);w=np.exp(-(d/.02)**2)+1e-6;T[q]=(c[::7][i]*w[...,None]).sum(1)/w.sum(1)[:,None];return T
"""
C['rowan1']['paint']="""
def paint(T,lm,pm):# both eyes: a clean iris with a pupil, a small light, and clean white around it
    X_,Y_,Z_=pm[...,0],pm[...,1],pm[...,2];hd=(lm==kk('head'))&(X_>.03);ss=lambda v,a,b:(lambda u:u*u*(3-2*u))(np.clip((v-a)/(b-a),0,1))
    for zc_,zw,sg in((.0235,.0250,1),(-.0428,-.0440,-1)):
        ez,ey=(Z_-zc_)*sg,Y_-.8410;r=np.hypot(ez/.0078,ey/.0092);w=np.hypot((Z_-zw)/.0135,(Y_-.8408)/.0118);lid=Y_-(.8492+.05*(Z_-zc_)*sg);k=(1-ss(w,.86,1.0))*(1-ss(lid,-.0010,.0006))*hd
        c=np.ones(T.shape,np.float32)*np.array((238,234,228))*(1-.28*ss(Y_,.8440,.8495))[...,None]
        i=1-ss(r,.92,1.06);p=1-ss(r,.42,.56);ir=np.array((70,46,32))*(1+.55*ss(-ey,-.002,.008))[...,None]*(1-.45*ss(r,.72,.98))[...,None];ir=ir*(1-p[...,None])+np.array((16,12,12))*p[...,None];h=1-ss(np.hypot((Z_-zc_+.0026)/.0021,(ey-.0036)/.0024),.75,1.1);ir=ir*(1-h[...,None])+250*h[...,None]
        c=c*(1-i[...,None])+ir*i[...,None];T=T*(1-k[...,None])+c*k[...,None]
    return T
"""
# ---- the second seven ----
_sk="\nfor k_ in sd:\n    if k_!='skirt':sd[k_]=sd[k_]&~q_\nsd['skirt']=sd['skirt']|q_"
_cp=_sk.replace('skirt','cape');_hd=_sk.replace('skirt','head')
C['varek1']=dict(sh=(.130,.645),el=(.205,.525),wr=(.265,.435),fi=(.300,.385),ar=.045,cu=.05,belt=(.470,.515),hem=.300,th=(.080,.400),kn=(.145,.235),an=(.180,.075),nk=(.745,-.35),fx=.060,flap=(.045,.200),pad=(.100,.235,.605,.745),hu=.035,hd=.0,uc=(44,44,46),seg="q_=~inarm&(x<-.03)&(y<.45)&(y>.17)&(R>G*1.5)"+_sk)
C['varek2']=dict(sh=(.135,.640),el=(.195,.525),wr=(.240,.445),fi=(.275,.410),ar=.045,cu=.15,belt=(.465,.505),hem=.315,th=(.080,.400),kn=(.145,.225),an=(.175,.075),nk=(.735,-.35),fx=.060,flap=(.052,.240),pad=(.095,.225,.555,.745),hu=.035,hd=.0,uc=(44,44,46),seg="q_=~inarm&(x<-.05)&(y<.45)&(y>.25)&(R>G*1.5)"+_sk)
C['varek3']=dict(sh=(.150,.650),el=(.230,.530),wr=(.285,.420),fi=(.305,.365),ar=.048,cu=.10,belt=(.455,.500),hem=.300,th=(.080,.390),kn=(.150,.240),an=(.175,.070),nk=(.720,-.35),fx=.060,flap=(.055,.220),pad=(.105,.255,.575,.755),hu=.035,hd=.0,uc=(40,40,44),seg="q_=~inarm&(((x<-.03)&(y<.44)&(y>.09))|((R>G*1.6)&(az>.13)&(y<.32)))"+_sk)
C['bram1']=dict(sh=(.205,.555),el=(.285,.435),wr=(.325,.340),fi=(.330,.285),ar=.058,cu=.05,belt=(.325,.385),hem=.225,th=(.110,.270),kn=(.165,.165),an=(.190,.070),nk=(.620,-.15),fx=.130)
C['bram2']=dict(sh=(.215,.545),el=(.305,.430),wr=(.370,.360),fi=(.400,.300),ar=.058,cu=.05,belt=(.325,.385),hem=.265,th=(.110,.270),kn=(.165,.165),an=(.185,.070),nk=(.620,-.15),fx=.130,flap=(.095,.190),pad=(.155,.325,.465,.645),uc=(96,62,46),seg="q_=(x<-.05)&(y<.30)&(y>.17)&(az<.06)"+_sk)
C['bram3']=dict(sh=(.215,.560),el=(.300,.465),wr=(.370,.370),fi=(.390,.315),ar=.058,cu=.05,belt=(.345,.405),hem=.235,th=(.110,.280),kn=(.180,.165),an=(.200,.070),nk=(.645,-.15),fx=.130,flap=(.075,.160),pad=(.180,.385,.490,.730),uc=(120,122,130),seg="q_=(x<-.05)&(y<.34)&(y>.14)&(az<.09)"+_sk)
C['sable1']=dict(sh=(.150,.540),el=(.225,.445),wr=(.285,.375),fi=(.325,.335),ar=.045,cu=.10,belt=(.375,.415),hem=.300,th=(.080,.330),kn=(.170,.205),an=(.220,.070),nk=.612,fx=.120,hu=.025,hd=.01,flap=(.055,.180),seg="q_=(x<-.045)&(y<.32)&(y>.15)&(az<.07)"+_sk)
C['sable2']=dict(sh=(.145,.565),el=(.215,.475),wr=(.290,.395),fi=(.345,.350),ar=.045,cu=.15,belt=(.385,.435),hem=.295,th=(.080,.330),kn=(.175,.195),an=(.215,.070),nk=.622,fx=.110,hu=.025,hd=.02,flap=(.052,.160),pad=(.105,.240,.525,.640),uc=(52,46,42),seg="q_=(x<-.045)&(y<.32)&(y>.13)&(az<.06)"+_sk)
C['sable3']=dict(sh=(.145,.560),el=(.225,.465),wr=(.305,.365),fi=(.345,.300),ar=.048,cu=.15,belt=(.385,.425),hem=.250,th=(.080,.330),kn=(.155,.195),an=(.190,.070),nk=.630,fx=.070,hu=.025,hd=.02,flap=(.050,.130),pad=(.095,.280,.500,.660),cape=(-.055,.110),uc=(44,40,46),seg="q_=~inarm&(((y<.55)&(x<-.075)&(y>.10))|((az>.195)&(y>.10)&(y<.42)&(x<.0)))"+_cp)
C['thalos1']=dict(sh=(.150,.550),el=(.245,.475),wr=(.330,.400),fi=(.385,.365),ar=.045,cu=.05,belt=(.375,.420),hem=.330,th=(.090,.320),kn=(.200,.185),an=(.240,.070),nk=.620,fx=.060,hu=.02,hd=.01,flap=(.058,.130),pad=(.125,.255,.515,.615),cape=(-.05,.22),capeP='Head',uc=(24,70,104),seg="teal=(G>R*2.2)&(G>B*.86);q_=teal&(az>.16)&(y<.37)&(y>.11)&(x>-.045)|(x<-.02)&(y<.36)&(az<.06)&(x>-.075)"+_sk+"\nq_=teal&(x<-.075)&(y>.22)&(y<.79)"+_cp)
C['thalos2']=dict(sh=(.165,.555),el=(.235,.455),wr=(.325,.385),fi=(.385,.375),ar=.045,cu=.0,belt=(.365,.420),hem=.290,th=(.090,.320),kn=(.200,.195),an=(.240,.070),nk=.610,fx=.060,hu=.02,hd=.01,flap=(.065,.140),pad=(.115,.295,.500,.645),cape=(-.09,.18),capeP='Head',uc=(24,60,96),seg="q_=(x<-.025)&(y<.36)&(az<.07)&(x>-.105)"+_sk+"\nq_=(y<.70)&(x<-.125)"+_cp)
C['thalos3']=dict(sh=(.150,.570),el=(.235,.455),wr=(.285,.355),fi=(.310,.285),ar=.045,cu=.05,belt=(.340,.395),hem=.200,th=(.080,.300),kn=(.155,.170),an=(.185,.060),nk=.640,fx=.050,hu=.02,hd=.01,flap=(.045,.110),pad=(.105,.265,.475,.665),cape=(-.045,.050),uc=(20,48,84),seg="q_=~inarm&(((y<.60)&(x<-.065))|((az>.24)&(y<.57)&(x<-.01))|((az>.36)&(y<.45)&(x<.0)))"+_cp)
C['rio1']=dict(sh=(.125,.590),el=(.195,.505),wr=(.265,.435),fi=(.325,.385),ar=.050,cu=None,belt=(.440,.490),hem=.295,th=(.080,.370),kn=(.180,.225),an=(.220,.070),nk=(.690,-.40),fx=.070,hu=.030,hd=.0)
C['rio2']=dict(sh=(.130,.585),el=(.200,.500),wr=(.270,.430),fi=(.325,.385),ar=.050,cu=.25,belt=(.440,.480),hem=.335,th=(.080,.370),kn=(.150,.255),an=(.210,.070),nk=(.655,-.20),fx=.070,hu=.030,hd=.0,pad=(.085,.195,.580,.650),uc=(94,28,40),seg="q_=(x<-.045)&(y<.36)&(y>.26)"+_sk)
C['rio3']=dict(sh=(.135,.600),el=(.200,.510),wr=(.265,.430),fi=(.310,.375),ar=.050,cu=.15,belt=(.435,.475),hem=.110,th=(.080,.360),kn=(.145,.220),an=(.185,.070),nk=(.695,-.40),fx=.070,hu=.030,hd=.0,pad=(.075,.225,.545,.685),uc=(88,28,38),long=(.270,.205,-.040))
C['wren1']=dict(sh=(.125,.620),el=(.200,.535),wr=(.265,.460),fi=(.305,.425),ar=.045,cu=.05,belt=(.435,.500),hem=.330,th=(.075,.420),kn=(.190,.225),an=(.240,.070),nk=(.725,-.30),fx=.060,hu=.035,hd=.0)
C['wren2']=dict(sh=(.120,.625),el=(.210,.545),wr=(.310,.480),fi=(.355,.455),ar=.045,cu=.15,belt=(.495,.535),hem=.335,th=(.075,.420),kn=(.185,.225),an=(.235,.070),nk=(.715,-.20),fx=.060,hu=.035,hd=.0,pad=(.070,.205,.580,.710),uc=(170,158,136))
C['wren3']=dict(sh=(.115,.620),el=(.175,.520),wr=(.225,.450),fi=(.250,.395),ar=.043,cu=.10,belt=(.475,.515),hem=.270,th=(.075,.400),kn=(.145,.235),an=(.180,.070),nk=(.700,-.20),fx=.060,hu=.035,hd=.0,flap=(.048,.220),pad=(.065,.200,.560,.705),uc=(150,134,100),seg="q_=(x<-.05)&(y<.40)&(y>.18)"+_sk)
for k_ in('wren1','wren2','wren3'):C[k_]['seg']=C[k_].get('seg','')+"\nq_=(z>.095)&(y>.565)&(x<-.045)&(R>G*1.25)&(R<150)|(z>.20)&(y>.58)&(x<-.05)"+_hd
C['tavi1']=dict(sh=(.130,.670),el=(.205,.560),wr=(.265,.475),fi=(.300,.420),ar=.052,cu=None,belt=(.455,.505),hem=.350,th=(.070,.400),kn=(.105,.225),an=(.140,.070),nk=(.775,-.50),fx=.070,hu=.030,hd=.0,tail=(-.010,.430),tailw=.42,tc='red')
C['tavi2']=dict(sh=(.120,.640),el=(.200,.550),wr=(.260,.480),fi=(.290,.430),ar=.050,cu=.25,belt=(.465,.505),hem=.345,th=(.070,.400),kn=(.125,.225),an=(.165,.070),nk=(.775,-.40),fx=.070,hu=.030,hd=.0,pad=(.065,.205,.630,.740),tail=(-.010,.470),tailw=.42,tc='red',uc=(28,52,110))
C['tavi3']=dict(sh=(.150,.620),el=(.225,.520),wr=(.270,.440),fi=(.290,.385),ar=.052,cu=.10,belt=(.405,.445),hem=.150,th=(.075,.360),kn=(.140,.205),an=(.180,.070),nk=(.720,-.30),fx=.070,hu=.030,hd=.0,flap=(.050,.200),pad=(.095,.280,.565,.705),tail=(-.010,.420),tailw=.42,tc='red',long=(.240,.200,.000),uc=(28,52,110))
_G=lambda w,**k:dict(w=w,**k)
W['varek']=_G('flail',s=.95,g=(.18,.42))
W['sable']=_G('scissors',s=.82,g=(.20,.38))
W['thalos']=_G('anchor',s=.86,g=(.22,.50))
C['thalos1']['seg']=C['thalos1']['seg'].replace("teal&(az>.16)&(y<.37)&(y>.11)&(x>-.045)","(az>.145+(.37-y)*.75)&(y<.36)&(y>.11)&(x>-.045)&~inarm")
C['thalos3']['at']=dict(fi=(.075,.285,.310),wr=(.045,.355,.285),el=(.005,.455,.235))
_leg=lambda q:"\nq_="+q+"\nfor k_ in sd:sd[k_]=sd[k_]&~q_\nsd['legL']|=q_&(z<-.02);sd['legR']|=q_&(z>.02)"
C['rio3']['seg']="q_=(x>-.055)&(az<.07+(.40-y)*.75)&(az>.02)&(y<.36)"[:0]+_leg("(x>-.055)&(az<.07+(.40-y)*.75)&(az>.02)&(y<.36)")
C['tavi3']['seg']=_leg("(x>-.065)&(az<.185)&(az>.04)&(y<.24)&~((x>.02)&(az<.066)&(y>.18))")
for k_,a_ in dict(tavi1="(x<-.075)&(y<.42)&(z<.03)|(z<-.19)&(y<.36)&(y>.10)&(x<.0)",tavi2="(x<-.060)&(y<.47)&(z<.05)&(R>G*1.6)|(z<-.185)&(y<.42)&(y>.13)&(x<-.0)",tavi3="(x<-.165)&(y<.42)&(z<.05)|(z<-.235)&(y<.32)&(x<-.0)").items():C[k_]['seg']=C[k_].get('seg','')+"\nsd['tail']&=(z<.05)&(y>.06)\nq_=~inarm&("+a_+")"+_sk.replace('skirt','tail')
for k_,a_ in dict(thalos1=dict(th=(.010,.32,.09),el=(.005,.475,.245),sh=(.01,.55,.15)),thalos2=dict(th=(.0,.32,.09),kn=(.005,.195,.2),sh=(.0,.555,.165)),thalos3=dict(th=(.005,.30,.08),kn=(.02,.17,.155),sh=(.0,.57,.15)),tavi1=dict(th=(.005,.40,.07),kn=(.015,.225,.105)),tavi2=dict(th=(.01,.40,.07)),tavi3=dict(th=(.01,.36,.075),kn=(.02,.205,.14)),sable3=dict(th=(.01,.33,.08),kn=(.02,.195,.155),sh=(.0,.56,.145))).items():C[k_].setdefault('at',{}).update(a_)
C['rio3']['seg']+="\nq_=(az>.245)&(y>.065)&(y<.20)"+_sk
C['tavi2']['seg']=C['tavi2']['seg'].replace("(z<-.185)&(y<.42)&(y>.13)&(x<-.0)","(z<-.195)&(y<.40)&(y>.10)")
W['varek']=_G('flail',mod='weapons2',s=(.90,.90,.90),g=(.16,.44))
W['bram']=_G('shield',mod='weapons2',s=(.92,.92,.92),g=(.34,.34),ro=90,off=(0,.34,.055),zl=(.0966,.0966,.0966),along=[0,0,1])
W['sable']=_G('scissors',mod='weapons2',s=(.84,.84,.84),g=(.18,.36),pv=.618)
W['thalos']=_G('anchor',mod='weapons2',s=(.84,.84,.84),g=(.20,.50))
W['rio']=_G('cymbal',mod='weapons2',s=(.82,.82,.82),g=(.34,.34),ro=90,off=(0,.34,.062),two=1)
W['wren']=_G('slingshot',mod='weapons2',s=(.80,.80,.80),g=(.15,.15),ro=90)
W['tavi']=_G('telescope',mod='weapons2',s=(.80,.80,.80),g=(.10,.40))
C['rio1']['paint']="""
def paint(T,lm,pm):# the coat's pale lining ran onto the back of the trousers
    s=((lm==kk('legL'))|(lm==kk('legR')))&(pm[...,1]>.243)&(T.min(-1)>42);k=np.clip(T.mean(-1,keepdims=True)/170,.6,1.15)
    T[s]=(np.array((36,27,22))*k)[s];print('trousers',s.sum());return T
"""
C['sable1']['paint']="""
def paint(T,lm,pm):# a white shine was painted onto the top of the hood
    T=T.astype(np.float32);l=T.mean(-1);g=(T.max(-1)-T.min(-1))<26;y=np.clip((pm[...,1]-.80)/.05,0,1);x=np.where(lm==kk('head'),l,0);f=np.where((lm==kk('head'))&g&(l>58),(58+(l-58)*.12)/np.maximum(l,1),1);T*=(1-(1-f)*y)[...,None];return T
"""

for k_ in('bram2','bram3','varek1','varek2','varek3','thalos2','tavi2'):C[k_]['skin']=True
C['tavi2']['skin']=dict(col=(28,52,110))
for k_ in('mirelle2','bruna2','bruna3','rowan1','rowan3','kasim3','thalos2'):C[k_]['skin']=True

for k_ in C:
    if 'pad' in C[k_] and k_[:-1] in('kasim','rowan','marla','bruna','mirelle','varek','bram','sable','thalos','rio','wren','tavi'):C[k_]['padrig']=True
C['thalos2'].update(sleeve=(.045,.047,(20,46,72)),cufflid=(20,46,72));C['rowan3'].update(sleeve=(.046,.046,(30,34,46)))
C['thalos2']['cu']=.22
C['thalos2'].update(cuffto=.42,skin=dict(col=(14,34,56)))
C['rowan1']['padrig']=dict(capz=5)
C['tavi2']['padcol']='(_R>_B*1.05)'
C['tavi2']['padcol']='(_R>_B*1.05)|(abs(_pz)>.115)'
C['tavi3'].update(padcol='(_R>_B*1.05)|(abs(_pz)>.15)',skin=dict(col=(28,52,110)))
C['mirelle2']['sleeve']=(.050,.050,(205,192,164),.25)
C['mirelle2'].update(sleeve=None,G=dict(eb=(-.065,.055)))

for k_ in('rowan3','thalos2'):C[k_]['nonear']=1
C['mirelle2'].update(padadd="(_R-_B>62)&(_py>.52)",G={},nonear=1)
C['mirelle2']['shb']=(-.09,.09)
C['mirelle2'].update(sleeve=(.041,.043,(205,192,164),.25))
for q_ in('sleeve','padadd','nonear','shb'):C['mirelle2'].pop(q_,None)
C['mirelle2']['G']=dict(eb=(-.055,.045))
C['bruna3']['G']=dict(eb=(-.055,.045));C['sable3']['G']=dict(eb=(-.045,.04))
C['bruna3'].update(sleeve=(.046,.050,(34,52,28)));C['bruna3']['G'].update(puff=dict(armL=.85,armR=.85))
C['bruna3'].update(sleeve=(.036,.047,(34,52,28)),padrig=dict(k=.72,max=78));C['bruna3']['G'].update(puff=dict(armL=.5,armR=.5))
for k_ in('kasim2','rowan2','mirelle3','sable2','rio2','rio3','wren2','wren3','thalos1','thalos3'):C[k_].pop('padrig',None)
for k_ in('marla1','marla3'):C[k_]['skin']=True
C['marla2'].pop('padrig',None)

# Dec 26, after Art Check's second look: pieces that belonged to the wrong part
C['bruna3'].update(relab=[("is_('torso cuffL cuffR')&(az>.150)&(y>.38)&(y<.57)&(G>R*1.02)&(G>B*1.05)",'arm*')],droparm=1,sleeve=(.036,.058,(34,52,28)))
C['kasim3']['relab']=[("is_('padL padR')&(y>.638)&(az<.152)",'head')]
C['thalos2']['relab']=[("is_('cape legL legR')&(x<-.090)&(x>-.158)&(y<.300)&(az<.09)",'skirt')]
C['tavi2']['relab']=[("is_('padL padR')&(y>.742)",'torso')]+[("is_('padL padR')&(R<B*1.1)&(y>.685)&(az<.118)",'torso')]+[("is_('padL padR')&(R<B*1.1)&(y>.67)&by('torso')",'torso')]*4
C['tavi2']['skin']=dict(col=(3,46,94),bulge=.0)
C['tavi2']['relab']+=[("is_('padL padR')&(R<B*1.1)&(y<.665)&(az>.10)",'arm*'),("is_('padL padR')&(R<B*1.1)",'torso')];C['tavi2'].update(padlid=(118,84,34),uc=(3,46,94))
C['sable3']['relab']=[("is_('padL padR')&(y>.585)&(az<.118)&(R>B*.8)&(B>G*1.35)",'cape'),("is_('padL padR')&(y>.600)&(az<.105)",'torso'),("is_('cape')&(x>-.150)&(y>.470)&(y<.585)&((az>.168)|((az>.118)&(y>.540)&(x>-.135)))",'pad*')]
C['sable3'].update(uc=(17,16,19),skin=dict(col=(17,16,19)),padlid=(17,16,19))
C['sable3']['relab']=[("is_('padL padR')&(y>.585)&(az<.118)&(R>B*.8)&(B>G*1.35)",'cape'),("is_('padL padR')&(y>.605)&(az<.108+(y-.60)*.6)",'head'),("is_('cape')&(x>-.150)&(y>.450)&(y<.585)&((az>.168)|((az>.150)&(x>-.125)&(y<.54)&(R+G+B>150))|((az>.098)&(y>.535)&(x>-.138)&(B<G*1.35)))",'pad*')]
C['sable3']['relab'][2]=("is_('cape')&(x>-.150)&(y>.470)&(y<.590)&((az>.168)|((az>.118)&(y>.540)&(x>-.135))|((az>.090)&(y>.540)&(R>B*1.25)&(R+G+B>150)))",'pad*')
C['bruna3'].update(sleeve=(.034,.043,(34,52,28)),cuffloft=1)
C['bruna3']['knee']=dict(z=.165,w=.062,y=(.095,.238),x=.02,col=(44,38,32),cut=(.098,.30),kx=.062);C['rowan3']['knee']=dict(z=.133,w=.050,y=(.165,.310),x=.095,col=(20,26,38),cut=(.165,.36),kx=.10)
C['bruna3']['relab'].append(("is_('skirt')&(z>-.105)&(z<.114)&(x>.086+(.38-y)*.12)&(y<.375)",'flap'))
for k_ in('bruna3','rowan3'):C[k_].setdefault('G',{})['kb']=(-.065,.065)
C['rowan3']['knee'].update(tight=(.31,.42))
C['bruna3']['knee'].update(nocloth=1)
