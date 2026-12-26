/* The look, the sound and the controls of Tetherball Club. What happens in the game is decided in tether-rules.js; this draws it. */
import * as P from './play-kit.js?v=202612260615';
import * as Y from './play-yard.js?v=202612260615';
import {newGame,HEARTS,TURNS,REACH,LOWY,HIGHY,POWERS,FOES,bot,SKILL} from './tether-rules.js?v=202612260615';
const {THREE,V,clamp,mix,ease,PI,TAU,noise,scene,part,box,bar,rod,mesh,solid,shiny,mark,puff,burst,sound,tone,hiss,say,pop,teach,men,kid,wear,run,K,SIZE,$}=P;
const US='#ff7a2f',THEM='#2f8be8',TOP=3.3,BALL=.2,LOWC='#ffb01f',HIGHC='#36c0ff';

/* ---------- the playground ---------- */
Y.sky();P.hemi.groundColor.set('#a9c98a');Y.grass(170,130,0,-20,{y:-.03});Y.school(-14,-24,64,13);
{const o=[];for(let i=0;i<22;i++){const a=i/22*TAU,r=19+noise(i)*7,x=Math.sin(a)*r-3,z=Math.cos(a)*r;if(z>1&&x>-3||z<-10&&x>-12&&x<6)continue;o.push(...Y.tree(x,z,1.25+noise(i+9)*.5,i))}for(let i=0;i<12;i++)o.push(...Y.bush(-36+i*4.6,-12.5,1.1,i));mesh(o,solid,false)}
Y.floor(20,20,0,0,'#8d95a5',{speck:.06,paint(c){const ring=(r,k,w)=>{c.strokeStyle=k;c.lineWidth=w;c.beginPath();c.arc(0,0,r,0,7);c.stroke()};c.fillStyle='#e9b46a';c.beginPath();c.arc(0,0,3.1,0,7);c.fill();c.fillStyle=US;c.globalAlpha=.55;c.beginPath();c.arc(0,0,3.1,0,PI);c.fill();c.fillStyle=THEM;c.beginPath();c.arc(0,0,3.1,PI,TAU);c.fill();c.globalAlpha=1;ring(3.1,'#ffffff',.1);ring(1.6,'rgba(255,255,255,.6)',.05);c.fillStyle='#ffffff';c.fillRect(-3.1,-.04,6.2,.08)}});
P.crowd([...Y.seats(-8.2,-4.4,10,4,PI*.28),...Y.seats(1.2,-8,10,4,-.08)]);
P.sign('TETHERBALL CLUB',5,.9,'#27304f','#ffd23a',[-4.3,3.3,-7.1],PI*.14);mesh([[-6.5,-6.3],[-2.2,-8]].map(([x,z])=>part(rod(.07,.08,3.8,12),'#39415c',[x,1.9,z])),solid);
// the pole and its rubber foot
mesh([part(rod(.075,.085,TOP+.12,18),'#eef2f8',[0,TOP/2,0]),part(rod(.42,.5,.16,30),'#e8483f',[0,.08,0]),part(rod(.13,.16,.5,20),'#ffd23a',[0,.35,0]),part(P.ballG,'#ffd23a',[0,TOP+.12,0],[0,0,0],[.12,.12,.12]),part(new THREE.TorusGeometry(.1,.025,8,20).rotateX(PI/2),'#39415c',[0,TOP-.06,0])],shiny);

/* ---------- the rope and the ball ---------- */
const COILS=11,coil=[US,THEM].map(c=>Array.from({length:COILS},(_,i)=>{const m=mesh([part(new THREE.TorusGeometry(.105,.03,8,24).rotateX(PI/2+.14*(c===US?1:-1)),c,[0,TOP-.15-i*.075,0])],solid);m.visible=false;return m}));
const rope=new THREE.Mesh(new THREE.CylinderGeometry(.024,.024,1,10).rotateX(PI/2).translate(0,0,.5),new THREE.MeshStandardMaterial({color:'#e7cf9f',roughness:.9}));rope.castShadow=true;scene.add(rope);
const ball=new THREE.Group();scene.add(ball);{const T=P.texture(P.canvas(512,256,(c,w,h)=>{c.fillStyle='#ffd21f';c.fillRect(0,0,w,h);c.strokeStyle='#b07a00';c.lineWidth=5;for(let i=0;i<6;i++){c.beginPath();c.moveTo(i*w/6,0);c.bezierCurveTo(i*w/6+40,h*.35,i*w/6-40,h*.65,i*w/6,h);c.stroke()}c.fillStyle='#ffffff';c.fillRect(0,h*.43,w,h*.14)})),m=new THREE.Mesh(new THREE.SphereGeometry(BALL,32,22),new THREE.MeshStandardMaterial({map:T,roughness:.35}));m.castShadow=true;ball.add(m)}
const shade=mark('soft',.62,'#1b2440',2),spot=mark('ring',.62,'#ffffff',9),close=mark('ring',1,'#ffffff',10),arrows=[0,1,2,3].map(()=>{const m=new THREE.Mesh(new THREE.ConeGeometry(.24,.46,3).rotateX(PI/2).scale(1,.05,1),new THREE.MeshBasicMaterial({color:US,transparent:true,opacity:.9,toneMapped:false}));scene.add(m);return m}),you=(()=>{const m=new THREE.Mesh(new THREE.ConeGeometry(.13,.24,4).rotateX(PI),new THREE.MeshBasicMaterial({color:'#ffd21f',toneMapped:false}));m.visible=false;scene.add(m);return m})();for(const m of[spot,close]){m.material.depthTest=false;m.renderOrder=20}
const FLAT=new THREE.Quaternion().setFromAxisAngle(V(1,0,0),PI/2);

/* ---------- the students ---------- */
const RIV=[kid('#e3b08a','S','#8a4b26','C','B',wear('hoodie','#36a3e8','#ffffff'),wear('jeans','#2b3f66','#2b3f66',{cuff:'#3a5487',seam:'#c9a15a'}),run('#ffffff')),kid('#c98d62','W','#2a1c14','A','D',wear('tee','#8a56d6'),wear('leggings','#27304f'),run('#ffd23a')),kid('#8a5a3a','T','#1f1814','B','C',wear('jersey','#18a08c','#ffffff',{seam:'#0c6a5c'}),wear('shorts','#27304f'),run('#ffffff','hightops')),kid('#6d4327','F','#17110e','C','E',wear('tank','#2f8be8'),wear('joggers','#22242c'),run('#2f8be8','hightops')),kid('#f0c9a4','P','#8d8d94','B','B',wear('polo','#1f5fb0','#ffffff',{seam:'#123f7a'}),wear('joggers','#22242c'),run('#ffffff'))];
const LOOKS=[P.LOOK,RIV[0]];let dressed=0;const clothes=n=>{if(dressed===n||!RIV[n])return;dressed=n;men[1].st.set(RIV[n]).catch(()=>{dressed=-1})};
// both hands push the ball from one side to the other. s: 1 is the student's own left, up: 0 at the chest, 1 over the head
const push=(s,up,far=1)=>({chest:[8-up*14,s*30*far,-s*5],head:[-2-up*16,-s*14*far,0],armL:{u:[s*.62+.3,-.5+up*1.25,.62],f:[s*.62-.22,-.05+up*1.0,.78]},armR:{u:[s*.62-.3,-.5+up*1.25,.62],f:[s*.62+.22,-.05+up*1.0,.78]}}),
  REST={chest:[9,0,0],head:[-4,0,0],armL:{u:[.55,-.75,.35],f:[-.1,.25,.9]},armR:{u:[-.55,-.75,.35],f:[.1,.25,.9]}};
function student(q,m,G,dt,t){P.legs(q,m,dt,t,{face:!P.title&&(G.phase==='done'||G.phase==='pick'||G.phase==='over')?(m.i?.75:.62):m.face,jump:m.y>.04?.45:undefined});const end=G.phase==='done'||G.phase==='pick'||G.phase==='over',win=end&&(G.res==='won')===!m.i,g=m.i?-1:1,on=!P.title&&G.phase==='play';
  P.upper(q,REST,P.near(q,'rest',end?0:.85,7,dt));const d=on?G.until(m.i):9,ready=on&&m.hit<0&&d>0&&d<.42;q.s.up=P.near(q,'upp',G.high,10,dt);P.upper(q,push(g,q.s.up),P.near(q,'ready',ready?.9:0,ready?14:8,dt));
  if(m.hit>=0){const u=m.up,h=m.hit,far=through([[0,1],[.07,-.15],[.18,-1],[.5,-.8]],h);const w=h<.2?1:1-ease((h-.2)/.3);if(q.s.on!==1){P.melt(q,.07);q.s.on=1}P.upper(q,push(g*far,u),w)}else q.s.on=0;
  P.upper(q,K.cheer(q.A,t+m.i*.4,0),P.near(q,'glad',win?1:0,7,dt));P.upper(q,K.sad(q.A,t+m.i),P.near(q,'sad',end&&!win?1:0,6,dt));P.pose(q)}
const through=(L,t)=>{let i=0;while(i<L.length-2&&t>L[i+1][0])i++;const[a,A]=L[i],[b,B]=L[i+1];return mix(A,B,ease((t-a)/(b-a)))};

/* ---------- drawing one moment ---------- */
const cp=V(),cl=V(),bp=V(),old=V();let shook=0;
function draw(G,dt,t){men.forEach((q,i)=>student(q,G.men[i],G,dt,t));
  const over=G.phase==='done'||G.phase==='pick'||G.phase==='over',a=G.a*TAU,n=Math.abs(G.a),wound=over?clamp((n-TURNS+.6)/2):0,r=mix(REACH,.3,ease(wound)),top=TOP-.12-Math.min(COILS,n*2)*.075,y=over?mix(G.y,top-.35,ease(wound)):P.title?1.35:G.y+Math.sin(a*2)*.05;
  bp.set(Math.sin(a)*r,y,Math.cos(a)*r);ball.position.copy(bp);ball.rotation.set(0,a*1.4,.4);shade.position.set(bp.x,.012,bp.z);const sx=Math.sin(a)*.1,sz=Math.cos(a)*.1;rope.position.set(sx,top,sz);const L=rope.position.distanceTo(bp)-BALL*.8;rope.lookAt(bp);rope.scale.set(1,1,L);
  coil.forEach((c,i)=>c.forEach((m,k)=>{m.visible=!P.title&&(i?G.a<0:G.a>0)&&k<Math.floor(n*2+.02)}));
  const play=!P.title&&G.phase==='play';if(play&&G.v>.85&&Math.random()<dt*45)puff(bp.x,bp.y,bp.z,G.dir>0?'#ffd0a8':'#b8dcff',.3,.3,0,0,0,.6,.3);
  // arrows on the ground: which way the ball flies
  arrows.forEach((m,i)=>{const b=a+G.dir*(.5+i*.4);m.visible=play;m.position.set(Math.sin(b)*REACH,.05,Math.cos(b)*REACH);m.rotation.set(0,b+G.dir*PI/2,0);m.material.color.set(G.dir>0?US:THEM);m.material.opacity=.9-i*.2});
  // the target in front of the player: hit when the outer ring meets the inner one
  const me=G.men[0],d=play?G.until(0):9,show=play&&d<.62&&d>-.08&&G.t-(me.did??-9)>.12,Cq=P.camera.quaternion;for(const m of[spot,close]){m.visible=show;if(show){m.position.set(0,G.high?HIGHY:LOWY,REACH);m.quaternion.copy(Cq).multiply(FLAT);m.material.color.set(G.high?HIGHC:LOWC)}}if(show){const hot=Math.abs(d)<G.win();spot.scale.setScalar(hot?.78:.66);spot.material.opacity=1;close.scale.setScalar(.66+Math.max(0,d)*2.6);close.material.opacity=clamp(1.15-d*1.5)}
  you.visible=play;you.position.set(me.x,2.2+me.y+Math.sin(t*4)*.05,me.z+.1);you.rotation.y=t*2;
  const as=P.camera.aspect,tall=as<.8;P.sunAt(0,0,6,[-3,12,6]);
  if(P.title){P.camTo(cp.set(4.4,1.9,tall?5.6:4.6),cl.set(tall?0:.4,1.45,.2),0,dt,tall?52:42);return}
  const x=tall?5.2:4.9,yy=tall?3.4:2.65,z=tall?6.4:4.6,fv=tall?54:42;
  if(G.phase==='intro'){const k=ease((2.3-G.wait)/1.8);P.camTo(cp.set(mix(2.3,x,k),mix(1.7,yy,k),mix(.7,z,k)),cl.set(mix(-.2,0,k),mix(1.15,1.42,k),mix(-2.1,.15,k)),G.wait>2.3?0:9,dt,mix(tall?56:44,fv,k));return}
  if(over){P.camTo(cp.set(2.9,2,tall?6.3:5.4),cl.set(tall?0:-.1,1.4,1.3),3,dt,tall?54:46);return}
  P.camTo(cp.set(x,yy,z),cl.set(0,1.42,.15),5,dt,fv)}

/* ---------- what the rules say happened ---------- */
Object.assign(P.SOUND,{slap:(d,v)=>{tone(260+(v||0)*160,120,.1,.5,'triangle');hiss(1900,600,.06,.45)},whoosh:()=>hiss(700,1700,.13,.2),wind:()=>{for(let i=0;i<9;i++)tone(300+i*60,340+i*60,.05,.13,'triangle',i*.07)}});
function happened(e,G){const me=G.men[0];switch(e.k){
  case'match':clothes(G.round);for(const q of men){P.soften(q);q.s={}}say(e.f.n,`${e.f.s}. Wind up ${TURNS} turns to win`,2.2);sound('tick');break;
  case'go':sound('go');say('Go!','',.7);teach('hit',12);break;
  case'swing':sound('whoosh',90);break;
  case'hit':sound('slap',0,G.v);burst(bp.x,bp.y,bp.z,e.m.i?['#ffffff','#8fc8ff']:['#ffffff','#ffd23a'],e.best?14:7,2.8,.05);if(!e.m.i){P.taught(e.row>3?'hit':'');pop(e.best?`Perfect! +${e.n}`:`+${e.n}`,.3,(G.high?LOWY:HIGHY)+.35,1.7,e.best?'#ffd23a':'#fff');if(e.best)P.shakeIt(.14);if(e.row%10===0){pop(`${e.row} in a row`,0,2.6,0,'#7dffa0',1.2);sound('cheer');P.cheerUp(.8)}}break;
  case'miss':sound('bad');pop({early:'Too early',late:'Too late',low:'That one was low',high:'That one was high'}[e.why],.3,2.05,1.9,'#ffb3a8');break;
  case'foemiss':pop('Missed!',0,2.1,-2.1,'#7dffa0');P.cheerUp(.5);break;
  case'time':say(e.won?'Time! It is wound your way':'Time! It is wound their way','',1.2);sound('whistle2');break;
  case'done':sound('wind');if(e.won){say(e.last?'Tetherball champion!':'All wound up!',`+${e.n}`,2.2);sound('win');sound('big');P.confetti(-1.4,3.8,.6,110,4);P.cheerUp(1)}else{say(`${G.foe.n} won`,e.hearts?`${e.hearts} heart${e.hearts===1?'':'s'} left. Try again`:'No hearts left',2.2);sound('aww');sound('bad')}break;
  case'pick':clothes(G.round+1);P.offer(G);break}}
const S='stroke="#27304f" stroke-width="2.500"',B_=(x,y,r)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="#ffd21f" ${S}/><path d="M${x-r} ${y}h${2*r}" stroke="#fff" stroke-width="${r*.3}"/>`,PO='<path d="M36 6h8v62h-8z" fill="#eef2f8" stroke="#27304f" stroke-width="2.500"/><ellipse cx="40" cy="70" rx="17" ry="6" fill="#e8483f"/>';
const ICONS={hands:`<path d="M10 66c-2-14 0-30 4-36 3-4 8-2 8 3l1 9V14c0-6 9-6 9 0v22l2-26c1-6 9-5 9 1l-1 26 4-20c1-6 9-4 8 2l-4 26 7-8c4-4 10 0 7 5L52 66z" fill="#e3b08a" ${S} stroke-linejoin="round"/>`,thunder:B_(30,48,22)+`<path d="M58 4L40 34h12l-6 26 24-34H58l8-22z" fill="#36c0ff" ${S} stroke-linejoin="round"/>`,soap:B_(38,44,23)+'<g fill="#d8f4ff" stroke="#7cc4ea" stroke-width="2"><circle cx="18" cy="22" r="10"/><circle cx="62" cy="20" r="13"/><circle cx="66" cy="58" r="8"/><circle cx="16" cy="62" r="7"/></g>',post:PO+'<path d="M62 60V18m-11 11l11-12 11 12" fill="none" stroke="#5ccf7f" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>',head:PO+`<path d="M32 16l16 5M32 26l16 5" stroke="${US}" stroke-width="7" stroke-linecap="round"/>`+B_(64,44,11),calm:`<path d="M6 40q34-34 68 0q-34 34-68 0z" fill="#fff" ${S}/><circle cx="40" cy="40" r="15" fill="#36a3e8"/><circle cx="40" cy="40" r="7" fill="#1b2440"/><circle cx="35" cy="35" r="3.500" fill="#fff"/>`};
P.play({id:'tether',newGame:()=>newGame(),things:G=>G.men,happened,draw,titleGame(){const G=newGame(()=>.4);G.start();G.events.length=0;G.wait=99;G.a=.13;return G},looks:LOOKS,
  keys:{low:['KeyS','ArrowDown','Space','KeyJ'],high:['KeyW','ArrowUp','KeyK']},tap:'low',right:'high',buttons:[{k:'low',label:'Low',big:true},{k:'high',label:'High',big:true}],icons:ICONS,powers:POWERS,lives:G=>[G.hearts,HEARTS],round:G=>`Match ${G.round+1} of ${FOES.length}`,
  hud(G){const s=Math.max(0,Math.ceil(G.left)),p=Math.round((G.a+TURNS)/(TURNS*2)*100);P.set('board',[s,p].join(),()=>{$('board').innerHTML=`<div><span>You</span><i class="who"><i style="width:${clamp(p,2,98)}%"></i></i><span>${G.foe.n.split(' ').pop()}</span></div><div><b${s<11?' style="color:#ff9d8c"':''}>${s}</b></div>`})},
  hints:{hit:()=>P.touchy()?'When the rings meet: tap Low if they are yellow, High if they are blue':'When the rings meet: S or click if they are yellow, W or right click if they are blue'},
  why:G=>G.last?'Tetherball champion!':G.hearts?'Good game!':'Out of hearts',info:G=>`${G.stats.won} of ${FOES.length} matches won, ${G.stats.perfect} perfect hit${G.stats.perfect===1?'':'s'}, best row ${G.stats.best}`,
  tune:{bpm:G=>110+G.round*6,line:[0,0,5,5,7,7,3,5],lead:[7,12,10,7,5,7,10,14],key:-2},warm(on){for(const o of[spot,close,you,...arrows,...coil.flat()])o.visible=on}});
if(P.QS.has('test'))window.TETHER=P.door({newGame,bot,SKILL});
