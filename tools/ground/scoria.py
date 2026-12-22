# A seamless crust of cooled lava: dark plates with a few cracks that still glow.  python3 scoria.py out.webp
import sys,numpy as np
from PIL import Image
rng=np.random.default_rng(11);N=512;n=46
P=rng.random((n,2))*N;tone=rng.uniform(.75,1.25,n);hot=rng.random(n)<.24
y,x=np.mgrid[0:N,0:N].astype(np.float32)
wx=x+5*np.sin(y/N*2*np.pi*5)+3*np.sin(x/N*2*np.pi*9);wy=y+5*np.sin(x/N*2*np.pi*4)+3*np.sin(y/N*2*np.pi*11)
D=[]
for a,b in P:
    dx=np.abs(wx-a);dx=np.minimum(dx,np.abs(N-dx));dy=np.abs(wy-b);dy=np.minimum(dy,np.abs(N-dy));D.append(np.hypot(dx,dy))
D=np.stack(D);o=np.argsort(D,0)[:2];d1,d2=np.take_along_axis(D,o,0);gap=d2-d1
noise=np.zeros((N,N),np.float32)
for f,a in((8,.5),(16,.3),(48,.25)):
    g=rng.random((f,f)).astype(np.float32);g=np.pad(g,((0,1),(0,1)),mode='wrap');u=np.arange(N)/N*f;i=u.astype(int);t=u-i;t=t*t*(3-2*t);A=g[i][:,i]*(1-t)+g[i][:,i+1]*t;B=g[i+1][:,i]*(1-t)+g[i+1][:,i+1]*t;noise+=a*(A*(1-t[:,None])+B*t[:,None]-.5)
base=np.array([92,76,72])[None,None]*(tone[o[0]]*(.78+.3*np.clip(gap/26,0,1))+noise*.5)[...,None]
glow=(hot[o[0]]|hot[o[1]])&(gap<16);k=np.clip(1-gap/6,0,1)
dark=base*(1-.85*k[...,None])
g=np.clip(1-gap/9,0,1)[...,None]*glow[...,None]
im=dark*(1-g)+np.array([255,128,34])*g
Image.fromarray(np.clip(im,0,255).astype(np.uint8)).resize((256,256),Image.LANCZOS).save(sys.argv[1],quality=84)
