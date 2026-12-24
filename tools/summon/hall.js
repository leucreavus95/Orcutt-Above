// The hall of the Summon window (realm-summon.js), built here in code and baked into one picture: node tools/summon/hall.js [scale]
// Writes art/summon-hall.webp (1920 x 800) and art/summon-sky.webp. Its middle is the stone gate; the champion's feet stand where the .sm-hall rules in realm-summon.js put them.
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path'),{execFileSync}=require('child_process');
const ROOT=path.join(__dirname,'../..'),S=+process.argv[2]||1.5,W=1920,H=800,OUT=process.argv[3]||path.join(ROOT,'art/summon-hall.webp');
const page=`<body style="margin:0;background:#000"><script type="module">
import * as T from './three.module.min.js';
let seed=7;const rnd=()=>(seed=seed*16807%2147483647)/2147483647,R=(a,b)=>a+rnd()*(b-a);
const re=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});re.setPixelRatio(1);re.setSize(${W*S},${H*S});document.body.append(re.domElement);
re.shadowMap.enabled=true;re.shadowMap.type=T.PCFSoftShadowMap;re.toneMapping=T.ACESFilmicToneMapping;re.toneMappingExposure=1.4;
const sc=new T.Scene();sc.background=new T.Color(0x0b0918);sc.fog=new T.Fog(0x141030,11,30);
const cam=new T.PerspectiveCamera(31.5,${W}/${H},.1,80);cam.position.set(0,2.05,11.2);cam.lookAt(0,1.9,0);
// stone: soft blotches and fine grain, painted once
const cv=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;return t};
const blot=(g,w,h,n,cols,r0,r1,a)=>{for(let i=0;i<n;i++){const x=R(0,w),y=R(0,h),r=R(r0,r1),q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,cols[i%cols.length]);q.addColorStop(1,'transparent');g.globalAlpha=a;g.fillStyle=q;g.fillRect(x-r,y-r,2*r,2*r)}g.globalAlpha=1};
const stoneT=cv(512,512,(g,w,h)=>{g.fillStyle='#8d88a6';g.fillRect(0,0,w,h);blot(g,w,h,130,['#a9a3c2','#6d6889','#7f7799'],20,90,.4);blot(g,w,h,500,['#5c5776','#b9b3cf'],2,7,.35)});
const stone=(c,r=.82)=>new T.MeshStandardMaterial({map:stoneT,color:c,roughness:r,flatShading:false});
const gold=new T.MeshStandardMaterial({color:0xe9b04a,roughness:.34,metalness:.75,emissive:0x5a3508,emissiveIntensity:.45});
const add=(g,m,x=0,y=0,z=0,p=sc)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;p.add(o);return o};
// a block with cut edges
const block=(w,h,d,b=.03)=>{const s=new T.Shape(),x=w/2-b,y=h/2-b;s.moveTo(-x,-y);s.lineTo(x,-y);s.lineTo(x,y);s.lineTo(-x,y);const g=new T.ExtrudeGeometry(s,{depth:d-2*b,bevelSize:b,bevelThickness:b,bevelSegments:2});g.translate(0,0,-(d-2*b)/2);const u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*.4+rnd()*0+w,u.getY(i)*.4);return g};
// ---- the floor: big slabs
for(let z=-7;z<6;z++)for(let x=-13;x<13;x++){const c=new T.Color(0x57507a).offsetHSL(R(-.012,.012),0,R(-.035,.035));add(block(1.18,1.18,.2,.025),stone(c,.62),x*1.2+(z&1?.6:0),-.1+R(-.008,.008),z*1.2).rotation.x=-Math.PI/2}
// ---- the dais: three round steps with a gold edge, the sun disc of the Lumen arena on top
[[2.55,0,.2],[2.12,.2,.2],[1.7,.4,.2]].forEach(([r,y,h],i)=>{const pts=[[0,0],[r,0],[r,h-.05],[r-.02,h-.015],[r-.06,h],[0,h]].map(p=>new T.Vector2(...p));const g=new T.LatheGeometry(pts,96);const m=stone([0x7a739c,0x8a83ab,0x9a93b8][i]);m.map=stoneT.clone();m.map.repeat.set(8,1);add(g,m,0,y,0);
  const t=add(new T.TorusGeometry(r-.075,.022,10,120),gold,0,y+h+.004,0);t.rotation.x=Math.PI/2;
  // joints between the stones of a step
  for(let k=0;k<20;k++){const a=(k+i*.5)/20*6.283,j=add(new T.BoxGeometry(.012,h*.86,.02),new T.MeshStandardMaterial({color:0x2a2542}),Math.sin(a)*r,y+h*.45,Math.cos(a)*r);j.rotation.y=a;j.castShadow=false}});
const disc=await new T.TextureLoader().loadAsync('./art/a3-light-disc.webp');disc.colorSpace=T.SRGBColorSpace;disc.anisotropy=16;
const dd=add(new T.CircleGeometry(1.5,96),new T.MeshStandardMaterial({map:disc,color:0xc9c2e6,roughness:.5}),0,.606,0);dd.rotation.x=-Math.PI/2;dd.castShadow=false;
// ---- the gate: a ring of cut stones, gold inside and out, eight stars on it
const gate=new T.Group();gate.rotation.z=Math.PI/2-Math.PI/24;gate.position.set(0,2.62,-2.1);sc.add(gate);const N=24,r0=1.95,r1=2.5;
for(let i=0;i<N;i++){const a0=i/N*6.283+.012,a1=(i+1)/N*6.283-.012,s=new T.Shape(),key=i%3===0,o=key?r1+.13:r1;s.absarc(0,0,o,a0,a1,false);s.absarc(0,0,r0,a1,a0,true);const d=key?.62:.5,g=new T.ExtrudeGeometry(s,{depth:d,bevelSize:.022,bevelThickness:.03,bevelSegments:3,curveSegments:8});g.translate(0,0,-d/2);const c=new T.Color(key?0xa79fca:0x877fae).offsetHSL(0,0,R(-.03,.03));add(g,stone(c),0,0,0,gate);
  if(key){const a=(a0+a1)/2;if(Math.sin(a+gate.rotation.z)<-.5)continue;const st=new T.Shape();for(let k=0;k<8;k++){const q=k/8*6.283,rr=k%2?.05:.17;st[k?'lineTo':'moveTo'](Math.cos(q)*rr,Math.sin(q)*rr)}const m=add(new T.ExtrudeGeometry(st,{depth:.03,bevelSize:.012,bevelThickness:.02,bevelSegments:2}),gold,Math.cos(a)*2.27,Math.sin(a)*2.27,.34,gate);m.rotation.z=a}}
for(const[r,w,z]of[[r0-.01,.045,.24],[r1-.12,.018,.29]])add(new T.TorusGeometry(r,w,14,160),gold,0,0,z,gate);
// inside it: the night sky, deep violet with a bright heart
const sky=cv(1024,1024,(g,w,h)=>{const q=g.createRadialGradient(w/2,h*.56,0,w/2,h*.56,w*.52);q.addColorStop(0,'#b9a4ff');q.addColorStop(.22,'#7e5cf0');q.addColorStop(.55,'#3a2a9c');q.addColorStop(1,'#120d3c');g.fillStyle=q;g.fillRect(0,0,w,h);
  g.globalCompositeOperation='lighter';g.translate(w/2,h*.56);for(let arm=0;arm<3;arm++)for(let i=0;i<900;i++){const t=rnd(),a=arm*2.094+t*4.4+R(-.28,.28)*(1.2-t*.4),r=30+t*470,x=Math.cos(a)*r,y=Math.sin(a)*r,s=R(8,34)*(1-t*.4);const b=g.createRadialGradient(x,y,0,x,y,s);b.addColorStop(0,['#5a3bd8','#2f6fd0','#8a4be0'][arm]);b.addColorStop(1,'transparent');g.globalAlpha=.05*(1.15-t);g.fillStyle=b;g.fillRect(x-s,y-s,2*s,2*s)}
  for(let i=0;i<420;i++){const x=R(-w/2,w/2),y=R(-h*.56,h*.44),s=rnd()<.06?R(2.4,4):R(.6,1.7);g.globalAlpha=R(.35,1);g.fillStyle='#fff';g.beginPath();g.arc(x,y,s,0,7);g.fill()}});
sky.wrapS=sky.wrapT=T.ClampToEdgeWrapping;const sk=new T.Mesh(new T.CircleGeometry(r0+.02,96),new T.MeshBasicMaterial({map:sky,toneMapped:false,fog:false}));sk.position.z=-.1;sk.rotation.z=-gate.rotation.z;gate.add(sk);
// its feet: two stepped blocks that hold the ring
for(const s of[-1,1]){add(block(.95,.62,1.1),stone(0x8a83ab),s*1.75,.31,-2.1);add(block(.72,.42,.9),stone(0x9a93b8),s*1.82,.82,-2.1);add(block(1,.05,1.14,.012),gold,s*1.75,.645,-2.1)}
// ---- columns in two rows, back wall with tall windows
const column=(x,z,k=1)=>{const g=new T.Group();g.position.set(x,0,z);g.scale.setScalar(k);sc.add(g);const m=stone(0x6c6594),m2=stone(0x7d76a4);add(block(1,.3,1),m2,0,.15,0,g);add(block(.84,.18,.84),m2,0,.39,0,g);
  const sh=new T.Shape(),F=14;for(let i=0;i<=F*8;i++){const a=i/(F*8)*6.283,r=.33-.022*Math.pow(Math.abs(Math.cos(a*F/2)),3);sh[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)}const cg=new T.ExtrudeGeometry(sh,{depth:4.6,bevelEnabled:false,steps:1});cg.rotateX(-Math.PI/2);add(cg,m,0,.48,0,g);
  add(new T.TorusGeometry(.35,.04,10,40),gold,0,.52,0,g).rotation.x=Math.PI/2;add(new T.TorusGeometry(.35,.04,10,40),gold,0,5.02,0,g).rotation.x=Math.PI/2;add(block(.84,.2,.84),m2,0,5.18,0,g);add(block(1.05,.28,1.05),m2,0,5.42,0,g)};
for(const s of[-1,1])for(const[x,z]of[[4.3,-3.2],[6.6,-1.6],[9.1,-.2],[6.3,-5.6],[9.3,-5]])column(s*x,z);
const wall=stone(0x4a4470);for(let x=-14;x<=14;x++)for(let y=0;y<8;y++){if(Math.abs(x*1.1)<3.0)continue;const c=new T.Color(0x4a4470).offsetHSL(0,0,R(-.02,.02));add(block(1.08,.78,.4),stone(c),x*1.1+(y&1?.55:0),.4+y*.8,-7.6)}
for(let y=0;y<8;y++)for(let x=-3;x<=3;x++)add(block(1.08,.78,.4),stone(0x3c3660),x*1.1+(y&1?.55:0),.4+y*.8,-7.6);
// banners between the columns: deep blue with a gold star
const ban=cv(256,640,(g,w,h)=>{const q=g.createLinearGradient(0,0,w,0);for(let i=0;i<=8;i++)q.addColorStop(i/8,i%2?'#3a3aa8':'#2a2880');g.fillStyle=q;g.fillRect(0,0,w,h);g.strokeStyle='#e3ae4c';g.lineWidth=9;g.strokeRect(14,-20,w-28,h);g.fillStyle='#f0bf5c';g.translate(w/2,h*.45);g.beginPath();for(let k=0;k<16;k++){const a=k/16*6.283-1.571,r=k%2?26:k%4?52:86;g.lineTo(Math.cos(a)*r,Math.sin(a)*r)}g.fill()});
for(const s of[-1,1])for(const[x,z,k]of[[5.45,-4.3,1],[7.95,-3.1,1]]){const g=new T.PlaneGeometry(1.05,2.7,24,30),p=g.attributes.position;for(let i=0;i<p.count;i++){const X=p.getX(i),Y=p.getY(i);p.setZ(i,Math.sin(X*9)*.045*(1.35-Y)/2.7);const q=Math.max(0,Math.min(1,(-.5-Y)/.85));p.setY(i,Y-.3*(1-Math.abs(X)/.525)*q)}g.computeVertexNormals();add(g,new T.MeshStandardMaterial({map:ban,side:2,roughness:.9}),s*x,3.35,z);const r=add(new T.CylinderGeometry(.035,.035,1.3,12),gold,s*x,4.74,z);r.rotation.z=Math.PI/2}
// ---- crystals beside the dais
const crys=(x,z,k,c,e)=>{const g=new T.Group();g.position.set(x,0,z);g.scale.setScalar(k);sc.add(g);for(const[X,Z,h,r,tx,tz]of[[0,0,1.25,.2,.03,.05],[.27,.1,.85,.15,.12,-.34],[-.28,.06,.95,.16,.05,.32],[.1,.28,.52,.12,.42,-.12],[-.16,.27,.45,.1,.4,.25]]){const G=new T.LatheGeometry([[0,0],[r*.8,0],[r,h*.55],[0,h]].map(p=>new T.Vector2(...p)),6).toNonIndexed();G.computeVertexNormals();const m=add(G,new T.MeshStandardMaterial({color:c,emissive:e,emissiveIntensity:.55,roughness:.18,metalness:.1,flatShading:true}),X,0,Z,g);m.rotation.set(tx,rnd()*3,tz)}
  const l=new T.PointLight(c,5*k,4.5,1.8);l.position.set(x,.7*k,z+.5);sc.add(l)};
crys(-3.35,.35,1,0x9d7bff,0x5a2fe0);crys(3.35,.35,1,0x9d7bff,0x5a2fe0);crys(-3.95,.9,.55,0x64b4ff,0x1f62d0);crys(3.95,.9,.55,0x64b4ff,0x1f62d0);
// ---- lamps on the steps' corners: gold bowls with a warm light
for(const s of[-1,1])for(const[x,z]of[[5.3,1.1]]){const g=new T.Group();g.position.set(s*x,0,z);sc.add(g);add(new T.LatheGeometry([[0,0],[.3,0],[.26,.09],[.08,.16],[.06,1.05],[.12,1.12],[.3,1.36],[.33,1.4],[.27,1.4],[0,1.22]].map(p=>new T.Vector2(...p)),40),gold,0,0,0,g);
  const l=new T.PointLight(0xffb45e,16,7,1.8);l.position.set(s*x,1.75,z);sc.add(l);const G=new T.LatheGeometry([[0,0],[.17,.24],[.13,.4],[0,.62]].map(p=>new T.Vector2(...p)),6).toNonIndexed();G.computeVertexNormals();const o=add(G,new T.MeshStandardMaterial({color:0xffcf7a,emissive:0xff9a2e,emissiveIntensity:.75,roughness:.2,flatShading:true}),0,1.36,0,g);o.rotation.y=.35;o.castShadow=false}
// ---- light
sc.add(new T.HemisphereLight(0xc9c2f0,0x3a3058,1.55));
const key=new T.SpotLight(0xfff0d2,95,22,.36,.7,1.6);key.position.set(-2.4,8.6,5.4);key.target.position.set(0,.6,-.4);key.castShadow=true;key.shadow.mapSize.set(2048,2048);key.shadow.bias=-.0004;key.shadow.radius=5;sc.add(key,key.target);
const back=new T.PointLight(0x9a7cff,38,9,1.7);back.position.set(0,2.7,-1.3);sc.add(back);const side=new T.DirectionalLight(0xd8d2ff,1.1);side.position.set(5,4,9);sc.add(side);
re.render(sc,cam);const v=new T.Vector3(0,.61,0).project(cam);window.FEET=[(v.x+1)/2,(1-v.y)/2];const g=new T.Vector3(0,2.62,-2.0).project(cam),q=new T.Vector3(1.95,2.62,-2.0).project(cam);window.GATE=[(1-g.y)/2,(q.x-g.x)/2];window.SKY=sky.image.toDataURL('image/png');window.DONE=1;
</script>`;
(async()=>{const srv=http.createServer((q,r)=>{const u=q.url.split('?')[0];if(u==='/')return r.end(page);fs.readFile(path.join(ROOT,decodeURIComponent(u)),(e,b)=>{r.writeHead(e?404:200,{'content-type':/js$/.test(u)?'text/javascript':'image/webp'});r.end(b)})}).listen(0);
 const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']}),p=await b.newPage();p.on('pageerror',e=>console.log(e.message));p.on('console',m=>m.type()==='error'&&console.log(m.text()));
 await p.goto('http://localhost:'+srv.address().port+'/');await p.waitForFunction('window.DONE',{timeout:90000});const d=await p.evaluate('document.querySelector("canvas").toDataURL("image/png")');
 console.log('feet',await p.evaluate('FEET'),'gate',await p.evaluate('GATE'));const f='/tmp/summon-hall.png';fs.writeFileSync(f,Buffer.from(d.split(',')[1],'base64'));
 execFileSync('python3',['-c',`from PIL import Image,ImageFilter,ImageChops
m=Image.open('${f}').convert('RGB').resize((${W},${H}),Image.LANCZOS)
s=m.resize((${W/4},${H/4}));g=s.point(lambda v:max(0,v-120)*1.4).filter(ImageFilter.GaussianBlur(9)).resize(m.size)  # bright things glow a little
ImageChops.screen(m,g.point(lambda v:int(v*.55))).save('${OUT}',quality=84,method=6)`]);console.log(OUT,fs.statSync(OUT).size);
 // the night sky inside the gate by itself, a round picture that turns slowly
 fs.writeFileSync('/tmp/summon-sky.png',Buffer.from((await p.evaluate('SKY')).split(',')[1],'base64'));const SKY=path.join(path.dirname(OUT),'summon-sky.webp');
 execFileSync('python3',['-c',`from PIL import Image,ImageDraw,ImageFilter
m=Image.open('/tmp/summon-sky.png').convert('RGB');c=int(m.height*.56);r=m.height-c;m=m.crop((m.width//2-r,c-r,m.width//2+r,c+r)).resize((560,560),Image.LANCZOS)
a=Image.new('L',(560,560),0);ImageDraw.Draw(a).ellipse((14,14,546,546),fill=255);m.putalpha(a.filter(ImageFilter.GaussianBlur(5)));m.save('${SKY}',quality=80,method=6)`]);console.log(SKY,fs.statSync(SKY).size);
 await b.close();srv.close()})();
