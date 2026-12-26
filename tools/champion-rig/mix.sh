# mix.sh out size "model clip:t:az ..." lines on stdin: one row per line
o=$1;z=$2;i=0;rm -f /tmp/w/mx-*.jpg;while read m sp;do i=$((i+1));a="";c=0;for s in $sp;do a="$a $s:8:1.25:.58";c=$((c+1));done;echo "$m|/tmp/w/mx-$i.jpg|$z|$c|$a";done | xargs -P4 -d '\n' -I{} bash -c 'IFS="|" read -r m f z c a <<< "{}"; bash /tmp/w/p.sh "$m" $f $z $c $a' ; python3 - $o <<'E'
import sys,glob
from PIL import Image
F=sorted(glob.glob('/tmp/w/mx-*.jpg'),key=lambda f:int(f.split('-')[-1][:-4]));I=[Image.open(f) for f in F];W=max(i.width for i in I);S=Image.new('RGB',(W,sum(i.height for i in I)));y=0
for i in I:S.paste(i,(0,y));y+=i.height
S.save(sys.argv[1],quality=85)
E
