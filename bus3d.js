/* The look and the controls of Bus Lot. The lot, the ways of the buses, the line and the points are in bus-rules.js; puzzle-kit.js has what all small puzzle games share.
   One place in the lot is 1 wide. x goes right, z comes toward the player. A bus is built looking to the right. */
import {THREE,P,V,clamp,mix,ease,TAU,J,any,CALM,seeded,part,join,ball,cube,rod,slab,flatSlab,canvas,texture,solid,star,starGeo,tone,hiss,notes,step5,FONT,PAPER,paintWood,signs,makeKit} from './puzzle-kit.js?v=202612261141';
import {newGame,W,H,BAYZ,LANE,LOTS,DIR,SEATS,cells,middle,bayX,at} from './bus-rules.js?v=202612261141';
const O='stroke="#1b2440" stroke-width="3"',van=(x,y,c)=>`<rect x="${x}" y="${y}" width="26" height="14" rx="4" fill="${c}" ${O}/><path d="M${x+6} ${y+1}v6M${x+13} ${y+1}v6M${x+20} ${y+1}v6" ${O}/>`,POW={
  bay:{n:'Fifth bay',d:'Room for one more bus at the stop',i:`<path d="M6 42V8h36v34" stroke="#ffc62e" stroke-width="5"/><path d="M24 16v18M15 25h18" stroke="#37c97a" stroke-width="6"/>`},
  lift:{n:'Balloons',d:'Once in every lot, lift out any bus',i:`<path d="M15 16l8 14M24 14v16M33 16l-8 14" stroke="#7a88b0" stroke-width="2"/><circle cx="14" cy="12" r="8" fill="#ff5a4d" ${O}/><circle cx="34" cy="12" r="8" fill="#2f8bff" ${O}/><circle cx="24" cy="10" r="8" fill="#ffc62e" ${O}/>${van(11,30,'#37c9a4')}`},
  time:{n:'Late bell',d:'40 more seconds, right now',i:`<circle cx="24" cy="26" r="16" fill="#ffd45a" ${O}/><path d="M24 17v9l6 5" ${O}/><path d="M19 5h10" stroke="#e5453a" stroke-width="5"/>`},
  heart:{n:'One more heart',d:'One more jam does not end the game',i:`<path d="M24 41C8 30 5 21 9 14c4-6 12-5 15 1 3-6 11-7 15-1 4 7 1 16-15 27z" fill="#ff4a5c" ${O}/>`},
  honk:{n:'Hurry up',d:'Buses and students are much quicker',i:`${van(16,17,'#ffc62e')}<path d="M4 18h8M2 25h9M5 32h7" stroke="#2f8bff" stroke-width="4"/>`},
  gold:{n:'Golden bus',d:'One bus in every lot is worth ten times as much',i:`${van(11,26,'#ffc62e')}<path d="M24 3l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z" fill="#ffe27a" ${O}/>`}};
const CLOCK='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><circle cx="12" cy="13" r="8.5"/><path d="M12 8.5V13l3 2M9 2h6"/></svg>';
const K=makeKit({id:'bus3d',win:'BUS',title:'Bus Lot',text:'Send the buses out of the packed lot. Students get on the bus of their color, one after another, so look at who is next.',
  how:['<kbd>Click</kbd> a bus with a free way out','or arrow keys and <kbd>Space</kbd>'],howTouch:['Tap a bus with a free way out'],
  fov:24,back:'#8fd67c',under:'#a9b79a',fill:1.9,sunny:2.2,powers:POW,next:G=>`On to lot ${G.n+1} of ${LOTS}. You keep the power until the end`,music:{bpm:106,root:196,swing:.15},hurry:G=>G.time<25?1.25:1,
  newGame:()=>newGame(),hud:G=>({main:[CLOCK,`${Math.floor(Math.ceil(G.time)/60)}:${String(Math.ceil(G.time)%60).padStart(2,'0')}`,G.time<25],where:`Lot ${Math.min(LOTS,G.n+1)} of ${LOTS}`,extra:`${G.hearts} ${G.hearts===1?'heart':'hearts'}, ${G.line.length} waiting`,hint:hint(G)}),
  info:G=>`${G.done} ${G.done===1?'lot':'lots'} emptied, ${G.filled} buses filled`,ended:G=>G.won?'Every lot is empty!':G.hearts<=0?'Nothing moves any more':'Time is up',
  sounds:{go:()=>{tone(90,190,.35,.2,'sawtooth');hiss(300,700,.3,.12,.8)},bump:()=>{hiss(260,120,.12,.4,.8);tone(330,320,.16,.12,'square',.05)},park:()=>{hiss(2400,900,.18,.09,1);tone(150,90,.1,.16)},board:n=>tone(step5(n+1),step5(n+1)*1.02,.09,.15,'triangle'),full:n=>{tone(349,349,.13,.12,'square');tone(440,440,.13,.1,'square');tone(349,349,.22,.12,'square',.17);tone(440,440,.22,.1,'square',.17);for(let i=0;i<n;i++)tone(step5(5+i),step5(5+i),.14,.1,'sine',.2+i*.06)},jam:()=>{for(const d of[0,.25,.42]){tone(262,258,.2,.13,'square',d);tone(311,305,.2,.12,'square',d+.05)}},lift:()=>{notes([523,659,784,988],.07,.2);hiss(900,3000,.4,.12,.8)},gold:()=>notes([1047,1319,1568,2093],.05,.25,.12,'sine'),lot:()=>{for(let i=0;i<5;i++)hiss(400+i*60,200,.06,.16,1,i*.06)}},
  begin(G){walk.length=0;who.clear();head.clear();bumps.clear();dropT=1;sel=-1;lifting=false;hover=null},happened,draw,key,down,move});
const{scene,mesh,many}=K;
const liftB=K.act('lift','Balloons','<circle cx="8" cy="7" r="4.500"/><circle cx="16" cy="7" r="4.500"/><path d="M8.500 11.500 12 20l3.500-8.500"/>',()=>{if(K.G.lifts<1)return K.sound('bad');lifting=!lifting;K.sound('click')});
const hint=G=>{if(lifting)return'Choose any bus, the balloons lift it out';if(G.mode!=='play')return'';const f=G.bays.filter(b=>!b).length;if(f===0&&!G.bays.some(b=>b&&b.state!=='bay')&&G.line.length)return G.bays.some(b=>b.c===G.line[0].c)?'':'Nobody can get on!';if(K.best>0||G.n>0)return'';const s=G.buses.filter(b=>b.state!=='lot').length;return s<1?`${K.touch()?'Tap':'Click'} a bus in the color of the first student`:s<3?'Buses only drive the way their arrow points':f===1?'Careful, only one bay is free':''};

/* ---------- the lot, the bus stop and the school ---------- */
const COL=['#ee4035','#2b86f5','#ffc01e','#2fb45c','#9750e6','#ff86c2'],DARK=['#b3241f','#1a5cc0','#d18a00','#1d8341','#6a2cb8','#d6569a'];
await document.fonts.load('40px Anton').catch(()=>{});
{const L=[],r=seeded(8);
 L.push(part(flatSlab(W+4.4,.1,H+5.6,.9,.03),'#6b7488',[W/2,-.1,(H-2)/2-.2]));                                       // the road around the lot
 L.push(part(flatSlab(W+.2,.06,H+.2,.2,.02),'#4d566c',[W/2,-.03,H/2]));for(let x=0;x<=W;x++)for(let z=0;z<=H;z++)L.push(part(cube,'#8d97ae',[x,.004,z],[0,0,0],[.22,.012,.035]),part(cube,'#8d97ae',[x,.004,z],[0,0,0],[.035,.012,.22]));
 for(let i=0;i<9;i++)L.push(part(cube,'#ffd45a',[i*1.05-.2,-.045,H+1.02],[0,0,0],[.5,.02,.06]));
 L.push(part(flatSlab(W+10,.24,3,.3,.05),'#d9d3c6',[W/2,.02,-6.05]),part(cube,'#ffc62e',[W/2,.146,-4.68],[0,0,0],[W+9.4,.01,.12]));for(let i=0;i<13;i++)L.push(part(cube,'#c3bcae',[-4+i*1.35,.145,-6.05],[0,0,0],[.03,.01,2.8]));
 L.push(part(flatSlab(W+4.4,.1,3.4,.2,.03),'#5f687c',[W/2,-.08,-3.2]));
 // the school behind the stop, bushes and trees
 const Z=-10.2;L.push(part(cube,'#f0c98f',[W/2,2,Z],[0,0,0],[34,4,3]),part(slab(35,.6,3.6,.1,.05),'#c9574a',[W/2,4.2,Z]),part(cube,'#b98a62',[W/2,.4,Z],[0,0,0],[34.1,.8,3.1]));for(let i=0;i<12;i++){const x=-11+i*2.75;if(Math.abs(x-W/2)<1.6)continue;L.push(part(slab(1.7,1.6,.2,.06,.03),'#fff',[x,2.3,Z+1.5]),part(slab(1.4,1.3,.2,.04,.02),'#6fb7e0',[x,2.3,Z+1.56]),part(cube,'#fff',[x,2.3,Z+1.68],[0,0,0],[.08,1.3,.03]))}L.push(part(slab(2.6,2.6,.2,.08,.03),'#fff',[W/2,1.4,Z+1.5]),part(slab(2.2,2.4,.2,.06,.02),'#3f77b8',[W/2,1.3,Z+1.58]),part(cube,'#1b2440',[W/2,1.3,Z+1.7],[0,0,0],[.06,2.3,.03]));
 for(let i=0;i<26;i++)if(Math.abs(-13+i*1.35-W/2)>1.7)L.push(part(ball,i%2?'#49a457':'#54b25f',[-13+i*1.35,.35,-8.2],[0,0,0],[.85,.62,.55]));
 for(const[x,z,s]of[[-6.2,-2,1],[-7.5,3,1.2],[-5.6,8.6,.9],[14.6,-2.6,1.1],[13.4,3.4,.9],[15.2,8,1.2],[-10.5,-.5,1.2],[18.4,1.5,1.3],[-11.5,7,1.1],[2,14.6,1],[8.5,13.8,1.1]])L.push(part(rod(.2*s,.28*s,1.5*s,10),'#8f6038',[x,.7*s,z]),...[[0,2.1,0,1.05],[-.6,1.8,.2,.7],[.6,1.8,.2,.75],[.1,2.7,-.1,.7]].map(([a,b,c,q],i)=>part(ball,i%2?'#4bab5b':'#58ba63',[x+a*s,b*s,z+c*s],[0,0,0],[q*s,q*s*.9,q*s])));
 for(let i=0;i<60;i++){const x=-16+r()*40,z=-3+r()*22;if(x>-2.6&&x<W+2.6&&z<H+2.6)continue;L.push(part(ball,any(['#fff','#ffe27a','#ff9db4']),[x,.05,z],[0,0,0],[.09,.05,.09]))}
 mesh(join(L),solid,scene).matrixAutoUpdate=false;
 const g=mesh(new THREE.PlaneGeometry(90,90).rotateX(-Math.PI/2),new THREE.MeshLambertMaterial({map:texture(canvas(512,512,(x,w,h)=>{x.fillStyle='#86cf74';x.fillRect(0,0,w,h);x.fillStyle='#8fd67c';for(let i=0;i<4;i++)x.fillRect(i*128,0,64,h);x.fillStyle='rgba(40,120,50,.25)';for(let i=0;i<500;i++)x.fillRect(r()*w,r()*h,2,5)}),[9,9])}),scene,false);g.position.set(4,-.12,10);
 // a sign at the stop: a school bus stop
 mesh(join([part(rod(.05,.05,2,10),'#7a88a0',[9.5,1,-5.3]),part(slab(.9,.9,.08,.12,.02),'#ffc62e',[9.5,2,-5.3]),part(slab(.62,.34,.05,.06,.01),'#1b2440',[9.5,2.05,-5.24])]),solid,scene)}
const bayM=many(join([part(cube,'#ffd45a',[-.62,0,0],[0,0,0],[.07,.02,2.7]),part(cube,'#ffd45a',[.62,0,0],[0,0,0],[.07,.02,2.7]),part(cube,'#ffd45a',[0,0,-1.32],[0,0,0],[1.3,.02,.07])]),solid,5,false),lampM=many(rod(.17,.17,.05,20),new THREE.MeshBasicMaterial(),5,false);

/* ---------- the buses ---------- */
const SG=signs();
const flatP=(l,c,x,y,s=1)=>part(new THREE.ExtrudeGeometry(new THREE.Shape(l.map(([a,b])=>new THREE.Vector2(a*s,b*s))),{depth:.02,bevelEnabled:false}),c,[x,y,0],[-Math.PI/2,0,0]),ARROW=[[.3,0],[.02,.27],[.02,.1],[-.26,.1],[-.26,-.1],[.02,-.1],[.02,-.27]];
const seat=(l,i)=>{const n=SEATS[l]/2,row=i>>1;return[l===3?.02-row*.56:-.12-row*.52,(i%2?1:-1)*.2]},NOSE={2:.55,3:.86};
const busG={2:[],3:[]};for(const l of[2,3])for(let c=0;c<6;c++){const len=l-.14,L=[part(flatSlab(len,.42,.84,.16,.05),COL[c],[0,.36,0]),part(flatSlab(len-.1,.26,.8,.14,.03),'#28304f',[0,.66,0]),part(flatSlab(len-.02,.16,.84,.17,.05),COL[c],[0,.84,0]),part(flatSlab(len+.03,.07,.87,.17,.02),'#22283d',[0,.33,0]),part(flatSlab(len+.05,.1,.8,.12,.02),DARK[c],[0,.17,0])];
  for(let i=0;i<l*2;i++)for(const s of[-1,1])L.push(part(cube,COL[c],[-len/2+.3+i*(len-.5)/(l*2-1),.66,s*.4],[0,0,0],[.06,.26,.03]));
  L.push(part(slab(.6,.2,.03,.05,.008),'#bfe6ff',[len/2-.045,.66,0],[0,Math.PI/2,0]));for(const s of[-1,1])L.push(part(ball,'#fff7c9',[len/2,.4,s*.27],[0,0,0],[.05,.075,.075]),part(ball,'#ff5a5a',[-len/2,.42,s*.3],[0,0,0],[.04,.06,.06]));
  for(const x of[-len/2+.36,len/2-.36])for(const s of[-1,1])L.push(part(rod(.17,.17,.13,18),'#22283d',[x,.17,s*.37],[Math.PI/2,0,0]),part(rod(.08,.08,.14,14),'#c8d0de',[x,.17,s*.375],[Math.PI/2,0,0]));
  L.push(flatP(ARROW,DARK[c],NOSE[l]-.02,.915,l===3?1.36:1.2),flatP(ARROW,'#ffffff',NOSE[l]-.02,.925,l===3?1.14:1));for(let i=0;i<SEATS[l];i++){const[x,z]=seat(l,i);L.push(part(rod(.185,.185,.03,20),DARK[c],[x,.92,z]),part(rod(.16,.16,.032,20),'#28304f',[x,.921,z]),part(SG[c],new THREE.Color(COL[c]).lerp(new THREE.Color('#fff'),.75),[x,.94,z],[-Math.PI/2,0,0],[.62,.62,.2]))}
  busG[l].push(many(join(L),new THREE.MeshStandardMaterial({vertexColors:true,roughness:.35}),22))}
const starM=many(starGeo(.34,.12),new THREE.MeshStandardMaterial({color:'#ffd23a',emissive:'#ff9d00',emissiveIntensity:.45,roughness:.3}),1),ringM=many(new THREE.TorusGeometry(1,.09,8,40).rotateX(Math.PI/2),new THREE.MeshBasicMaterial({color:'#ffffff'}),1,false),
  ballo=many(join([part(ball,'#fff',[0,0,0],[0,0,0],[.36,.42,.36]),part(new THREE.ConeGeometry(.08,.1,10),'#fff',[0,-.45,0])]),new THREE.MeshStandardMaterial({color:'#fff',roughness:.25}),5),string=many(rod(.012,.012,1,6),new THREE.MeshBasicMaterial({color:'#f4f6ff'}),5,false);
const nextM=many(join([part(new THREE.ConeGeometry(.24,.34,4),'#ffffff',[0,0,0],[Math.PI,0,0]),part(slab(.16,.3,.16,.03,.01),'#ffffff',[0,.28,0])]),new THREE.MeshStandardMaterial({vertexColors:true,emissive:'#ffffff',emissiveIntensity:.3}),1);
/* the students in the line: a shirt in the color of their bus, and all kinds of hair */
const shirtM=many(join([part(rod(.12,.2,.36,16),'#fff',[0,.43,0]),part(ball,'#fff',[0,.58,0],[0,0,0],[.14,.09,.12]),...[-1,1].map(s=>part(rod(.05,.045,.3,8),'#fff',[s*.2,.46,.02],[0,0,s*.35]))]),solid,150),
  legM=many(join([...[-1,1].map(s=>part(rod(.07,.065,.28,10),'#39415c',[s*.085,.15,0])),...[-1,1].map(s=>part(ball,'#ffffff',[s*.085,.04,.04],[0,0,0],[.075,.045,.11]))]),solid,60),
  headM=many(join([part(ball,'#ffffff',[0,0,0],[0,0,0],[.2,.2,.19]),...[-1,1].map(s=>part(ball,'#2a2030',[s*.075,0,.178],[0,0,0],[.026,.036,.02]))]),new THREE.MeshStandardMaterial({vertexColors:true,roughness:.7}),190),
  hairM=[join([part(new THREE.SphereGeometry(.222,18,10,0,TAU,0,1.45),'#fff',[0,.015,-.025],[-.3,0,0])]),join([part(new THREE.SphereGeometry(.222,18,10,0,TAU,0,1.5),'#fff',[0,.015,-.025],[-.3,0,0]),part(ball,'#fff',[0,.2,-.13],[0,0,0],[.11,.11,.11])]),join([part(new THREE.SphereGeometry(.225,18,10,0,TAU,0,1.6),'#fff',[0,.015,-.03],[-.35,0,0]),...[-1,1].map(s=>part(ball,'#fff',[s*.19,-.09,-.06],[0,0,0],[.07,.16,.09]))]),join([0,1,2,3,4,5,6].map(i=>part(ball,'#fff',[Math.cos(i*.9)*.12*(i?1:0),.13+(i?0:.06),Math.sin(i*.9)*.12*(i?1:0)-.03],[0,0,0],[.12,.11,.12])))].map(g=>many(g,new THREE.MeshStandardMaterial({color:'#fff',roughness:.85}),60));
const signM=SG.slice(0,6).map(g=>many(g.clone().scale(.62,.62,1),new THREE.MeshBasicMaterial({color:'#ffffff'}),60,false));
const SKIN=['#f3c9a2','#d99f6e','#a8703f','#7a4a28','#f7d7b8','#c08552'],HAIR=['#2b1c14','#5a3520','#d9a441','#1c1a22','#9a4a22','#3a2a4a'];
const kid=(c,id,x,y,z,ry,sit,step=0,s=1)=>{shirtM.put(x,y-(sit?.38:0)*s,z,0,ry,0,s*(sit?.86:1),COL[c]);if(!sit)signM[c].put(x+Math.sin(ry)*.19*s,y+.42*s,z+Math.cos(ry)*.19*s,-.25,ry,0,s);if(!sit)legM.put(x,y,z,0,ry,Math.sin(step)*.12,s);const h=y+(sit?.36:.8)*s,k=(id*7+c*3)%6;headM.put(x,h,z,0,ry,0,s*(sit?.88:1),SKIN[k]);hairM[(id*5+c)%4].put(x,h,z,0,ry,0,s*(sit?.88:1),HAIR[(id*11+c)%6])};
// the line goes along the curb to the right, turns and goes on behind
const SP=.6,ROW=13;function inLine(u){const x0=W/2-3.2;if(u<=ROW-1)return[x0+u*SP,-5.15,0];const q=u-ROW+1;if(q<2)return[x0+(ROW-1)*SP+Math.sin(q/2*Math.PI)*.35,-5.15-q*.6,-1];return[x0+(ROW-1)*SP-(q-2)*SP,-6.35,Math.PI]}

/* ---------- what happened ---------- */
let dropT=0,lifting=false;const walk=[],who=new Map(),head=new Map(),bumps=new Map();
function happened(e){const G=K.G;switch(e.k){
  case'go':K.sound('go');sel=-1;hover=null;pointT=.6;break;case'lift':K.sound('lift');lifting=false;sel=-1;hover=null;pointT=.8;break;
  case'bump':{K.sound('bump');bumps.set(e.b.id,{t:0,far:e.far+.07});const[x,z]=middle(e.b);bumps.set(e.o.id,{t:-.12-e.far*.02,hit:1,d:e.b.d});K.pop(x+DIR[e.b.d][0]*(e.b.l/2+e.far*.5),1.2,z+DIR[e.b.d][1]*(e.b.l/2+e.far*.5),'Blocked, -1 s','#ffd0c8',22);break}
  case'full':K.sound('bad');K.say('No free bay','Fill a bus first',.8);break;case'park':K.sound('park');K.shake(.06);break;
  case'board':{const u=who.get(e.p.id)??0,[x,z]=inLine(u);who.delete(e.p.id);walk.push({p:e.p,b:e.b,seat:e.seat,x,z,t:0});K.sound('board',30,e.seat+1);break}
  case'full bus':{K.sound('full',30,e.m);const x=bayX(e.b.bay,G.bayN);K.pop(x,1.6,BAYZ,'+'+e.pts,'#fff27a',28+e.m*3);if(e.b.id===G.gold){K.sound('gold');K.burst(x,1,BAYZ,40,['#ffd23a','#fff3b0'],4,.13)}else K.burst(x,1,BAYZ,12,[COL[e.b.c],'#fff'],2.6,.1);if(e.m>2)K.say('Combo x'+e.m,'',.6);me.cheer(.7);break}
  case'jam':K.sound('jam');K.say('Traffic jam!',G.hearts>0?`Nobody can get on. ${G.hearts} ${G.hearts===1?'heart':'hearts'} left`:'That was the last heart',1.8);K.shake(.5);me.sad(2);lifting=false;break;
  case'clear':K.sound('win');K.say('Lot empty!',`${e.pts} points`,1.5);K.burst(W/2,1,H/2,70,PAPER,6,.15);me.cheer(2);break;
  case'lot':dropT=1;who.clear();head.clear();walk.length=0;bumps.clear();sel=-1;lifting=false;K.sound('lot');break;case'tick':K.sound('tick');break;case'over':if(G.won){me.cheer(9);K.burst(W/2,1,H/2,90,PAPER,7,.16)}else me.sad(9);break}}

/* ---------- controls ---------- */
let sel=-1,hover=null,pointT=0;const ray=new THREE.Raycaster(),plane=new THREE.Plane(V(0,1,0),-.6),hit=V();
function busAt(x,y){ray.setFromCamera({x:x/innerWidth*2-1,y:1-y/innerHeight*2},K.camera);if(!ray.ray.intersectPlane(plane,hit))return null;let b=null,d=.36;for(const o of K.G.buses)if(o.state==='lot')for(const[a,c]of cells(o)){const k=Math.max(Math.abs(hit.x-a-.5),Math.abs(hit.z-c-.5))-.5+.36;if(k<d||k<.36&&!b){d=k;b=o}}return b}
function down(x,y){const b=busAt(x,y);sel=-1;if(b)K.G.send(b,lifting);else if(lifting)lifting=false}
function move(x,y,h){hover=K.touch()?null:busAt(x,y)}
function key(c,again){const G=K.G,d={ArrowRight:0,KeyD:0,ArrowDown:1,KeyS:1,ArrowLeft:2,KeyA:2,ArrowUp:3,KeyW:3}[c],l=G.buses.filter(b=>b.state==='lot');if(c==='KeyL'&&!again){liftB.click();return}if(!l.length)return;
  if(d!==undefined){const o=l.find(b=>b.id===sel);if(!o){sel=(l.find(G.canGo)||l[0]).id;return}const[x,z]=middle(o);let b=null,v=1e9;for(const q of l){if(q===o)continue;const[a,c]=middle(q),f=(a-x)*DIR[d][0]+(c-z)*DIR[d][1],s=Math.abs((a-x)*DIR[d][1])+Math.abs((c-z)*DIR[d][0]);if(f<.3)continue;const k=f+s*1.7;if(k<v){v=k;b=q}}if(b){sel=b.id;K.sound('click')}return}
  if((c==='Space'||c==='Enter')&&!again){const o=l.find(b=>b.id===sel);if(o)G.send(o,lifting);else sel=(l.find(G.canGo)||l[0]).id}}

/* ---------- drawing one moment ---------- */
let me=null;const turnTo=(a,b,f)=>a+(((b-a+Math.PI)%TAU+TAU)%TAU-Math.PI)*f;
function draw(G,dt,t){const T=innerHeight>innerWidth*1.02,sm=innerHeight<430,D=[0,sm&&!T?-1:-1.32,-1];
  if(T)K.fit([[-1.75,0,-6.6],[W+1.75,0,-6.6],[-1.75,0,H+3.4],[W+1.75,0,H+3.4]],D,K.title?{top:innerHeight*.13,bottom:innerHeight*.25,left:6,right:6}:{top:innerHeight*.25,bottom:4,left:4,right:4});
  else K.fit([[-4.4,0,-6.8],[W+4.4,0,-6.8],[-4.4,0,H+1.5],[W+4.4,0,H+1.2]],D,K.title?{top:innerHeight*.17,bottom:innerHeight*.3,left:10,right:10}:{top:sm?58:84,bottom:sm?K.G.n?6:36:44,left:10,right:10});
  K.lamp([-5,18,9],[4,0,1.5],11.5,45);dropT=Math.max(0,dropT-dt*1.4);pointT=Math.max(0,pointT-dt);
  for(const l of[2,3])for(const g of busG[l])g.begin();for(const g of[bayM,lampM,starM,nextM,ringM,ballo,string,shirtM,legM,headM,...signM,...hairM])g.begin();
  for(let i=0;i<G.bayN;i++){const b=G.bays[i],x=bayX(i,G.bayN),jam=G.mode==='jam';bayM.put(x,-.02,BAYZ,0,0,0,1);lampM.put(x,.16,-4.86,0,0,0,1+(jam?Math.sin(t*14)*.2:0),jam?'#ff3b3b':b?COL[b.c]:'#ffffff')}
  for(const b of G.buses){if(b.state==='gone')continue;let x,z,y=0,a,tilt=0,s=1;
    if(b.state==='lot'){[x,z]=middle(b);a=-b.d*Math.PI/2;const q=bumps.get(b.id);if(q){q.t+=dt;if(q.hit){if(q.t>0){const k=Math.max(0,1-q.t/.4);x+=DIR[q.d][0]*Math.sin(q.t*34)*.07*k;z+=DIR[q.d][1]*Math.sin(q.t*34)*.07*k;if(k<=0)bumps.delete(b.id)}}else{const T1=.12+q.far*.025,k=q.t<T1?q.t/T1:Math.max(0,1-(q.t-T1)/.3);x+=DIR[b.d][0]*q.far*k;z+=DIR[b.d][1]*q.far*k;tilt=q.t<T1?.05:-.04*k;if(q.t>T1+.3)bumps.delete(b.id)}}
      if(dropT>0){const k=clamp(dropT*1.5-b.id*.03);y=k*k*7;s=1-k*.3}else if((hover===b||sel===b.id)&&!K.title){s=1.06;y=.08+Math.sin(t*7)*.03}
      if(sel===b.id&&!K.title)ringM.put(x,.1,z,0,0,0,b.l*.62,'#ffffff',1,b.l*.62);head.set(b.id,a)}
    else{const w=b.way;let to;[x,z]=at(w,Math.min(b.s,b.far));if(b.state==='go'){const[p,q]=at(w,Math.min(b.s+.55,b.far)),[u,v]=at(w,b.s-.6);to=b.air?Math.PI/2:Math.atan2(-(q-v),p-u);if(b.air)y=Math.sin(clamp(b.s/b.far)*Math.PI)*3.2+Math.min(1,b.s)*.2;tilt=b.air?0:-.03}else if(b.state==='out')to=b.s<BAYZ*-1+LANE+.2?Math.PI/2:0;else to=Math.PI/2;
      const o=head.get(b.id)??to;a=turnTo(o,to,1-Math.exp(-dt*(b.air?5:15)));head.set(b.id,a);if(b.state==='full')y=Math.abs(Math.sin(t*16))*.07}
    const cs=Math.cos(a),sn=Math.sin(a),place=(p,q)=>[x+(p*cs+q*sn)*s,z+(-p*sn+q*cs)*s];busG[b.l][b.c].put(x,y,z,0,a,tilt,s);
    const wait=walk.filter(w=>w.b===b).map(w=>w.seat);for(let i=0;i<b.in;i++)if(!wait.includes(i)){const[p,q]=place(...seat(b.l,i));kid(b.c,b.id*6+i,p,y+.92,q,.0,true,0,.92)}
    if(b.id===G.gold)starM.put(x,y+1.75+Math.sin(t*3)*.08,z,0,t*2,0,1);
    if(b.air&&b.state==='go'){const k=Math.min(1,(b.far-b.s)*.8,b.s*3);[[-.5,-.25],[.5,-.2],[0,.3],[-.25,.05],[.3,.12]].forEach(([p,q],i)=>{const h=y+2.1+(i%3)*.25;ballo.put(x+p*1.2,h,z+q,0,0,Math.sin(t*3+i)*.1,k,PAPER[i]);string.put(x+p*.8,y+1.4,z+q*.7,0,0,-p*.55,k,'#fff',k*1.1)})}}
  // the line moves up; whoever gets on hops over to the seat
  G.line.forEach((p,i)=>{if(i>54)return;let u=who.get(p.id);if(u===undefined)u=i+(dropT>0?12:3);const o=u;u=Math.max(i,u-dt*(9+(u-i)*5));who.set(p.id,u);const[x,z]=inLine(u),mv=o-u>.002,[c,d]=inLine(Math.max(0,u-.1));if(x<-4.6)return;const f=i===0&&!K.title?ease(1-u*2):0;kid(p.c,p.id,x-f*.18,.14+(mv?Math.abs(Math.sin(t*15+i))*.06:0),z+f*.22,mv?Math.atan2(c-x,d-z)*.7:Math.sin(t*.8+p.id)*.25,false,mv?t*15+i:0,1+f*(.36+Math.sin(t*6)*.03))});
  if(G.line.length&&!K.title&&G.mode==='play'){const[x,z]=inLine(who.get(G.line[0].id)||0);nextM.put(x-.18,2.05+Math.abs(Math.sin(t*4))*.16,z+.22,0,t*2,0,1.25)}
  for(let i=walk.length;i--;){const w=walk[i];w.t+=dt/.3;if(w.t>=1){walk.splice(i,1);continue}const b=w.b,x0=bayX(b.bay,G.bayN),[p,q]=seat(b.l,w.seat),X=x0+q,Z=BAYZ-p,k=w.t;kid(w.p.c,w.p.id,mix(w.x,X,k),mix(.14,.6,k)+Math.sin(k*Math.PI)*.9,mix(w.z,Z,k),0,false,k*12,1-k*.12)}
  for(const l of[2,3])for(const g of busG[l])g.end();for(const g of[bayM,lampM,starM,nextM,ringM,ballo,string,shirtM,legM,headM,...signM,...hairM])g.end();
  liftB.hidden=!G.powers.has('lift');liftB.disabled=G.lifts<1;liftB.style.outline=lifting?'3px solid #fff':'';
  // the student is in charge of the lot
  const z=T?2.7:3;me.root.scale.setScalar(z);me.root.position.set(T?1.1:-3.3,T?-.06:-.1,T?H+2.5:H-1);me.root.rotation.y=T?.25:.5;const p=ease(Math.min(1,pointT*5));
  me.act(dt,t,(A,B)=>{if(p>0)P.blend(A,P.build(B,{hip:[0,-.01,0],hips:[0,10,0],chest:[2,14,0],head:[-4,16,0],armL:{u:[.75,.12,.55],f:[.6,.35,.7]},armR:{u:[-.4,-.75,.3],f:[.3,-.55,.7]},legL:{at:[.11,.068,.02],out:12},legR:{at:[-.11,.068,-.02],out:12}}),p)},[T?-14:-8,T?6:18])}
K.start(async bar=>{me=await K.student(3);bar(.8);let s=21;const rnd=()=>((s=(s*16807)%2147483647)/2147483647),G=newGame({rnd,first:3});for(let i=0;i<900;i++){if(i%80===20&&G.line.length&&!G.bays.some(b=>b&&b.c===G.line[0].c)){const b=G.buses.find(b=>b.id===G.order.find(id=>G.buses.find(q=>q.id===id).state==='lot'));if(b)G.send(b)}if(G.line.length>30)G.step()}G.events=[];return G});
