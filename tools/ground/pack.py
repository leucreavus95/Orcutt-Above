# Joins the baked tiles into models/realm/ground.webp. Each tile is stored as sqrt(light / average / 3), so the region colours decide the colour.
import os,tempfile
import numpy as np
from PIL import Image
K='grass basalt marble litter snow paving dirt sand noise'.split();S=np.zeros((512*9,512,3),np.uint8)
for i,k in enumerate(K):
    a=np.asarray(Image.open(os.path.join(tempfile.gettempdir(),'ground-'+k+'.png')).convert('RGB'),np.float32)/255
    if k!='noise':
        l=np.where(a<=.04045,a/12.92,((a+.055)/1.055)**2.4);m=l.mean((0,1));f=l/m;a=np.sqrt(np.clip(f/3,0,1));print(k,[round(float(x),3) for x in m],float((f>3).mean()))
    S[i*512:i*512+512]=(a*255+.5).astype(np.uint8)
Image.fromarray(S).save(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../models/realm/ground.webp'),quality=82,method=6)
