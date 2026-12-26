# capeout.py name clip deg [bone]: swings the cape's top bone by deg, eased in over .3 to 1.0 s and kept (after am.sh, before mg.sh), so nothing under it pokes through
import json,sys,math
n,cl,dg=sys.argv[1],sys.argv[2],float(sys.argv[3]);b=sys.argv[4] if len(sys.argv)>4 else 'Cape1'
f=f'/tmp/c/{n}/clips.json';D=json.load(open(f));import struct;g=open(f'/tmp/c/{n}/sol.glb','rb').read();G=json.loads(g[20:20+struct.unpack('<I',g[12:16])[0]]);N=[G['nodes'][q]['name'] for q in G['skins'][0]['joints']]
i=N.index(b);c=[x for x in D if x['name']==cl][0]
for t in c['tr']:
  if t[0]==i and t[1]=='rotation':
    v=t[2]
    for k,s in enumerate(c['t']):
      u=max(0,min(1,(s-.3)/.7));u=u*u*(3-2*u);a=math.radians(dg*u)/2;z,w=math.sin(a),math.cos(a)
      x0,y0,z0,w0=v[4*k:4*k+4]
      v[4*k:4*k+4]=[round(q,5) for q in (x0*w+y0*z,y0*w-x0*z,z0*w+w0*z,w0*w-z0*z)]
    print(n,cl,b,i,'ok')
json.dump(D,open(f,'w'))
