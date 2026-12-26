// node psh.js "1 2 3" out.jpg size cols clip:t:az:el[:zoom[:fy]] ... : pose pictures (az 0 front, 180 behind, 90 his right side)
let pw;try{pw=require('playwright')}catch(e){pw=require('/opt/node22/lib/node_modules/playwright')}const fs=require('fs'),http=require('http');const[,,ST,OUT,S0,CO,...SP]=process.argv,SZ=+S0,N=(process.env.NAME||'aster');
const html=`<body style="margin:0"><script type="importmap">{"imports":{"three":"/nm/three/build/three.module.js","three/addons/":"/nm/three/examples/jsm/"}}</script><script type=module>
import * as T from 'three';import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
const r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});r.setSize(${SZ},${SZ});document.body.append(r.domElement);const s=new T.Scene();s.background=new T.Color(0x8c8a90);s.add(new T.HemisphereLight(0xffffff,0x8a8494,2.3));const d=new T.DirectionalLight(0xffffff,1.3);d.position.set(2,4,3);s.add(d);const gr=new T.GridHelper(4,40,0x666666,0x777777);s.add(gr);
const L=new GLTFLoader(),M={};for(const n of '${ST}'.split(' ')){const g=await L.loadAsync('/m'+n);const mx=new T.AnimationMixer(g.scene);g.scene.traverse(o=>o.frustumCulled=false);M[n]={g,mx};g.scene.visible=false;s.add(g.scene)}
const cam=new T.PerspectiveCamera(22,1,.01,100);window.shot=(n,c,t,az,el,zoom,fy)=>{for(const k in M)M[k].g.scene.visible=k===n;const m=M[n];m.mx.stopAllAction();if(c!=='bind'){const a=m.mx.clipAction(T.AnimationClip.findByName(m.g.animations,c));a.setLoop(T.LoopOnce);a.clampWhenFinished=true;a.play();m.mx.setTime(t)}const A=az*Math.PI/180,E=el*Math.PI/180,R=3.9/zoom,t0=new T.Vector3(.05,fy,0);cam.position.set(t0.x+R*Math.cos(E)*Math.cos(A),t0.y+R*Math.sin(E),R*Math.cos(E)*Math.sin(A));cam.lookAt(t0);r.render(s,cam);return r.domElement.toDataURL('image/jpeg',.9)};window.ok=1</script>`;
(async()=>{const srv=http.createServer((q,a)=>{const u=q.url;if(u==='/')return a.setHeader('content-type','text/html'),a.end(html);if(/^\/m\w/.test(u)){const n=u.slice(2);return a.end(fs.readFileSync(`/tmp/c/${n}/sol.glb`))}if(u.startsWith('/nm/'))return a.setHeader('content-type','text/javascript'),a.end(fs.readFileSync('/tmp/rt/node_modules/'+u.slice(4)));a.statusCode=404;a.end()}).listen(0);
const br=await pw.chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const p=await br.newPage();p.on('pageerror',e=>console.log('ERR',e.message));await p.goto(`http://localhost:${srv.address().port}/`);await p.waitForFunction('window.ok',{timeout:60000});let i=0;const F=[];
for(const n of ST.split(' '))for(const a of SP){const[c,t,az,el,z,fy]=a.split(':');const u=await p.evaluate(a=>shot(...a),[n,c,+t,+az,+el,+(z||1),+(fy||.55)]);const f=`/tmp/w/_p${process.pid}_${i++}.jpg`;fs.writeFileSync(f,Buffer.from(u.split(',')[1],'base64'));F.push([f,`${n} ${c} ${t}`])}
await br.close();srv.close();fs.writeFileSync(`/tmp/w/_p${process.pid}.json`,JSON.stringify(F));require('child_process').execSync(`python3 -c "
import json,os
from PIL import Image,ImageDraw
F=json.load(open('/tmp/w/_p${process.pid}.json'));c=${CO};o=Image.new('RGB',(c*${SZ},-(-len(F)//c)*${SZ}))
for i,(f,t) in enumerate(F):
    im=Image.open(f);ImageDraw.Draw(im).text((6,4),t,fill=(255,255,0));o.paste(im,(i%c*${SZ},i//c*${SZ}));os.remove(f)
o.save('${OUT}',quality=88)"`)})();
