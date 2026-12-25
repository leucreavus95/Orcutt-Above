/* The look and the controls of Gumball Pop. The gumballs, the shots and the points are in gumball-rules.js; puzzle-kit.js has what all small puzzle games share.
   A gumball is 1 wide, x goes right from the left glass, y goes up. */
import {THREE,P,V,clamp,mix,ease,TAU,J,any,CALM,seeded,part,join,ball,cube,rod,slab,flatSlab,canvas,texture,solid,star,starGeo,tone,hiss,notes,step5,FONT,PAPER,paintWood,makeKit} from './puzzle-kit.js?v=202612251118';
import {newGame,N,H,DY,LINE,AT,MAX,JAW} from './gumball-rules.js?v=202612251118';
const O='stroke="#1b2440" stroke-width="3"',gum=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" ${O}/>`,POW={
  line:{n:'Long aim',d:'See the whole way of your shot, bounces too',i:`<path d="M10 40L38 24 14 10" stroke="#2f8bff" stroke-width="5" stroke-dasharray="1 8"/>${gum(10,39,6,'#ff5a4d')}${gum(14,10,6,'#37c9a4')}`},
  bomb:{n:'Popping candy',d:'Every 8th gumball explodes',i:`<path d="M24 3l5 11 11-5-5 11 11 4-11 5 5 11-11-5-5 11-5-11-11 5 5-11-11-5 11-4-5-11 11 5z" fill="#ffc62e" ${O}/>${gum(24,24,7,'#ff5a4d')}`},
  rain:{n:'Rainbow gum',d:'Every 6th gumball matches every color',i:`${gum(24,24,17,'#fff')}<path d="M12 27a12 12 0 0 1 24 0" stroke="#ff5a4d" stroke-width="4"/><path d="M16 28a8 8 0 0 1 16 0" stroke="#ffc62e" stroke-width="4"/><path d="M20 29a4 4 0 0 1 8 0" stroke="#2f8bff" stroke-width="4"/>`},
  lift:{n:'Strong ceiling',d:'It takes three more misses to come down',i:`<path d="M5 8h38v9H5z" fill="#9fb0c8" ${O}/><path d="M24 43V24M15 32l9-9 9 9" stroke="#37c97a" stroke-width="6"/>`},
  time:{n:'Extra time',d:'30 more seconds, right now',i:`<circle cx="24" cy="26" r="16" fill="#ffd45a" ${O}/><path d="M24 17v9l6 5" ${O}/><path d="M19 5h10" stroke="#e5453a" stroke-width="5"/>`},
  double:{n:'Big drop',d:'Falling gumballs are worth double',i:`${gum(16,14,8,'#2f8bff')}${gum(33,12,8,'#ff5a4d')}<path d="M24 24v16M16 34l8 8 8-8" stroke="#ffc62e" stroke-width="6"/>`}};
const CLOCK='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><circle cx="12" cy="13" r="8.5"/><path d="M12 8.5V13l3 2M9 2h6"/></svg>';
const K=makeKit({id:'gumball3d',win:'GUMBALL',title:'Gumball Pop',text:'Shoot gumballs so that three of one color touch. What hangs under them falls down too. Empty as many machines as you can.',
  how:['Aim with the <kbd>mouse</kbd>, <kbd>click</kbd> to shoot','or <kbd>&larr;</kbd><kbd>&rarr;</kbd> and <kbd>Space</kbd>, <kbd>&darr;</kbd> swaps'],howTouch:['Slide a finger to aim, let go to shoot'],
  fov:24,back:'#f3b6c4',under:'#d9a3a8',fill:1.9,sunny:2.1,powers:POW,next:G=>`Machine ${G.boards} is empty. You keep the power until the end`,music:{bpm:112,root:247,swing:.18},hurry:G=>G.time<20?1.25:1,
  newGame:()=>newGame(),hud:G=>({main:[CLOCK,`${Math.floor(Math.ceil(G.time)/60)}:${String(Math.ceil(G.time)%60).padStart(2,'0')}`,G.time<20],where:`Machine ${G.n+1}`,extra:G.combo>1?`Combo x${Math.min(5,G.combo)}`:`${G.misses} ${G.misses===1?'miss':'misses'} left`,hint:hint(G)}),
  info:G=>`${G.boards} ${G.boards===1?'machine':'machines'} emptied, ${G.popped} gumballs`,
  sounds:{shoot:()=>{tone(260,620,.09,.2,'triangle');hiss(900,2200,.07,.12,1)},wall:()=>tone(900,1100,.04,.07,'triangle'),stick:()=>{tone(210,150,.07,.22);hiss(500,300,.05,.12,1)},pop:(n,c)=>{for(let i=0;i<Math.min(9,n);i++){tone(step5(i+c+2),step5(i+c+2)*1.5,.07,.14,'sine',i*.045);hiss(2600,900,.03,.09,1,i*.045)}},fall:n=>{for(let i=0;i<Math.min(8,n);i++)tone(700-i*50,300-i*18,.16,.09,'triangle',.12+i*.05)},bomb:()=>{hiss(300,90,.4,.45,.6);tone(150,45,.35,.4)},swap:()=>notes([520,690],.05,.07),down:()=>{tone(120,80,.25,.35);hiss(260,140,.25,.3,.8)},jam:()=>{notes([240,190,150],.11,.16,.16,'square');hiss(400,150,.5,.3,.7)},clock:()=>notes([880,1175],.07,.16),board:()=>{for(let i=0;i<7;i++)hiss(900+i*160,500,.05,.12,1.4,i*.05)}},
  begin(G){falling.length=0;pops.length=0;at.clear();dropT=0;off=G.off;kick=0},happened,draw,key,down,move,up,letGo(){aiming=false}});
const{scene,mesh,many}=K;
const swapB=K.act('swap','Swap','<path d="M5 9h13l-4-4M19 15H6l4 4"/>',()=>{if(!K.G.swap())K.sound('bad')});
const hint=G=>{if(G.mode!=='aim')return'';const low=[...G.at.values()].some(b=>G.place(b.r,b.q)[1]<LINE+DY*1.1);if(low)return'Careful, the gumballs are nearly too low!';if(K.best>0||G.shots>7)return'';return G.shots<2?K.touch()?'Slide a finger to aim, let go to shoot':'Aim with the mouse and click to shoot':G.shots<5?'Three of one color pop. What hangs under them falls':'Shots bounce off the glass'};

/* ---------- the machine and the candy shop ---------- */
await document.fonts.load('40px Anton').catch(()=>{});   // for the sign on the machine
const COL=['#f0413c','#2489ff','#ffc21f','#2fb95f','#9a4fe8','#ff7fc0','#7a6f7e','#ffffff','#2a2438'];
const chrome=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.22,metalness:.35}),glassM=new THREE.MeshStandardMaterial({color:'#eafcff',transparent:true,opacity:.16,roughness:.1,depthWrite:false});
const press=new THREE.Group(),barrel=new THREE.Group(),post=new THREE.Group(),knob=new THREE.Group();scene.add(press,barrel,post);post.add(knob);
{const L=[],C=[],r=seeded(5),red='#e2343c',deep='#b81f2c';
 // the back of the machine, with stripes, and its frame
 L.push(part(cube,'#fff1dc',[N/2,H/2-.2,-.95],[0,0,0],[N+.2,H+.6,.2]));for(let i=0;i<6;i++)L.push(part(cube,'#ffe3c4',[i*2+.5,H/2-.2,-.84],[0,0,0],[1,H+.4,.02]));
 for(const s of[0,1])L.push(part(slab(.55,H+1.5,1.9,.2,.07),red,[s?N+.27:-.27,H/2-.1,-.05]));
 L.push(part(slab(N+1.9,.95,2.3,.3,.09),red,[N/2,H+.7,0]),part(slab(N+.6,.5,2,.2,.07),deep,[N/2,H+1.35,-.1]));
 // the red belly under it, with a coin slot, a chute and a sign
 L.push(part(slab(N+1.4,1.05,2.4,.25,.09),red,[N/2,-.62,0]),part(slab(N+.7,6.2,2,.3,.08),deep,[N/2,-3.9,-.25]),part(slab(N-1.2,4.3,.2,.4,.06),red,[N/2,-3.7,.8]));
 C.push(part(slab(N+1.5,.16,2.5,.06,.03),'#f4f7fb',[N/2,-.02,.02]),part(slab(N+1.5,.16,2.5,.06,.03),'#f4f7fb',[N/2,-1.2,.02]),part(slab(2.7,2.4,.3,.4,.06),'#dfe6ee',[9,-3.7,.95]),part(slab(1.9,1.6,.1,.3,.03),'#3a3550',[9,-3.7,1.12]));
 for(let i=0;i<13;i++)C.push(part(ball,i%2?'#fff3b0':'#ffffff',[i*(N+1)/12-.5,H+.7,1.18],[0,0,0],[.17,.17,.1]));
 mesh(join(L),solid,scene).matrixAutoUpdate=false;mesh(join(C),chrome,scene).matrixAutoUpdate=false;
 // the ceiling that comes down
 const Q=[part(slab(N-.06,.5,1.5,.12,.05),'#c8d3e2',[0,.27,0])];for(let i=0;i<8;i++)Q.push(part(cube,i%2?'#ffc21f':'#2a2f45',[-4.8+i*1.37,.27,.77],[0,0,.6],[.42,.42,.02]));for(const x of[-3,3])Q.push(part(rod(.24,.24,9,14),'#aab8cc',[x,5,-.2]));mesh(join(Q),chrome,press);
 // the launcher: a barrel on a round foot
 mesh(join([part(rod(1.1,1.25,.5,28),'#2a3560',[AT[0],.12,.1]),part(rod(.95,1.05,.16,28),'#ffc21f',[AT[0],.4,.1])]),solid,scene);
 mesh(join([part(rod(.62,.74,1.5,24),'#ff8a2b',[0,.2,-.1]),part(new THREE.TorusGeometry(.63,.12,10,26),'#fff3da',[0,.95,-.1],[Math.PI/2,0,0]),part(new THREE.TorusGeometry(.7,.1,10,26),'#ffc21f',[0,-.3,-.1],[Math.PI/2,0,0])]),solid,barrel);barrel.position.set(AT[0],AT[1],0);
 // the dish with the next gumball
 mesh(join([part(rod(.62,.4,.35,24),'#dfe6ee',[7.6,.3,.2]),part(new THREE.TorusGeometry(.6,.08,10,26),'#ffffff',[7.6,.48,.2],[Math.PI/2,0,0])]),chrome,scene);
 // the button the student hits
 mesh(join([part(rod(.09,.12,.46,14),'#8d99b3',[0,.23,0]),part(rod(.17,.2,.05,18),'#2a3560',[0,.025,0]),part(rod(.16,.12,.07,20),'#2a3560',[0,.48,0])]),solid,post);mesh(join([part(rod(.12,.13,.06,20),'#ff3b3b',[0,.53,0])]),solid,knob);
 // the shop: shelves with jars of sweets, a counter, a striped awning
 const A=[],sweets=['#f0413c','#2489ff','#ffc21f','#2fb95f','#9a4fe8','#ff7fc0'];
 for(const X of[-8.6,-15.6,19.6,26.6]){A.push(part(slab(6.4,15.2,.3,.1,.04),'#c9788c',[X,6.3,-7.6]));for(let k=0;k<5;k++){const y=.4+k*3.1;A.push(part(slab(6.5,.3,2,.06,.03),'#fff3e6',[X,y,-6.8]));if(k===4)break;for(let j=0;j<3;j++){const x=X-2.05+j*2.05,c=sweets[Math.floor(r()*6)],d=sweets[Math.floor(r()*6)];A.push(part(rod(.72,.72,1.3,18),'#f7eef0',[x,y+.8,-6.9]),part(rod(.78,.78,.24,18),d,[x,y+1.6,-6.9]),part(ball,d,[x,y+1.84,-6.9],[0,0,0],[.2,.2,.2]));for(let q=0;q<9;q++)A.push(part(ball,q%3?c:d,[x-.5+(q%3)*.5,y+.38+Math.floor(q/3)*.4,q%3===1?-6.17:-6.38],[0,0,0],[.24,.24,.16]))}}}
 A.push(part(slab(90,3.4,.4,.1,.04),'#fff3e6',[5,-1.9,-7.5]));for(let i=0;i<45;i++)A.push(part(slab(1,3,.2,.1,.03),i%2?'#ff9db4':'#ffd3dc',[-17+i,-1.9,-7.2]));
 mesh(join(A),solid,scene).matrixAutoUpdate=false;
 const wall=mesh(new THREE.PlaneGeometry(120,70),new THREE.MeshStandardMaterial({map:texture(canvas(256,256,(x,w)=>{x.fillStyle='#f7c3cf';x.fillRect(0,0,w,w);x.fillStyle='#f9ced8';for(let i=0;i<4;i++)x.fillRect(i*64,0,32,w)}),[22,1]),roughness:.95}),scene,false);wall.position.set(5,18,-8);
 const floor=mesh(new THREE.PlaneGeometry(120,70).rotateX(-Math.PI/2),new THREE.MeshStandardMaterial({map:texture(canvas(256,256,(x,w)=>{x.fillStyle='#fff4ea';x.fillRect(0,0,w,w);x.fillStyle='#f2a7b7';x.fillRect(0,0,w/2,w/2);x.fillRect(w/2,w/2,w/2,w/2)}),[24,14]),roughness:.5}),scene,false);floor.position.set(5,-7,26);
 const g=mesh(new THREE.PlaneGeometry(N,H),glassM,scene,false,false);g.position.set(N/2,H/2,.95);g.renderOrder=4;const shine=mesh(new THREE.PlaneGeometry(.7,H*.9),new THREE.MeshBasicMaterial({color:'#fff',transparent:true,opacity:.13,depthWrite:false}),scene,false,false);shine.position.set(1.1,H/2,.97);shine.renderOrder=5;
 const sign=mesh(new THREE.PlaneGeometry(3.9,1.5),new THREE.MeshStandardMaterial({map:texture(canvas(512,198,(x,w,h)=>{x.fillStyle='#ffc21f';x.beginPath();x.roundRect(4,4,w-8,h-8,40);x.fill();x.fillStyle='#8a1420';x.font='96px '+FONT;x.textAlign='center';x.textBaseline='middle';x.fillText('GUMBALLS',w/2,h/2+6)})),transparent:true,roughness:.6}),scene,false);sign.position.set(5.2,-3.3,.95)}

/* ---------- the gumballs: shiny, each color with a sign of its own ---------- */
const ring=(a,b)=>{const s=new THREE.Shape().absarc(0,0,a,0,TAU);s.holes.push(new THREE.Path().absarc(0,0,b,0,TAU,true));return s},poly=l=>new THREE.Shape(l.map(([a,b])=>new THREE.Vector2(a,b))),mark=(s,c)=>part(new THREE.ExtrudeGeometry(s,{depth:.08,bevelEnabled:false,curveSegments:14}),c,[0,0,.435]);
const SG=[poly(star(.23,.5)),ring(.21,.11),poly([[-.21,-.18],[.21,-.18],[0,.23]]),poly([[-.17,-.17],[.17,-.17],[.17,.17],[-.17,.17]]),poly([[0,.25],[.18,0],[0,-.25],[-.18,0]]),poly([[0,-.23],[.21,.03],[.2,.15],[.1,.2],[0,.11],[-.1,.2],[-.2,.15],[-.21,.03]])];
const gumM=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.17}),big=new THREE.SphereGeometry(.485,26,18),shineP=part(ball,'#ffffff',[-.17,.26,.33],[0,0,.6],[.1,.055,.05]);
const gums=COL.map((c,i)=>{const L=[part(big,i===7?'#ffffff':c),shineP];if(i<6)L.push(mark(SG[i],new THREE.Color(c).lerp(new THREE.Color('#fff'),.72)));
  if(i===JAW){for(const[a,b]of[[.3,'#b3a8b8'],[.17,'#5b5160'],[.07,'#e9dfec']])L.push(part(new THREE.SphereGeometry(a,16,10),b,[.03,-.03,.43-a*.42],[0,0,0],[1,1,.5]))}
  if(i===7)['#f0413c','#ff9a2b','#ffd93b','#2fb95f','#2489ff','#9a4fe8'].forEach((c,k)=>L.push(part(new THREE.TorusGeometry(Math.sqrt(Math.max(.01,.235-(.36-k*.144)**2)),.075,8,30),c,[0,.36-k*.144,0],[Math.PI/2,0,0])));
  if(i===8){for(let k=0;k<14;k++){const y=1-2*(k+.5)/14,a=k*2.4,q=Math.sqrt(1-y*y);L.push(part(ball,['#ffd93b','#ff5a4d','#4fd0ff'][k%3],[Math.cos(a)*q*.46,y*.46,Math.sin(a)*q*.46],[0,0,0],[.1,.1,.1]))}}
  return many(join(L),gumM,i<JAW?80:i===JAW?40:4)});
const clockM=many(join([part(rod(.33,.33,.08,24),'#fff',[0,0,.44],[Math.PI/2,0,0]),part(new THREE.TorusGeometry(.33,.05,8,24),'#2a2f45',[0,0,.47]),part(cube,'#2a2f45',[0,.09,.5],[0,0,0],[.055,.2,.03]),part(cube,'#2a2f45',[.07,0,.5],[0,0,0],[.15,.055,.03])]),solid,3,false);
const dots=many(ball,new THREE.MeshBasicMaterial({color:'#ffffff'}),90,false),ghost=many(new THREE.TorusGeometry(.42,.05,8,30),new THREE.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:.8}),1,false),dash=many(slab(.62,.1,.05,.04,.01),new THREE.MeshBasicMaterial({color:'#ff4a52'}),11,false);

/* ---------- what happened ---------- */
let dropT=0,off=0,kick=0,hitT=0;const falling=[],pops=[],at=new Map();
const drop=(l,v)=>l.forEach((b,i)=>falling.push({...b,z:.1,vx:J(v),vy:J(1.5)+1.5,vz:0,r:J(6),wait:i*.02,t:0}));
function happened(e){const G=K.G;switch(e.k){
  case'shoot':K.sound('shoot');kick=1;hitT=.3;break;case'wall':K.sound('wall');break;case'swap':K.sound('swap');break;
  case'stick':K.sound('stick');at.set(e.b.id,{x:e.b.from[0],y:e.b.from[1]});bump=[G.place(e.b.r,e.b.q),.25];break;
  case'pop':{K.sound('pop',30,e.gone.length,e.m);if(e.fall.length)K.sound('fall',30,e.fall.length);e.gone.sort((a,b)=>Math.hypot(a.x-e.x,a.y-e.y)-Math.hypot(b.x-e.x,b.y-e.y)).forEach((b,i)=>pops.push({...b,t:-i*.04}));drop(e.fall,2);K.pop(e.x,e.y,1,'+'+e.pts,'#fff27a',clamp(24+Math.sqrt(e.pts),28,56));if(e.s){K.sound('clock',30);K.pop(e.x,e.y-1.4,1,`+${e.s} seconds`,'#7dffb0',26)}
    if(e.fall.length>7)K.say('Big drop!',`${e.fall.length} gumballs`,.9);else if(e.m>2&&e.m>said)K.say('Combo x'+e.m,'',.7);said=e.m;me.cheer(e.fall.length>4||e.m>2?1.5:.6);if(e.fall.length>4)K.shake(.2);break}
  case'bomb':K.sound('bomb');K.flash(e.x,e.y,1,'#ffd36b',7,.45);K.burst(e.x,e.y,1,26,['#ffd93b','#ff5a4d','#4fd0ff'],5,.16);K.shake(.35);break;
  case'down':K.sound('down');K.shake(.25);said=0;break;
  case'jam':K.sound('jam');K.say('Jammed!','15 seconds lost',1.3);K.shake(.6);drop(e.l,5);me.sad(1.6);break;
  case'clear':K.sound('win');K.say('Machine empty!',`${e.pts} points`,1.4);K.burst(N/2,H*.6,1,70,PAPER,6,.18);me.cheer(2.2);break;
  case'board':K.sound('board');dropT=1;off=0;said=0;break;case'tick':K.sound('tick');break;case'over':me.cheer(9);aiming=false;break}}
let said=0,bump=null;

/* ---------- controls ---------- */
let aiming=false,seen=false;const ray=new THREE.Raycaster(),plane=new THREE.Plane(V(0,0,1),0),hit=V();
function toward(x,y){ray.setFromCamera({x:x/innerWidth*2-1,y:1-y/innerHeight*2},K.camera);if(!ray.ray.intersectPlane(plane,hit))return false;const a=Math.atan2(hit.x-AT[0],hit.y-AT[1]);if(Math.abs(a)>2.2)return false;K.G.aim=clamp(a,-MAX,MAX);seen=true;return true}
function down(x,y,e){if(e.pointerType==='mouse'){if(toward(x,y))K.G.shoot();return}aiming=toward(x,y)}
function move(x,y,h){if(h&&!K.touch()||!h||aiming)aiming=toward(x,y)&&h&&K.touch()}
function up(x,y){if(aiming&&toward(x,y))K.G.shoot();aiming=false}
function key(c,again){if((c==='Space'||c==='Enter'||c==='ArrowUp'||c==='KeyW')&&!again)K.G.shoot();if((c==='ArrowDown'||c==='KeyS'||c==='KeyX')&&!again)swapB.click()}

/* ---------- drawing one moment ---------- */
let me=null;const swapA={k:0,now:0};
function draw(G,dt,t){const T=innerHeight>innerWidth*1.02,sm=innerHeight<430;
  if(T)K.fit([[-.5,-6.6,1],[N+.5,-6.6,1],[-.5,H+1.2,0],[N+.5,H+1.2,0]],[0,-.03,-1],K.title?{top:innerHeight*.12,bottom:innerHeight*.24,left:14,right:14}:{top:104,bottom:64,left:6,right:6});
  else K.fit([[-6.4,-2.1,1],[N+6.4,-2.1,1],[-6.4,H+.8,0],[N+6.4,H+.8,0]],[0,-.03,-1],K.title?{top:innerHeight*.16,bottom:innerHeight*.3,left:10,right:10}:{top:sm?44:54,bottom:6,left:10,right:10});
  K.lamp([-3,17,17],[5.5,3.5,0],13.5,50);if(!K.title&&!K.paused&&G.phase==='play'){const d=(K.keys.has('ArrowRight')||K.keys.has('KeyD')?1:0)-(K.keys.has('ArrowLeft')||K.keys.has('KeyA')?1:0);turnV=d?Math.min(1.5,turnV+dt*2.2):.25;if(d){G.aim=clamp(G.aim+d*turnV*dt,-MAX,MAX);seen=true}}
  dropT=Math.max(0,dropT-dt*1.5);off=mix(off,G.off,1-Math.exp(-dt*9));kick=Math.max(0,kick-dt*6);hitT=Math.max(0,hitT-dt);if(bump&&(bump[1]-=dt)<=0)bump=null;
  const low=H-off*DY;press.position.set(N/2,low,0);barrel.rotation.z=-G.aim;barrel.position.set(AT[0]-Math.sin(G.aim)*kick*.3,AT[1]-Math.cos(G.aim)*kick*.3,0);
  for(const g of gums)g.begin();clockM.begin();dots.begin();ghost.begin();dash.begin();
  // the gumballs in the machine; new ones slide to their places, and near a hit they are pushed a little
  for(const b of G.at.values()){let[x,y]=G.place(b.r,b.q);y+=(G.off-off)*DY;const o=at.get(b.id);if(o){const f=1-Math.exp(-dt*22);o.x=mix(o.x,x,f);o.y=mix(o.y,y,f);if(Math.hypot(o.x-x,o.y-y)<.01)at.delete(b.id);x=o.x;y=o.y}else if(bump){const dx=x-bump[0][0],dy=y-bump[0][1],d=Math.hypot(dx,dy);if(d<2.2&&d>.1){const p=Math.sin(bump[1]/.25*Math.PI)*.12/d;x+=dx/d*p;y+=dy/d*p}}
    if(dropT>0){const k=clamp(dropT*1.6-b.r*.05-(b.q%3)*.03);y+=k*k*(H+2)}const lowly=y<LINE+DY*1.1?Math.sin(t*22+b.id)*.03:0;gums[b.c].put(x+lowly,y,0,0,0,0,1);if(b.clock)clockM.put(x,y,.03,0,0,Math.sin(t*4)*.12,1)}
  for(let i=pops.length;i--;){const b=pops[i];b.t+=dt;if(b.t<0){gums[b.c].put(b.x,b.y,0);continue}const k=b.t/.16;if(k>=1){if(!CALM)K.burst(b.x,b.y,.5,3,[COL[b.c],'#fff'],2.6,.13);K.flash(b.x,b.y,.6,COL[b.c],1.7,.22);pops.splice(i,1);continue}gums[b.c].put(b.x,b.y,.1,0,0,0,1+k*.32)}
  for(let i=falling.length;i--;){const b=falling[i];if((b.wait-=dt)>0){gums[b.c].put(b.x,b.y,0);continue}b.t+=dt;b.vy-=26*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.z=Math.min(.35,b.z+dt);if(b.x<.5||b.x>N-.5){b.x=clamp(b.x,.5,N-.5);b.vx*=-.6}if(b.y<.5&&b.vy<0){b.y=.5;b.vy*=-.42;b.vx+=J(2)}if(b.t>1.5){falling.splice(i,1);continue}gums[b.c].put(b.x,b.y,b.z,0,0,b.r*b.t,Math.min(1,(1.5-b.t)*4))}
  // the way of the next shot
  if(!K.title&&G.phase==='play'&&G.mode==='aim'&&!G.ball&&(!K.touch()||aiming)){const all=G.powers.has('line'),{way,end}=G.trace(G.aim),far=all?60:7.5;let gone=0,next=1.7+(t*1.6%.55),n=0;for(let i=1;i<way.length;i++){const[a,b]=way[i-1],[c,d]=way[i],l=Math.hypot(c-a,d-b);while(next<gone+l&&next<far&&n<88){const k=(next-gone)/l;dots.put(mix(a,c,k),mix(b,d,k),.2,0,0,0,all?.1:.1*(1-next/far*.55),COL[G.now>6?2:G.now]);next+=.55;n++}gone+=l}if(all&&end){const[x,y]=G.place(...end);ghost.put(x,y,.1)}}
  if(G.ball)gums[G.ball.c].put(G.ball.x,G.ball.y,0,0,0,-t*9);
  if(swapA.now!==G.now+G.next*10){swapA.now=G.now+G.next*10;swapA.k=1}swapA.k=Math.max(0,swapA.k-dt*6);const q=ease(swapA.k);
  gums[G.now].put(mix(AT[0]+Math.sin(G.aim)*(1.05-kick*.3),7.6,q),mix(AT[1]+Math.cos(G.aim)*(1.05-kick*.3),.75,q)+Math.sin(q*Math.PI)*.7,.1+q*.6,0,0,0,.98);gums[G.next].put(mix(7.6,9.4,q),.82+Math.sin(q*Math.PI)*.3,.2,0,0,0,.72);
  const near=[...G.at.values()].some(b=>G.place(b.r,b.q)[1]<LINE+DY*2.1);for(let i=0;i<11;i++)dash.put(i+.5,LINE-.5,-.6,0,0,0,near?1+Math.sin(t*9)*.12:.8);
  for(const g of gums)g.end();clockM.end();dots.end();ghost.end();dash.end();swapB.hidden=false;
  // the student stands beside the machine and hits the button for every shot
  const z=T?4.2:5.4,x=T?1.4:-3.7,y=T?-6.98:-1.98;me.root.scale.setScalar(z);me.root.position.set(x,y,T?3.2:1);me.root.rotation.y=.42;floorY(T);post.position.set(x+z*.09,y,(T?3.2:1)+z*.3);post.scale.setScalar(z);knob.position.y=hitT>.12?-.03:0;
  me.act(dt,t,(A,B)=>{const h=hitT>0?ease(hitT/.12):0;P.blend(A,P.build(B,{hip:[0,-.01,.01],hips:[0,8,0],chest:[6+h*8,8,0],head:[2,-G.aim*18,0],armL:{u:[.3,-.9,.12],f:[.2,-.9,.3]},armR:{u:[-.16,-.8+(1-h)*.5,.62],f:[.02,-.3+(1-h)*.6,.95]},legL:{at:[.11,.068,.03],out:10},legR:{at:[-.11,.068,-.04],out:12}}),1)},[T?-12:-6,14])}
let turnV=.3,ground=null;const floorY=T=>{ground??=scene.children.find(o=>o.position.z===26);ground.position.y=T?-7:-2};
K.start(async bar=>{me=await K.student(4.4);bar(.8);let s=11;const rnd=()=>((s=(s*16807)%2147483647)/2147483647),G=newGame({rnd,first:3});G.phase='play';G.aim=-.35;G.events=[];return G});
