/* The look and the controls of Sprinkle Day. The boards, the falling sprinkles and the points are in sprinkle-rules.js; puzzle-kit.js has what all small puzzle games share. */
import {THREE,P,V,clamp,mix,ease,TAU,J,any,CALM,seeded,part,join,ball,cube,rod,slab,flatSlab,canvas,texture,solid,star,starGeo,tone,hiss,notes,step5,FONT,PAPER,paintWood,signs,makeKit} from './puzzle-kit.js?v=202612252131';
import {newGame,LEVELS,W,H,CUP} from './sprinkle-rules.js?v=202612252131';
const O='stroke="#1b2440" stroke-width="3"',bit=(x,y,r,c)=>`<path d="M${x} ${y}l${Math.cos(r)*7} ${Math.sin(r)*7}" stroke="${c}" stroke-width="5"/>`,cup=(w,c)=>`<path d="M${24-w} 20h${w*2}l-4 22H${28-w}z" fill="#eef6ff" ${O}/><path d="M${27-w} 30h${w*2-6}l-1.500 9H${28.5-w}z" fill="${c}"/>`,POW={
  more:{n:'Big shaker',d:'Many more sprinkles before the shaker is empty',i:`<path d="M12 6h24v20H12z" fill="#9fb0c8" ${O}/>${bit(13,33,1,'#ff5a4d')}${bit(24,34,.6,'#ffc62e')}${bit(33,32,1.8,'#2f8bff')}${bit(20,41,-.4,'#37c97a')}`},
  time:{n:'Extra time',d:'40 more seconds, right now',i:`<circle cx="24" cy="26" r="16" fill="#ffd45a" ${O}/><path d="M24 17v9l6 5" ${O}/><path d="M19 5h10" stroke="#e5453a" stroke-width="5"/>`},
  wide:{n:'Wide jars',d:'Every jar catches from farther away',i:`${cup(20,'#ff8ac6')}<path d="M13 11H4l5-5M4 11l5 5M35 11h9l-5-5M44 11l-5 5" stroke="#37c97a" stroke-width="4"/>`},
  slow:{n:'Light as snow',d:'Sprinkles fall much slower',i:`<path d="M24 5v38M8 14l32 20M40 14L8 34" stroke="#4fc3ff" stroke-width="5"/>`},
  gold:{n:'Golden sprinkles',d:'Many more golden ones, each worth 25 points',i:`${bit(9,14,.5,'#ffc62e')}${bit(26,10,1.2,'#ffc62e')}${bit(33,24,-.4,'#ffc62e')}${bit(12,32,-.6,'#ffc62e')}${bit(26,35,.4,'#ffc62e')}<path d="M22 19l2 4 4 1-4 1-2 4-2-4-4-1 4-1z" fill="#ffe27a" ${O}/>`},
  less:{n:'Small order',d:'Every jar needs a third fewer sprinkles',i:`${cup(13,'#37c9a4')}<path d="M14 10h20" stroke="#ff5a4d" stroke-width="6"/>`}};
const CLOCK='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><circle cx="12" cy="13" r="8.5"/><path d="M12 8.5V13l3 2M9 2h6"/></svg>';
const K=makeKit({id:'sprinkle3d',win:'SPRINKLE',title:'Sprinkle Day',text:'Draw lines of frosting. The sprinkles slide along them, and they have to land in the jars.',
  how:['Hold the <kbd>mouse</kbd> button and draw','<kbd>click</kbd> a line to take it away'],howTouch:['Draw with your finger, tap a line to take it away'],
  fov:24,back:'#f6dcc4',under:'#d3b59c',fill:1.9,sunny:2.1,powers:POW,next:G=>`On to board ${G.n+1} of ${LEVELS.length}. You keep the power until the end`,music:{bpm:100,root:233,swing:.22},hurry:G=>G.time<25?1.25:1,
  newGame:()=>newGame(),hud:G=>({main:[CLOCK,`${Math.floor(Math.ceil(G.time)/60)}:${String(Math.ceil(G.time)%60).padStart(2,'0')}`,G.time<25],where:`Board ${Math.min(LEVELS.length,G.n+1)} of ${LEVELS.length}`,extra:`${G.left} left`,hint:hint(G)}),
  info:G=>`${G.done} ${G.done===1?'board':'boards'} filled, ${G.caught} sprinkles caught`,ended:G=>G.won?'Every jar is full!':'The bake sale opens',
  sounds:{line:()=>hiss(500,900,.12,.09,.8),wipe:()=>hiss(1400,500,.1,.12,1),in:n=>tone(step5(3+n%10),step5(3+n%10)*1.02,.06,.05,'sine'),cup:()=>{notes([659,784,1047,1319],.06,.28);hiss(3000,6000,.2,.07,1)},gold:()=>notes([1568,2093],.05,.12,.08,'sine'),wrong:()=>tone(190,150,.05,.06,'square'),tunnel:()=>tone(500,900,.05,.03,'sine'),spilt:()=>notes([300,240,180],.12,.18,.14,'triangle'),level:()=>{for(let i=0;i<5;i++)hiss(5000,3500,.05,.09,1.2,i*.09)}},
  begin(){pen=null;for(const c of cups)c.n=-1},happened,draw,key,down,move,up,letGo(){pen=null;if(K.G)K.G.end()}});
const{scene,mesh,many}=K;
const backB=K.act('back','Undo','<path d="M8 5 4 9.500 8 14M4.500 9.500H14a5 5 0 0 1 0 10H9"/>',()=>{if(!K.G.back())K.sound('bad')}),againB=K.act('restart','Again','<path d="M19 12a7 7 0 1 1-2.200-5.100M19.500 3v5h-5"/>',()=>{if(!K.G.again())K.sound('bad')});
const hint=G=>{if(G.mode!=='play')return'';if(G.tries>1&&!G.lines.length)return'Try a line where the dots are';if(K.best>0||G.tries>1)return'';return[G.lines.length<1?'Draw a line from the falling sprinkles down to the jar':`${K.touch()?'Tap':'Click'} a line to take it away`,'Two jars: fill one, then draw a new line above','','The light paints them. This jar only takes red ones','','Fans blow the sprinkles along','What falls into one donut comes out of the other'][G.n]||''};

/* ---------- the kitchen, and the big slab of chocolate everything happens on ---------- */
const COL=['#fff6ea','#ff3b3b','#38a3ff','#ffd21e'],wafer=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.7}),room=new THREE.Group();scene.add(room);
{const L=[],r=seeded(6);L.push(part(slab(W+.9,H+.9,.5,.3,.08),'#4a2a1c',[W/2,H/2,-.95]));for(let y=0;y<5;y++)for(let x=0;x<5;x++)L.push(part(slab(W/5-.12,H/5-.12,.14,.14,.05),(x+y)%2?'#5d3826':'#633d2a',[(x+.5)*W/5,(y+.5)*H/5,-.66]));
 for(const s of[0,1])L.push(part(slab(.34,H+1.5,1,.12,.05),'#f7c98b',[s?W+.6:-.6,H/2,-.7]));L.push(part(slab(W+1.8,.4,1.1,.12,.05),'#f7c98b',[W/2,H+.65,-.7]));for(let i=0;i<13;i++)L.push(part(ball,PAPER[i%5],[i-.0,H+.68,-.1],[0,0,0],[.16,.16,.1]));
 mesh(join(L),solid,scene).matrixAutoUpdate=false;
 const Q=[part(flatSlab(46,.5,5,.2,.06),'#fff3e2',[W/2,-.6,.2]),part(cube,'#7cc7b8',[W/2,-3.6,-.6],[0,0,0],[46,5.6,3])];for(let i=0;i<12;i++)Q.push(part(slab(3.4,4.6,.2,.12,.04),'#93d8ca',[-15+i*3.8,-3.5,1]),part(ball,'#fff',[-13.8+i*3.8,-2.2,1.2],[0,0,0],[.16,.16,.12]));
 // shelves with cakes, bowls and jars
 const cake=(x,y,c,d)=>{Q.push(part(rod(1.1,1.1,.12,28),'#ffffff',[x,y+.06,-3.4]),part(rod(.9,.9,.6,28),c,[x,y+.42,-3.4]),part(rod(.94,.94,.18,28),'#fff6ea',[x,y+.78,-3.4]),part(rod(.62,.62,.55,28),c,[x,y+1.12,-3.4]),part(rod(.66,.66,.16,28),'#fff6ea',[x,y+1.46,-3.4]),part(ball,d,[x,y+1.7,-3.4],[0,0,0],[.2,.2,.2]));for(let i=0;i<14;i++){const a=i*.9;Q.push(part(ball,PAPER[i%5],[x+Math.cos(a)*.8,y+.9,-3.4+Math.sin(a)*.8],[0,0,0],[.06,.05,.06]))}};
 for(const X of[-5.6,18])for(const y of[4.2,8]){Q.push(part(slab(7.6,.28,2,.06,.03),'#d99a5b',[X,y-.14,-3.4]));cake(X-2,y,['#ff9db4','#ffd38a','#a9e3d2','#c9a7f5'][Math.floor(r()*4)],'#e5352b');Q.push(part(rod(.62,.4,.7,24),'#5aa9e6',[X+.3,y+.36,-3.4]),part(rod(.5,.5,1.3,22),'#eaf6ff',[X+2.2,y+.65,-3.4]),part(rod(.54,.54,.2,22),'#e5453a',[X+2.2,y+1.4,-3.4]));for(let i=0;i<16;i++)Q.push(part(ball,PAPER[i%5],[X+1.92+(i%4)*.19,y+.2+Math.floor(i/4)*.27,-2.95],[0,0,0],[.11,.11,.08]))}
 mesh(join(Q),solid,room);
 const wall=mesh(new THREE.PlaneGeometry(120,70),new THREE.MeshStandardMaterial({map:texture(canvas(256,256,(x,w)=>{x.fillStyle='#fbe7d2';x.fillRect(0,0,w,w);x.strokeStyle='#f1d3b6';x.lineWidth=5;for(let i=0;i<4;i++)for(let k=0;k<5;k++)x.strokeRect((i+(k%2)/2)*64-32+64*0,k*64-32,64,64)}),[26,15]),roughness:.6}),scene,false);wall.position.set(6,12,-4.6)}
const floor=mesh(new THREE.PlaneGeometry(120,50).rotateX(-Math.PI/2),new THREE.MeshStandardMaterial({color:'#c98f5c',roughness:.7}),scene,false);floor.position.set(6,-6.6,20);

/* ---------- what stands on a board ---------- */
const shaker=join([part(rod(.42,.42,1.1,26),'#9fb4cc',[0,.62,0]),part(rod(.46,.46,.16,26),'#e5453a',[0,.1,0]),part(rod(.46,.46,.16,26),'#e5453a',[0,1.2,0]),part(rod(.425,.425,.45,26),'#fff6ea',[0,.64,0]),...[0,1,2,3,4].map(i=>part(ball,PAPER[i],[-.28+i*.14,.64+(i%2)*.12,.41-Math.abs(i-2)*.05],[0,0,0],[.055,.055,.03])),...[-1,0,1].map(i=>part(rod(.05,.05,.03,8),'#3a2a24',[i*.18,.01,.2]))]);
const shakeM=many(shaker,solid,2),fanM=many(join([part(slab(1,.5,.7,.1,.04),'#5a7fd6',[0,-.05,0]),part(slab(.86,.1,.6,.03,.02),'#dfeaff',[0,.24,0]),...[-1,0,1].map(i=>part(cube,'#33509c',[i*.24,.3,0],[0,0,0],[.05,.03,.56]))]),solid,8),puffM=many(slab(.05,.6,.02,.02,.005),new THREE.MeshBasicMaterial({color:'#e8f4ff',transparent:true,opacity:.4,depthWrite:false}),60,false),
  doorM=many(slab(1,.2,.5,.08,.03),new THREE.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:.75}),4,false),postM=many(join([part(rod(.13,.13,.62,16),'#fff6ea',[0,0,0]),part(rod(.135,.135,.12,16),'#e5453a',[0,.12,0]),part(rod(.135,.135,.12,16),'#e5453a',[0,-.14,0]),part(ball,'#ffc62e',[0,.38,0],[0,0,0],[.17,.17,.17])]),solid,8),
  donutM=many(join([part(new THREE.TorusGeometry(.55,.22,14,34),'#e2a15e',[0,0,-.05]),part(new THREE.TorusGeometry(.55,.2,14,34),'#ffffff',[0,0,.05]),...Array.from({length:14},(_,i)=>part(new THREE.CapsuleGeometry(.03,.07,3,6),PAPER[i%5],[Math.cos(i*.45)*(.55+(i%3-1)*.08),Math.sin(i*.45)*(.55+(i%3-1)*.08),.235],[0,0,i*1.7]))]),solid,2),holeM=many(new THREE.CircleGeometry(.5,30),new THREE.MeshBasicMaterial({color:'#ffffff'}),2,false);
const bead=many(ball,new THREE.MeshStandardMaterial({color:'#ffffff',roughness:.45}),2600),bits=many(new THREE.CapsuleGeometry(.055,.11,3,8),new THREE.MeshStandardMaterial({color:'#ffffff',roughness:.35}),520),dotM=many(ball,new THREE.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:.6}),60,false);
let blocks=null,made=-1;
function build(G){made=G.n;if(blocks){scene.remove(blocks);blocks.geometry.dispose()}blocks=null;const L=[];for(const b of G.L.blocks){L.push(part(slab(b.w,b.h,1,.1,.05),'#e8a95c',[b.x+b.w/2,b.y+b.h/2,0]));const n=Math.max(1,Math.round(b.w/.55)),m=Math.max(1,Math.round(b.h/.55));for(let i=0;i<n;i++)for(let k=0;k<m;k++)L.push(part(slab(b.w/n*.66,b.h/m*.66,.08,.06,.02),'#c98236',[b.x+(i+.5)*b.w/n,b.y+(k+.5)*b.h/m,.485]))}if(L.length)blocks=mesh(join(L),wafer)}
// the jars: glass, what is in them, and how many are still missing
const glass=new THREE.MeshStandardMaterial({color:'#eefaff',transparent:true,opacity:.24,roughness:.08,depthWrite:false}),pileT=canvas(256,128,(x,w,h)=>{const r=seeded(9);x.fillStyle='#c9c4c0';x.fillRect(0,0,w,h);for(let i=0;i<420;i++){x.save();x.translate(r()*w,r()*h);x.rotate(r()*7);x.fillStyle=any(['#ffffff','#f4f0ec','#e2dcd6']);x.beginPath();x.roundRect(-8,-3,16,6,3);x.fill();x.restore()}});
const cups=[0,1,2,3].map(()=>{const g=new THREE.Group();scene.add(g);const m=new THREE.MeshStandardMaterial({map:texture(pileT),roughness:.5}),a=mesh(rod(.96,.84,1,34),m,g),b=mesh(new THREE.CylinderGeometry(1,.86,1,34,1,true),glass,g,false,false),c=mesh(new THREE.TorusGeometry(1,.085,12,40).rotateX(Math.PI/2),new THREE.MeshStandardMaterial({color:'#ffffff',roughness:.2,emissive:'#ffffff',emissiveIntensity:.22}),g,false),d=mesh(rod(.9,.9,1,34),new THREE.MeshStandardMaterial({color:'#ffffff',roughness:.3}),g);b.renderOrder=3;
  const cv=canvas(192,128),t=texture(cv),l=mesh(new THREE.PlaneGeometry(1.2,.8),new THREE.MeshBasicMaterial({map:t,transparent:true,depthTest:false,toneMapped:false}),g,false,false);l.renderOrder=6;return{g,a,b,c,d,l,cv,t,n:-1,hop:0}});
function label(u,n,c){const x=u.cv.getContext('2d');x.clearRect(0,0,192,128);x.lineWidth=16;x.lineJoin='round';x.strokeStyle='#2b1a14';x.fillStyle=n?COL[c]:'#8dffb0';if(n){x.font='92px '+FONT;x.textAlign='center';x.textBaseline='middle';x.strokeText(n,96,70);x.fillText(n,96,70)}else{x.lineCap='round';for(const[w,s]of[[34,'#2b1a14'],[18,'#7dffa6']]){x.lineWidth=w;x.strokeStyle=s;x.beginPath();x.moveTo(56,66);x.lineTo(86,94);x.lineTo(140,34);x.stroke()}}u.t.needsUpdate=true}

/* ---------- what happened ---------- */
let pointT=0;
function happened(e){const G=K.G,at=c=>cups[G.cups.indexOf(c)];switch(e.k){
  case'line':K.sound('line');break;case'wipe':K.sound('wipe');break;case'tunnel':K.sound('tunnel',90);break;
  case'in':K.sound('in',45,e.c.in);at(e.c).hop=.12;if(e.q.gold){K.sound('gold');K.pop(e.c.x,e.c.y+1.7,.5,'+25','#ffe27a',24)}break;case'wrong':K.sound('wrong',120);if(!G.told){G.told=1;K.pop(e.c.x,e.c.y+1.9,.5,'Wrong color','#ffd0c8',22)}break;
  case'cup':K.sound('cup');K.burst(e.c.x,e.c.y+1.4,.5,26,PAPER,3.4,.12);at(e.c).hop=.5;me.cheer(.9);break;
  case'spilt':K.sound('spilt');K.say('The shaker is empty!','8 seconds lost, try again',1.4);me.sad(1.6);K.shake(.2);pen=null;break;
  case'clear':K.sound('win');K.say(any(['Sweet!','Yummy!','Delicious!']),`${e.pts} points`,1.6);K.burst(W/2,H/2,.5,70,PAPER,6,.15);me.cheer(2.2);pen=null;break;
  case'level':K.sound('level');G.told=0;pen=null;for(const c of cups)c.n=-1;break;case'tick':K.sound('tick');break;case'over':me.cheer(9);pen=null;break}}

/* ---------- controls ---------- */
let pen=null;const ray=new THREE.Raycaster(),plane=new THREE.Plane(V(0,0,1),0),hit=V();
function at(x,y){ray.setFromCamera({x:x/innerWidth*2-1,y:1-y/innerHeight*2},K.camera);return ray.ray.intersectPlane(plane,hit)?[clamp(hit.x,0,W),clamp(hit.y,0,H),hit.x>-1&&hit.x<W+1&&hit.y>-1&&hit.y<H+1]:null}
function down(x,y){const q=at(x,y);if(!q||!q[2])return;pen={x,y,q,on:false}}
function move(x,y,h){if(!pen||!h)return;const q=at(x,y);if(!q)return;if(!pen.on){if(Math.hypot(x-pen.x,y-pen.y)<7)return;pen.on=K.G.start(pen.q[0],pen.q[1]);if(!pen.on){pen=null;return}}K.G.more(q[0],q[1]);pointT=.3}
function up(x,y){if(!pen)return;if(pen.on){move(x,y,true);K.G.end()}else K.G.wipe(pen.q[0],pen.q[1]);pen=null}
function key(c,again){if(again)return;if(c==='KeyU'||c==='KeyZ'||c==='Backspace')backB.click();if(c==='KeyR')againB.click()}

/* ---------- drawing one moment ---------- */
let me=null;const FROST=['#ff9ec9','#ffb3d6','#ff8dc0'],ALL=[shakeM,fanM,puffM,doorM,postM,donutM,holeM,bead,bits,dotM];
function draw(G,dt,t){const T=innerHeight>innerWidth*1.02,sm=innerHeight<430,ti=K.title;
  if(T)K.fit([[-.8,-5.6,.6],[W+.8,-5.6,.6],[-.8,H+.9,0],[W+.8,H+.9,0]],[0,-.05,-1],ti?{top:innerHeight*.12,bottom:innerHeight*.24,left:4,right:4}:{top:104,bottom:20,left:3,right:3});
  else K.fit([[-5.4,-1.5,.6],[W+5.4,-1.5,.6],[-5.4,H+.9,0],[W+5.4,H+.9,0]],[0,-.05,-1],ti?{top:innerHeight*.16,bottom:innerHeight*.31,left:10,right:10}:{top:sm?44:56,bottom:4,left:10,right:10});
  K.lamp([-4,18,18],[6,4.4,0],12.5,50);floor.position.y=-6.6;if(made!==G.n&&G.L)build(G);for(const m of ALL)m.begin();const L=G.L;pointT=Math.max(0,pointT-dt);
  L.from.forEach(([x,y],i)=>shakeM.put(x,y+.05+(G.left>0&&G.first<=0?Math.sin(t*38+i)*.05:0),-.2,0,Math.sin(t*2)*.2,0,1));
  for(const[x,y,w,c]of L.doors||[]){doorM.put(x,y,0,0,0,0,w,COL[c],1+Math.sin(t*5)*.12,1);for(const s of[-1,1])postM.put(x+s*(w/2+.1),y,0)}
  for(const[x,y,w,h,ax,ay]of L.fans||[]){const n=Math.max(1,Math.round((ay?w:h)/1.05));for(let i=0;i<n;i++){const k=(i+.5)/n;ay?fanM.put(x+k*w,y+.1,-.15):fanM.put(x-.05,y+k*h,-.15,0,0,-Math.PI/2)}for(let i=0;i<22;i++){const k=(t*(1+i%3*.25)+i*.377)%1,q=(i*.618)%1,f=Math.sin(k*Math.PI);ay?puffM.put(x+q*w,y+k*h,-.4,0,0,0,f):puffM.put(x+k*w,y+q*h,-.4,0,0,Math.PI/2,f)}}
  if(L.tunnel)L.tunnel.forEach(([x,y],i)=>{const c=i?'#5fd0ff':'#ff7ab8';holeM.put(x,y,-.12,0,0,0,1+Math.sin(t*4)*.03,i?'#c9f0ff':'#2c1030');donutM.put(x,y,0,0,0,(i?-1:1)*t*.8,1,c)});
  // lines of frosting: bead by bead
  for(const l of G.lines){let k=0;for(let i=1;i<l.p.length;i++){const[a,b]=l.p[i-1],[c,d]=l.p[i],s=Math.hypot(c-a,d-b),n=Math.max(1,Math.round(s/.1));for(let j=0;j<n;j++,k++)bead.put(mix(a,c,j/n),mix(b,d,j/n),0,0,0,0,.125+Math.sin(k*.9)*.018,FROST[(k>>2)%3])}const e=l.p.at(-1);bead.put(e[0],e[1],0,0,0,0,.15,FROST[1])}
  for(const q of G.grains)bits.put(q.x,q.y,(q.id%7-3)*.035,0,0,Math.atan2(q.vy,q.vx)+Math.PI/2+(Math.hypot(q.vx,q.vy)<.8?q.id*1.3:Math.sin(t*9+q.id)*.5),q.gold?1.45:1,q.gold?'#ffbf1a':COL[q.c]);
  if(G.tries>1&&!G.lines.length&&!ti){const w=(L.way[0]||[])[1];if(w)for(let i=1;i<w.length;i++){const[a,b]=w[i-1],[c,d]=w[i],n=Math.round(Math.hypot(c-a,d-b)/.4);for(let j=0;j<=n;j++)dotM.put(mix(a,c,j/n),mix(b,d,j/n),.2,0,0,0,.07+.03*Math.sin(t*6-j*.6))}}
  for(const m of ALL)m.end();
  cups.forEach((u,i)=>{const c=G.cups[i];u.g.visible=!!c;if(!c)return;u.hop=Math.max(0,u.hop-dt);const k=c.in/c.need,h=.05+k*(c.h-.3);u.g.position.set(c.x,c.y+Math.sin(Math.min(1,u.hop*4)*Math.PI)*.07,0);u.b.scale.set(c.w,c.h,.57);u.b.position.y=c.h/2;u.c.scale.set(c.w,1,.57);u.c.position.y=c.h;u.d.scale.set(c.w*.97,.14,.55);u.d.position.y=.05;u.a.visible=k>0;u.a.scale.set(c.w*.94,h,.53);u.a.position.y=.1+h/2;u.a.material.color.set(COL[c.c]);u.c.material.color.set(COL[c.c]);u.d.material.color.set(COL[c.c]);u.l.position.set(0,c.h*.48,.67);const n=Math.max(0,c.need-c.in);if(u.n!==n){u.n=n;label(u,n,c.c)}});
  backB.disabled=againB.disabled=!G.lines.length;
  const z=T?4.6:5.2;me.root.scale.setScalar(z);me.root.position.set(T?2:-3.6,T?-6.55:-.36,T?2.4:1.2);me.root.rotation.y=T?.3:.45;const f=ease(Math.min(1,pointT*6));
  me.act(dt,t,(A,B)=>{if(f>0)P.blend(A,P.build(B,{hip:[0,-.01,0],hips:[0,8,0],chest:[-2,12,0],head:[-6,14,0],armL:{u:[.72,.1,.55],f:[.55,.5+Math.sin(t*7)*.15,.65]},armR:{u:[-.35,-.85,.2],f:[-.1,-.6,.7]},legL:{at:[.11,.068,.02],out:12},legR:{at:[-.11,.068,-.02],out:12}}),f)},[T?-16:0,T?10:20])}
K.start(async bar=>{me=await K.student(5);bar(.8);let s=5;const rnd=()=>((s=(s*16807)%2147483647)/2147483647),G=newGame({rnd,first:7});for(const[,l]of LEVELS[7].way){G.start(...l[0]);l.slice(1).forEach(p=>G.more(...p));G.end()}for(let i=0;i<270;i++)G.step();G.events=[];return G});
