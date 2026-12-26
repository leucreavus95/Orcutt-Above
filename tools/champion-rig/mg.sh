# mg.sh names : plates turned, new mesh with the clips there are
cd /tmp/rt;for n in "$@";do (D=/tmp/c/$n;c=clips.json;grep -q padrig $D/rf.flag 2>/dev/null&&{ node padpost.mjs $n;c=clips2.json; };node mkglb.mjs $D/rf $D/rf $D/rf.jpg $D/sol.glb $D/$c >/dev/null 2>/tmp/w/mk-$n.txt)& done;wait
