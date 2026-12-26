/* The look, the sound and the controls of Step Rush. What counts is decided in steps-rules.js; this draws it.
   Stair i lies at x = its column * DX and y = i * DY and leads away from you: Z(i) says how deep, measured from where the camera is. Everything is made in code. */
import {kit,failed,THREE,K,PI,TAU,V,clamp,mix,ease,J,near,noise,turnTo,LOOK,HOST,part,rod,ring,box,orb,bar,slab,flat,star,solid,shiny,soft,mesh,texture} from './arcade-kit.js?v=202612260931';
import {newGame,PLACES,PLACE,POWERS,HOP} from './steps-rules.js?v=202612260931';
const col=c=>new THREE.Color(c),DX=1.12,DY=.62,DZ=.56,SIZE=1.55;

/* ---------- pictures for the bar on top ---------- */
const HEART='<path d="M40 70C14 50 6 38 6 25a17 17 0 0 1 34-5 17 17 0 0 1 34 5c0 13-8 25-34 45z" fill="#ff5d6c" stroke="#8c1c33" stroke-width="4"/>',STEPS='<path d="M6 68V54h18V40h18V26h18V12h14v56z" fill="#ffd23a" stroke="#a86a00" stroke-width="4" stroke-linejoin="round"/>',
  ICON={clock:'<circle cx="40" cy="40" r="30" fill="#fff" stroke="#36a0e8" stroke-width="7"/><path d="M40 21v20l13 8" stroke="#1b2440" stroke-width="7" fill="none" stroke-linecap="round"/>',bubble:'<circle cx="40" cy="38" r="29" fill="#8fe3ff" opacity=".6" stroke="#fff" stroke-width="5"/><path d="M24 29c3-7 8-10 14-11" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round"/>'},svg=(s,l='')=>`<svg viewBox="0 0 80 76" ${l?`role="img" aria-label="${l}"`:'aria-hidden="true"'}>${s}</svg>`;
document.body.insertAdjacentHTML('beforeend','<div id="time" role="img" aria-label="Time left"><i></i></div>');const TIME=document.querySelector('#time i');

let T,me,view={x:0,y:0};const Z=i=>-(i-view.y/DY)*DZ;
const T_=await kit({id:'steps',name:'Step Rush',tag:'Race up the endless stairs into the sky! Every press is one step, so look where the next stair is before the time runs out.',over:'What a climb!',fov:36,after:1100,
  how:['<kbd>←</kbd><kbd>→</kbd>or <kbd>A</kbd><kbd>D</kbd>step up to that side','Every step fills the time bar'],touch:['Tap the left or right side to step there','Every step fills the time bar'],
  newGame,snap:G=>({n:G.n,time:G.time,jump:G.n+(G.me.out>0?'o':'')}),
  press:(c,G)=>{if(c==='ArrowLeft'||c==='KeyA')G.press(-1);if(c==='ArrowRight'||c==='KeyD')G.press(1)},down:(x,y,G)=>G.press(x<innerWidth/2?-1:1),
  tune:{bpm:136,fast:G=>132+Math.min(48,G.n*.09),key:G=>[0,2,5,-3][G.place%4],bass:[0,null,7,null,0,null,7,null,5,null,9,null,7,null,4,2],high:[12,16,19,null,16,19,24,null,17,21,null,17,19,null,16,14]},
  sounds:({tone,hiss,notes})=>({step:n=>{const f=392*2**([0,2,4,7,9,12,14,16][n%8]/12);tone(f,f*1.02,.09,.13,'triangle');hiss(900,400,.04,.09,1)},row:()=>notes([659,784,988,1319],.18,.13,.06),star:()=>notes([1319,1760],.13,.1,.05,'square'),fly:()=>{tone(200,1200,.9,.18,'triangle');hiss(500,3600,.9,.2,.8)},fall:()=>{tone(760,150,.7,.18,'triangle');[523,415,330].forEach((f,i)=>tone(f,f*.97,.15,.08,'square',.1+i*.1))},saved:()=>{notes([1568,1319,1047],.14,.12,.05);hiss(5200,2200,.3,.18)},tick:()=>tone(1300,1250,.05,.09,'square'),spent:()=>tone(520,260,.2,.1,'triangle'),place:()=>notes([523,659,784,1047,1319],.24,.12,.08),back:()=>tone(330,620,.14,.08,'triangle')}),
  hint:(G,t)=>{if(G.n>=6||G.me.out)return'';const q=G.at(G.n+1),r=q.x>G.me.x;return t?`Tap the ${r?'right':'left'} side!`:`<kbd>${r?'→':'←'}</kbd> to step ${r?'right':'left'}!`},
  info:G=>{T.$('end').querySelector('h2').textContent=G.n<40?'Warming up!':G.n<250?'Good climb!':'What a climb!';return`${G.n} step${G.n===1?'':'s'}, best row ${G.best}, ${G.got} star${G.got===1?'':'s'}, reached ${PLACES[Math.min(3,G.place)].n}`},
  hud(G,dt,set){const l=Object.keys(ICON).filter(k=>G.power[k]>0),n=k=>POWERS[k].secs?Math.ceil(G.power[k]):'';set('more',[G.hearts,G.n,l.map(k=>k+n(k)).join()].join('|'),()=>T.$('more').innerHTML=`<div role="img" aria-label="${G.hearts} hearts">${innerWidth<620?svg(HEART)+G.hearts:svg(HEART).repeat(Math.max(0,G.hearts))}</div><div role="img" aria-label="${G.n} steps">${svg(STEPS)}${G.n}</div>${l.map((k,i)=>`<div class="pw" style="--i:${i}" role="img" aria-label="${POWERS[k].n}">${svg(ICON[k])}${n(k)}</div>`).join('')}`);set('place',G.place%4,v=>T.$('where').textContent=PLACES[v].n);
    TIME.style.width=(G.time*100).toFixed(1)+'%';set('tint',G.power.clock>0?3:G.time>.5?0:G.time>.25?1:2,v=>TIME.style.background=['#58d86a','#ffc62e','#ff5d6c','#58c8ff'][v]);if(G.time<.25&&G.phase==='play'&&!G.me.out)T.sound('tick',240)},
  resize(a){const c=view.camera||T.camera;view.a=a;c.fov=a<.8?44:36;c.near=1;c.far=220},wipe(){Object.assign(view,{fresh:true,hurt:0,ph:0,pop:0});if(me)me.again()},draw,happened});
T=T_;view.camera=T.camera;const {many,halo}=T;

/* ---------- the stairs ---------- */
const stair=many([part(slab(DX-.05,.36,1.7,.07,.04),'#ffffff',[0,-.2,0])],soft,64,true),tread=many([part(slab(DX-.12,.05,1.58,.02,.015),'#ffffff',[0,.0,0]),box('#ffffff',0,-.03,.84,DX-.1,.1,.05)],soft,64,false,true),prop=many([part(rod(.13,.05,.55,10),'#ffffff',[0,-.62,0])],soft,64);
const LOOKS=[{a:'#ff8f6a',b:'#ff7a5c',t:'#fff0dc'},{a:'#5ab4f4',b:'#4aa0e8',t:'#ffffff'},{a:'#ff6f8f',b:'#ffb03a',t:'#fff6e4'},{a:'#8a6cf0',b:'#7a5ae0',t:'#e8e0ff'}].map(l=>Object.fromEntries(Object.entries(l).map(([k,v])=>[k,col(v)]))),BOW=['#ff5d6c','#ff9f3a','#ffd23a','#58d86a','#36c0ff','#a878f0'].map(col);
const arrow=many([part(flat([[-.24,-.3],[.3,0],[-.24,.3],[-.1,0]],.08,.02),'#ffffff')],new THREE.MeshBasicMaterial({vertexColors:true,toneMapped:false}),4),gem=many([part(star(.27,.5,.12),'#ffc62e')],new THREE.MeshStandardMaterial({vertexColors:true,roughness:.3,emissive:'#ff9a00',emissiveIntensity:.45}),20);
const GIFT={clock:many([part(rod(.34,.34,.14,28),'#36a0e8',[0,0,0],[PI/2,0,0]),part(rod(.27,.27,.16,28),'#ffffff',[0,0,0],[PI/2,0,0]),bar('#1b2440',[0,0,.1],[0,.19,.1],.03),bar('#1b2440',[0,0,.1],[.13,-.07,.1],.03)],shiny,3,true),spring:many([...Array.from({length:4},(_,i)=>part(ring(.24,.05,20),i%2?'#ffffff':'#ff5d6c',[0,-.2+i*.13,0],[PI/2+.15,0,0])),part(rod(.3,.3,.08,20),'#ffc62e',[0,.32,0])],shiny,3,true),bubble:many([orb('#8fe3ff',0,0,0,.34),orb('#ffffff',-.12,.14,.26,.09,.06,.05)],new THREE.MeshStandardMaterial({vertexColors:true,transparent:true,opacity:.75,roughness:.1}),3)};
const film=new THREE.MeshStandardMaterial({color:'#bff0ff',transparent:true,opacity:.24,roughness:.08,metalness:.1,depthWrite:false}),bub=new THREE.Mesh(new THREE.SphereGeometry(1.08,28,20),film);T.scene.add(bub);
/* ---------- the school far below, the sky ---------- */
const wallT=texture(512,512,(x,w,h)=>{x.fillStyle='#e8a878';x.fillRect(0,0,w,h);for(let j=0;j<4;j++)for(let i=0;i<5;i++){x.fillStyle='#fff6e6';x.fillRect(i*102+14,j*128+18,74,86);x.fillStyle=(i*3+j)%4?'#7cc0ec':'#ffe49a';x.fillRect(i*102+21,j*128+25,60,72);x.fillStyle='#fff6e6';x.fillRect(i*102+48,j*128+25,6,72)}}),school=new THREE.Mesh(new THREE.BoxGeometry(17,14,8),new THREE.MeshLambertMaterial({map:wallT}));school.position.set(0,-7.6,-1.2);T.scene.add(school);
const roof=mesh([box('#f4e4d0',0,-.42,-1.2,17.6,.36,8.6),box('#c9785a',0,-.12,-5.2,17.6,.7,.4),...[-1,1].map(s=>box('#c9785a',s*8.6,-.12,-1.2,.4,.7,8.6)),box('#9ab0c4',-5.6,.5,-3.4,1.7,1.5,1.5),box('#7f97ad',-5.6,1.3,-3.4,1.9,.14,1.7),part(rod(.5,.5,1.3,18),'#b4c6d6',[5.4,.4,-3.2]),part(rod(.07,.07,4.4,10),'#ffffff',[3.4,1.9,-4.4]),part(flat([[0,0],[1.5,-.3],[0,-.9]],.04,.01),'#ff5d6c',[3.45,3.9,-4.4])],soft);T.scene.add(roof);
const house=many([box('#ffffff',0,-6,0,6,12,5)],new THREE.MeshLambertMaterial({vertexColors:true}),16),HOUSE=['#f0b48c','#d89ab0','#a8b8e0','#f0cc8c'].map(col),puff=many([orb('#ffffff',0,0,0,1.6,.75,.9),orb('#ffffff',1.2,-.12,.1,1.05,.55,.7),orb('#ffffff',-1.2,-.15,0,1,.5,.7)],new THREE.MeshBasicMaterial({vertexColors:true}),50),
  arch=many(new THREE.TorusGeometry(1,.034,8,48,PI),new THREE.MeshBasicMaterial({transparent:true,opacity:.85}),18),dot=many(new THREE.SphereGeometry(1,6,5),new THREE.MeshBasicMaterial({fog:false,toneMapped:false}),90),moon=mesh([orb('#f6edcf',0,0,0,5),...[[-1.8,1.6,1.2],[1.7,.4,1.5],[-.5,-1.9,1],[2.2,-2,.8]].map(([x,y,r])=>orb('#e2d5ae',x,y,Math.sqrt(25-x*x-y*y)-.12,r,r,.2))],new THREE.MeshBasicMaterial({vertexColors:true,fog:false}),false),bloon=many([part(new THREE.SphereGeometry(1.5,18,14),'#ffffff',[0,2.5,0],[0,0,0],[1,1.12,1]),part(new THREE.CylinderGeometry(.9,.4,1,14),'#ffffff',[0,1.05,0]),box('#b97a42',0,-.1,0,.7,.55,.7)],soft,8),BLOON=['#ff5d6c','#ffc62e','#58c86a','#a878f0'].map(col);T.scene.add(moon);
const SKY=['#8fd4ff','#5aa8f4','#ffc4dc','#1c1a58'].map(col),now=SKY[0].clone();

/* ---------- the student ---------- */
me=await T.student(HOST&&HOST.look||LOOK,SIZE);Object.assign(me,{yaw:0,oops:0,fly:0});const HOLE=V();
const climb=(q,u,s,t)=>{// one step: the front leg lifts, the other pushes
  const a=Math.sin(u*PI),L=s>0,front={at:[L?.1:-.1,.07+a*.17,.12],knee:[L?.2:-.2,.2,1],pitch:-6},rear={at:[L?-.1:.1,.07+a*.05,-.12-a*.05],knee:[L?-.2:.2,0,1],pitch:18*a};return T.B3(q,{hip:[0,-.03,.02],hips:[12,L?-6:6,0],chest:[12,L?10:-10,0],head:[-14,0,0],armL:{u:[.4,-.75,L?-.5:.45],f:[.1,-.2,L?.4:.95]},armR:{u:[-.4,-.75,L?.45:-.5],f:[-.1,-.2,L?.95:.4]},legL:L?front:rear,legR:L?rear:front})};
function drawMe(G,k,dt,t){const m=G.me,P=me.P,rate=r=>dt?1-Math.exp(-dt*r):1,out=m.out>0,fl=G.fly>0,u=1-clamp(m.hop/(fl?.075:HOP));let x=mix(m.fx,m.x,ease(u))*DX,y=mix(m.fy,m.y,1-(1-u)**2)*DY+(fl?0:Math.sin(u*PI)*.1),z=Z(mix(m.fy,m.y,ease(u)))+.22,spin=0;
  me.oops+=((out?1:0)-me.oops)*rate(20);me.fly+=((fl?1:0)-me.fly)*rate(14);if(T.title)T.POSE.cheer(P,t*.8);else{const stand=clamp((view.still||0)*3-.6);climb(P,u,G.n&1?1:-1,t);if(stand>0)K.blend(P,T.POSE.ready(me.A,t),stand)}view.still=m.hop>0?0:(view.still||0)+dt;
  if(me.fly>.01){T.B3(me.A,{chest:[-8,0,0],head:[-10,0,0],armL:{u:[.3,.93,.1],f:[.12,.98,.1]},armR:{u:[-.6,-.6,.1],f:[-.5,-.1,.8]},legL:{at:[.1,.09,-.05],pitch:24},legR:{at:[-.1,.2,.06],pitch:20}});K.blend(P,me.A,me.fly)}if(me.oops>.01){T.POSE.flail(me.A,t);K.blend(P,me.A,me.oops)}
  view.hurt=out?view.hurt+dt:0;if(out){const f=view.hurt,s=m.dir;x+=s*ease(f/.25)*DX*1.05;z+=ease(f/.4)*(s?.9:0);y+=(s?.35*Math.sin(clamp(f/.25)*PI*.5):0)-Math.max(0,f-(s?.12:.05))**2*13;spin=-s*f*2.6}
  const want=T.title?.2:out?m.dir*.7:m.side*1.0;me.yaw+=turnTo(want-me.yaw)*rate(24);me.at.position.set(x,y,z);me.at.rotation.set(0,me.yaw,0);me.tip.rotation.set(0,0,spin);me.pose(dt,1+(G.n&1),30);me.at.visible=!(m.safe>0&&!out&&!T.title&&Math.sin(t*26)<-.35);me.at.updateMatrixWorld(true);view.px=x;view.py=y;view.pz=z;
  bub.visible=!!G.power.bubble&&!out&&!T.title;if(bub.visible){const w=Math.sin(t*5)*.03;bub.position.set(x,y+.78,z);bub.scale.set(1+w,1-w,1)}if(!T.title&&!out&&!fl)T.shade.put(m.x*DX,m.y*DY+.05,Z(m.y)+.22,0,0,0,.34);
  if(fl&&dt)for(let i=0;i<2;i++)T.drop(x+J(.4),y,z+.2,'#'+BOW[Math.random()*6|0].getHexString(),2.4,.13,.6)}

/* ---------- drawing one moment ---------- */
const CYAN=col('#8fe3ff'),WHITE=col('#ffffff'),LILA=col('#c8bcff');
function draw(G,k,dt,t){const m=G.me,c=T.camera,tall=view.a<.8,p=T.title?0:G.place%4,f=dt&&!view.fresh?1-Math.exp(-dt*1.4):1;now.lerp(SKY[p],f);T.scene.background.copy(now);T.scene.fog.color.copy(now);T.scene.fog.near=34;T.scene.fog.far=95;T.hemi.intensity=2.15;T.sun.intensity=p===3?1.9:2.2;
  const y0=m.y*DY;view.y=view.fresh?y0:near(view.y,y0,dt,9);drawMe(G,k,dt,t);for(const q of G.stairs){const y=q.i*DY,z=Z(q.i);if(y<y0-9||y>y0+(tall?15:10))continue;const w=Math.floor(q.i/PLACE)%4,L=LOOKS[w],x=q.x*DX,gone=q.i===m.y&&m.out>0&&!m.dir,d=gone?-(view.hurt**2)*13:0,hit=q.i===m.y&&!m.out&&view.still<.12&&!T.title?-.05*Math.sin(clamp(view.still/.12)*PI):0,a=w===2?BOW[q.i%6]:q.i&1?L.a:L.b;
    stair.put(x,y+d+hit,z,0,0,0,1,1,1,a);tread.put(x,y+d+hit,z,0,0,0,1,1,1,L.t);prop.put(x,y+d+hit,z,0,0,0,1,1,1,a);if(q.star)gem.put(x,y+.62+Math.sin(t*3+q.i)*.05,z+.22,0,t*2.4+q.i,0,1);if(q.gift){const yy=y+.66+Math.sin(t*3)*.06;GIFT[q.gift].put(x,yy,z+.22,0,Math.sin(t*2)*.5,0,1.1);halo.put(x,yy,z,0,0,0,2.1,undefined,1,CYAN)}}
  if(!T.title&&G.n<10&&!m.out&&G.phase==='play'){const q=G.at(G.n+1),s=q.x-m.x,b=Math.abs(Math.sin(t*6))*.12;arrow.put(q.x*DX+s*b,q.i*DY+.55,Z(q.i)+.6,0,0,s>0?0:PI,1.15)}
  view.x=view.fresh?m.x*DX:near(view.x,m.x*DX,dt,6);view.fresh=false;const H=T.title?0:view.y;
  if(T.title){c.position.set(tall?0:.5,1.9,tall?8.4:7);c.lookAt(tall?0:.1,tall?.75:.8,0)}else{const D=tall?17.5:14;c.position.set(view.x*.85+(tall?0:1.2),H+(tall?4.6:3.6),D);c.lookAt(view.x*.85,H+(tall?1.9:1.35),0)}
  school.visible=roof.visible=H<11;roof.position.z=Math.min(4.5,H/DY*DZ);school.position.z=-1.2+roof.position.z;if(H<26)for(let i=0;i<14;i++){const x=(i-6.5)*8.4;house.put(x,-9-noise(i)*5,-16-noise(i+3)*16,0,0,0,1,1,1,HOUSE[i%4])}
  if(p<3)for(let i=Math.floor((H-14)/2.1);i*2.1<H+18;i++){if(i<1)continue;const n=i*3.7,b=i*2.1/DY<PLACE?.45:1;if(noise(n+5)>b)continue;puff.put(((noise(n)*56+t*(.3+noise(n+1)*.5))%56)-28,i*2.1,-17-noise(n+2)*14,0,.2,0,.9+noise(n+3)*1.2)}
  if(p<2)for(let i=0;i<5;i++){const y=Math.floor((H+18-i*7.3)/36.5)*36.5+i*7.3;bloon.put((noise(i*3+Math.floor(y))-.5)*38+Math.sin(t*.3+i)*.8,y+Math.sin(t*.6+i*2)*.4,-18-noise(i)*7,0,t*.1+i,0,1,undefined,undefined,BLOON[i%4])}
  if(p===2)for(let j=Math.floor((H-12)/19);j*19<H+16;j++)for(let i=0;i<6;i++){const s=12.4-i*.8;arch.put((noise(j*3)-.5)*16,j*19-2,-26-i*.02,0,0,0,s,s,s*1.1,BOW[i])}
  moon.visible=p===3;if(p===3){moon.position.set(tall?-5:-15,H+(tall?13:6.5),-34);for(let i=0;i<80;i++)dot.put((noise(i*3)-.5)*90,H-26+noise(i*7)*62,-48,0,0,0,(.08+noise(i+9)*.15)*(1+.3*Math.sin(t*3+i)))}
  if(p===3)for(let i=0;i<10;i++)puff.put((i-4.5)*6+Math.sin(i*5)*2,H-8.5-noise(i)*2,-8-noise(i+3)*9,0,.3,0,1.5+noise(i)*.8,undefined,undefined,LILA);
  T.sun.position.set(view.x-6,H+13,12);T.sun.target.position.set(view.x,H,0)}

/* ---------- what the rules say happened ---------- */
// words that pop up stay beside the student: these places are read anew in every picture
const BY={valueOf:()=>(view.py||0)+1.7},DEEP={valueOf:()=>view.pz||0},AT=()=>({valueOf:()=>(view.px||0)+((view.px||0)>0?-2.1:2.1)});
function happened(e,G){const m=G.me,s=T.sound,x=m.x*DX,y=m.y*DY;switch(e.k){
  case'place':if(e.first){T.say(PLACES[0].n,PLACES[0].say,1.6);break}s('place');T.say(PLACES[e.i%4].n,e.heal?'A heart back':e.i<4?PLACES[e.i].say:'Even faster now!',1.6);T.burst(x-2,y+2,.5,14,4.5);T.burst(x+2,y+2,.5,14,4.5);break;
  case'step':s('step',30,e.row);T.puff(e.x*DX,e.i*DY+.05,Z(e.i)+.4,'#ffffff',2,1.3,.09);break;
  case'row':s('row');T.pop(`${e.n} in a row! +${e.p}`,AT(),BY,DEEP,'#ffd23a');T.burst(x,y+1,.5,14,4,.1);break;
  case'star':s('star',35);T.burst(e.x*DX,e.y*DY+.6,Z(e.y)+.4,7,2.8,.08,['#ffd23a','#ffffff']);break;
  case'item':s(e.p==='spring'?'fly':'power');T.say(POWERS[e.p].n,{clock:'The time bar takes a break',spring:'Up you go!',bubble:'Saves you from one wrong step'}[e.p],1.2);T.burst(e.x*DX,e.y*DY+.7,Z(e.y)+.4,12,3.4,.09);break;
  case'saved':s('saved');T.pop('Bubble saved you!',AT(),BY,DEEP,'#8fe3ff');for(let i=0;i<16;i++)T.drop(x+J(1.4),y+.9+J(1.2),.3,'#bff0ff',4,.12,.8);break;
  case'crash':view.hurt=0;s('fall');T.shake(.22);T.pop(e.why==='time'?'Time is up!':'Oops!',AT(),BY,DEEP,'#bff0ff');if(G.hearts>0)T.say(G.hearts===1?'Last heart':`${G.hearts} hearts left`,e.why==='time'?'Keep stepping to fill the bar':'Look where the next stair is',1.2);break;
  case'spent':s('spent');break;case'back':s('back');me.again();break}}
T.open([me]).then(()=>{Object.assign(T,{me,view,PLACES,draw})}).catch(failed);
