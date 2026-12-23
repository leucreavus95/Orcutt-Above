// mate.js : does a classmate move well on another student's screen? The real realm-friends.js and realm-crowd.js, with a made-up student and a made-up connection.
// Classmates, before the fix: 1.6 sudden changes of speed a second on slow wifi (3 on very bad wifi), now 0.
// ROOT=<site folder> [NET=good,wifi,slow,awful] [FPS=60,30,12] [FROM=60: the sender's pictures a second] [RIDE=wolf] [LATEDBG=1] node mate.js
const {chromium}=require('/opt/node22/lib/node_modules/playwright'),http=require('http'),fs=require('fs'),path=require('path');const ROOT=process.env.ROOT;
const T={html:'text/html',js:'text/javascript',webp:'image/webp',png:'image/png',glb:'model/gltf-binary',json:'application/json'};
(async()=>{const srv=http.createServer((q,r)=>{const u=decodeURIComponent(q.url.split('?')[0]);if(u==='/t.html'){r.writeHead(200,{'content-type':'text/html'});return r.end('<!doctype html><body></body>')}fs.readFile(path.join(ROOT,u),(e,b)=>{r.writeHead(e?404:200,{'content-type':T[u.split('.').pop()]||'application/octet-stream'});r.end(b)})});await new Promise(r=>srv.listen(0,r));
const br=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const base='http://localhost:'+srv.address().port;
const nets=(process.env.NET||'good,wifi,slow,awful').split(','),fpss=(process.env.FPS||'60,30,12').split(',').map(Number),from=+process.env.FROM||60,ride=process.env.RIDE||'',film=process.env.FILM||'';
const run=async(net,fps)=>{const pg=await br.newPage({viewport:{width:640,height:360}}),logs=[];pg.on('pageerror',e=>logs.push(e.message));await pg.goto(base+'/t.html');
 const out=await pg.evaluate(async({net,fps,from,ride,film})=>{
  const THREE=await import('./three.module.min.js'),{makeFriends}=await import('./realm-friends.js');
  let clock=5000;performance.now=()=>clock;let s=7;const R=()=>(s=s*16807%2147483647)/2147483647;
  const N={good:[25,20,0,0],wifi:[60,160,.02,500],slow:[250,450,.05,900],awful:[400,700,.1,1800]}[net];   // fixed delay, uneven delay, how often it hangs, for how long (ms)
  const look={skin:'#c98d62',hair:'A',hairc:'#3a2416',eyes:'A',eyec:'#5b3a1e',brows:'A',nose:'A',mouth:'A',marks:null,beard:null,top:{m:'academy',c:{}},bottom:{m:'academy',c:{}},shoes:{m:'academy',c:{}},...(ride?{ride}:{})};
  const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(film?22:40,16/9,.1,300);let ear=null;const who={id:'x',n:'Maya',look,at:null};
  const live={hear:f=>{ear=f;return()=>{}},all:()=>who.at?[who]:[],me(){},card(){}};
  const F=makeFriends({scene,camera,heightAt:()=>0,live,place:()=>'w',look}),off=912345;
  // the student who walks: the same way of speeding up and stopping as in the game
  const S={x:0,z:0,vx:0,vz:0,jy:0,jv:0};const plan=t=>{const q=ride?1:0;if(t<3)return[0,0];if(t<10)return[q?7:4.55,.3];if(t<17)return[q?9.5:7,.3+(t-10)*.7];if(t<19)return[0,0];if(t<27)return[q?7:4.55,Math.floor((t-19)/1.6)%2?2.2:.6];if(t<29)return[0,0];if(t<34)return[2.0,-1.5];if(t<40)return[q?7:4.55,-1.5+Math.floor((t-34)/2)*3.1416];return[0,0]};
  const post=[];let sent=-1e9,last=null,arr=0;
  const truth=[],sdt=1/from;let st=0;
  function sender(to){while(st+sdt<=to){st+=sdt;const[v,a]=plan(st),k=1-Math.pow(.0005,sdt);S.vx+=(Math.sin(a)*v-S.vx)*k;S.vz+=(Math.cos(a)*v-S.vz)*k;S.x+=S.vx*sdt;S.z+=S.vz*sdt;truth.push([st,S.x,S.z]);
    const now=st*1000;if(last&&Math.abs(last[0]-S.x)<.05&&Math.abs(last[1]-S.z)<.05)continue;if(now-sent<400)continue;sent=now;last=[S.x,S.z];const r=v=>Math.round(v*100)/100;
    const srv=Math.ceil((now+N[0]/2+R()*N[1]/2)/100)*100;arr=Math.max(arr,srv+N[0]/2+R()*N[1]/2+(R()<N[2]?N[3]*(.5+R()*.5):0));post.push([arr,['x','w',r(S.x),r(S.z),Math.round(now+off),0,0]])}}
  const me={x:0,z:6};let t=0;const D=1/fps,t0=clock;const real=()=>new Promise(r=>setTimeout(r,30));
  sender(.5);while(post.length){who.at=post.shift()[1]}who.at??=['x','w',0,0,Math.round(500+off),0,0];ear('at',who.at);
  t=.6;clock=t0+t*1000;F.step(D,clock/1000,me,0);for(let i=0;i<400;i++){await real();const o=F.crowd.all.get('x');if(o&&o.ready)break;F.step(1e-4,clock/1000,me,0)}const o=F.crowd.all.get('x');if(!o||!o.ready)return{err:'not dressed'};
  if(ride)for(let i=0;i<200&&!o.mount;i++){await real();o.skip=1;camera.position.set(o.x+6,3,o.z+6);camera.lookAt(o.x,1,o.z);F.step(1e-3,clock/1000,me,0)}
  const toes=[];(ride&&o.mount?o.mount.g:o.g).traverse(b=>{if(b.isBone&&(ride?/Paw$|paw|Foot|hoof/i.test(b.name):/ToeBase$/.test(b.name))&&!/end/i.test(b.name))toes.push(b)});
  let rd=null,gl=null;if(film){rd=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});rd.setSize(640,360);scene.background=new THREE.Color('#a9cde0');scene.add(new THREE.HemisphereLight(0xffffff,0x667755,2.6));const l=new THREE.DirectionalLight(0xffffff,2);l.position.set(3,6,2);scene.add(l);
    const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.fillStyle='#74a05a';x.fillRect(0,0,256,256);x.fillStyle='#648f4d';x.fillRect(0,0,128,128);x.fillRect(128,128,128,128);const tx=new THREE.CanvasTexture(c);tx.wrapS=tx.wrapT=THREE.RepeatWrapping;tx.repeat.set(100,100);tx.colorSpace=THREE.SRGBColorSpace;const g=new THREE.Mesh(new THREE.PlaneGeometry(200,200),new THREE.MeshStandardMaterial({map:tx}));g.rotation.x=-Math.PI/2;scene.add(g)}
  const L=[],pics=[],V=new THREE.Vector3();const cam=[0,0];
  while(t<42){t+=D;clock=t0+t*1000;sender(t);while(post.length&&post[0][0]<=t*1000){who.at=post.shift()[1];ear('at',who.at)}
    // the camera walks along with where the student really is, a little late, as someone running beside them would
    const q=truth[Math.max(0,truth.length-1-Math.round(from*(film?1.0:.8)))];cam[0]=q[1];cam[1]=q[2];me.x=q[1]+4;me.z=q[2]+4;camera.position.set(cam[0]+7,3,cam[1]+7);camera.lookAt(cam[0],.9,cam[1]);
    F.step(Math.min(.05,D),clock/1000,me,0);o.g.updateMatrixWorld(true);L.push([t,o.x,o.z,o.gait==='idle'&&o.mount?o.mount.gait:o.gait,o.yaw,toes.map(b=>{b.getWorldPosition(V);return[V.x,V.y,V.z]}),o.spd]);
    if(film&&t>8&&t<20){rd.render(scene,camera);pics.push(rd.domElement.toDataURL('image/jpeg',.85))}}
  // what the eye sees
  let jumps=0,flips=0,still=0,fast=0,mov=0,slip=[],turns=0,moving=0;const sp=[];for(let i=1;i<L.length;i++)sp.push(Math.hypot(L[i][1]-L[i-1][1],L[i][2]-L[i-1][2])/D);
  const lows={};for(const l of L){const w=lows[l[3]]??=toes.map(()=>9);l[5].forEach((p,j)=>w[j]=Math.min(w[j],p[1]))}
  const tv=u=>{const i=Math.min(truth.length-2,Math.max(1,Math.round(u*from)));return Math.hypot(truth[i+1][1]-truth[i-1][1],truth[i+1][2]-truth[i-1][2])*from/2};
  let lag=[],prevG=null;for(let i=1;i<sp.length;i++){const w=L[i+1][0];if(Math.abs(sp[i]-sp[i-1])>2)jumps++;const plan1=plan(w)[0];
    if(prevG&&prevG!==L[i][3])flips++;prevG=L[i][3];
    // steady parts: they have been moving for 2.4 s and go on
    const steady=[[5.5,17],[21.5,27],[36.5,40]].some(([a,b])=>w>a&&w<b);if(steady){moving++;if(sp[i]<1.2)still++;if(sp[i]>14||(!ride&&sp[i]>9.5))fast++;
      const a=L[i][5],b=L[i+1][5];for(let j=0;j<toes.length;j++)if(L[i][3]===L[i+1][3]&&a[j][1]<lows[L[i][3]][j]+.02&&b[j][1]<lows[L[i][3]][j]+.02&&sp[i]>.5)slip.push(Math.hypot(b[j][0]-a[j][0],b[j][2]-a[j][2])/D)}
    const dy=Math.abs(Math.atan2(Math.sin(L[i+1][4]-L[i][4]),Math.cos(L[i+1][4]-L[i][4])))/D;if(dy>9)turns++;
    if(steady){let b=9,bl=0;for(let u=0;u<4;u+=.05){const q=truth[Math.max(0,Math.round((w-u)*from))];if(!q)break;const d=Math.hypot(q[1]-L[i+1][1],q[2]-L[i+1][2]);if(d<b-.05){b=d;bl=u}}lag.push(bl)}}
  slip.sort((a,b)=>a-b);lag.sort((a,b)=>a-b);const e=L.at(-1);
  return{jumps:+(jumps/33).toFixed(2),stands:+(still/moving*100).toFixed(1),rushes:+(fast/moving*100).toFixed(1),flips,turns,slip:slip.length?[slip[slip.length>>1].toFixed(2),slip[slip.length*.9|0].toFixed(2)].join('/'):'-',lag:lag.length?lag[lag.length>>1].toFixed(2)+' max '+lag.at(-1).toFixed(2):'-',end:+Math.hypot(e[1]-S.x,e[2]-S.z).toFixed(2),pics}},{net,fps,from,ride,film});
 if(film&&out.pics){fs.mkdirSync(film+'-'+net,{recursive:true});out.pics.forEach((p,i)=>fs.writeFileSync(`${film}-${net}/${String(i).padStart(4,'0')}.jpg`,Buffer.from(p.split(',')[1],'base64')))}delete out.pics;await pg.close();return`${(ride||'foot').padEnd(5)} ${net.padEnd(5)} ${String(fps).padStart(2)} fps `+JSON.stringify(out)+logs.slice(0,2)};
const jobs=[];for(const n of nets)for(const f of fpss)jobs.push([n,f]);const res=[];await Promise.all([0,1,2].map(async()=>{let j;while(j=jobs.shift())console.log(await run(...j))}));await br.close();srv.close()})().catch(e=>{console.log(e);process.exit(1)})
