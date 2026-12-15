# Re-tie Kai's shell to one spine bone (rigid) and his belly off the thigh bones. Writes models/kai-N.glb in place (backup in /tmp).
import json,struct,numpy as np,io,sys,shutil,os
from PIL import Image
s=int(sys.argv[1]);dry='--dry' in sys.argv
fn='models/kai-%d.glb'%s;bk='/tmp/kai-%d.orig.glb'%s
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
shell=np.zeros(len(P),bool)
hc=(bp['Head']+bp['head_end'])/2;CF={1:(None,0,False),2:(.36,-.08,True),3:(None,0,False)}[s]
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
  if n>=12 and lf<.4 and cy>-.55 and (teal or (behind>.6 and af<.5)) and inhead<(.3 if CF[2] else .5) and np.mean(zb)<=CF[1] and not (CF[2] and hd>.9 and not teal):shell|=m
  if '--isl' in sys.argv and n>=30 and shell[m].all():print(n,'ctr',P[m].mean(0).round(2),'inh %.2f fr %.2f zb %.2f'%(inhead,np.mean(zb)>0,np.mean(zb)),'beh %.2f'%behind,'rgb',c.round(0),'hd %.2f lf %.2f'%(hd,lf),'SEL' if shell[m].all() else '')
# transition pieces: teal islands that touch the shell but are not shell (between shell and arms/legs)
key=np.round(P,4);_,wid0=np.unique(key,axis=0,return_inverse=True);wid0=wid0.ravel()
sw=np.zeros(wid0.max()+1,bool);sw[wid0[shell]]=True;transv=np.zeros(len(P),bool)
for root in np.unique(isl):
  m=isl==root
  if shell[m].all():continue
  c=C[m].mean(0)
  skin=c[0]>90 and c[1]-c[0]>45
  lfx=np.mean([d in limbx for d in dom[m]])
  if not skin and lfx<.5 and sw[wid0[m]].any() and np.mean(np.linalg.norm(P[m]-hc,axis=1)<hr*1.05)<.3:transv|=m
print('transition',transv.sum())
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
for v in np.where(belly)[0]:
  acc_={}
  for k in range(4):
    jj=remap.get(J[v,k],J[v,k]);acc_[jj]=acc_.get(jj,0)+W[v,k]
  it=sorted(acc_.items(),key=lambda t:-t[1])[:4]+[(0,0)]*4
  J2[v]=[t[0] for t in it[:4]];W2[v]=[t[1] for t in it[:4]]
# HEAD: everything inside the head goes 100% to the Head bone (solid skull), short blend at the neck
HD=ix['Head'];hw=np.array([W[v][list(J[v]).index(HD)] if HD in J[v] else 0 for v in range(len(P))])
core=(hw>.5)&~shell
lo,hi=np.percentile(P[core],2,axis=0),np.percentile(P[core],98,axis=0);pad=(hi-lo)*.03;lo-=pad;hi+=pad
armx={'LeftForeArm','RightForeArm','LeftHand','RightHand','LeftArm','RightArm'}
inbox=np.all((P>=lo)&(P<=hi),axis=1)&~shell&np.array([d not in armx for d in dom])
neckband=(hi[1]-lo[1])*.12
headv=inbox&(P[:,1]>lo[1]+neckband)
band=inbox&~headv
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
for root in np.unique(isl):
  m=isl==root
  if m.sum()<4:continue
  c=C[m].mean(0)
  if not shell[m].any() and ((np.median(distR[m])<.11 and c[0]>=c[1]-5 and c[0]<130 and c[1]<95) or (np.median(distR[m])<.085 and c[1]-c[0]<40)):handle|=m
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
free&=~rig
print('harmonic free',free.sum())
for it_ in range(300):
  acc_=np.zeros_like(WW);deg=np.zeros(nw)
  np.add.at(acc_,E_[:,0],WW[E_[:,1]]);np.add.at(acc_,E_[:,1],WW[E_[:,0]]);np.add.at(deg,E_[:,0],1);np.add.at(deg,E_[:,1],1)
  new=acc_/np.maximum(deg,1)[:,None];WW[free]=new[free]
for v in range(len(P)):
  w=WW[wid0[v]];o=np.argsort(-w)[:4];ww=w[o];ww=ww/ww.sum();J2[v]=o;W2[v]=ww
put(at['JOINTS_0'],J2);put(at['WEIGHTS_0'],W2)
open(fn,'wb').write(b);print('wrote',fn)
