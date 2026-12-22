# A seamless hedge tile: painted leaves in the colors of Albert's wall picture (maze-objects/wall-concept.png).  python3 leaf.py out.webp
import random,math,sys
from PIL import Image,ImageDraw
random.seed(7);N=256;S=4;W=N*S
im=Image.new('RGB',(W,W),(24,66,28));d=ImageDraw.Draw(im)
def leaf(x,y,a,l,w,c):
    ca,sa=math.cos(a),math.sin(a);P=[]
    for i in range(17):
        t=i/16;P.append((t*l,w*math.sin(math.pi*t**.8)))
    P+=[(p,-q) for p,q in reversed(P)]
    for ox in(-W,0,W):
        for oy in(-W,0,W):
            Q=[(x+ox+p*ca-q*sa,y+oy+p*sa+q*ca) for p,q in P]
            if max(q[0] for q in Q)<0 or min(q[0] for q in Q)>W or max(q[1] for q in Q)<0 or min(q[1] for q in Q)>W:continue
            d.polygon(Q,fill=c,outline=tuple(int(v*.62) for v in c),width=S)
            d.line([Q[1],(x+ox+l*.8*ca,y+oy+l*.8*sa)],fill=tuple(int(v*.82) for v in c),width=S)
for layer,(c0,n) in enumerate([((34,92,36),420),((52,122,44),380),((78,150,56),260),((112,178,72),90)]):
    for _ in range(n):
        k=random.uniform(.88,1.12);leaf(random.random()*W,random.random()*W,random.random()*6.283,random.uniform(20,30)*S,random.uniform(5,7.5)*S,tuple(int(v*k) for v in c0))
im.resize((N,N),Image.LANCZOS).save(sys.argv[1],quality=82)
