# outline and size: /tmp/ico7/raw-*.png -> <repo>/art/icons/<id>-<n>.webp, and one picture of all
from PIL import Image,ImageFilter
import sys
D='/home/user/s7/art/icons/';S=Image.new('RGB',(7*200,3*200),(60,50,40))
for x,h in enumerate('chain boar sab ray drum bow panda'.split()):
  for n in(1,2,3):
    i=Image.open(f'/tmp/ico7/raw-{h}-{n}.png').convert('RGBA');b=i.getchannel('A').getbbox()
    if min(b[:2])<3 or max(b[2:])>765:print('CUT OFF',h,n,b)
    b=(b[0]-24,b[1]-24,b[2]+24,b[3]+24);i=i.crop(b);s=440/max(i.size);i=i.resize((round(i.width*s),round(i.height*s)),Image.LANCZOS)
    a=i.getchannel('A').point(lambda v:255*(v>90)).filter(ImageFilter.MaxFilter(13)).filter(ImageFilter.GaussianBlur(1.6))
    o=Image.new('RGBA',i.size,(18,13,16,0));o.putalpha(a);o.alpha_composite(i);b=o.getchannel('A').point(lambda v:255*(v>40)).getbbox();o=o.crop(b)
    s=128*.86/max(o.size);o=o.resize((round(o.width*s),round(o.height*s)),Image.LANCZOS);q=Image.new('RGBA',(128,128));q.paste(o,((128-o.width)//2,(128-o.height)//2));q.save(f'{D}{h}-{n}.webp',quality=90,method=6)
    m=q.resize((200,200));S.paste(m,(x*200,(n-1)*200),m)
S.save('/tmp/w/ic8.jpg',quality=92)
