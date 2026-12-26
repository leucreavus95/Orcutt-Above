# capehang.py name deg [clip:extra ...]: the cape hangs deg farther out in every clip (so nothing jumps), and extra degrees more in the middle of the clips named. Run once, on fresh clips
import json,math,struct,sys
n,base=sys.argv[1],float(sys.argv[2]);X={a.split(':')[0]:float(a.split(':')[1]) for a in sys.argv[3:]}
f=f'/tmp/c/{n}/clips.json';D=json.load(open(f));g=open(f'/tmp/c/{n}/sol.glb','rb').read();G=json.loads(g[20:20+struct.unpack('<I',g[12:16])[0]])
i=[G['nodes'][q]['name'] for q in G['skins'][0]['joints']].index('Cape1');S=lambda u:(lambda u:u*u*(3-2*u))(max(0,min(1,u)))
for c in D:
  for t in c['tr']:
    if t[0]!=i or t[1]!='rotation':continue
    v=t[2];E=c['t'][-1]
    for k,s in enumerate(c['t']):
      d=base+X.get(c['name'],0)*S(s/.25)*S((E-s)/.25)
      a=math.radians(d)/2;z,w=math.sin(a),math.cos(a);x0,y0,z0,w0=v[4*k:4*k+4]
      v[4*k:4*k+4]=[round(q,5) for q in (x0*w+y0*z,y0*w-x0*z,z0*w+w0*z,w0*w-z0*z)]
json.dump(D,open(f,'w'))
