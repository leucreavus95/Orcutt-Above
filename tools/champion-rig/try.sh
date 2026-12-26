# try.sh name seed pw : a build beside the real one, /tmp/c/<name>s<seed>
n=$1;s=$2;D=/tmp/c/$n;b=${n%?};k=${n: -1};O=/tmp/c/$n-s$s;mkdir -p $O;for f in $D/*;do ln -sf $f $O/;done;rm -f $O/clips2.json $O/r.txt $O/clips.json $O/clips-speeds.json $O/m.mjs $O/m.txt $O/sol.glb
cat /tmp/rig/base.mjs /tmp/rig/common.poses.js /tmp/rig/$b.poses.js > /tmp/rt/_t-$n-$s.mjs;cd /tmp/rt;SEED=$s PW=$3 FIT=100 NOSTR=1 node _t-$n-$s.mjs $O/rf.json $O/clips.json $O/rf $k > $O/m.txt 2>&1;rm _t-$n-$s.mjs;bash /tmp/w/mg.sh $n-s$s;{ node inbody2.mjs $n-s$s;node armin.mjs $n-s$s; } > $O/r.txt
