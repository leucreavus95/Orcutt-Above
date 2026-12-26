n=$1; b=${n%?}; k=${n: -1}; D=/tmp/c/$n; cat /tmp/rig/base.mjs /tmp/rig/common.poses.js /tmp/rig/$b.poses.js > $D/m.mjs; cd /tmp/rt; cp $D/m.mjs /tmp/rt/_m-$n.mjs
FIT=100 NOSTR=1 node _m-$n.mjs $D/rf.json $D/clips.json $D/rf $k > $D/m.txt 2>&1 && node mkglb.mjs $D/rf $D/rf $D/rf.jpg $D/sol.glb $D/clips.json > /dev/null 2>/tmp/w/mk-$n.txt
rm -f _m-$n.mjs; { node inbody.mjs $n; node jump.mjs 60 $n | grep -v "P_\|^ *$\|^##"; grep -a "STRIKE\|rror" $D/m.txt; } > /tmp/w/o-$n.txt 2>&1; echo done >> /tmp/w/o-$n.txt
