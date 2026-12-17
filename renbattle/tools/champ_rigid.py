# Generic champion bake (from Kai's). CID env picks the champion; shell rules only run for kai.
# Re-tie Kai's shell to one spine bone (rigid) and his belly off the thigh bones. Writes models/kai-N.glb in place (backup in /tmp).
import json,struct,numpy as np,io,sys,shutil,os
from PIL import Image
s=int(sys.argv[1]);dry='--dry' in sys.argv
import os as _os;CID=_os.environ.get('CID','kai')
fn=_os.environ.get('OUT','models/%s-%d.glb'%(CID,s));bk='/tmp/%s-%d.orig.glb'%(CID,s)
if not os.path.exists(bk):shutil.copy(fn,bk)
b=bytearray(open(bk,'rb').read());jl=struct.unpack('<I',b[12:16])[0];j=json.loads(b[20:20+jl]);B0=20+jl+8
nodes=j['nodes'];sk=j['skins'][0];names=[nodes[i]['name'] for i in sk['joints']];ix={n:i for i,n in enumerate(names)}
pr=j['meshes'][0]['primitives'][0];at=pr['attributes']
DT={5126:np.float32,5121:np.uint8,5123:np.uint16,5122:np.int16,5120:np.int8,5125:np.uint32}
def view(i):
  a=j['accessors'][i];bv=j['bufferViews'][a['bufferView']];n={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}[a['type']];dt=DT[a['componentType']]
  off=B0+bv.get('byteOffset',0)+a.get('byteOffset',0);isz=np.dtype(dt).itemsize;st=bv.get('byteStride') or n*isz
  return a,dt,n,off,st,isz
def acc(i):
  a,dt,n,off,st,isz=view(i);raw=np.frombuffer(bytes(b[off:off+a['count']*st]),np.uint8).reshape(-1,st)[:,:n*isz].copy()
  x=np.frombuffer(raw.tobytes(),dt).reshape(-1,n).astype(float)
  if a.get('normalized'):x/={np.int16:32767,np.uint16:65535,np.uint8:255,np.int8:127}[dt]
  return x
def put(i,x):
  a,dt,n,off,st,isz=view(i)
  if a.get('normalized'):x=np.round(x*{np.uint16:65535,np.uint8:255}[dt])
  x=x.astype(dt)
  for k in range(a['count']):b[off+k*st:off+k*st+n*isz]=x[k].tobytes()
P=acc(at['POSITION']);UV=acc(at['TEXCOORD_0']);J=acc(at['JOINTS_0']).astype(int);W=acc(at['WEIGHTS_0']);W=W/W.sum(1,keepdims=True)
IBM=acc(sk['inverseBindMatrices']).reshape(-1,4,4).transpose(0,2,1)  # column-major
bp={n:np.linalg.inv(IBM[i])[:3,3] for n,i in ix.items()}
mat=j['materials'][pr['material']];ti=mat['pbrMetallicRoughness']['baseColorTexture']['index'];tx=j['textures'][ti]
img=j['images'][tx['source'] if 'source' in tx else list(tx['extensions'].values())[0]['source']];bv=j['bufferViews'][img['bufferView']]
im=np.asarray(Image.open(io.BytesIO(bytes(b[B0+bv.get('byteOffset',0):B0+bv.get('byteOffset',0)+bv['byteLength']]))).convert('RGB')).astype(float)
H,Wd=im.shape[:2];C=im[np.clip((UV[:,1]*H).astype(int),0,H-1),np.clip((UV[:,0]*Wd).astype(int),0,Wd-1)]
dom=np.array([names[J[i,W[i].argmax()]] for i in range(len(P))])
# geometry frame from bones (mesh space)
hip,sp,neck=bp['Hips'],bp['Spine01'],bp['neck'];lu,ru=bp['LeftUpLeg'],bp['RightUpLeg'];ls,rs=bp['LeftShoulder'],bp['RightShoulder']
up=neck-hip;Ht=np.linalg.norm(up);up/=Ht
print(s,'hip',hip.round(2),'neck',neck.round(2),'upleg y',lu[1].round(2),'zSpine',sp[2].round(2))
y=(P-hip)@up/Ht          # 0 at hips, 1 at neck
zc=sp[2];fwd=1.0 if (bp['headfront'][2]-bp['Head'][2])>0 else -1.0
back=(P[:,2]-zc)*fwd     # negative = behind spine
idx=acc(pr['indices']).astype(int).reshape(-1,3)
par=np.arange(len(P))
def f(a):
  while par[a]!=a:par[a]=par[par[a]];a=par[a]
  return a
for t in idx:
  a,b_,c=f(t[0]),f(t[1]),f(t[2]);par[b_]=a;par[c]=a
isl=np.array([f(i) for i in range(len(P))])
limbx={'LeftForeArm','RightForeArm','LeftHand','RightHand','LeftLeg','RightLeg','LeftFoot','RightFoot','LeftToeBase','RightToeBase'}
def _segd(X,a,b):
  ab=b-a;t=np.clip(((X-a)@ab)/(ab@ab),0,1);return np.linalg.norm(X-(a+t[:,None]*ab),axis=1)
_ad=np.full(len(P),9.0)
for sd in ('Left','Right'):
  A_,F_,H_=bp[sd+'Arm'],bp[sd+'ForeArm'],bp[sd+'Hand'];_ad=np.minimum.reduce([_ad,_segd(P,A_,F_),_segd(P,F_,H_)])
_am=np.isin(dom,['LeftArm','RightArm','LeftForeArm','RightForeArm']);armR=np.median(_ad[_am])
print('armR %.3f'%armR)
_HD=ix['Head'];_hw=np.array([W[v][list(J[v]).index(_HD)] if _HD in J[v] else 0 for v in range(len(P))])
_hc=P[_hw>.5];_hlo,_hhi=np.percentile(_hc,.3,axis=0),np.percentile(_hc,99.9,axis=0)
upperHead=lambda X:np.all((X>=_hlo)&(X<=_hhi),axis=1)&(X[:,1]>_hlo[1]+.5*(_hhi[1]-_hlo[1]))
shell=np.zeros(len(P),bool)
hc=(bp['Head']+bp['head_end'])/2;CF=(None,0,True)
hr=CF[0] or np.linalg.norm(bp['head_end']-bp['Head'])/2
print('head r %.2f'%hr)
from collections import Counter
for root in np.unique(isl):
  m=isl==root;n=m.sum();c=C[m].mean(0);lf=np.mean([d in limbx for d in dom[m]])
  zb=(P[m,2]-hip[2])*fwd;behind=np.mean(zb<-.28*Ht)
  hd=np.mean(dom[m]=='Head')
  teal=c[0]<80 and c[1]-c[0]>50 and c[2]-c[0]>45
  cy=((P[m]-hip)@up).mean()/Ht;far=np.mean(zb)<-.45
  inhead=np.mean(np.linalg.norm(P[m]-hc,axis=1)<hr*1.1);front=np.mean(zb)>0
  af=np.mean([d in ('LeftArm','RightArm','LeftForeArm','RightForeArm','LeftHand','RightHand') for d in dom[m]])
  dark=c.mean()<125
  nearArm=np.median(_ad[m])<armR*1.5 and P[m,1].mean()<(bp['LeftShoulder'][1]+bp['RightShoulder'][1])/2
  _hzc=(_hlo[2]+_hhi[2])/2;_hzd=(_hhi[2]-_hlo[2])/2
  if np.mean(upperHead(P[m]))>.4 and P[m,2].mean()>_hzc-.6*_hzd:continue
  if n>=4 and lf<.4 and cy>-.3 and behind>.7 and not nearArm and ((inhead<.3 and hd<.35) or ((dark or (c.mean()<150 and P[m,2].mean()<(_hlo[2]+_hhi[2])/2-.6*(_hhi[2]-_hlo[2])/2)) and behind>.85 and (inhead<.5 or P[m,2].mean()<(_hlo[2]+_hhi[2])/2-.6*(_hhi[2]-_hlo[2])/2) and (np.mean(upperHead(P[m]))<.5 or P[m,2].mean()<(_hlo[2]+_hhi[2])/2-.6*(_hhi[2]-_hlo[2])/2))):shell|=m
  if '--isl' in sys.argv and n>=30 and shell[m].all():print(n,'ctr',P[m].mean(0).round(2),'inh %.2f fr %.2f zb %.2f'%(inhead,np.mean(zb)>0,np.mean(zb)),'beh %.2f'%behind,'rgb',c.round(0),'hd %.2f lf %.2f'%(hd,lf),'SEL' if shell[m].all() else '')
# transition pieces: teal islands that touch the shell but are not shell (between shell and arms/legs)
key=np.round(P,4);_,wid0=np.unique(key,axis=0,return_inverse=True);wid0=wid0.ravel()
sw=np.zeros(wid0.max()+1,bool);sw[wid0[shell]]=True;transv=np.zeros(len(P),bool)
for root in np.unique(isl):
  m=isl==root
  if shell[m].all():continue
  c=C[m].mean(0)
  skin=c[0]>90 and c[1]-c[0]>45
  lfx=np.mean([d in limbx or d in ('LeftArm','RightArm') for d in dom[m]])
  if not skin and lfx<.5 and sw[wid0[m]].any() and np.mean(np.linalg.norm(P[m]-hc,axis=1)<hr*1.05)<.3:transv|=m
print('transition',transv.sum())
# Kai: the dark lining under the shell edge is part of the shell (solid), not a blend zone
import os
# never let the shell or its rim take part of the head (his crest/shell sits right behind it): head points stay head
_Hh,_Eh=bp['Head'],bp['head_end'];_Lh=np.linalg.norm(_Eh-_Hh);_ch=(_Hh+_Eh)/2;_hzh=np.linalg.norm((P-_ch)[:,[0,2]],axis=1)
_hg=(P[:,1]>_Hh[1]+.1*_Lh)&(_hzh<_Lh*.5*1.45*.85)
print('head points freed from shell',(_hg&shell).sum(),'from rim',(_hg&transv).sum());shell&=~_hg;transv&=~_hg
# head-skin pieces the shell grabbed (light-teal skin painted on the back of his skull): they're head, not shell
_up=(P[:,1]>_Hh[1]+.1*_Lh)&(shell|transv)&(_hzh<_Lh*1.1);_fr=0;_skin=np.zeros(len(P),bool)
for root in np.unique(isl[_up]):
  m=isl==root;c=C[m].astype(int).mean(0)
  if c[1]>150 and c[2]>135 and c[0]<170 and abs(c[1]-c[2])<45:shell&=~m;transv&=~m;_fr+=m.sum();_skin|=m
print('head-skin pieces freed from shell',_fr)
transv0=transv.copy()
if s in (1,3):shell|=transv;transv[:]=False
if CID!='kai':shell[:]=False;transv[:]=False;transv0[:]=False;_skin[:]=False  # no shell on this champion
limb={'LeftArm','RightArm','LeftForeArm','RightForeArm','LeftHand','RightHand','Head','head_end','headfront','LeftLeg','RightLeg','LeftFoot','RightFoot','LeftToeBase','RightToeBase'}
nolimb=np.array([d not in limb for d in dom])
belly=nolimb&~shell&(y>-.25)&(y<1.1)
print('shell',shell.sum(),'belly',belly.sum(),'of',len(P))
np.save('/tmp/kshellsel%d.npy'%s,shell)
if '--sel' in sys.argv:print(Counter(dom[shell]).most_common(8));sys.exit()
if dry and False:
  import PIL.ImageDraw as D
  o=Image.new('RGB',(900,450),(40,36,64));d=D.Draw(o);sc=210
  for k,(ax,ox) in enumerate([(2,0),(0,450)]):
    other=0 if ax==2 else 2
    for i in np.argsort(P[:,other]*(1 if ax==2 else -1)):
      col=(255,60,60) if shell[i] else (255,220,0) if belly[i] else tuple(int(v*.6) for v in C[i])
      d.point((ox+225+P[i,ax]*sc,225-P[i,1]*sc),col)
    for n,q in bp.items():d.ellipse([ox+225+q[ax]*sc-3,225-q[1]*sc-3,ox+225+q[ax]*sc+3,225-q[1]*sc+3],fill=(80,160,255))
  o.save('/tmp/ksel%d.png'%s);sys.exit()
SPN=ix['Spine01'];J2=J.copy();W2=W.copy()
J2[shell]=[SPN,0,0,0];W2[shell]=[1,0,0,0]
# belly: thigh weight -> Hips, shoulder weight -> Spine02
remap={ix['LeftUpLeg']:ix['Hips'],ix['RightUpLeg']:ix['Hips'],ix['LeftShoulder']:ix['Spine02'],ix['RightShoulder']:ix['Spine02']}
for v in np.where(belly&False)[0]:
  acc_={}
  for k in range(4):
    jj=remap.get(J[v,k],J[v,k]);acc_[jj]=acc_.get(jj,0)+W[v,k]
  it=sorted(acc_.items(),key=lambda t:-t[1])[:4]+[(0,0)]*4
  J2[v]=[t[0] for t in it[:4]];W2[v]=[t[1] for t in it[:4]]
# LIMB PURITY: pieces that belong to an arm lose their leg ties (and leg pieces their arm ties): the auto-rig ties
# a hanging hand's bracer to the thigh beside it, which stretches into a tube when the arm lifts
ARMS={ix[n] for n in ('LeftArm','RightArm','LeftForeArm','RightForeArm','LeftHand','RightHand') if n in ix}
LEGS={ix[n] for n in ('LeftUpLeg','RightUpLeg','LeftLeg','RightLeg','LeftFoot','RightFoot','LeftToeBase','RightToeBase') if n in ix}
pur=0
for root in np.unique(isl):
  m=np.where(isl==root)[0]
  if shell[m].any():continue
  # Digby: his whole furry body (arms, legs, belly) is ONE piece; deciding 'arm piece or leg piece' for it turned all his
  # arm skin into leg and it stretched into flaps. The rule is for small separate pieces (bracers, boots) only.
  if CID!='kai' and len(m)>len(P)*.08:continue
  domb=[J2[v][int(np.argmax(W2[v]))] for v in m];fa=np.mean([d in ARMS for d in domb]);fl=np.mean([d in LEGS for d in domb])
  # a piece that is genuinely part arm AND part leg (Digby's fur: the arm skin runs into the thigh skin) is left alone:
  # forcing it to one side made his arm skin follow his thigh and stretch into flaps
  if CID!='kai' and min(fa,fl)>float(os.environ.get('PURMIN','-1' if CID=='digby' else '.15')):continue
  if fa>0 and fl>0:
    _ld=np.full(len(m),9.0)
    for sd in ('Left','Right'):_ld=np.minimum.reduce([_ld,_segd(P[m],bp[sd+'UpLeg'],bp[sd+'Leg']),_segd(P[m],bp[sd+'Leg'],bp[sd+'Foot'])])
    _k=np.round(P,4);_mk={tuple(x) for x in _k[m]}
    nbr=[i for i in range(len(P)) if isl[i]!=root and tuple(_k[i]) in _mk] if len(m)<400 else []
    na=sum(dom[i] in ('LeftArm','RightArm','LeftForeArm','RightForeArm','LeftHand','RightHand') for i in nbr);nl=sum(dom[i] in ('LeftUpLeg','RightUpLeg','LeftLeg','RightLeg','LeftFoot','RightFoot') for i in nbr)
    armside=na>nl if na!=nl else np.median(_ad[m])<np.median(_ld)
    if CID!='kai' and fa>=.5:armside=True  # a piece that is mostly arm never becomes leg
    bad,keep=(LEGS,ARMS) if armside else (ARMS,LEGS)
  else:bad,keep=(None,None)
  if not bad:continue
  main=Counter([d for d in domb if d in keep]).most_common(1)[0][0]
  for v in m:
    if not any(J2[v][k] in bad and W2[v][k]>0 for k in range(4)):continue
    acc_={}
    for k in range(4):
      jj=main if J2[v][k] in bad else J2[v][k];acc_[jj]=acc_.get(jj,0)+W2[v][k]
    it=sorted(acc_.items(),key=lambda t:-t[1])[:4]+[(0,0)]*4;J2[v]=[t[0] for t in it[:4]];W2[v]=[t[1] for t in it[:4]];pur+=1
print('limb purity fixed',pur)
# pommel/grip pieces right at the weapon hand that the rig tied to the thigh: they belong to the hand
RHi=ix['RightHand'];_dh=np.linalg.norm(P-bp['RightHand'],axis=1);gp=0
for root in np.unique(isl):
  m=np.where(isl==root)[0]
  if shell[m].any() or len(m)>200 or CID!='kai':continue  # other champions: the weapon lock covers the grip
  rawmix=any(dom[v] in ('RightForeArm','RightHand') for v in m) and any(dom[v] in ('RightUpLeg','RightLeg') for v in m)
  if (np.median(_dh[m])<armR*1.6 and any(J2[v][k] in LEGS and W2[v][k]>.2 for v in m for k in range(4))) or (rawmix and np.median(_dh[m])<armR*2.5):
    for v in m:J2[v]=[RHi,0,0,0];W2[v]=[1,0,0,0];gp+=1
print('grip pieces to hand',gp)

# HEAD: everything inside the head goes 100% to the Head bone (solid skull), short blend at the neck
HD=ix['Head'];hw=np.array([W[v][list(J[v]).index(HD)] if HD in J[v] else 0 for v in range(len(P))])
# head region by shape (Meshy ties much of Kai's head to the neck/spine, so 'already mostly Head' finds only a patch):
# everything above the head bone, within the head's width, that isn't shell or arm
armx={'LeftForeArm','RightForeArm','LeftHand','RightHand','LeftArm','RightArm'}
if CID!='kai':armx|={'LeftShoulder','RightShoulder','Spine02','Spine01','Spine','Hips'}  # head never takes shoulders or torso
_H,_E=bp['Head'],bp['head_end'];_L=np.linalg.norm(_E-_H);_c=(_H+_E)/2;_R=_L*.5*1.9
_hz=np.linalg.norm((P-_c)[:,[0,2]],axis=1)
inbox=(P[:,1]>_H[1]-.06*_L)&(_hz<_R)&~shell&np.array([d not in armx for d in dom])
lo=np.array([0,_H[1]-.06*_L,0]);hi=np.array([0,_E[1],0]);neckband=.16*_L
headv=inbox&(P[:,1]>lo[1]+neckband)
headv|=_skin&(P[:,1]>lo[1]+neckband)
# the 'hood' of skin joining the back of his skull to his shell: head-coloured skin above the neck goes with the head,
# so any stretch happens in the dark shell rim instead of across the back of his head
_Ci=C.astype(int);_teal=(_Ci[:,1]>110)&(_Ci[:,2]>100)&(np.abs(_Ci[:,1]-_Ci[:,2])<50)&(_Ci[:,0]<170)
_hood=_teal&(P[:,1]>lo[1]+neckband)&(_hz<_L*.9)&np.array([d not in armx for d in dom])&(shell|transv);shell&=~_hood;transv&=~_hood
print('hood skin added to head',(_hood&~headv).sum())
# whole pieces: a piece mostly inside the head is all head (feathers sticking out past the box come along),
# a piece mostly outside is left alone (no half-solid pieces that tear)
for root in np.unique(isl[inbox]):
  m=isl==root;f=headv[m].mean()
  if m.sum()>len(P)*.08:continue  # the main body mesh (head joined to body): keep the per-point head region and its neck blend
  if f>.5:headv|=m&~shell&np.array([d not in armx for d in dom])
  elif f>0 and not _skin[m].any():headv&=~m
headv|=(_skin&~_hood&(P[:,1]>lo[1]+neckband))  # after the piece rule; the hood itself blends (see below)
headv&=~_hood
band=inbox&~headv
# BACK CLOTH (Arlo stage 3): Meshy tied his half-cape (neck to hips, behind the body) to the Head bone, so it swung
# with every head turn. Any point below the head still led by Head/neck moves those weights to the upper back.
if CID!='kai':
  _S2=ix['Spine02'];_hn={ix[n] for n in ('Head','head_end','neck','headfront') if n in ix}
  _cape=np.array([d in ('Head','head_end','neck','headfront') for d in dom])&(P[:,1]<neck[1]-.04)&(P[:,2]*fwd<zc*fwd)&~headv
  for v in np.where(_cape)[0]:
    acc_={}
    for k in range(4):
      jb=int(J2[v,k]);jb=_S2 if jb in _hn else jb;acc_[jb]=acc_.get(jb,0)+W2[v,k]
    it=sorted(acc_.items(),key=lambda x:-x[1])[:4]+[(0,0)]*4;J2[v]=[a for a,_ in it[:4]];W2[v]=[w for _,w in it[:4]]
  print('back cloth moved off the head',int(_cape.sum()))
for v in np.where(headv)[0]:J2[v]=[HD,0,0,0];W2[v]=[1,0,0,0]
for v in np.where(band)[0]:
  f=(P[v,1]-lo[1])/neckband;acc_={}
  for k in range(4):acc_[J2[v,k]]=acc_.get(J2[v,k],0)+W2[v,k]*(1-f)
  acc_[HD]=acc_.get(HD,0)+f
  it=sorted(acc_.items(),key=lambda t:-t[1])[:4];tot=sum(t[1] for t in it);it+=[(0,0)]*4
  J2[v]=[t[0] for t in it[:4]];W2[v]=[t[1]/tot for t in it[:4]]
print('head rigid',headv.sum(),'neck band',band.sum(),'box y %.2f..%.2f'%(lo[1],hi[1]))
# HANDLE: brown pieces lying along the trident's line follow the hand only (rig tied the lower handle to the leg)
RHi=ix['RightHand'];mR=dom=='RightHand';Qr=P[mR];cenR=Qr.mean(0);axR=np.linalg.svd(Qr-cenR)[2][0]
dR=P-cenR;tR=dR@axR;distR=np.linalg.norm(dR-np.outer(tR,axR),axis=1)
handle=np.zeros(len(P),bool)
_tq=tR[mR];_tlo,_thi=np.percentile(_tq,1)-.03,np.percentile(_tq,99)+.03
for root in np.unique(isl):
  m=isl==root
  if m.sum()<4:continue
  c=C[m].mean(0)
  if not (_tlo<=np.median(tR[m])<=_thi):continue  # only along the trident itself, not the endless line through it
  if not shell[m].any() and ((np.median(distR[m])<.11 and c[0]>=c[1]-5 and c[0]<130 and c[1]<95) or (np.median(distR[m])<.085 and c[1]-c[0]<40)):handle|=m
if os.environ.get('NOHANDLE'):handle[:]=False
# Digby: his grey-brown fur matched the 'handle' colours, so the lock took fur from his forearm and upper arm (226 points
# on stage 1) and part of his shoulder followed the hand, sticking out in a wedge. Other champions: arm-led points stay arm.
if CID!='kai':handle&=~np.array([d in ('RightArm','RightForeArm','RightShoulder') for d in dom])
for v in np.where(handle)[0]:J2[v]=[RHi,0,0,0];W2[v]=[1,0,0,0]
print('handle',handle.sum(),Counter(dom[handle]).most_common(3))
# HARMONIC blend: transition pieces + 2 rings around shell and head edges get weights diffused from their fixed neighbours
nbn=len(names);Wd_=np.zeros((len(P),nbn))
for v in range(len(P)):
  for k in range(4):Wd_[v,J2[v,k]]+=W2[v,k]
nw=wid0.max()+1;WW=np.zeros((nw,nbn));np.add.at(WW,wid0,Wd_);cnt=np.bincount(wid0,minlength=nw)[:,None];WW/=cnt
E_=np.concatenate([idx[:,[0,1]],idx[:,[1,2]],idx[:,[2,0]]]);E_=wid0[E_];E_=E_[E_[:,0]!=E_[:,1]]
rig=np.zeros(nw,bool);rig[wid0[shell|headv|handle]]=True
RV=shell|headv|handle
WR=np.zeros((nw,nbn));np.add.at(WR,wid0[RV],Wd_[RV]);cr=np.bincount(wid0[RV],minlength=nw)[:,None];WW[rig]=(WR/np.maximum(cr,1))[rig]
free=np.zeros(nw,bool);free[wid0[transv]]=True
ring=rig.copy()
for r_ in range(2):
  nb_=np.zeros(nw,bool);nb_[E_[ring[E_[:,0]],1]]=True;nb_[E_[ring[E_[:,1]],0]]=True;ring|=nb_
free|=ring&~rig
# a wider soft band around the head only (head is fused to shell/hood/collar on stages 2-3): spread the bend over more points
_hr=np.zeros(nw,bool);_hr[wid0[headv]]=True;_ring2=_hr.copy()
for r_ in range(int(os.environ.get('HEADRINGS','5'))):
  nb_=np.zeros(nw,bool);nb_[E_[_ring2[E_[:,0]],1]]=True;nb_[E_[_ring2[E_[:,1]],0]]=True;_ring2|=nb_
_ah=np.zeros(nw,bool);_ah[wid0[np.array([d in armx for d in dom])]]=True
free|=_ring2&~rig&~_ah
_hw_=np.zeros(nw,bool);_hw_[wid0[_hood]]=True;free|=_hw_&~rig  # skin joining skull to shell: smooth blend between them
free&=~rig
_cw=np.zeros(nw,bool);_ac=[]
if s==1 and CID=='kai':
  _ac=[ix[n] for n in ('LeftArm','RightArm','LeftForeArm','RightForeArm','LeftHand','RightHand','LeftShoulder','RightShoulder') if n in ix]
  Ci=C.astype(int);cream=(Ci[:,0]>190)&(Ci[:,1]>170)&(Ci[:,0]-Ci[:,2]>25)&(P[:,1]<(ls[1]+rs[1])/2-.02)&(_ad>armR*1.15)
  _cw[wid0[cream]]=True;_cw&=~rig
  # grow one ring so the edge of the plate blends instead of tearing
  nb_=np.zeros(nw,bool);nb_[E_[_cw[E_[:,0]],1]]=True;nb_[E_[_cw[E_[:,1]],0]]=True;_cw|=nb_&~rig
  free|=_cw;print('cream blend region',_cw.sum())
print('harmonic free',free.sum())
for it_ in range(300):
  acc_=np.zeros_like(WW);deg=np.zeros(nw)
  np.add.at(acc_,E_[:,0],WW[E_[:,1]]);np.add.at(acc_,E_[:,1],WW[E_[:,0]]);np.add.at(deg,E_[:,0],1);np.add.at(deg,E_[:,1],1)
  new=acc_/np.maximum(deg,1)[:,None];WW[free]=new[free]
  if _cw.any():WW[np.ix_(_cw,_ac)]=0;WW[_cw]/=np.maximum(WW[_cw].sum(1,keepdims=True),1e-9)
# lining pieces (shell rim / belly-plate edge) never follow the arms: stops the side flap when an arm reaches forward
_armc=[] if s==1 else [ix[n] for n in ('LeftArm','RightArm','LeftForeArm','RightForeArm','LeftHand','RightHand','LeftShoulder','RightShoulder') if n in ix]
_lw=np.zeros(nw,bool);_lw[wid0[transv0]]=True;_lw&=~rig
_sv=WW[_lw][:,_armc].sum(1);WW[np.ix_(_lw,_armc)]=0;_rs=WW[_lw].sum(1,keepdims=True)
WW[_lw]=np.where(_rs>1e-6,WW[_lw]/np.maximum(_rs,1e-9),WW[_lw]);print('lining arm weight removed from',_lw.sum(),'mean',float(_sv.mean()) if len(_sv) else 0)
for v in range(len(P)):
  w=WW[wid0[v]];o=np.argsort(-w)[:4];ww=w[o];ww=ww/ww.sum();J2[v]=o;W2[v]=ww
put(at['JOINTS_0'],J2);put(at['WEIGHTS_0'],W2)
open(fn,'wb').write(b);print('wrote',fn)
