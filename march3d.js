/* The look and the controls of Marble March. The tracks, the row of marbles and the points are in march-rules.js; puzzle-kit.js has what all small puzzle games share. */
import {THREE,P,V,clamp,mix,ease,TAU,J,any,CALM,seeded,part,join,ball,cube,rod,slab,flatSlab,canvas,texture,solid,star,starGeo,tone,hiss,notes,step5,FONT,PAPER,signs,makeKit} from './puzzle-kit.js?v=202612252303';
import {newGame,BOARDS,D} from './march-rules.js?v=202612252303';
const O='stroke="#1b2440" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"',dot=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" ${O}/>`,POW={
  aim:{n:'Long aim',d:'The dots reach all the way to the marble you hit',i:`<path d="M8 40L34 14" stroke="#2f8bff" stroke-width="5" stroke-dasharray="1 9" stroke-linecap="round"/>${dot(37,11,7,'#e5453a')}${dot(9,39,5,'#ffc62e')}`},
  slow:{n:'Sticky track',d:'The row always rolls slower',i:`<path d="M6 34c10-14 26-14 36 0" stroke="#d9a05a" stroke-width="10" fill="none"/>${dot(14,24,7,'#37c97a')}${dot(28,20,7,'#e5453a')}`},
  push:{n:'Push back',d:'Every match pushes the row back a little',i:`${dot(33,24,9,'#e5453a')}<path d="M21 24H5l7-8M5 24l7 8" stroke="#2f8bff" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`},
  wild:{n:'Rainbow marble',d:'Every sixth marble fits any color',i:`${dot(24,24,18,'#fff')}<path d="M10 30a14 14 0 0 1 28 0" stroke="#e5453a" stroke-width="5" fill="none"/><path d="M15 31a9 9 0 0 1 18 0" stroke="#ffc62e" stroke-width="5" fill="none"/><path d="M20 32a4 4 0 0 1 8 0" stroke="#2f8bff" stroke-width="4" fill="none"/>`},
  lucky:{n:'Lucky signs',d:'Marbles with a sign come twice as often',i:`<path d="M24 4l6 13 14 2-10 10 2 14-12-7-12 7 2-14L4 19l14-2z" fill="#ffc62e" ${O}/>`},
  time:{n:'Extra time',d:'40 more seconds, right now',i:`<circle cx="24" cy="26" r="16" fill="#ffd45a" ${O}/><path d="M24 17v9l6 5" ${O} fill="none"/><path d="M19 5h10" stroke="#e5453a" stroke-width="5"/>`}};
const CLOCK='<svg viewBox="0 0 24 24" fill="none" stroke="#ffd45a" stroke-width="2.600" stroke-linecap="round"><circle cx="12" cy="13.500" r="8"/><path d="M12 9v4.500l3 2M9.500 2.500h5"/></svg>';
const K=makeKit({id:'march3d',win:'MARCH',title:'Marble March',text:'Shoot marbles into the row. Three or more of a color are gone. Clear them all before one drops down the drain.',
  how:['Aim with the <kbd>mouse</kbd>, <kbd>click</kbd> to shoot, <kbd>X</kbd> swaps','or <kbd>&larr;</kbd><kbd>&rarr;</kbd>, <kbd>Space</kbd> and <kbd>&darr;</kbd>'],howTouch:['Slide a finger to aim, let go to shoot','Tap your student to swap marbles'],
  fov:26,back:'#7fc46a',under:'#7a9a5c',fill:1.9,sunny:2.3,powers:POW,next:G=>`On to track ${G.n+1} of ${BOARDS.length}. You keep the power until the end`,music:{bpm:120,root:196,swing:.12},hurry:G=>G.b.length&&G.b.at(-1).s>G.tr.L*.8?1.3:1,
  newGame:()=>newGame(),hud:G=>({main:[CLOCK,`${Math.floor(Math.ceil(G.time)/60)}:${String(Math.ceil(G.time)%60).padStart(2,'0')}`,G.time<20],where:`Track ${Math.min(BOARDS.length,G.n+1)} of ${BOARDS.length}`,extra:`${G.b.length} marbles left`,hint:hint(G)}),
  info:G=>`${G.done} ${G.done===1?'track':'tracks'} cleared, ${G.out} marbles matched`,ended:G=>G.won?'Marble champion!':'Recess is over',
  sounds:{shoot:()=>{hiss(1600,500,.1,.22,.9);tone(300,140,.09,.14,'triangle')},land:()=>{tone(900,620,.05,.14);hiss(3000,2000,.03,.12,2)},gone:(n,c)=>{const k=Math.min(13,c*2+n-3);notes([step5(k),step5(k+1),step5(k+2),...(n>4?[step5(k+4)]:[])],.05,.2);hiss(2600,900,.1,.16,1.4)},clack:()=>{tone(700,480,.05,.2);hiss(2600,1500,.04,.18,2)},boom:()=>{hiss(380,90,.4,.45,.6);tone(140,45,.35,.4)},slow:()=>notes([523,440,349],.09,.18),back:()=>{tone(240,520,.3,.18,'triangle');hiss(500,1500,.3,.16,1)},swap:()=>tone(440,560,.06,.12,'triangle'),lost:()=>{for(let i=0;i<9;i++)tone(520-i*35,300-i*20,.07,.14,'triangle',i*.09)},mark:()=>notes([988,1319],.05,.08),board:()=>hiss(260,480,.9,.2,.7),danger:()=>tone(233,233,.09,.16,'square')},
  begin(){aiming=false;aimed=0},happened,draw,key,down,move,up,letGo(){aiming=false}});
const{scene,mesh,many}=K;
const hint=G=>{if(G.mode==='lost'||G.mode==='clear')return'';if(K.best>0||G.shots>9||G.n>0)return'';return G.shots<2?K.touch()?'Slide a finger to aim, let go to shoot':'Aim with the mouse and click to shoot':G.shots<5?'Put three or more of a color together':K.touch()?'Tap your student to swap the two marbles':'X swaps your two marbles'};

/* ---------- the playground ---------- */
const std=o=>new THREE.MeshStandardMaterial({vertexColors:true,roughness:.5,...o});
{const g=mesh(new THREE.PlaneGeometry(90,90).rotateX(-Math.PI/2),new THREE.MeshStandardMaterial({roughness:.95,map:texture(canvas(512,512,(x,w,h)=>{const r=seeded(5);x.fillStyle='#79c05f';x.fillRect(0,0,w,h);for(let i=0;i<8;i++){x.fillStyle=i%2?'rgba(255,255,255,.07)':'rgba(20,90,20,.05)';x.fillRect(i*64,0,64,h)}for(let i=0;i<1500;i++){x.fillStyle=i%2?'rgba(40,120,40,.25)':'rgba(190,240,140,.3)';x.fillRect(r()*w,r()*h,2,5)}}),[9,9])}),scene,false);g.position.y=-.32;
 const pad=mesh(slab(13.2,.6,13.2,.9,.12),new THREE.MeshStandardMaterial({color:'#e9c48e',roughness:.9}),scene);pad.position.y=-.32;const top=mesh(new THREE.PlaneGeometry(12.8,12.8).rotateX(-Math.PI/2),new THREE.MeshStandardMaterial({roughness:.92,transparent:true,map:texture(canvas(1024,1024,(x,w,h)=>{const r=seeded(9);x.clearRect(0,0,w,h);for(let i=0;i<2600;i++){x.fillStyle=['rgba(150,96,44,.16)','rgba(255,240,205,.3)'][i%2];x.beginPath();x.arc(r()*w,r()*h,1+r()*2.6,0,7);x.fill()}
   // chalk drawings in the corners
   x.strokeStyle='rgba(255,255,255,.55)';x.lineWidth=7;x.lineCap='round';for(const[X,Y,k]of[[78,78,0],[946,78,1],[946,946,0],[78,946,1]]){x.beginPath();if(k)for(let i=0;i<=10;i++){const a=i*TAU*.2-Math.PI/2,q=i%2?18:40;x.lineTo(X+Math.cos(i*Math.PI/5-Math.PI/2)*q,Y+Math.sin(i*Math.PI/5-Math.PI/2)*q)}else{x.arc(X,Y,34,0,7);x.moveTo(X-12,Y-8);x.lineTo(X-12,Y-6);x.moveTo(X+12,Y-8);x.lineTo(X+12,Y-6);x.moveTo(X-16,Y+9);x.quadraticCurveTo(X,Y+24,X+16,Y+9)}x.stroke()}}))}),scene,false);top.position.y=-.012;
 const L=[],tree=(x,z,s)=>{L.push(part(rod(.24*s,.34*s,1.6*s,10),'#8a5a34',[x,.5*s,z]));for(const[a,b,c,r]of[[0,1.9,0,1.15],[.7,1.6,.3,.8],[-.7,1.65,-.2,.85],[.1,2.6,-.1,.8]])L.push(part(new THREE.IcosahedronGeometry(r*s,2),r>1?'#3f9a4a':'#4fae55',[x+a*s,b*s,z+c*s]))},bush=(x,z,s)=>{for(const[a,b]of[[0,.0],[.55,.1],[-.5,.12]])L.push(part(new THREE.IcosahedronGeometry((.62-b)*s,2),'#459f4c',[x+a*s,.05,z+b*s]))};
 tree(-9.4,-5.6,1.25);tree(9.6,-6.2,1.35);tree(-11.6,1.4,1.1);tree(11.8,2.4,1.15);tree(-15,-8,1.3);tree(15.5,-3,1.3);bush(-8.6,4.9,1.1);bush(8.8,5.6,1);bush(-8.3,-1.4,.8);bush(8.5,-1.8,.9);tree(-16,5,1.2);tree(16.5,6.5,1.2);tree(-3.5,-10.8,1.2);tree(3.8,-11.2,1.1);bush(0,-9.4,1);
 // a bench and a ball for the edge of the lawn
 for(const[x,z,r]of[[-9.6,-2.9,1.3],[9.9,1.3,-1.45]]){const a=[part(slab(2.6,.12,.7,.05,.02),'#d8944c',[0,.4,0]),part(slab(2.6,.5,.1,.05,.02),'#d8944c',[0,.85,-.36]),part(slab(.14,.7,.6,.04,.02),'#4a5a78',[-1,.05,0]),part(slab(.14,.7,.6,.04,.02),'#4a5a78',[1,.05,0])];for(const g of a)L.push(g.rotateY(r).translate(x,0,z))}
 for(let i=0;i<26;i++){const a=i*2.4,q=9.3+i%7;L.push(part(ball,['#fff','#ffd45a','#ff9fc0'][i%3],[Math.cos(a)*q,-.25,Math.sin(a)*q],[0,0,0],[.13,.08,.13]))}
 // a hopscotch court below, seen on upright phones
 [[0,0],[-.85,1],[.85,1],[0,2],[-.85,3],[.85,3],[0,4]].forEach(([x,i],k)=>{const z=8.6+i*1.62;L.push(part(slab(1.6,.12,1.52,.12,.04),PAPER[k%5],[x,-.3,z]),part(slab(1.3,.06,1.22,.1,.02),'#fff3d6',[x,-.23,z]),part(starGeo(.36,.05).rotateX(-Math.PI/2),PAPER[k%5],[x,-.19,z]))});for(const[x,z]of[[-4.6,9.6],[4.7,11.6],[-4.9,14],[4.4,15.2]])bush(x,z,1);
 mesh(join(L),solid,scene).matrixAutoUpdate=false}
/* One track: a groove with a light edge, a pipe at its start, the drain at its end */
const lanes=BOARDS.map(()=>null),trackM=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.85});let lane=null;
function layTrack(G){const n=G.n;if(!lanes[n]){const g=new THREE.Group(),T=G.tr,strip=(w,y,c)=>{const v=[],k=[],id=[],q=new THREE.Color(c),N=Math.round(T.L/.2);for(let i=0;i<=N;i++){const s=i/N*T.L,a=T.at(Math.max(0,s-.05)),b=T.at(Math.min(T.L,s+.05)),dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz)||1,p=T.at(s);for(const e of[-1,1]){v.push(p[0]-dz/l*w*e,y,p[1]+dx/l*w*e);k.push(q.r,q.g,q.b)}if(i)id.push(i*2-2,i*2-1,i*2,i*2-1,i*2+1,i*2)}const m=new THREE.BufferGeometry();m.setAttribute('position',new THREE.Float32BufferAttribute(v,3));m.setAttribute('color',new THREE.Float32BufferAttribute(k,3));m.setIndex(id);m.computeVertexNormals();const o=mesh(m,trackM,g,false);if(m.attributes.normal.getY(0)<0){m.setIndex(id.reduce((r,_,i)=>(i%3===0&&r.push(id[i],id[i+2],id[i+1]),r),[]));m.computeVertexNormals()}return o};
  strip(.56,.004,'#fff3d6');strip(.46,.012,'#8d6bb0');strip(.24,.02,'#7c5aa0');
  const a=T.at(0),b=T.at(.3),w=Math.atan2(b[0]-a[0],b[1]-a[1]),e=T.at(T.L);const pipe=mesh(join([part(new THREE.CylinderGeometry(.62,.62,1.5,26,1,false).rotateX(Math.PI/2),'#2fa86a',[0,.36,-.75]),part(new THREE.TorusGeometry(.58,.13,10,28),'#37c97a',[0,.36,0]),part(new THREE.CircleGeometry(.5,26),'#123524',[0,.36,.015])]),std(),g);pipe.position.set(a[0],0,a[1]);pipe.rotation.y=w;
  const hole=mesh(join([part(new THREE.TorusGeometry(.72,.16,10,34).rotateX(Math.PI/2),'#e5453a',[0,.07,0]),...Array.from({length:8},(_,i)=>part(new THREE.TorusGeometry(.72,.165,10,6,TAU/16).rotateX(Math.PI/2).rotateY(i*TAU/8),'#ffffff',[0,.07,0])),part(new THREE.CircleGeometry(.62,30).rotateX(-Math.PI/2),'#101626',[0,.03,0]),...[-1,0,1].map(i=>part(cube,'#39445e',[i*.3,.05,0],[0,0,0],[.07,.05,1.1-Math.abs(i)*.18]))]),std(),g);hole.position.set(e[0],0,e[1]);g.hole=hole;scene.add(g);lanes[n]=g}
 lanes.forEach((g,i)=>{if(g)g.visible=i===n});lane=lanes[n]}
/* ---------- the marbles: every color with a sign of its own ---------- */
const COL=['#ec3a3f','#3a8dff','#ffc928','#2fb85c','#a44be8','#ff861f'],R=.4,SG=signs(.05),NORM=V(0,1,.62).normalize(),TILT=-Math.atan2(1,.62);
const swirl=(c,d)=>join([part(new THREE.SphereGeometry(R,20,14),c),part(new THREE.TorusGeometry(R*.985,.05,6,26).rotateY(.6),d),part(new THREE.TorusGeometry(R*.985,.03,6,26).rotateX(1.2),d)]),glass=std({roughness:.16}),
  marM=COL.map((c,i)=>many(swirl(c,'#'+new THREE.Color(c).lerp(new THREE.Color('#fff'),.35).getHexString()),glass,70)),wildM=many(join([part(new THREE.SphereGeometry(R,20,14),'#ffffff'),...COL.map((c,i)=>part(new THREE.TorusGeometry(R*Math.cos(-.75+i*.3)*.985,.055,6,26),c,[0,0,R*Math.sin(-.75+i*.3)*.985]))]),glass,4),signM=COL.map((c,i)=>many(SG[i],new THREE.MeshBasicMaterial({color:'#ffffff'}),70,false)),
  white=new THREE.MeshBasicMaterial({vertexColors:true}),disc=c=>part(new THREE.CircleGeometry(.31,26),c,[0,0,0]),MARK={boom:many(join([disc('#1b2440'),part(starGeo(.27,.04),'#ffd22e',[0,0,.03])]),white,6,false),slow:many(join([disc('#1b2440'),part(new THREE.CircleGeometry(.24,24),'#ffffff',[0,0,.01]),part(cube,'#1b2440',[0,.07,.02],[0,0,0],[.05,.18,.01]),part(cube,'#1b2440',[.06,0,.02],[0,0,0],[.15,.05,.01])]),white,6,false),back:many(join([disc('#1b2440'),...[0,1].flatMap(i=>[part(cube,'#ffffff',[-.1+i*.15,.06,.02],[0,0,.8],[.2,.055,.01]),part(cube,'#ffffff',[-.1+i*.15,-.06,.02],[0,0,-.8],[.2,.055,.01])])]),white,6,false)},ringM=many(new THREE.TorusGeometry(.42,.05,8,28),new THREE.MeshBasicMaterial({color:'#ffffff'}),14,false),dots=many(ball,new THREE.MeshBasicMaterial({color:'#ffffff'}),40,false),ALL=[...marM,wildM,...signM,...Object.values(MARK),ringM,dots],Q=new THREE.Quaternion(),E=new THREE.Euler();
function marble(k,x,y,z,roll,dir,s=1,mark=''){const M=k===6?wildM:marM[k];Q.setFromAxisAngle(V(Math.sin(dir+Math.PI/2),0,Math.cos(dir+Math.PI/2)).normalize(),roll);E.setFromQuaternion(Q);M.put(x,y,z,E.x,E.y,E.z,s);if(k<6||mark){const u=(R+.02)*s,o=mark?MARK[mark]:signM[k];o.put(x+NORM.x*u,y+NORM.y*u,z+NORM.z*u,TILT,0,0,s*(mark?1:1.18))}}

/* ---------- what happened ---------- */
let aiming=false,aimed=0,spinV=.8,kick=0,warn=0;const falling=[],look=[0,-22];
function happened(e){const G=K.G;switch(e.k){
  case'shoot':K.sound('shoot');kick=1;break;case'swap':K.sound('swap');break;case'land':K.sound('land',40);break;case'clack':K.sound('clack',80);K.shake(.05);break;
  case'gone':K.sound('gone',40,e.m.length,e.combo);for(const q of e.m){K.burst(q.at[0],.5,q.at[1],CALM?1:5,[COL[q.k],'#fff'],3,.1);falling.push({k:q.k,x:q.at[0],z:q.at[1],t:0})}K.flash(e.x,.6,e.z,COL[e.m[0].k],1.6+e.m.length*.15,.25);K.pop(e.x,.9,e.z,'+'+e.pts,e.combo>1?'#fff27a':'#ffffff',22+Math.min(6,e.combo)*5);if(e.combo>1){K.say(e.combo+' in a chain!','',.7);me.cheer(.7)}break;
  case'boom':K.sound('boom');K.flash(e.x,.6,e.z,'#ffd45a',5,.4);K.shake(.3);K.burst(e.x,.5,e.z,26,['#ffd45a','#ff861f','#fff'],6,.16);break;case'slow':K.sound('slow');K.say('Slow!','',.6);break;case'back':K.sound('back');K.say('Back you go!','',.6);break;case'mark':K.sound('mark');break;
  case'lost':K.sound('lost');K.shake(.3);K.say('Down the drain!','The same track again',1.6);me.sad(1.7);break;case'clear':K.sound('win');K.say('Track cleared!','+'+e.pts,1.5);K.burst(0,1,0,60,PAPER,7,.17);me.cheer(2.2);break;
  case'board':K.sound('board');layTrack(G);warn=0;break;case'tick':K.sound('tick');break;case'over':G.won?me.cheer(9):me.sad(9);aiming=false;break}}

/* ---------- controls ---------- */
const ray=new THREE.Raycaster(),plane=new THREE.Plane(V(0,1,0),-.4),hit=V();
function toward(x,y){ray.setFromCamera({x:x/innerWidth*2-1,y:1-y/innerHeight*2},K.camera);if(!ray.ray.intersectPlane(plane,hit))return 9;const[a,b]=K.G.B.at,dx=hit.x-a,dz=hit.z-b,l=Math.hypot(dx,dz);if(l>.35)K.G.aim=Math.atan2(dz,dx);return l}
let tapped=false;
function down(x,y,e){if(e.button===2){K.G.swap();return}const old=K.G.aim,l=toward(x,y);if(e.pointerType==='mouse'){K.G.shoot();return}tapped=l<1.25;if(tapped)K.G.aim=old;aiming=true}
function move(x,y,h){if(K.touch()){if(h&&aiming){const old=K.G.aim;if(toward(x,y)>1.25)tapped=false;else if(tapped)K.G.aim=old}}else toward(x,y)}
function up(x,y){if(aiming){if(tapped)K.G.swap();else{toward(x,y);K.G.shoot()}}aiming=false}
function key(c,again){if(again)return;if(c==='Space'||c==='Enter'||c==='ArrowUp'||c==='KeyW')K.G.shoot();else if(c==='KeyX'||c==='ArrowDown'||c==='KeyS')K.G.swap()}
addEventListener('contextmenu',e=>e.preventDefault());

/* ---------- drawing one moment ---------- */
let me=null;
function draw(G,dt,t){const T=innerHeight>innerWidth*1.02,sm=innerHeight<430,ti=K.title,B=G.B,[X,Z]=B.at;
  K.fit([[-6.7,0,-6.6],[6.7,0,-6.6],[-6.7,0,6.8],[6.7,0,6.8]],[0,-1,T?-.42:-.62],ti?{top:innerHeight*(T?.14:.17),bottom:innerHeight*(T?.27:.31),left:4,right:4}:T?{top:104,bottom:60,left:3,right:3}:{top:sm?36:46,bottom:4,left:10,right:10});
  K.lamp([-6,17,5],[0,0,0],11,44);for(const m of ALL)m.begin();if(!lane)layTrack(G);
  if(!ti&&!K.paused){const d=(K.keys.has('ArrowRight')||K.keys.has('KeyD')?1:0)-(K.keys.has('ArrowLeft')||K.keys.has('KeyA')?1:0);spinV=d?Math.min(4,spinV+dt*5):.7;if(d)G.aim+=d*spinV*dt}
  kick=Math.max(0,kick-dt*6);const L=G.tr.L,f=G.b.length?G.b.at(-1).s/L:0;
  for(const q of G.b){const s=q.s+q.o;if(s<-.5)continue;let[x,z]=G.tr.at(s),[a,b]=G.tr.at(s+.12);const dir=Math.atan2(a-x,b-z);if(q.fresh>0){q.fresh=K.paused?q.fresh:Math.max(0,q.fresh-dt*7);x=mix(x,q.x,q.fresh);z=mix(z,q.z,q.fresh)}const y=q.s>L-.4?R-Math.min(1.4,(q.s-L+.4)*2):R;marble(q.k,x,y,z,s/R,dir,1,q.p);if(q.p)ringM.put(x,R,z,Math.PI/2,0,0,1.05+Math.sin(t*7)*.08,q.pt-G.t<3&&t*4%1<.5?'#ff8a80':'#ffffff')}
  for(const q of G.fly)marble(q.k,q.x,R+.1,q.z,t*14,Math.atan2(q.vx,q.vz));
  for(let i=falling.length;i--;){const q=falling[i];q.t+=dt*4.5;if(q.t>=1){falling.splice(i,1);continue}marM[q.k].put(q.x,R+q.t*.9,q.z,q.t*3,0,0,1-q.t+.01)}
  // the marble in hand, the next one behind, and the dots toward the goal
  const c=Math.cos(G.aim),s=Math.sin(G.aim),h=clamp(1-G.cool/.28,.01,1);if(!ti&&G.mode!=='clear'&&G.mode!=='lost'){marble(G.now,X+c*(1.15-kick*.15),R+.15,Z+s*(1.15-kick*.15),0,0,h);marble(G.then,X-c*1.1,R*.62,Z-s*1.1,0,0,.62)}
  if(!ti&&(G.mode==='play'||G.mode==='roll')&&(!K.touch()||aiming||G.shots<1)){const w=G.trace(G.aim),far=G.powers.has('aim')?w.d:Math.min(w.d,3.6);for(let q=1.75,i=0;q<far-.2&&i<36;q+=.42,i++)dots.put(X+c*q,.35,Z+s*q,0,0,0,.075);if(G.powers.has('aim')&&w.i!==null)ringM.put(w.x,R,w.z,Math.PI/2,0,0,1,'#ffffff')}
  for(const m of ALL)m.end();
  // the drain blinks when the row is close
  lane.hole.scale.setScalar(f>.72&&!ti?1+Math.abs(Math.sin(t*6))*.16:1);if(f>.72&&!ti&&G.mode==='play'&&!K.paused&&(warn-=dt)<0){warn=.55;K.sound('danger')}
  me.root.scale.setScalar(2.6);me.root.position.set(X,0,Z);const want=Math.atan2(c,s);let d=(want-me.root.rotation.y+Math.PI*3)%TAU-Math.PI;me.root.rotation.y+=d*(1-Math.exp(-dt*16));me.act(dt,t,null,look)}
K.start(async bar=>{await document.fonts.load('40px Anton').catch(()=>{});me=await K.student(5);bar(.8);let s=7;const rnd=()=>((s=(s*16807)%2147483647)/2147483647),G=newGame({rnd,first:0});for(let i=0;i<200;i++)G.step();G.aim=.9;G.events=[];return G});
