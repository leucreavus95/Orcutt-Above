# ck.sh out size < lines "model clip:t:az:el:zoom:fy ..." 
o=$1;z=$2;i=0;rm -f /tmp/w/ckx-*.jpg;while read m sp;do i=$((i+1));c=$(echo $sp|wc -w);echo "$m|/tmp/w/ckx-$i.jpg|$z|$c|$sp";done | xargs -P4 -d '\n' -I{} bash -c 'IFS="|" read -r m f z c a <<< "{}"; bash /tmp/w/p.sh "$m" $f $z $c $a'
python3 - $o <<'P'
import sys,glob
from PIL import Image
F=sorted(glob.glob('/tmp/w/ckx-*.jpg'),key=lambda f:int(f.split('-')[-1][:-4]));I=[Image.open(f) for f in F];W=max(i.width for i in I);S=Image.new('RGB',(W,sum(i.height for i in I)));y=0
for i in I:S.paste(i,(0,y));y+=i.height
S.save(sys.argv[1],quality=85)
P
