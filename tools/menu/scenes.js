// The pictures behind two windows of the Realm, taken from the game's own models: node tools/menu/scenes.js [arena] [mail]
// arena: the battle arena at evening, art/menu-arena.webp. mail: a village letterbox at dusk, art/menu-mail.webp.
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path'),{execFileSync}=require('child_process');
const ROOT=path.join(__dirname,'../..'),W=1600,H=900,want=process.argv.slice(2);
const HEAD=`import * as T from './three.module.min.js';import {GLTFLoader} from './three-gltf.js';import {decoder} from './renbattle/brontos3d.js';
const re=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});re.setPixelRatio(1);re.setSize(${W*1.5},${H*1.5});document.body.append(re.domElement);const sc=new T.Scene();`;
const SCENES={
arena:`const{build}=await import('./realm-arena3d.js');const P=await build('arena');P.U.dark.value=.34;sc.add(P.group);
const cam=new T.PerspectiveCamera(window.FOV||36,${W/H},.1,900);cam.position.set(...(window.CAM||[0,15,12]));cam.lookAt(...(window.LOOK||[0,0,-4.8]));re.outputColorSpace=T.LinearSRGBColorSpace;re.render(sc,cam);window.DONE=1;`,
mail:`re.toneMapping=T.ACESFilmicToneMapping;re.toneMappingExposure=1.25;re.shadowMap.enabled=true;re.shadowMap.type=T.PCFSoftShadowMap;
const L=new GLTFLoader();L.setMeshoptDecoder(await decoder());
let seed=11;const rnd=()=>(seed=seed*16807%2147483647)/2147483647,R=(a,b)=>a+rnd()*(b-a);
// h: how tall it stands in meters. A model's own size is taken away first
const put=async(n,x,z,h,r=0)=>{const g=(await L.loadAsync('./models/realm/'+n+'.glb')).scene,b=new T.Box3().setFromObject(g),k=h/(b.max.y-b.min.y),o=new T.Group();g.position.y-=b.min.y;o.add(g);o.scale.setScalar(k);o.position.set(x,0,z);o.rotation.y=r;o.traverse(m=>{if(m.isMesh){m.castShadow=m.receiveShadow=true;m.material.metalness=0}});sc.add(o);return o};
const cv=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t};
sc.background=cv(4,512,(g,w,h)=>{const q=g.createLinearGradient(0,0,0,h);[[0,'#1c1a4a'],[.4,'#4a3a86'],[.52,'#b0669a'],[.6,'#f0a878']].forEach(c=>q.addColorStop(...c));g.fillStyle=q;g.fillRect(0,0,w,h)});sc.fog=new T.Fog(0xa8648e,18,60);
const tile=async(f,n)=>{const t=await new T.TextureLoader().loadAsync(f);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(n,n);t.anisotropy=16;return t};
const gr=new T.Mesh(new T.PlaneGeometry(120,120),new T.MeshStandardMaterial({map:await tile('./art/a3-wind-grass.webp',34),color:0xd8e0d8,roughness:1}));gr.rotation.x=-Math.PI/2;gr.receiveShadow=true;sc.add(gr);
for(let i=0;i<9;i++)await put(['pine','tree'][i%2],-19+i*4.8,-24-(i*7%5),R(6,8),i);
// the letterbox, built here: a round body, a cap, one slot, a cream plate with an envelope on it, a straight door
{const g=new T.Group();sc.add(g);const red=new T.MeshStandardMaterial({color:0xc4231c,roughness:.42}),deep=new T.MeshStandardMaterial({color:0x8f1712,roughness:.5}),dark=new T.MeshStandardMaterial({color:0x1d1a22,roughness:.55}),gold=new T.MeshStandardMaterial({color:0xe0a040,roughness:.35,metalness:.6,emissive:0x4a2a06}),cream=new T.MeshStandardMaterial({color:0xf3e6c6,roughness:.7});
 const add=(o,m,x=0,y=0,z=0)=>{const e=new T.Mesh(o,m);e.position.set(x,y,z);e.castShadow=e.receiveShadow=true;g.add(e);return e},lathe=(P,m)=>add(new T.LatheGeometry(P.map(p=>new T.Vector2(...p)),72),m),r=.44;
 lathe([[0,0],[.53,0],[.53,.17],[.5,.21],[r+.01,.23]],dark);lathe([[r,.22],[r,1.62],[r+.03,1.65]],red);lathe([[r+.02,1.63],[.53,1.68],[.545,1.73],[.53,1.78],[.47,1.83],[.4,1.92],[.27,2.0],[.12,2.045],[0,2.055]],red);
 for(const[y,q]of[[1.655,r+.075],[.3,r+.012]]){const t=add(new T.TorusGeometry(q,.018,12,90),gold,0,y,0);t.rotation.x=Math.PI/2}
 // a piece of the round wall: from angle -a to a, between two heights
 const bow=(a,y0,y1,q,d,m,b=.012)=>{const s=new T.Shape(),w=a*r,h=(y1-y0)/2,c=Math.min(.03,h*.6);s.moveTo(-w+c,-h);s.lineTo(w-c,-h);s.quadraticCurveTo(w,-h,w,-h+c);s.lineTo(w,h-c);s.quadraticCurveTo(w,h,w-c,h);s.lineTo(-w+c,h);s.quadraticCurveTo(-w,h,-w,h-c);s.lineTo(-w,-h+c);s.quadraticCurveTo(-w,-h,-w+c,-h);
  let G=new T.ExtrudeGeometry(s,{depth:d,bevelSize:b,bevelThickness:b,bevelSegments:3,curveSegments:8,steps:1}).toNonIndexed();for(let k=0;k<6;k++)G=split(G);
  const P=G.attributes.position,N=G.attributes.normal;for(let i=0;i<P.count;i++){const t=P.getX(i)/r,R=q+P.getZ(i),n=N.getX(i),z=N.getZ(i),S=Math.sin(t),C=Math.cos(t);P.setXYZ(i,S*R,P.getY(i)+(y0+y1)/2,C*R);N.setXYZ(i,n*C+z*S,N.getY(i),z*C-n*S)}return add(G,m)};
 // wide triangles are halved, so that they can follow the curve
 const split=G=>{const p=G.attributes.position,u=G.attributes.normal,o=[],w=[],v=(a,i)=>new T.Vector3().fromBufferAttribute(a,i);for(let i=0;i<p.count;i+=3){const t=[0,1,2].map(j=>v(p,i+j)),n=[0,1,2].map(j=>v(u,i+j));let m=0,k=0;for(let j=0;j<3;j++){const d=Math.abs(t[j].x-t[(j+1)%3].x);if(d>m){m=d;k=j}}
   if(m<.03){o.push(...t);w.push(...n);continue}const[a,b,c]=[k,(k+1)%3,(k+2)%3],h=t[a].clone().lerp(t[b],.5),g=n[a].clone().lerp(n[b],.5).normalize();o.push(t[a],h,t[c],h,t[b],t[c]);w.push(n[a],g,n[c],g,n[b],n[c])}
  const g=new T.BufferGeometry(),A=L=>new T.Float32BufferAttribute(L.flatMap(q=>[q.x,q.y,q.z]),3);g.setAttribute('position',A(o));g.setAttribute('normal',A(w));return g};
 bow(.62,1.36,1.5,r-.01,.03,gold);bow(.52,1.4,1.46,r+.012,.03,dark,.004);          // the slot in its frame
 bow(.46,.96,1.24,r-.01,.025,gold);bow(.42,.985,1.215,r+.006,.022,cream,.004);      // the plate
 bow(.6,.36,.86,r-.012,.02,deep);bow(.56,.385,.835,r,.022,red);add(new T.SphereGeometry(.032,24,16),gold,Math.sin(.42)*(r+.05),.61,Math.cos(.42)*(r+.05));
 // the envelope on the plate
 const line=(P)=>{const c=new T.CatmullRomCurve3(P.flatMap((p,i)=>i?[0.25,.5,.75,1].map(k=>[P[i-1][0]+(p[0]-P[i-1][0])*k,P[i-1][1]+(p[1]-P[i-1][1])*k]):[p]).map(([a,y])=>new T.Vector3(Math.sin(a)*(r+.036),y,Math.cos(a)*(r+.036))),false,'catmullrom',.01);add(new T.TubeGeometry(c,90,.0075,8),deep)};
 line([[-.27,1.03],[.27,1.03],[.27,1.17],[-.27,1.17],[-.27,1.03]]);line([[-.27,1.17],[0,1.085],[.27,1.17]])}
await put('house-g1',-6.2,-6.5,6,.55);await put('house-g3',6.6,-8,6.2,-.5);
await put('pc-lamp',2.25,-.9,3);await put('pc-flowerbed',-2.5,-.5,.75,.15);
for(const s of[-1,1])for(let i=0;i<3;i++)await put('pc-fence',s*(3.9+i*2.15),-2.4,1.1,0);
await put('birch',-10.5,-4,6.4,1);await put('tree',10.4,-4.2,6.6,2);await put('tree',-4.6,-15,7,1);await put('tree',5,-18,8,3);await put('birch',-13,-12,8,2);await put('tree',13,-13,9);await put('pc-bush1',4.4,-1.3,1,2);await put('pc-bush2',-5.2,-1.2,1,1);
sc.add(new T.HemisphereLight(0xa9a0f0,0x4a4a3a,1.5));const sun=new T.DirectionalLight(0xffc08a,3);sun.position.set(-9,8,9);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.radius=4;sun.shadow.bias=-.0006;Object.assign(sun.shadow.camera,{left:-16,right:16,top:14,bottom:-14});sc.add(sun);
const l=new T.PointLight(0xffb45e,26,9,1.7);l.position.set(2.25,2.6,-.4);sc.add(l);
const cam=new T.PerspectiveCamera(34,${W/H},.1,200);cam.position.set(0,1.9,8.2);cam.lookAt(0,1.45,0);re.render(sc,cam);window.DONE=1;`};
(async()=>{const T={js:'text/javascript',webp:'image/webp',json:'application/json'};let now;const srv=http.createServer((q,r)=>{const u=decodeURIComponent(q.url.split('?')[0]);
  if(u==='/')return r.end(`<body style="margin:0"><script>window.BH={floor:0};${process.env.JS||''}</script><script type="module">${HEAD}${SCENES[now]}</script>`);
  fs.readFile(path.join(ROOT,u),(e,b)=>{r.writeHead(e?404:200,{'content-type':T[u.split('.').pop()]||'application/octet-stream'});r.end(!e&&u==='/realm-arena3d.js'?b+'\nexport{build};':b)})}).listen(0);
 const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 for(now of Object.keys(SCENES))if(!want.length||want.includes(now)){const p=await b.newPage();p.on('pageerror',e=>console.log(e.message));p.on('console',m=>m.type()==='error'&&console.log(m.text()));
  await p.goto('http://localhost:'+srv.address().port+'/');await p.waitForFunction('window.DONE',{timeout:90000});const f=`/tmp/menu-${now}.png`,out=path.join(ROOT,`art/menu-${now}.webp`);
  fs.writeFileSync(f,Buffer.from((await p.evaluate('document.querySelector("canvas").toDataURL("image/png")')).split(',')[1],'base64'));
  execFileSync('python3',['-c',`from PIL import Image
Image.open('${f}').convert('RGB').resize((${W},${H}),Image.LANCZOS).save('${out}',quality=82,method=6)`]);console.log(out,fs.statSync(out).size);await p.close()}
 await b.close();srv.close()})().catch(e=>{console.log(e.message);process.exit(1)});
