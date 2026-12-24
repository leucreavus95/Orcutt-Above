// The pictures behind two windows of the Realm, taken from the game's own models: node tools/menu/scenes.js [arena] [mail]
// arena: the battle arena at evening, art/menu-arena.webp. mail: a village letterbox at dusk, art/menu-mail.webp.
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path'),{execFileSync}=require('child_process');
const ROOT=path.join(__dirname,'../..'),W=1600,H=900,want=process.argv.slice(2);
const HEAD=`import * as T from './three.module.min.js';import {GLTFLoader} from './three-gltf.js';import {decoder} from './renbattle/brontos3d.js';
const re=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});re.setPixelRatio(1);re.setSize(${W*1.5},${H*1.5});document.body.append(re.domElement);const sc=new T.Scene();`;
const SCENES={
arena:`const{build}=await import('./realm-arena3d.js');const P=await build('arena');P.U.dark.value=.34;sc.add(P.group);
const cam=new T.PerspectiveCamera(38,${W/H},.1,900);cam.position.set(0,6.2,19);cam.lookAt(0,3.4,-8);re.outputColorSpace=T.LinearSRGBColorSpace;re.render(sc,cam);window.DONE=1;`,
mail:`re.toneMapping=T.ACESFilmicToneMapping;re.toneMappingExposure=1.25;re.shadowMap.enabled=true;re.shadowMap.type=T.PCFSoftShadowMap;
const L=new GLTFLoader();L.setMeshoptDecoder(await decoder());
let seed=11;const rnd=()=>(seed=seed*16807%2147483647)/2147483647,R=(a,b)=>a+rnd()*(b-a);
// h: how tall it stands in meters. A model's own size is taken away first
const put=async(n,x,z,h,r=0)=>{const g=(await L.loadAsync('./models/realm/'+n+'.glb')).scene,b=new T.Box3().setFromObject(g),k=h/(b.max.y-b.min.y),o=new T.Group();g.position.y-=b.min.y;o.add(g);o.scale.setScalar(k);o.position.set(x,0,z);o.rotation.y=r;o.traverse(m=>{if(m.isMesh){m.castShadow=m.receiveShadow=true;m.material.metalness=0}});sc.add(o);return o};
const cv=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t};
sc.background=cv(4,512,(g,w,h)=>{const q=g.createLinearGradient(0,0,0,h);[[0,'#1c1a4a'],[.4,'#4a3a86'],[.52,'#b0669a'],[.6,'#f0a878']].forEach(c=>q.addColorStop(...c));g.fillStyle=q;g.fillRect(0,0,w,h)});sc.fog=new T.Fog(0xa8648e,18,60);
const tile=async(f,n)=>{const t=await new T.TextureLoader().loadAsync(f);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(n,n);t.anisotropy=16;return t};
const gr=new T.Mesh(new T.PlaneGeometry(120,120),new T.MeshStandardMaterial({map:await tile('./art/a3-wind-grass.webp',34),color:0xd8e0d8,roughness:1}));gr.rotation.x=-Math.PI/2;gr.receiveShadow=true;sc.add(gr);
for(let i=0;i<9;i++)await put(['pine','birch','tree'][i%3],-19+i*4.8,-22-(i*7%5),R(6,9),i);
await put('camp-letterbox',0,0,2.1);
await put('house-g1',-6.2,-6.5,6,.55);await put('house-g3',6.6,-8,6.2,-.5);
await put('pc-lamp',2.25,-.9,3);await put('pc-flowerbed',-2.5,-.5,.75,.15);
for(const s of[-1,1])for(let i=0;i<3;i++)await put('pc-fence',s*(3.9+i*2.15),-2.4,1.1,0);
await put('birch',-10.5,-4,6.4,1);await put('tree',10.4,-4.2,6.6,2);await put('tree',-2.2,-15,7,1);await put('tree',1.8,-17,8,3);await put('birch',-13,-12,8,2);await put('tree',13,-13,9);await put('pc-bush1',4.4,-1.3,1,2);await put('pc-bush2',-5.2,-1.2,1,1);
sc.add(new T.HemisphereLight(0xa9a0f0,0x4a4a3a,1.5));const sun=new T.DirectionalLight(0xffc08a,3);sun.position.set(-9,8,9);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.radius=4;sun.shadow.bias=-.0006;Object.assign(sun.shadow.camera,{left:-16,right:16,top:14,bottom:-14});sc.add(sun);
const l=new T.PointLight(0xffb45e,26,9,1.7);l.position.set(2.25,2.6,-.4);sc.add(l);
const cam=new T.PerspectiveCamera(34,${W/H},.1,200);cam.position.set(0,1.9,8.2);cam.lookAt(0,1.45,0);re.render(sc,cam);window.DONE=1;`};
(async()=>{const T={js:'text/javascript',webp:'image/webp',json:'application/json'};let now;const srv=http.createServer((q,r)=>{const u=decodeURIComponent(q.url.split('?')[0]);
  if(u==='/')return r.end(`<body style="margin:0"><script>window.BH={floor:0}</script><script type="module">${HEAD}${SCENES[now]}</script>`);
  fs.readFile(path.join(ROOT,u),(e,b)=>{r.writeHead(e?404:200,{'content-type':T[u.split('.').pop()]||'application/octet-stream'});r.end(!e&&u==='/realm-arena3d.js'?b+'\nexport{build};':b)})}).listen(0);
 const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 for(now of Object.keys(SCENES))if(!want.length||want.includes(now)){const p=await b.newPage();p.on('pageerror',e=>console.log(e.message));p.on('console',m=>m.type()==='error'&&console.log(m.text()));
  await p.goto('http://localhost:'+srv.address().port+'/');await p.waitForFunction('window.DONE',{timeout:90000});const f=`/tmp/menu-${now}.png`,out=path.join(ROOT,`art/menu-${now}.webp`);
  fs.writeFileSync(f,Buffer.from((await p.evaluate('document.querySelector("canvas").toDataURL("image/png")')).split(',')[1],'base64'));
  execFileSync('python3',['-c',`from PIL import Image
Image.open('${f}').convert('RGB').resize((${W},${H}),Image.LANCZOS).save('${out}',quality=82,method=6)`]);console.log(out,fs.statSync(out).size);await p.close()}
 await b.close();srv.close()})().catch(e=>{console.log(e.message);process.exit(1)});
