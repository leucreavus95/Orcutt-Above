# rev.sh out "models": every own clip, 5 moments, from right-front; second row from left-front
python3 - "$@" > /tmp/w/rev.txt <<'E'
import json,sys
skip={"down",'idle','run','walk','charge','hit'}
for m in sys.argv[2].split():
    C=[c for c in json.load(open(f'/tmp/c/{m}/clips.json')) if c['name'] not in skip]
    for az in (50,-60):
        s=[]
        for c in C:
            T=c['t'][-1]; fr=(.12,.3,.45,.62,.85) if c['name']!='down' else (.2,)
            s+=[f"{c['name']}:{T*f:.2f}:{az}" for f in fr]
        print(m,*s)
E
bash /tmp/w/mix.sh $1 ${3:-150} < /tmp/w/rev.txt
