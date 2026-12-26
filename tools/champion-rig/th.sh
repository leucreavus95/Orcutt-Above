# th.sh name : rig, knee joint, cloth inside the leg, model
n=$1;D=/tmp/c/$n;cd /tmp/chm;bash rig.sh $n|grep -i error;cd /tmp/rt;node padpost.mjs $n;python3 /tmp/chm/repivot.py $n;python3 /tmp/chm/thigh.py $n;node mkglb.mjs $D/rf $D/rf $D/rf.jpg $D/sol.glb $D/clips2.json >/dev/null
