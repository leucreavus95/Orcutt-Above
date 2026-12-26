/* The look and the controls of Peg Party. The boards, the ball and the points are in pegs-rules.js; puzzle-kit.js has what all small puzzle games share. */
import {THREE,P,V,clamp,mix,ease,TAU,J,any,CALM,seeded,part,join,ball,cube,rod,slab,flatSlab,canvas,texture,solid,star,starGeo,tone,hiss,notes,step5,FONT,PAPER,paintWood,signs,makeKit} from './puzzle-kit.js?v=202612260601';
import {newGame,W,H,GUN,R,PR,MAX,BOARDS,PRIZE} from './pegs-rules.js?v=202612260601';
const O='stroke="#1b2440" stroke-width="3"',bal=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" ${O}/>`,POW={
  long:{n:'Long aim',d:'See where the ball goes after its first bounce',i:`<path d="M8 6l14 20L40 16" stroke="#2f8bff" stroke-width="5" stroke-dasharray="1 8"/>${bal(23,33,7,'#ff8a1f')}`},
  boom:{n:'Popping green',d:'Green balloons explode and pop everything around',i:`<path d="M24 3l5 11 11-5-5 11 11 4-11 5 5 11-11-5-5 11-5-11-11 5 5-11-11-5 11-4-5-11 11 5z" fill="#ffc62e" ${O}/>${bal(24,24,7,'#37c97a')}`},
  wide:{n:'Long cart',d:'The cart catches balls from farther away',i:`<path d="M4 20h40l-4 16H8z" fill="#e5453a" ${O}/>${bal(14,40,4,'#5b6478')}${bal(34,40,4,'#5b6478')}${bal(24,10,6,'#ffc62e')}`},
  balls:{n:'Four more balls',d:'Straight into your bag',i:`${bal(15,15,8,'#ff5a4d')}${bal(33,15,8,'#2f8bff')}${bal(15,33,8,'#ffc62e')}${bal(33,33,8,'#37c9a4')}`},
  magnet:{n:'Magnet ball',d:'The ball is pulled a little toward orange balloons',i:`<path d="M10 8v16a14 14 0 0 0 28 0V8h-9v16a5 5 0 0 1-10 0V8z" fill="#e5453a" ${O}/><path d="M10 8h9v7h-9zM29 8h9v7h-9z" fill="#dfe6f2" ${O}/>`},
  time:{n:'Extra time',d:'40 more seconds, right now',i:`<circle cx="24" cy="26" r="16" fill="#ffd45a" ${O}/><path d="M24 17v9l6 5" ${O}/><path d="M19 5h10" stroke="#e5453a" stroke-width="5"/>`}};
const BALL='<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9.500" fill="#ff5a4d"/><path d="M4 8c5 3 11 3 16 0M4 16c5-3 11-3 16 0" fill="none" stroke="#fff" stroke-width="2"/></svg>';
const K=makeKit({id:'pegs3d',win:'PEGS',title:'Peg Party',text:'Shoot a bouncy ball into the balloons. Pop every orange one before you run out of balls.',
  how:['Aim with the <kbd>mouse</kbd>, <kbd>click</kbd> to shoot','or <kbd>&larr;</kbd><kbd>&rarr;</kbd> and <kbd>Space</kbd>'],howTouch:['Slide a finger to aim, let go to shoot'],
  fov:24,back:'#5b8fd8',under:'#b9a7c0',fill:1.9,sunny:2.1,powers:POW,next:G=>`On to board ${G.n+1} of ${BOARDS}. You keep the power until the end`,music:{bpm:118,root:220,swing:.16},hurry:G=>G.goal&&G.goal<4?1.2:1,
  newGame:()=>newGame(),hud:G=>({main:[BALL,G.left,G.left<3],where:`Board ${Math.min(BOARDS,G.n+1)} of ${BOARDS}`,extra:`${Math.floor(Math.ceil(G.time)/60)}:${String(Math.ceil(G.time)%60).padStart(2,'0')} · ${G.goal} orange${G.mult()>1?` · x${G.mult()}`:''}`,hint:hint(G)}),
  info:G=>`${G.done} ${G.done===1?'board':'boards'} cleared, ${G.popped} balloons popped`,ended:G=>G.won?'What a party!':G.out?'Out of balls':'The rally is over',
  sounds:{shoot:()=>{hiss(500,160,.16,.35,.7);tone(170,80,.16,.3)},hit:n=>{const k=Math.min(n,26);tone(step5(k),step5(k)*1.01,.16,.13,'triangle');tone(step5(k)*2,step5(k)*2,.08,.04,'sine')},orange:n=>{const k=Math.min(n,26);tone(step5(k),step5(k)*1.01,.24,.16,'triangle');tone(step5(k+2),step5(k+2),.2,.08,'sine',.03)},pop:()=>{hiss(1800+Math.random()*1500,500,.05,.16,1.2);tone(420+Math.random()*200,160,.05,.1)},twin:()=>notes([523,784,1047],.05,.14),boom:()=>{hiss(300,90,.4,.45,.6);tone(150,45,.35,.4)},cup:()=>notes([659,988,1319],.07,.2),mult:()=>notes([784,988,1175],.06,.18),
    // the tune for the last balloon: the Ode to Joy, by Beethoven
    fever:()=>[330,330,349,392,392,349,330,294,262,262,294,330,330,294,294].forEach((f,i)=>{const t=.35+i*.17;tone(f*2,f*2,.2,.14,'triangle',t);tone(f,f,.2,.1,'square',t)}),prize:()=>notes([1047,1319,1568,2093],.06,.3),board:()=>{for(let i=0;i<8;i++)tone(300+i*60,340+i*60,.05,.07,'triangle',i*.05)}},
  begin(){popping.length=0;aiming=false;dropT=1;trail.length=0},happened,draw,key,down,move,up,letGo(){aiming=false}});
const{scene,mesh,many}=K;
const hint=G=>{if(G.mode==='fly')return K.best>0||G.shots>2?'':'Every balloon the ball touches will pop';if(G.mode!=='aim')return'';if(G.left===1)return'Your last ball!';if(K.best>0||G.shots>4)return'';return G.shots<1?K.touch()?'Slide a finger to aim, let go to shoot':'Aim with the mouse and click to shoot':G.shots<3?'All the orange stars have to pop':'Land in the cart and you get the ball back'};

/* ---------- the gym, the party wall and the cannon ---------- */
await document.fonts.load('40px Anton').catch(()=>{});
const COL=['#3f8cff','#ff8a1c','#2fc25f','#b14df0'],LIT=['#a9d0ff','#ffd07a','#a5ffbd','#efb5ff'];
const room=new THREE.Group();scene.add(room);
{const L=[],r=seeded(4);for(const s of[0,1])L.push(part(slab(.5,H+2.2,1.3,.18,.06),'#ffc62e',[s?W+.3:-.3,H/2+.2,-.4]));L.push(part(slab(W+2,.7,1.5,.22,.07),'#e5453a',[W/2,H+1.35,-.4]));for(let i=0;i<15;i++)for(const s of[0,1])L.push(part(ball,'#fff7d8',[s?W+.3:-.3,.3+i*.92,.28],[0,0,0],[.11,.11,.07]));
 for(let i=0;i<13;i++)L.push(part(ball,'#fff7d8',[.4+i*1.1,H+1.35,.38],[0,0,0],[.13,.13,.08]));mesh(join(L),solid,scene).matrixAutoUpdate=false;
 const wall=mesh(new THREE.PlaneGeometry(W,H+1.4),new THREE.MeshStandardMaterial({roughness:.9,map:texture(canvas(1024,1024,(x,w,h)=>{const g=x.createRadialGradient(w/2,h*.45,60,w/2,h*.45,760);g.addColorStop(0,'#40408f');g.addColorStop(1,'#23245c');x.fillStyle=g;x.fillRect(0,0,w,h);x.globalAlpha=.1;x.fillStyle='#fff';for(let i=0;i<20;i++){x.beginPath();x.moveTo(w/2,h*.45);x.arc(w/2,h*.45,1000,i/20*TAU,(i+.5)/20*TAU);x.fill()}x.globalAlpha=.5;for(let i=0;i<150;i++){x.save();x.translate(r()*w,r()*h);x.rotate(r()*7);x.fillStyle=PAPER[i%5];x.fillRect(-5,-3,10,6);x.restore()}}))}),scene,false);wall.position.set(W/2,H/2+.5,-.75);
 // the gym behind it: stands with benches, a banner, windows
 const Q=[];for(let k=0;k<5;k++)Q.push(part(slab(70,1.2,1.4,.06,.03),k%2?'#d8a565':'#e4b577',[W/2,-1.6+k*1.5,-4.4-k*1.2]),part(cube,'#7a5636',[W/2,-2.3+k*1.5,-4.1-k*1.2],[0,0,0],[70,.8,.1]));for(let i=0;i<9;i++)if(Math.abs(-24+i*7.8-W/2)>7)Q.push(part(slab(3.4,2.2,.2,.1,.04),'#fff',[-24+i*7.8,12.5,-11.2]),part(slab(3,1.8,.2,.06,.03),'#bfe6ff',[-24+i*7.8,12.5,-11.1]));
 for(const[x,c]of[[-7.4,'#e5453a'],[21.4,'#2f8bff']])for(let i=0;i<7;i++){const a=i*2.4;Q.push(part(ball,PAPER[i%5],[x+Math.cos(a)*(.4+i*.13),8.6+Math.sin(a*1.3)*1.1,-3+Math.sin(a)*.5],[0,0,0],[.62,.74,.62]),part(rod(.02,.02,4.5,5),'#dfe6ff',[x+Math.cos(a)*.3,5.9,-3],[0,0,Math.cos(a)*.08]))}
 mesh(join(Q),solid,room);const b=mesh(new THREE.PlaneGeometry(130,60),new THREE.MeshStandardMaterial({color:'#7fb0ea',roughness:.95}),scene,false);b.position.set(W/2,18,-11.6)}
const floor=mesh(new THREE.PlaneGeometry(130,60).rotateX(-Math.PI/2),new THREE.MeshStandardMaterial({map:texture(canvas(512,512,(x,w,h)=>{paintWood('#dca565')(x,w,h);x.strokeStyle='rgba(120,70,25,.3)';x.lineWidth=2;for(let i=0;i<17;i++){x.beginPath();x.moveTo(0,i*32);x.lineTo(w,i*32);x.stroke()}}),[12,6]),roughness:.45}),scene,false);floor.position.set(W/2,-2,24);
const gun=new THREE.Group(),cart=new THREE.Group(),bins=new THREE.Group();scene.add(gun,cart,bins);
mesh(join([part(rod(.42,.56,1.5,26),'#ffffff',[0,-.45,0]),...[0,1,2].map(i=>part(rod(.455+.045*i,.47+.045*i,.2,26),'#e5453a',[0,-.9+i*.42,0])),part(new THREE.TorusGeometry(.43,.09,10,28).rotateX(Math.PI/2),'#ffc62e',[0,-1.2,0]),part(ball,'#2f5fd0',[0,.1,0],[0,0,0],[.72,.72,.62]),part(starGeo(.3,.06),'#ffc62e',[0,.12,.62])]),solid,gun);gun.position.set(GUN[0],GUN[1],0);
{const w=join([part(slab(2,.62,.95,.14,.05),'#e5453a',[0,-.05,0]),part(slab(2.1,.14,1.02,.06,.03),'#ffc62e',[0,.28,0]),part(slab(1.8,.05,.8,.05,.01),'#5a1620',[0,.35,0]),...[-1,1].flatMap(s=>[part(rod(.2,.2,.12,20),'#2a3050',[s*.62,-.42,.42],[Math.PI/2,0,0]),part(rod(.09,.09,.14,14),'#dfe6f2',[s*.62,-.42,.43],[Math.PI/2,0,0])])]);cart.box=mesh(w,solid,cart);
 const s=mesh(new THREE.PlaneGeometry(1.5,.42),new THREE.MeshBasicMaterial({transparent:true,map:texture(canvas(256,72,(x,w,h)=>{x.fillStyle='#fff';x.font='54px '+FONT;x.textAlign='center';x.textBaseline='middle';x.fillText('FREE BALL',w/2,h/2+4)}))}),cart,false,false);s.position.set(0,-.05,.5);cart.sign=s}
PRIZE.forEach((p,i)=>{const w=W/5,g=new THREE.Group();g.position.set((i+.5)*w,.35,0);bins.add(g);mesh(slab(w-.12,.9,.9,.12,.05),new THREE.MeshStandardMaterial({color:PAPER[[0,1,2,1,0][i]],roughness:.5}),g);const s=mesh(new THREE.PlaneGeometry(2.4,.8),new THREE.MeshBasicMaterial({transparent:true}),g,false,false);s.position.z=.47;g.s=s;g.n=-1});
function price(k){bins.children.forEach((g,i)=>{const n=PRIZE[i]*k;if(g.n===n)return;g.n=n;g.s.material.map=texture(canvas(256,86,(x,w,h)=>{x.fillStyle='#fff';x.strokeStyle='#23245c';x.lineWidth=10;x.lineJoin='round';x.font='68px '+FONT;x.textAlign='center';x.textBaseline='middle';x.strokeText(n,w/2,h/2+5);x.fillText(n,w/2,h/2+5)}));g.s.material.needsUpdate=true})}

/* ---------- the balloons: every kind with a sign of its own ---------- */
const SG=signs(.05),shape=(c,k)=>{const L=[part(new THREE.SphereGeometry(PR,24,18),c),part(new THREE.ConeGeometry(.07,.1,10),c,[0,-PR-.03,0]),part(ball,'#ffffff',[-.1,.13,.2],[0,0,.6],[.055,.03,.025])];if(k>=0)L.push(part(SG[k],'#ffffff',[0,0,PR-.03],[0,0,0],[.74,.74,1]));return join(L)};
const shiny=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.2}),glowing=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.4,emissive:'#ffffff',emissiveIntensity:.35}),KIND=[-1,0,7,5];
const pegM=COL.map((c,i)=>many(shape(c,KIND[i]),shiny,90)),litM=LIT.map((c,i)=>many(shape(c,KIND[i]),glowing,90)),ballM=many(join([part(new THREE.SphereGeometry(R,22,16),'#ff5a4d'),part(new THREE.TorusGeometry(R*.99,.03,8,28),'#ffffff'),part(new THREE.TorusGeometry(R*.99,.03,8,28),'#ffffff',[0,0,0],[Math.PI/2,0,0])]),new THREE.MeshStandardMaterial({vertexColors:true,roughness:.35}),30),dots=many(ball,new THREE.MeshBasicMaterial({color:'#ffffff'}),40,false),trailM=many(ball,new THREE.MeshBasicMaterial({color:'#ffd9a0',transparent:true,opacity:.35,depthWrite:false}),60,false);

/* ---------- what happened ---------- */
const popping=[],trail=[];let dropT=0,kick=0,cupT=0,zoom=0;
function happened(e){const G=K.G;switch(e.k){
  case'shoot':K.sound('shoot');kick=1;K.shake(.08);break;
  case'hit':K.sound(e.p.c===1?'orange':'hit',20,e.n);K.flash(e.p.x,e.p.y,.4,LIT[e.p.c],1.5,.25);if(e.p.c===3||e.p.c===1&&e.m>1)K.pop(e.p.x,e.p.y+.4,.5,'+'+e.pts,e.p.c===3?'#f3c4ff':'#ffd98a',e.p.c===3?30:21);if(e.n===15)K.say('15 balloons!','A free ball',.9);break;
  case'twin':K.sound('twin');break;case'boom':K.sound('boom');K.flash(e.p.x,e.p.y,.6,'#b6ffd0',5.5,.4);K.shake(.25);break;
  case'mult':K.sound('mult');K.say('x'+e.m,'All points count more',.8);break;
  case'pop':{const l=popping.filter(q=>q.t<0).length;popping.push({...e.p,t:-l*.045});break}
  case'cup':K.sound('cup');cupT=.5;K.pop(e.x,1.6,.5,'Free ball!','#fff27a',28);K.burst(e.x,1,.5,18,PAPER,3,.12);me.cheer(.8);break;
  case'fever':K.sound('fever');K.say('Party time!','',1.6);K.flash(e.p.x,e.p.y,.8,'#ffd36b',9,.7);K.burst(e.p.x,e.p.y,.6,70,PAPER,6,.17);K.shake(.4);me.cheer(5);break;
  case'prize':K.sound('prize');K.pop(e.x,1.9,.5,'+'+e.pts,'#fff27a',42);K.burst(e.x,1.2,.5,50,PAPER,5,.16);break;
  case'end':if(e.n>=8&&e.n<15&&!G.fever)K.say(`${e.n} balloons!`,'',.7);if(e.n<1){me.sad(.9)}else if(e.n>6)me.cheer(1);trail.length=0;break;
  case'clear':K.sound('win');K.say('Board cleared!',`${e.pts} points and 6 more balls`,1.7);me.cheer(2.4);break;
  case'board':dropT=1;K.sound('board');break;case'tick':K.sound('tick');break;case'over':G.won?me.cheer(9):me.sad(9);aiming=false;break}}

/* ---------- controls ---------- */
let aiming=false,turnV=.3;const ray=new THREE.Raycaster(),plane=new THREE.Plane(V(0,0,1),0),hit=V();
function toward(x,y){ray.setFromCamera({x:x/innerWidth*2-1,y:1-y/innerHeight*2},K.camera);if(!ray.ray.intersectPlane(plane,hit))return false;const a=Math.atan2(hit.x-GUN[0],GUN[1]-hit.y);if(Math.abs(a)>2)return false;K.G.aim=clamp(a,-MAX,MAX);return true}
function down(x,y,e){if(e.pointerType==='mouse'){if(toward(x,y))K.G.shoot();return}aiming=toward(x,y)}
function move(x,y,h){if(K.touch()){if(h&&aiming)toward(x,y)}else toward(x,y)}
function up(x,y){if(aiming&&toward(x,y))K.G.shoot();aiming=false}
function key(c,again){if((c==='Space'||c==='Enter'||c==='ArrowDown'||c==='KeyS')&&!again)K.G.shoot()}

/* ---------- drawing one moment ---------- */
let me=null;const ALL=[...pegM,...litM,ballM,dots,trailM];
function draw(G,dt,t){const T=innerHeight>innerWidth*1.02,sm=innerHeight<430,ti=K.title;zoom=mix(zoom,G.slow<1&&!CALM&&!ti?1:0,1-Math.exp(-dt*6));const top=H+1.75;
  if(T)K.fit([[-.6,-6.4,.6],[W+.6,-6.4,.6],[-.6,top,0],[W+.6,top,0]],[0,-.03,-1],ti?{top:innerHeight*.12,bottom:innerHeight*.24,left:4,right:4}:{top:84,bottom:6,left:3,right:3});
  else K.fit([[-6,-2.1,.6],[W+6,-2.1,.6],[-6,top,0],[W+6,top,0]],[0,-.03,-1],ti?{top:innerHeight*.16,bottom:innerHeight*.31,left:10,right:10}:{top:sm?42:52,bottom:4,left:10,right:10});
  if(zoom>.01&&G.balls[0]){const b=G.balls[0];K.camera.position.x=mix(K.camera.position.x,b.x,zoom*.4);K.camera.position.y=mix(K.camera.position.y,b.y,zoom*.4);K.camera.position.z*=1-zoom*.3;K.camera.updateMatrixWorld()}
  K.lamp([-4,18,18],[7,5.5,0],13.5,50);floor.position.y=T?-6.6:-2;room.position.y=T?-3.4:0;if(!ti&&!K.paused&&G.mode==='aim'){const d=(K.keys.has('ArrowRight')||K.keys.has('KeyD')?1:0)-(K.keys.has('ArrowLeft')||K.keys.has('KeyA')?1:0);turnV=d?Math.min(1.5,turnV+dt*2.2):.25;if(d)G.aim=clamp(G.aim+d*turnV*dt,-MAX,MAX)}
  dropT=Math.max(0,dropT-dt*1.2);kick=Math.max(0,kick-dt*5);cupT=Math.max(0,cupT-dt);for(const m of ALL)m.begin();
  gun.rotation.z=G.aim;gun.position.set(GUN[0]-Math.sin(G.aim)*kick*.3,GUN[1]+Math.cos(G.aim)*kick*.3,0);
  G.pegs.forEach((p,i)=>{const k=dropT>0?clamp(dropT*1.5-(p.x+p.y)*.028):0,s=1-k,w=Math.sin(t*2+p.id)*.05;if(p.lit)litM[p.c].put(p.x,p.y,0,0,0,w,(T?1.12:1)*(1.08+Math.sin(t*12+p.id)*.05));else pegM[p.c].put(p.x,p.y+k*k*6,0,0,p.c===3?Math.sin(t*2.4)*.3:0,w,(T?1.14:1)*s*(p.c===1&&G.goal<4?1.06+Math.sin(t*7)*.08:1))});
  for(let i=popping.length;i--;){const p=popping[i];p.t+=dt;if(p.t<0){litM[p.c].put(p.x,p.y,0);continue}K.sound('pop',25);if(!CALM)K.burst(p.x,p.y,.3,4,[COL[p.c],LIT[p.c]],2.6,.12);K.flash(p.x,p.y,.3,LIT[p.c],1.4,.18);popping.splice(i,1)}
  for(const b of G.balls){ballM.put(b.x,b.y,0,t*7,t*5,0);if(!K.paused&&!CALM)trail.push([b.x,b.y,1])}for(let i=trail.length;i--;){const q=trail[i];q[2]-=dt*4;if(q[2]<=0){trail.splice(i,1);continue}trailM.put(q[0],q[1],-.1,0,0,0,R*.8*q[2])}
  // the balls that are left wait in a row on top of the wall
  for(let i=0;i<Math.min(12,G.left-(G.mode==='aim'?1:0));i++)ballM.put(i<6?.75+i*.52:W-.75-(i-6)*.52,H+1.93+Math.abs(Math.sin(t*2+i*.6))*.04,-.3,0,i,0,1);if(G.mode==='aim'&&!ti)ballM.put(GUN[0]+Math.sin(G.aim)*1.15,GUN[1]-Math.cos(G.aim)*1.15,0,0,t,0);
  if(G.mode==='aim'&&!ti&&G.phase==='play'&&(!K.touch()||aiming||G.shots<1))G.trace().forEach(([x,y],i,l)=>{if(i)dots.put(x,y,.1,0,0,0,.085*(1-i/l.length*.45))});
  for(const m of ALL)m.end();
  const fev=G.fever&&!ti;bins.visible=fev;cart.visible=!fev;if(fev){price(1+(G.n>>2));bins.children.forEach((g,i)=>g.position.y=.35+Math.sin(t*8+i)*.06)}cart.position.set(G.cup,.45+Math.sin(Math.min(1,cupT*3)*Math.PI)*.15,0);cart.box.scale.x=G.cw;cart.sign.scale.x=1;
  const z=T?5:6.2;me.root.scale.setScalar(z);me.root.position.set(T?2.6:-3.6,T?-6.55:-1.98,T?1.6:.8);me.root.rotation.y=T?.3:.45;const b=G.balls[0],hy=b?clamp((T?-1:4-b.y)*3-(T?b.y*2:0),-30,14):T?-14:-6,hx=b?clamp((b.x-(T?2.6:-3.6))*2.2,-16,38):18;look[0]=mix(look[0],hy,1-Math.exp(-dt*6));look[1]=mix(look[1],hx,1-Math.exp(-dt*6));me.act(dt,t,null,look)}
const look=[0,18];
K.start(async bar=>{me=await K.student(5);bar(.8);let s=5;const rnd=()=>((s=(s*16807)%2147483647)/2147483647),G=newGame({rnd,first:5});G.shoot(.2);for(let i=0;i<70;i++)G.step();G.events=[];return G});
