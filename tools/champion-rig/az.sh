# az.sh out size "model clip t0 t1 n az" : a strip of one move
python3 - "$@" > /tmp/w/az.txt <<'P'
import sys
for l in sys.argv[3:]:
    m,c,a,b,n,az=l.split();a,b,n=float(a),float(b),int(n);print(m,*[f"{c}:{a+(b-a)*i/(n-1):.2f}:{az}" for i in range(n)])
P
bash /tmp/w/mix.sh $1 $2 < /tmp/w/az.txt
