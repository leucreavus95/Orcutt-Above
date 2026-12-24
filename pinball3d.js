/* The look and the controls of Recess Pinball. The table, the balls and the points are in pinball-rules.js; puzzle-kit.js has what all small puzzle games share. */
import {THREE,P,V,clamp,mix,ease,TAU,J,any,CALM,seeded,part,join,ball,cube,rod,slab,flatSlab,canvas,texture,solid,star,starGeo,tone,hiss,notes,step5,FONT,PAPER,makeKit} from './puzzle-kit.js?v=202612240955';
import {newGame,WALLS,HINGE,BUMP,LOCK,LAMP,CUP,JOBS,R,W,H,LANE,FL,REST} from './pinball-rules.js?v=202612240955';
const O='stroke="#1b2440" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"',dot=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" ${O}/>`,POW={
  save:{n:'Longer rescue',d:'A lost ball comes back for 25 seconds after every shot',i:`<path d="M24 5l16 6v12c0 10-7 17-16 20C15 40 8 33 8 23V11z" fill="#37c97a" ${O}/>${dot(24,23,7,'#fff')}`},
  long:{n:'Longer pencils',d:'Both flippers grow, so the gap gets smaller',i:`<path d="M5 31l26-14 5 9-26 14z" fill="#ffc62e" ${O}/><path d="M31 17l11-1-6 10z" fill="#f3d7ae" ${O}/>`},
  gold:{n:'Golden kickballs',d:'Every kickball gives twice the points',i:`${dot(24,24,18,'#ffc62e')}<path d="M24 12l4 8 9 1-7 6 2 9-8-5-8 5 2-9-7-6 9-1z" fill="#fff" ${O}/>`},
  ball:{n:'One more ball',d:'Straight into your pocket',i:`${dot(20,26,14,'#dfe6f2')}<path d="M38 6v12M32 12h12" stroke="#37c97a" stroke-width="5" stroke-linecap="round"/>`},
  post:{n:'Goalkeeper',d:'A little cone stands between the pencils',i:`<path d="M19 8h10l8 30H11z" fill="#ff861f" ${O}/><path d="M16 22h16l2 7H14z" fill="#fff" ${O}/><path d="M6 40h36" stroke="#1b2440" stroke-width="5"/>`},
  time:{n:'Extra time',d:'40 more seconds, right now',i:`<circle cx="24" cy="26" r="16" fill="#ffd45a" ${O}/><path d="M24 17v9l6 5" ${O} fill="none"/><path d="M19 5h10" stroke="#e5453a" stroke-width="5"/>`}};
const BALL='<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9.500" fill="#dfe6f2"/><circle cx="9" cy="8.500" r="3" fill="#fff"/></svg>';
const K=makeKit({id:'pinball3d',win:'PINBALL',title:'Recess Pinball',text:'Keep the ball bouncing with your two pencils and do the jobs on the list. You have five balls.',
  how:['<kbd>Space</kbd> shoots, <kbd>&larr;</kbd><kbd>&rarr;</kbd> move the pencils','or <kbd>click</kbd> the left or right half'],howTouch:['Tap the left or right side to move the pencils','A tap also shoots the ball'],
  fov:24,back:'#6d86c9',under:'#6a5a86',fill:1.8,sunny:2.1,powers:POW,next:()=>'You keep the power until the end',music:{bpm:132,root:220,swing:.1},hurry:G=>G.balls.length>1?1.2:1,
  newGame:()=>newGame(),hud:G=>({main:[BALL,G.left,G.left<2],where:G.mult>1?`Points x${G.mult}`:'',extra:`${Math.floor(Math.ceil(G.time)/60)}:${String(Math.ceil(G.time)%60).padStart(2,'0')}`,hint:hint(G)}),
  info:G=>`${G.done} ${G.done===1?'job':'jobs'} done, ${G.pops} kickballs hit`,ended:G=>G.out?'Out of balls':'Recess is over',
  sounds:{flip:()=>{hiss(1500,600,.04,.2,1);tone(190,120,.05,.18,'square')},bump:()=>{const k=Math.floor(Math.random()*5);tone(step5(4+k),step5(6+k),.12,.22,'triangle');tone(160,70,.12,.3)},sling:()=>{tone(300,640,.08,.18,'triangle');hiss(2200,1200,.05,.14,1)},lock:()=>{hiss(1300,400,.12,.32,.8);tone(240,130,.12,.24,'square')},locks:()=>notes([523,659,784,1047],.06,.22),lamp:()=>notes([988,1319],.05,.18),mult:()=>notes([659,784,988,1319],.06,.22),cup:()=>{tone(520,130,.35,.26,'triangle');hiss(600,200,.2,.2,1)},out:()=>{hiss(400,1400,.16,.32,.8);tone(180,520,.14,.24)},launch:()=>{hiss(300,1800,.28,.34,.8);tone(110,420,.22,.24)},shot:()=>tone(420,300,.05,.12,'triangle'),drain:()=>notes([392,311,233],.13,.24),saved:()=>notes([440,587,880],.06,.2),job:()=>notes([523,659,784,1047,1319],.07,.24),reset:()=>hiss(900,1500,.12,.16,1),extra:()=>notes([784,988,1319],.05,.22),nudge:()=>hiss(300,150,.1,.2)},
  begin(){trail.length=0;press.clear();auto=0},happened,draw,key,keyUp,letGo(){press.clear();K.G.flip(0,false);K.G.flip(1,false)}});
const{scene,mesh,many}=K;
const hint=G=>{if(G.balls.some(b=>b.lane&&!b.gone))return K.touch()?'Tap to shoot the ball':'Space shoots the ball';const j=JOBS[G.job];return j?`${j.t} · ${G.have}/${j.n}`:''};

/* ---------- the table: x and z from the rules, y is up ---------- */
await document.fonts.load('40px Anton').catch(()=>{});
const tx=x=>x-5,tz=y=>7.5-y,std=o=>new THREE.MeshStandardMaterial({vertexColors:true,roughness:.4,...o});
{const F=mesh(new THREE.PlaneGeometry(10.2,15.6).rotateX(-Math.PI/2),new THREE.MeshStandardMaterial({roughness:.5,map:texture(canvas(1024,1566,(x,w,h)=>{const s=w/10.2,X=v=>(v+.1)*s,Y=v=>h-(v+.3)*s,g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#2b5fae');g.addColorStop(.55,'#2f86b8');g.addColorStop(1,'#2a9d8a');x.fillStyle=g;x.fillRect(0,0,w,h);
   // painted court lines, a sun of stripes and big stars
   x.save();x.globalAlpha=.13;x.fillStyle='#fff';for(let i=0;i<16;i++){x.beginPath();x.moveTo(X(4.6),Y(9.9));x.arc(X(4.6),Y(9.9),900,i/16*TAU,(i+.5)/16*TAU);x.fill()}x.restore();x.strokeStyle='rgba(255,255,255,.75)';x.lineWidth=9;x.beginPath();x.arc(X(4.6),Y(6.1),1.35*s,0,7);x.stroke();x.beginPath();x.moveTo(X(1.05),Y(6.1));x.lineTo(X(3.25),Y(6.1));x.moveTo(X(5.95),Y(6.1));x.lineTo(X(8.15),Y(6.1));x.stroke();
   const st=(a,b,r,c)=>{x.fillStyle=c;x.beginPath();for(let i=0;i<10;i++){const k=i*Math.PI/5-Math.PI/2,q=i%2?r*.45:r;x.lineTo(X(a)+Math.cos(k)*q*s,Y(b)+Math.sin(k)*q*s)}x.fill()};st(4.6,6.1,.95,'#ffc62e');x.fillStyle='#1b2440';x.font=`${.5*s}px ${FONT}`;x.textAlign='center';x.textBaseline='middle';x.fillText('RECESS',X(4.6),Y(6.02));
   for(const[a,b,c]of[[1.35,7.1,'#ffd45a'],[7.85,7.1,'#ffd45a']]){x.fillStyle=c;for(let i=0;i<3;i++){const d=a<5?-1:1,q=a+d*i*.22;x.globalAlpha=.4+i*.2;x.beginPath();x.moveTo(X(q),Y(b+.35));x.lineTo(X(q+d*.3),Y(b));x.lineTo(X(q),Y(b-.35));x.fill()}x.globalAlpha=1}
   // arrows up the lane at the right
   x.fillStyle='rgba(255,255,255,.7)';for(let i=0;i<4;i++){const b=2.6+i*1.5;x.beginPath();x.moveTo(X(9.6),Y(b+.35));x.lineTo(X(9.85),Y(b));x.lineTo(X(9.35),Y(b));x.fill()}x.fillStyle='rgba(20,28,60,.35)';x.beginPath();x.arc(X(CUP[0]),Y(CUP[1]),.75*s,0,7);x.fill()}))}),scene,false);F.position.set(0,0,-.0);
 const L=[],C='#e5453a',rail=(s,h,w,c)=>{const dx=s.a-s.x,dy=s.b-s.y,l=Math.hypot(dx,dy);L.push(part(cube,c,[tx((s.x+s.a)/2),h/2,tz((s.y+s.b)/2)],[0,Math.atan2(dy,dx),0],[l,h,w]),part(rod(w/2,w/2,h,12),c,[tx(s.x),h/2,tz(s.y)]),part(rod(w/2,w/2,h,12),c,[tx(s.a),h/2,tz(s.b)]))};
 for(const s of WALLS){if(s.kick||s.thin&&0)continue;const out=s.x<=.01&&s.a<=.01||s.x>9.99&&s.a>9.99||s.y>=10&&s.b>=10&&!s.post;if(!out)rail(s,s.post?.5:.42,s.post?.18:.11,s.post?'#ffc62e':'#fff4e0')}
 // the wooden box around it
 const ring=new THREE.Shape();ring.moveTo(-5.75,-8.5);ring.lineTo(5.75,-8.5);ring.lineTo(5.75,8.4);ring.lineTo(-5.75,8.4);const hole=new THREE.Path();hole.moveTo(-5,-8.2);hole.lineTo(-5,2.5);hole.absarc(0,2.5,5,Math.PI,0,true);hole.lineTo(5,-8.2);ring.holes.push(hole);L.push(part(new THREE.ExtrudeGeometry(ring,{depth:.75,bevelEnabled:true,bevelSize:.06,bevelThickness:.06,bevelSegments:2,curveSegments:26}).rotateX(-Math.PI/2),C,[0,0,0]),part(slab(11.7,.9,17.1,.3,.08),'#b93228',[0,-.52,.05]));
 for(let i=0;i<17;i++){const a=i/16*Math.PI;L.push(part(ball,'#fff7d8',[Math.cos(a)*5.35,.86,-2.5-Math.sin(a)*5.35],[0,0,0],[.13,.08,.13]))}for(const s of[-1,1])for(let i=0;i<9;i++)L.push(part(ball,'#fff7d8',[s*5.38,.86,-1.7+i*1.1],[0,0,0],[.13,.08,.13]));
 // rubber triangles beside the pencils
 for(const f of[x=>x,x=>LANE-x]){const sh=new THREE.Shape();[[1.86,5.2],[1.86,4.1],[2.82,3.6]].forEach(([x,y],i)=>sh[i?'lineTo':'moveTo'](tx(f(x)),-tz(y)));L.push(part(new THREE.ExtrudeGeometry(sh,{depth:.4,bevelEnabled:true,bevelSize:.05,bevelThickness:.04,bevelSegments:2}).rotateX(-Math.PI/2),'#ffc62e'),part(starGeo(.2,.05).rotateX(-Math.PI/2),'#fff',[tx(f(2.12)),.5,tz(4.28)]))}
 // legs, floor things
 for(const x of[-5.3,5.3])for(const z of[-7.8,8])L.push(part(rod(.3,.2,5,14),'#3a4668',[x,-3.4,z]));
 mesh(join(L),solid,scene).matrixAutoUpdate=false}
{const floor=mesh(new THREE.PlaneGeometry(120,90).rotateX(-Math.PI/2),new THREE.MeshStandardMaterial({roughness:.8,map:texture(canvas(512,512,(x,w,h)=>{x.fillStyle='#c98f58';x.fillRect(0,0,w,h);const r=seeded(3);for(let i=0;i<16;i++){x.fillStyle=['#d39a62','#c58a52','#cd945c','#bf844d'][Math.floor(r()*4)];x.fillRect(i*32+1,0,30,h);x.fillStyle='rgba(90,50,20,.35)';x.fillRect(i*32+1,r()*h,30,3)}}),[7,5])}),scene,false);floor.position.y=-5.9;
 const L=[];const rug=(x,z,r,c)=>L.push(part(rod(r,r,.06,40),c,[x,-5.86,z]),part(rod(r*.78,r*.78,.08,40),'#fff4e0',[x,-5.86,z]),part(rod(r*.6,r*.6,.1,40),c,[x,-5.86,z]));rug(-13,2,5,'#4aa3c9');rug(14,5,4.6,'#e58a4a');
 // game corner: bean bags, shelves of games, balls
 for(const[x,z,c]of[[-15,-5,'#37c97a'],[-10.5,-9,'#ffc62e'],[14.5,-3,'#a44be8'],[11.5,9.5,'#3a8dff']])L.push(part(ball,c,[x,-4.9,z],[0,0,0],[1.9,1.2,1.9]),part(ball,c,[x,-3.9,z-.6],[.4,0,0],[1.3,1.3,1]));for(const[x,z,c]of[[-11.5,6,'#e5453a'],[12.4,1.4,'#ff861f'],[16.5,8,'#e5453a'],[-9,-3.5,'#3a8dff']])L.push(part(new THREE.SphereGeometry(.75,22,16),c,[x,-5.15,z]),part(new THREE.TorusGeometry(.75,.04,6,28),'#1b2440',[x,-5.15,z],[1.2,.4,0]));
 for(const x of[-15,15]){L.push(part(slab(9,5,1.6,.2,.08),'#a8683a',[x,-3.6,-14]));for(let i=0;i<9;i++)for(let j=0;j<2;j++)L.push(part(slab(.8,1.5,1.2,.06,.03),PAPER[(i*2+j)%5],[x-3.8+i*.95,-4.4+j*2.2,-13.5]))}
 mesh(join(L),solid,scene).matrixAutoUpdate=false}
/* the things that move */
const flip=HINGE.map(([x,y,s])=>{const g=new THREE.Group();g.position.set(tx(x),.3,tz(y));scene.add(g);const m=mesh(join([part(new THREE.CylinderGeometry(.17,.19,1.02,6).rotateZ(Math.PI/2),'#ffc62e',[.55,0,0]),part(new THREE.CylinderGeometry(.2,.2,.16,18).rotateZ(Math.PI/2),'#c9d3e0',[.06,0,0]),part(ball,'#ff7f9c',[-.02,0,0],[0,0,0],[.21,.2,.2]),part(new THREE.CylinderGeometry(.045,.17,.36,6).rotateZ(-Math.PI/2),'#f3d7ae',[1.24,0,0]),part(new THREE.CylinderGeometry(.01,.05,.12,6).rotateZ(-Math.PI/2),'#1b2440',[1.46,0,0]),part(rod(.13,.13,.5,16),'#1b2440',[0,-.05,0])]),std(),g);return g}),
  bumpG=join([part(new THREE.SphereGeometry(.6,28,20),'#e5453a',[0,.5,0]),part(new THREE.TorusGeometry(.6,.035,6,36).rotateX(Math.PI/2),'#8f1f1c',[0,.5,0]),part(rod(.68,.72,.14,30),'#fff4e0',[0,.07,0]),part(starGeo(.3,.05).rotateX(-Math.PI/2),'#ffffff',[0,1.08,0])]),bumpM=many(bumpG,std({roughness:.3}),3),bumpY=many(bumpG,std({roughness:.3,emissive:'#ffb400',emissiveIntensity:.55}),3),
  lockM=many(join([part(slab(.3,.95,.78,.05,.02),'#2f9fd6',[0,.48,0]),...[0,1,2].map(i=>part(cube,'#1c6c96',[0,.74-i*.08,0],[0,0,0],[.32,.03,.46])),part(ball,'#ffc62e',[0,.4,.2],[0,0,0],[.18,.07,.07])]),std(),6),lampM=many(join([part(rod(.36,.4,.05,28),'#1b2440'),part(starGeo(.27,.06).rotateX(-Math.PI/2),'#ffffff',[0,.05,0])]),std(),3),lampY=many(join([part(rod(.36,.4,.05,28),'#ffc62e'),part(starGeo(.27,.06).rotateX(-Math.PI/2),'#ffffff',[0,.05,0])]),new THREE.MeshBasicMaterial({vertexColors:true}),3),
  ballM=many(join([part(new THREE.SphereGeometry(R,24,18),'#eef2f9'),part(new THREE.TorusGeometry(R*.985,.03,6,26),'#2f6fd0'),part(new THREE.TorusGeometry(R*.985,.03,6,26).rotateX(Math.PI/2),'#e5453a')]),std({roughness:.12}),5),trailM=many(ball,new THREE.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:.3,depthWrite:false}),50,false),
  cone=mesh(join([part(new THREE.CylinderGeometry(.06,.2,.62,18),'#ff861f',[0,.34,0]),part(new THREE.CylinderGeometry(.115,.155,.16,18),'#ffffff',[0,.36,0]),part(slab(.46,.07,.46,.05,.02),'#ff861f',[0,.04,0])]),std(),scene),bucket=mesh(join([part(new THREE.TorusGeometry(.5,.09,10,32).rotateX(Math.PI/2),'#37c97a',[0,.12,0]),part(new THREE.CircleGeometry(.47,30).rotateX(-Math.PI/2),'#0d1a2c',[0,.03,0]),...[0,1,2].map(i=>part(new THREE.ConeGeometry(.13,.2,3).rotateX(-Math.PI/2).rotateY(-Math.PI/2),'#ffd45a',[1.0+i*.28,.03,0],[0,0,0],[1,.2,1]))]),std(),scene),spring=mesh(join([part(rod(.24,.24,.12,20).rotateX(Math.PI/2),'#dfe6f2',[0,.27,0]),...[0,1,2,3].map(i=>part(new THREE.TorusGeometry(.18,.035,6,20),'#9aa7bd',[0,.27,.16+i*.14]))]),std(),scene),bandM=[0,1].map(i=>mesh(new THREE.CapsuleGeometry(.07,2.02,6,12).rotateZ(Math.PI/2),new THREE.MeshStandardMaterial({color:'#e5453a',roughness:.4}),scene));
bucket.position.set(tx(CUP[0]),.02,tz(CUP[1]));cone.position.set(tx(4.6),0,tz(1.15));
bandM.forEach((m,i)=>{const f=i?x=>LANE-x:x=>x,a=[f(1.86),5.35],b=[f(2.94),3.52];m.position.set(tx((a[0]+b[0])/2),.26,tz((a[1]+b[1])/2));m.rotation.y=Math.atan2(b[1]-a[1],b[0]-a[0]);m.userData.n=[i?-.86:.86,.5]});

/* ---------- what happened ---------- */
const trail=[],ALL=[bumpM,bumpY,lockM,lampM,lampY,ballM,trailM],press=new Map();let auto=0,shootT=0;const at=(x,y)=>[tx(x),.7,tz(y)];
function happened(e){const G=K.G;switch(e.k){
  case'flip':K.sound('flip');break;case'shot':K.sound('shot',60);break;case'launch':K.sound('launch');shootT=1;K.shake(.12);break;case'serve':break;
  case'pts':K.pop(...at(e.x,e.y),'+'+e.n,e.n>=500?'#fff27a':'#ffffff',e.n>=500?34:e.n>=100?24:19);break;
  case'bump':K.sound('bump',30);K.flash(...at(e.x,e.y),'#ffd45a',2.6,.2);if(!CALM)K.burst(...at(e.x,e.y),5,['#ffd45a','#fff'],4,.1);K.shake(.05);break;case'sling':K.sound('sling',40);break;
  case'lock':K.sound('lock',40);K.burst(...at(e.x,e.y),8,['#2f9fd6','#fff'],3,.1);break;case'locks':K.sound('locks');K.say('All lockers!','+1,000',.9);me.cheer(1);break;case'reset':K.sound('reset');break;
  case'lamp':K.sound('lamp');K.flash(...at(e.x,e.y),'#fff27a',1.8,.25);break;case'mult':K.sound('mult');K.say('x'+e.m,'All points count more',.9);break;
  case'cup':K.sound('cup');K.flash(...at(...CUP),'#7dffa8',3,.4);break;case'out':K.sound('out');K.shake(.12);K.burst(...at(...CUP),14,PAPER,4,.12);break;
  case'job':K.sound('job');K.say('Job done!',`+${e.pts}${e.t?' · Next: '+e.t:''}`,1.7);K.burst(0,1,0,40,PAPER,7,.17);me.cheer(1.6);break;case'all':K.say('The whole list!','+5,000',2);break;
  case'extra':K.sound('extra');K.say('Extra ball!','',.8);break;case'saved':K.sound('saved');K.say('Saved!','Here it comes again',.9);break;case'drain':K.sound('drain');if(!G.balls.length){me.sad(1.2);if(G.left>1)K.say('Ball lost',`${G.left-1} left`,.9)}break;case'nudge':K.sound('nudge');K.shake(.1);break;
  case'tick':K.sound('tick');break;case'over':me[G.score>40000?'cheer':'sad'](9);press.clear();break}}

/* ---------- controls: two thumbs at once, two keys at once ---------- */
const LK=['ArrowLeft','KeyA','KeyZ'],RK=['ArrowRight','KeyD','Slash'];
function key(c,again){if(again)return;if(LK.includes(c))K.G.flip(0,true);if(RK.includes(c))K.G.flip(1,true);if(c==='Space'||c==='Enter'||c==='ArrowDown')K.G.launch()}
function keyUp(){const k=[...K.keys];if(!k.some(c=>LK.includes(c))&&![...press.values()].includes(0))K.G.flip(0,false);if(!k.some(c=>RK.includes(c))&&![...press.values()].includes(1))K.G.flip(1,false)}
K.R.domElement.addEventListener('pointerdown',e=>{if(!K.live()||e.button>0)return;if(K.G.launch())return;const s=e.clientX<innerWidth/2?0:1;press.set(e.pointerId,s);K.G.flip(s,true)});
for(const n of['pointerup','pointercancel'])addEventListener(n,e=>{if(press.delete(e.pointerId)&&K.G)keyUp()});

/* ---------- drawing one moment ---------- */
let me=null;const look=[0,-6];
function draw(G,dt,t){const T=innerHeight>innerWidth*1.02,sm=innerHeight<430,ti=K.title,Z=G.powers.has('gold');
  K.fit([[-5.9,0,-8.6],[5.9,0,-8.6],[-5.9,0,8.7],[5.9,0,8.7],...(T?[[0,0,11.5]]:[])],[0,-1,T?-.62:-1.12],ti?{top:innerHeight*(T?.13:.16),bottom:innerHeight*(T?.27:.31),left:4,right:4}:T?{top:118,bottom:4,left:3,right:3}:{top:sm?12:22,bottom:4,left:innerWidth*.17,right:4});
  K.lamp([-7,19,6],[0,0,0],13,50);for(const m of ALL)m.begin();shootT=Math.max(0,shootT-dt*3);
  flip.forEach((g,i)=>{const s=HINGE[i][2],a=G.fl[i].a;g.rotation.y=s>0?a:Math.PI-a;const l=G.len()/FL;g.scale.set(l*FL/1.5,1,1)});
  BUMP.forEach(([x,y],i)=>{const h=G.hit[i]>0?Math.sin(G.hit[i]/.16*Math.PI):0;(Z||h>.1?bumpY:bumpM).put(tx(x),0,tz(y),0,Math.sin(t+i)*.2,0,1+h*.18,Z?'#ffe08a':null)});
  LOCK.forEach(([x,y],i)=>{const d=lk[i]=mix(lk[i],G.lock[i],1-Math.exp(-dt*16)),s=x<5?1:-1;lockM.put(tx(x)-s*.0,-d*.02,tz(y),0,0,d*1.45*s,1,null,1-d*.1)});
  LAMP.forEach(([x,y],i)=>{const j=JOBS[G.job]?.k==='lamp'&&!G.lamp[i];(G.lamp[i]?lampY:lampM).put(tx(x),.04,tz(y),0,0,0,j?1+Math.sin(t*6+i)*.12:1)});
  const cu=JOBS[G.job]?.k==='cup';bucket.scale.setScalar(cu?1.05+Math.sin(t*7)*.07:1);cone.visible=G.powers.has('post');spring.position.set(tx(9.6),0,tz(.42)+(shootT>0?-shootT*.3:.05)+.1);
  bandM.forEach((m,i)=>{const k=G.sling[i]>0?Math.sin(G.sling[i]/.18*Math.PI)*.2:0,f=i?x=>LANE-x:x=>x;m.position.x=tx((f(1.86)+f(2.94))/2)+m.userData.n[0]*k;m.position.z=tz(4.435)-m.userData.n[1]*k});
  for(const b of G.balls){const h=b.held>0?-.2+Math.max(0,.3-b.held)*1.4:R;ballM.put(tx(b.x),h+.02,tz(b.y),-b.y*2.2,0,-b.x*2.2,1);if(!CALM&&!K.paused&&Math.hypot(b.vx,b.vy)>7)trail.push([b.x,b.y,1])}for(let i=trail.length;i--;){const q=trail[i];if((q[2]-=dt*5)<=0){trail.splice(i,1);continue}trailM.put(tx(q[0]),R*.8,tz(q[1]),0,0,0,R*.8*q[2])}while(trail.length>48)trail.shift();
  for(const m of ALL)m.end();
  // the student leans over the table and follows the ball
  const b=G.balls[0]||{x:5,y:4},z=T?4.4:7.4,X=T?-3.1:-9.3,Y=T?-1.4:-5.85,U=T?11.9:3.2;me.root.scale.setScalar(z);me.root.position.set(X,Y,U);me.root.rotation.y=T?.35:.7;look[0]=mix(look[0],clamp((T?-24:-4)+(7-b.y)*1.4,-34,14),1-Math.exp(-dt*7));look[1]=mix(look[1],clamp(b.x*3-(T?8:2),-20,34),1-Math.exp(-dt*7));me.act(dt,t,null,look)}
const lk=[0,0,0,0,0,0];
K.start(async bar=>{me=await K.student(5);bar(.8);let s=9;const rnd=()=>((s=(s*16807)%2147483647)/2147483647),G=newGame({rnd});G.launch();for(let i=0;i<95;i++)G.step();G.events=[];return G});
