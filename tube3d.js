/* The look, the sound and the controls of Tube Rush. What lies where and what counts is decided in tube-rules.js; this draws it.
   What is s meters along the tube lies at z = -s. The whole tube turns so that you stay at the bottom of the picture, and it bends away ahead of you. Everything is made in code. */
import {kit,failed,THREE,K,PI,TAU,V,clamp,mix,ease,J,near,noise,turnTo,LOOK,HOST,part,rod,ring,box,orb,bar,flat,star,shift,paint,solid,shiny,soft,mesh,texture,repeat,FONT} from './arcade-kit.js?v=202612252137';
import {newGame,R,SLOT,PLACES,POWERS,PLACE,angleAt} from './tube-rules.js?v=202612252137';
const SEE=112,col=c=>new THREE.Color(c);

/* ---------- pictures for the bar on top and the button ---------- */
const HEART='<path d="M40 70C14 50 6 38 6 25a17 17 0 0 1 34-5 17 17 0 0 1 34 5c0 13-8 25-34 45z" fill="#ff5d6c" stroke="#8c1c33" stroke-width="4"/>',STAR='<path d="M40 5l10 23 25 2-19 16 6 25-22-13-22 13 6-25L5 30l25-2z" fill="#ffc62e" stroke="#a86a00" stroke-width="3"/>',UP='<path d="M40 8l26 28H50v32H30V36H14z" fill="#fff" stroke="#17305c" stroke-width="4" stroke-linejoin="round"/>',
  ICON={magnet:'<path d="M14 8h16v30a10 10 0 0 0 20 0V8h16v30a26 26 0 0 1-52 0z" fill="#e8392f"/><path d="M14 8h16v13H14zM50 8h16v13H50z" fill="#f1f4fa"/>',turbo:'<circle cx="40" cy="38" r="22" fill="none" stroke="#ff8a1f" stroke-width="15"/><path d="M46 10L28 42h12l-6 26 20-34H42z" fill="#fff" stroke="#a84a00" stroke-width="3"/>',bubble:'<circle cx="40" cy="38" r="29" fill="#8fe3ff" opacity=".6" stroke="#fff" stroke-width="5"/><path d="M24 29c3-7 8-10 14-11" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round"/>'},svg=(s,l='')=>`<svg viewBox="0 0 80 76" ${l?`role="img" aria-label="${l}"`:'aria-hidden="true"'}>${s}</svg>`;

let T,me,view={cam:0,kx:0,ky:0};
const T_=await kit({id:'tube',name:'Tube Rush',tag:'The longest water slide in the world! Ride your swim ring all around the tube and find the open gaps.',over:'What a splash!',fov:66,after:1100,
  how:['<kbd>A</kbd><kbd>D</kbd>or arrows steer','<kbd>Space</kbd>hops','Steer all the way around'],touch:['Hold the left or right side to steer','The button hops'],
  newGame,snap:G=>({s:G.s,a:G.me.a,y:G.me.y,jump:G.hearts+(G.me.out?'o':'')}),
  press:(c,G)=>{if(c==='Space'||c==='KeyW'||c==='ArrowUp')G.hop()},down:(x,y,G)=>{if(!T.touchy())G.hop()},
  input:(keys,fingers)=>{let x=(keys.has('KeyD')||keys.has('ArrowRight')?1:0)-(keys.has('KeyA')||keys.has('ArrowLeft')?1:0);if(T.touchy())for(const f of fingers.values())x=f.x<innerWidth/2?-1:1;if(x)view.steered=true;return{x}},
  buttons:[{key:'Space',label:'Hop',icon:UP}],
  tune:{bpm:138,fast:G=>134+Math.min(34,G.s/90),key:G=>[2,-3,4,-1][G.place%4],bass:[0,null,0,7,null,7,5,null,5,9,null,9,7,null,4,2],high:[16,null,19,null,21,null,19,16,14,null,16,null,12,null,14,null]},
  sounds:({tone,hiss,notes})=>({hop:()=>{tone(300,680,.17,.14,'triangle');hiss(1500,3600,.16,.1)},land:()=>{hiss(1800,500,.22,.18,.7);tone(140,80,.09,.14,'triangle')},close:()=>hiss(2600,900,.16,.13,2),star:n=>{const f=880*2**([0,2,4,7,9,12][n%6]/12);tone(f,f*1.01,.1,.08,'square');tone(f*2,f*2,.16,.05,'sine',.04)},pad:()=>{tone(260,980,.32,.13,'sawtooth');hiss(700,3400,.4,.14)},
    crash:()=>{hiss(2400,200,.55,.42,.6);tone(180,60,.28,.32,'triangle');[523,415,330].forEach((f,i)=>tone(f,f*.97,.15,.08,'square',.14+i*.1))},saved:()=>{notes([1568,1319,1047],.14,.12,.05);hiss(5200,2200,.3,.18)},smash:()=>{hiss(1100,200,.28,.36);tone(260,80,.16,.2,'triangle')},whoosh:()=>{hiss(300,2600,.9,.3,.8);tone(140,520,.8,.13,'triangle')},spent:()=>tone(520,260,.2,.1,'triangle'),place:()=>notes([523,659,784,1047,1319],.24,.12,.08),back:()=>tone(330,620,.14,.08,'triangle')}),
  hint:(G,t)=>{if(G.me.out)return'';const o=G.things.find(o=>o.k==='roller'&&o.s>G.s&&o.s<G.s+G.v*1.3);if(o&&!(view.over>2))return t?'The button hops over it':'<kbd>Space</kbd> hops over it';return view.steered||G.s>400?'':t?'Hold the left or right side to steer':'Steer with <kbd>A</kbd> and <kbd>D</kbd>'},
  info:G=>{T.$('end').querySelector('h2').textContent=G.s<300?'Water up your nose!':G.s<2200?'Nice ride!':'What a splash!';return`${Math.floor(G.s).toLocaleString('en-US')} meters, ${G.got} star${G.got===1?'':'s'}, reached ${PLACES[G.place%4].n}`},
  hud(G,dt,set){const l=Object.keys(POWERS).filter(k=>G.power[k]>0);set('more',[G.hearts,G.got,l.map(k=>k+Math.ceil(G.power[k])).join()].join('|'),()=>T.$('more').innerHTML=`<div role="img" aria-label="${G.hearts} hearts">${svg(HEART).repeat(Math.max(0,G.hearts))}</div><div role="img" aria-label="${G.got} stars">${svg(STAR)}${G.got}</div>${l.map((k,i)=>`<div class="pw" style="--i:${i}" role="img" aria-label="${POWERS[k].n}">${svg(ICON[k])}${Math.ceil(G.power[k])}</div>`).join('')}`);set('place',G.place,v=>T.$('where').textContent=PLACES[v%4].n)},
  resize(a){const c=view.camera||T.camera;view.a=a;c.fov=a<.8?82:a<1.2?74:64;c.near=.3;c.far=260},
  wipe(){view.cam=0;view.over=0;view.steered=false;view.bank=0;view.hurt=0;if(me)me.again()},draw,happened,warm:()=>{bub.visible=sign.visible=true}});
T=T_;view.camera=T.camera;
const {many,halo}=T;

/* ---------- the tube: rings of points that turn and bend with the ride ---------- */
const STEP=2.5,RINGS=50,SEG=40,BACK=4,HALFROUND=PI*R,WALL=16;
function windows(x,w,h,list,f){for(const[X,Y,a,b]of list){x.save();x.fillStyle=f.rim;x.beginPath();f.box?x.roundRect(X-a-14,Y-b-14,a*2+28,b*2+28,44):x.ellipse(X,Y,a+17,b+17,0,0,TAU);x.fill();x.globalCompositeOperation='destination-out';x.beginPath();f.box?x.roundRect(X-a,Y-b,a*2,b*2,34):x.ellipse(X,Y,a,b,0,0,TAU);x.fill();x.restore()}}
const seams=(x,w,h,c,n)=>{x.fillStyle=c;for(let j=0;j<n;j++)x.fillRect(0,j*h/n-9,w,18);x.fillRect(0,h-9,w,9)},shine=(x,w,h,n,c)=>{x.fillStyle=c;for(let i=0;i<n;i++)x.fillRect((i+.22)*w/n,0,w/n*.1,h)};
const WALLS=[(x,w,h)=>{for(let i=0;i<4;i++){x.fillStyle=i%2?'#2fa4ea':'#48b8f6';x.fillRect(i*w/4,0,w/4,h)}shine(x,w,h,4,'rgba(255,255,255,.3)');seams(x,w,h,'#ffffff',2);windows(x,w,h,[[w*.125,h*.25,84,120],[w*.625,h*.25,84,120],[w*.375,h*.75,84,120],[w*.875,h*.75,84,120]],{rim:'#ffffff'})},
  (x,w,h)=>{x.fillStyle='#12909c';x.fillRect(0,0,w,h);shine(x,w,h,8,'rgba(255,255,255,.12)');seams(x,w,h,'#ffd98a',4);const l=[];for(let i=0;i<4;i++)for(let j=0;j<4;j++)if((i+j)%4)l.push([(i+.5)*w/4,(j+.5)*h/4,94,84]);windows(x,w,h,l,{rim:'#0c6f7c',box:true})},
  (x,w,h)=>{x.fillStyle='#ffabd3';x.fillRect(0,0,w,h);x.fillStyle='#ffc6e1';/* soft stripes, so that the turning tube does not make anybody dizzy */for(let k=-2;k<5;k++){x.beginPath();x.moveTo(k*w/4,0);x.lineTo(k*w/4+w/8,0);x.lineTo(k*w/4+w/8+w/4,h);x.lineTo(k*w/4+w/4,h);x.fill()}shine(x,w,h,4,'rgba(255,255,255,.35)');seams(x,w,h,'#f0579c',1);windows(x,w,h,[[w*.3,h*.5,72,72],[w*.8,h*.5,72,72]],{rim:'#f0579c'})},
  (x,w,h)=>{x.fillStyle='#1b1f5e';x.fillRect(0,0,w,h);for(let i=0;i<4;i++){x.fillStyle=i%2?'#232a78':'#1b1f5e';x.fillRect(i*w/4,0,w/4,h)}for(const[c,b]of[['rgba(54,230,255,.25)',26],['#4df0ff',8]]){x.fillStyle=c;for(let i=0;i<=4;i++)x.fillRect(i*w/4-b/2,0,b,h)}for(const[c,b]of[['rgba(255,80,200,.28)',34],['#ff6ad5',10]]){x.fillStyle=c;for(let j=0;j<=4;j++)x.fillRect(0,j*h/4-b/2,w,b)}windows(x,w,h,[[w*.125,h*.375,60,60],[w*.625,h*.875,60,60]],{rim:'#4df0ff'})}];
const wallM=WALLS.map((f,i)=>{const map=repeat(texture(1024,1024,f));return new THREE.MeshLambertMaterial({map,alphaTest:.5,...(i===3?{emissive:'#ffffff',emissiveMap:map,emissiveIntensity:.55}:{})})});
const tubeG=new THREE.BufferGeometry(),N=RINGS*(SEG+1),pos=new Float32Array(N*3),nor=new Float32Array(N*3),uv=new Float32Array(N*2),idx=[];for(let j=0;j<RINGS-1;j++)for(let i=0;i<SEG;i++){const a=j*(SEG+1)+i,b=a+1,c=a+SEG+1,d=c+1;idx.push(a,b,c,b,d,c)}
tubeG.setIndex(idx);tubeG.setAttribute('position',new THREE.BufferAttribute(pos,3).setUsage(THREE.DynamicDrawUsage));tubeG.setAttribute('normal',new THREE.BufferAttribute(nor,3).setUsage(THREE.DynamicDrawUsage));tubeG.setAttribute('uv',new THREE.BufferAttribute(uv,2).setUsage(THREE.DynamicDrawUsage));
const tube=new THREE.Mesh(tubeG,[wallM[0],wallM[1]]);tube.frustumCulled=false;tube.receiveShadow=true;T.scene.add(tube);
// thin water runs along the wall
const waterT=repeat(texture(512,512,(x,w,h)=>{x.clearRect(0,0,w,h);for(let i=0;i<70;i++){const X=noise(i*3)*w,Y=noise(i*7+1)*h,l=40+noise(i)*150,b=2+noise(i+5)*6;x.fillStyle=`rgba(255,255,255,${.12+noise(i*5)*.38})`;for(const q of[0,-h]){x.beginPath();x.roundRect(X,Y+q,b,l,b/2);x.fill()}}}));waterT.repeat.set(3,1.5);const water=new THREE.Mesh(tubeG.clone(),new THREE.MeshBasicMaterial({map:waterT,transparent:true,opacity:.75,depthWrite:false}));for(const k of['position','uv'])water.geometry.setAttribute(k,tubeG.attributes[k]);water.geometry.clearGroups();water.scale.set(.985,.985,1);water.frustumCulled=false;T.scene.add(water);
function drawTube(S,p){const first=Math.floor(S/STEP)-BACK,base=Math.floor(first*STEP/WALL)*WALL;let n=0,m=0;for(let j=0;j<RINGS;j++){const s=(first+j)*STEP,d=Math.max(0,s-S),bx=view.kx*d*d,by=view.ky*d*d,z=-s;for(let i=0;i<=SEG;i++){const th=i/SEG*TAU,f=th-view.cam,x=Math.sin(f),y=-Math.cos(f);pos[n]=x*R+bx;nor[n++]=-x;pos[n]=y*R+by;nor[n++]=-y;pos[n]=z;nor[n++]=0;uv[m++]=i/SEG*2;uv[m++]=(s-base)/WALL}}
  for(const k of['position','normal','uv'])tubeG.attributes[k].needsUpdate=true;const q=Math.max(0,Math.floor(first*STEP/PLACE)),cut=clamp(Math.round((q+1)*PLACE/STEP)-first,0,RINGS-1)*SEG*6;tubeG.clearGroups();tubeG.addGroup(0,cut,0);if(cut<idx.length)tubeG.addGroup(cut,idx.length-cut,1);tube.material[0]=wallM[q%4];tube.material[1]=wallM[(q+1)%4]}
/* Everything in the tube is built around the middle of it, standing on the wall at the bottom, and is then turned to where it belongs */
const put=(q,s,a,S,c,u=1)=>{const d=Math.max(0,s-S);q.put(view.kx*d*d,view.ky*d*d,-s,Math.atan(2*view.ky*d),-Math.atan(2*view.kx*d),a-view.cam,u,u,u,c)},spot=(a,r,s,S)=>{const d=Math.max(0,s-S),f=a-view.cam;return[Math.sin(f)*r+view.kx*d*d,-Math.cos(f)*r+view.ky*d*d,-s,f]};

/* ---------- what blocks the way ---------- */
const sector=(w,r0,r1,n=6)=>{const l=[];for(let i=0;i<=n;i++){const a=-w+i/n*2*w;l.push([Math.sin(a)*r1,-Math.cos(a)*r1])}for(let i=n;i>=0;i--){const a=-w+i/n*2*w;l.push([Math.sin(a)*r0,-Math.cos(a)*r0])}return l};
const wedge=many([part(flat(sector(SLOT/2-.025,.3,R-.1),.5,.07),'#ffffff')],shiny,150,true),wedge2=many([[1.35,1.75],[2.95,3.4]].map(([a,b])=>part(flat(sector(SLOT/2-.03,a,b),.03,.01),'#ffffff',[0,0,.57])),shiny,150),
  blade=many([part(flat(sector(.23,.3,R-.1),.5,.07),'#ffffff')],shiny,40,true),blade2=many([[1.5,1.95],[2.6,3.05]].map(([a,b])=>part(flat(sector(.225,a,b),.03,.01),'#ffffff',[0,0,.57])),shiny,40),
  hub=many([orb('#ffffff',0,0,.3,.62,.62,.5),part(star(.36,.5,.08),'#ffc62e',[0,0,.82])],shiny,30,true),
  beam=many([part(rod(.52,.52,R*2-.1,20),'#ffffff')],shiny,14,true),beam2=many([-3.2,-2.1,-1,1,2.1,3.2].map(y=>part(rod(.535,.535,.42,20),'#ffffff',[0,y,0])),shiny,14),
  roller=many(Array.from({length:20},(_,i)=>part(new THREE.TorusGeometry(R-.32,.3,10,4,TAU/20),i%2?'#ffffff':'#ff4f9a',[0,0,0],[0,0,i*TAU/20])),shiny,8,true),
  duckG=many([orb('#ffd23a',0,.62,-.1,.86,.62,.98),part(new THREE.ConeGeometry(.42,.8,14),'#ffd23a',[0,1.02,-.95],[-.75,0,0],[1,1,.55]),orb('#ffd23a',0,1.5,.35,.55),orb('#ff8a1f',0,1.4,.93,.28,.1,.24),orb('#ff9f3a',0,1.5,.9,.22,.08,.2),...[-1,1].flatMap(s=>[orb('#ffffff',s*.24,1.66,.77,.14,.17,.09),orb('#1d2436',s*.24,1.66,.84,.08,.1,.06),orb('#ffffff',s*.21,1.71,.89,.03),orb('#ffbf1f',s*.8,.72,-.15,.16,.36,.58)])].map(g=>g.translate(0,-R+.05,0)),shiny,40,true),
  pad=many([0,1,2].map(i=>part(flat([[-.62,0],[0,.6],[.62,0],[.62,.34],[0,.94],[-.62,.34]],.03,.01),['#ff7a1f','#ffb52e','#ffe27a'][i],[0,-R+.13,-i*.75],[-PI/2,0,0])),new THREE.MeshBasicMaterial({vertexColors:true}),8);
const INK=[['#ff6a3a','#ffc62e'],['#ff7a5c','#a878f0'],['#8a5cf0','#36c9a8'],['#ff4fc3','#58e06a']].map(l=>l.map(col)),PALE=['#fff3c8','#ffe4d8','#efe2ff','#e4fbff'].map(col);
/* ---------- stars and powers ---------- */
const starG=many([part(star(.4,.5,.16),'#ffc62e')],new THREE.MeshStandardMaterial({vertexColors:true,roughness:.3,emissive:'#ff9a00',emissiveIntensity:.45}),90),magnetPs=[part(ring(.3,.1,16,PI),'#e8392f',[0,0,0],[0,0,PI]),...[-.3,.3].flatMap(x=>[part(rod(.1,.1,.22,12),'#e8392f',[x,.1,0]),part(rod(.105,.105,.16,12),'#f1f4fa',[x,.28,0])])],donut=(r,b,l,n=12)=>Array.from({length:n},(_,i)=>part(new THREE.TorusGeometry(r,b,12,5,TAU/n),l[i%l.length],[0,0,0],[0,0,i*TAU/n]));
const ITEM={magnet:many(shift(magnetPs,0,0,0,1.5),shiny,5,true),turbo:many([...donut(.42,.19,['#ff8a1f','#ffffff']),part(flat([[.12,.42],[-.26,-.06],[-.02,-.06],[-.12,-.44],[.27,.08],[.03,.08]],.1,.02),'#ffd23a',[0,0,-.05])],shiny,5,true),bubble:many([orb('#8fe3ff',0,0,0,.5),orb('#ffffff',-.17,.2,.4,.12,.09,.06)],new THREE.MeshStandardMaterial({vertexColors:true,transparent:true,opacity:.75,roughness:.1}),5)};
const film=new THREE.MeshStandardMaterial({color:'#bff0ff',transparent:true,opacity:.24,roughness:.08,metalness:.1,depthWrite:false}),bub=new THREE.Mesh(new THREE.SphereGeometry(1.15,28,20),film);T.scene.add(bub);
/* ---------- the gate of each part, and what floats by outside ---------- */
const gateT=PLACES.map((p,i)=>texture(1024,160,(x,w,h)=>{x.fillStyle=['#e8562f','#0c6f7c','#c43a80','#2a2f8a'][i];x.beginPath();x.roundRect(0,0,w,h,70);x.fill();x.lineWidth=12;x.strokeStyle='#fff';x.beginPath();x.roundRect(12,12,w-24,h-24,60);x.stroke();x.fillStyle='#fff';x.font='92px '+FONT;x.textAlign='center';x.textBaseline='middle';x.fillText(p.n.toUpperCase(),w/2,h/2+5)})),sign=new THREE.Mesh(new THREE.PlaneGeometry(5.6,.88),new THREE.MeshBasicMaterial({map:gateT[0],transparent:true}));T.scene.add(sign);
const gate=many([part(ring(R-.12,.2,40),'#ffffff'),...Array.from({length:16},(_,i)=>orb(['#ff5d6c','#ffd23a','#58c86a','#36c0ff'][i%4],Math.sin(i*TAU/16)*(R-.32),Math.cos(i*TAU/16)*(R-.32),.12,.14))],shiny,4);
const OUT=[many([orb('#ffffff',0,0,0,1.6,.9,1),orb('#ffffff',1.3,-.15,.1,1.1,.65,.8),orb('#ffffff',-1.35,-.2,0,1,.6,.8)],new THREE.MeshBasicMaterial({vertexColors:true}),40),many([orb('#ffffff',0,0,0,.3,.6,1),part(new THREE.ConeGeometry(.55,.8,4),'#ffffff',[0,0,-1.15],[PI/2,0,0],[.35,1,1]),...[-1,1].map(s=>orb('#1d2436',s*.24,.14,.55,.1))],soft,70),many([part(rod(1.1,1.1,.4,24),'#ffffff',[0,0,0],[PI/2,0,0]),part(ring(.65,.12,20),'#f0579c',[0,0,.22]),part(ring(.65,.12,20),'#f0579c',[0,0,-.22]),part(rod(.1,.1,2.6,8),'#ffffff',[0,-2.2,0])],soft,40),many(star(.4,.45,.1),new THREE.MeshBasicMaterial({color:'#fff3b0'}),70)],FISH=['#ff8a3a','#ffd23a','#ff5d8f','#58e0ff','#b98aff'].map(col);
const MOOD=[{sky:'#bfe9ff',sunc:'#fff2d6',sun:1.7,hemi:2.3,low:'#a9d8f4'},{sky:'#1f7fc4',sunc:'#d6fbff',sun:1.35,hemi:2.1,low:'#5fc0d8'},{sky:'#ffd3e6',sunc:'#fff0e4',sun:1.55,hemi:2.25,low:'#ffc2dc'},{sky:'#140f44',sunc:'#cfd6ff',sun:1.2,hemi:1.7,low:'#6a5ad0'}].map(m=>({...m,sky:col(m.sky),sunc:col(m.sunc),low:col(m.low)})),now={sky:col('#bfe9ff'),sunc:col('#fff2d6'),low:col('#a9d8f4'),sun:1.7,hemi:2.3};

/* ---------- the student in the swim ring ---------- */
me=await T.student(HOST&&HOST.look||LOOK,1.62);Object.assign(me,{yaw:PI,up:0,oops:0});me.at.rotation.order='ZYX';const H=V(),SEAT=.3;
const float=mesh([...donut(.56,.235,['#ff4f9a','#ffffff'],12).map(g=>g.rotateX(PI/2)),...[-1,1].map(s=>part(ring(.11,.035,14),'#ffd23a',[s*.79,.1,.12],[0,PI/2,0]))],shiny);me.tip.add(float);
const sit=(q,t,b)=>T.B3(q,{hip:[0,-.355,-.1],hips:[-10,0,0],chest:[8,b*-12,b*8+Math.sin(t*7)*1.2],head:[4,b*-10,b*4],armL:{u:[.62,-.72,.12],f:[.12,-.62,.6]},armR:{u:[-.62,-.72,.12],f:[-.12,-.62,.6]},legL:{at:[.13,.12,.42],knee:[.25,1,.2],pitch:-34},legR:{at:[-.13,.12,.42],knee:[-.25,1,.2],pitch:-34}}),
  yay=(q,t,w)=>T.B3(q,{hip:[0,-.355,-.1],hips:[-14,0,0],chest:[-4,Math.sin(t*9)*w,Math.cos(t*8)*w],head:[-8,0,Math.sin(t*10)*w],armL:{u:[.62,.76,.1],f:[.35,.93,.1]},armR:{u:[-.62,.76,.1],f:[-.35,.93,.1]},legL:{at:[.17,.16,.42],knee:[.3,1,.2],pitch:-40},legR:{at:[-.17,.16,.42],knee:[-.3,1,.2],pitch:-40}});
function drawMe(G,k,dt,t){const m=G.me,P=me.P,rate=r=>dt?1-Math.exp(-dt*r):1,has=q=>G.power[q]>0,out=m.out>0;
  view.bank=near(view.bank||0,out||T.title?0:clamp(m.va/2.75,-1,1),dt||1,10);me.up+=((m.air&&!out||T.title?1:0)-me.up)*rate(14);me.oops+=((out?1:0)-me.oops)*rate(18);
  sit(P,t,view.bank);if(me.up>.02)K.blend(P,yay(me.A,t,2),me.up);if(me.oops>.02)K.blend(P,yay(me.A,t,9),me.oops);
  view.hurt=out?(view.hurt||0)+dt:0;const f=clamp(view.hurt/.9),spin=out?ease(f)*TAU*2:0,lift=out?Math.sin(clamp(view.hurt/.5)*PI)*.7:0,sq=1-(m.squash>0?Math.sin(clamp(m.squash/.16)*PI)*.12:0);
  me.at.visible=!(m.safe>0&&!out&&!T.title&&G.phase==='play'&&!has('turbo')&&Math.sin(t*26)<-.35);
  const y=(T.title?0:k.y)+lift+Math.sin(t*9)*.025,[X,Y,Z,F]=T.title?[0,-R+SEAT,0,0]:spot(k.a,R-SEAT-y,k.s,k.s);view.x=X;view.y=Y;view.z=Z;
  me.yaw+=turnTo((T.title?.42:PI-view.bank*.4)-me.yaw)*rate(16);me.at.position.set(X,Y,Z);me.at.rotation.set(0,me.yaw+spin,F);me.tip.rotation.set(m.air&&!out?-.12:0,0,view.bank*.2);me.at.scale.set(1+(1-sq)*.5,sq,1+(1-sq)*.5);me.pose(dt,1,14);
  float.position.set(0,-me.tip.position.y-.02,.06);float.visible=true;me.at.updateMatrixWorld(true);
  const ux=-Math.sin(F),uy=Math.cos(F);if(dt&&!T.title){if(!m.air){if(Math.random()<dt*(26+Math.abs(view.bank)*40))T.puff(X-ux*.2-view.bank*.5+J(.7),Y-uy*.2,Z+.7,'#ffffff',1,1.4,.12);if(Math.random()<dt*24)T.drop(X-view.bank*.7+J(.5),Y,Z+.5,'#d6f4ff',2.4,.1,.5)}if(has('turbo')||G.rush>0)for(const q of[-.4,.4])if(Math.random()<dt*46)T.puff(X+q,Y+.05,Z+1,['#ff8a1f','#ffd23a','#ffffff'][Math.random()*3|0],1,1,.17)}
  bub.visible=has('bubble')&&!out&&!T.title&&(G.power.bubble>2.5||Math.sin(t*18)>-.3);if(bub.visible){const w=Math.sin(t*5)*.03;bub.position.set(X+ux*.45,Y+uy*.45,Z);bub.scale.set(1+w,1-w,1)}
  if(has('magnet')&&!out)halo.put(X+ux*.4,Y+uy*.4,Z,0,0,0,3.4+Math.sin(t*9)*.4,undefined,1,RED);if(has('turbo')&&!out)halo.put(X+ux*.3,Y+uy*.3,Z+.6,0,0,0,3.4,undefined,1,ORANGE)}
const RED=col('#ff5d6c'),ORANGE=col('#ff9a3a'),WARM=col('#ffc62e');

/* ---------- drawing one moment ---------- */
function draw(G,k,dt,t){const S=T.title?0:k.s,A=k.ahead||0,f=dt?1-Math.exp(-dt*1.6):1,p=G.place%4,M=MOOD[T.title?0:p];
  for(const q of['sky','sunc','low'])now[q].lerp(M[q],f);now.sun=mix(now.sun,M.sun,f);now.hemi=mix(now.hemi,M.hemi,f);T.scene.background.copy(now.sky);T.scene.fog.color.copy(now.sky);T.scene.fog.near=40;T.scene.fog.far=SEE;T.hemi.intensity=now.hemi;T.hemi.groundColor.copy(now.low);T.sun.intensity=now.sun;T.sun.color.copy(now.sunc);
  view.cam=T.title?0:dt?near(view.cam,k.a,dt,11):k.a;const e=clamp((S-60)/200);view.kx=(Math.sin(S*.0105)*.0026+Math.sin(S*.0043+2)*.0012)*(T.title?0:1)+(T.title?.0016:0);view.ky=T.title?-.0012:-.0008*e-Math.sin(S*.0074)*.0017*e;
  drawTube(S);waterT.offset.y=(t*.5)%1;
  const P0=Math.max(0,Math.ceil((S-3)/PLACE));sign.visible=false;for(let q=P0;q<P0+1;q++){const s=q*PLACE;if(q>0&&s<S+SEE&&!T.title){put(gate,s,view.cam,S);const[x,y,z]=spot(view.cam,-1.9,s,S);sign.visible=true;sign.position.set(x,y,z+.2);sign.material.map=gateT[q%4]}}
  // outside
  for(let i=Math.floor(S/5);i*5<S+SEE;i++)for(let j=0;j<3;j++){const n=i*3.7+j*11.3,s=i*5+noise(n)*4,w=Math.floor(s/PLACE)%4;if(w===0&&j||w===2&&j>1)continue;const a=noise(n+1)*TAU+(w===1?t*.1*(noise(n+4)-.5):0),[x,y,z,fi]=spot(a,R+(w===0?5:2.4)+noise(n+2)*(w===0?6:4),s,S);OUT[w].put(x,y,z,0,w===1?(noise(n+3)<.5?PI/2:-PI/2)+Math.sin(t*2+n)*.3:w===3?t+n:0,w===2||w===3?fi:0,w===1?.8+noise(n+5)*.8:1,undefined,undefined,w===1?FISH[Math.floor(noise(n+6)*5)]:undefined)}
  if(!T.title){for(const o of G.things){if(o.gone||o.s>S+SEE||o.s<S-1.3)continue;const w=Math.floor(o.s/PLACE)%4,c=INK[w][o.id>.5?1:0],b=PALE[w],a=angleAt(o,G.t+(G.me.out?0:A));
      if(o.k==='wall'){for(const i of o.slots){put(wedge,o.s,a+i*SLOT,S,c);put(wedge2,o.s,a+i*SLOT,S,b)}}
      else if(o.k==='fan'){for(let i=0;i<3;i++){put(blade,o.s,a+i*TAU/3,S,c);put(blade2,o.s,a+i*TAU/3,S,b)}put(hub,o.s,a,S,b)}
      else if(o.k==='beam'){put(beam,o.s,a,S,c);put(beam2,o.s,a,S,b);put(hub,o.s-.35,a,S,b)}
      else if(o.k==='roller')put(roller,o.s,t*.6,S);
      else if(o.k==='duck')put(duckG,o.s,a+Math.sin(t*5+o.id*9)*.03,S);
      else if(o.k==='pad')put(pad,o.s,o.a,S)}
    for(const q of G.stars)if(q.s<S+95&&q.s>S-1.5){const[x,y,z,fi]=spot(q.a,R-q.y+Math.sin(t*3+q.s)*.05,q.s,S);starG.put(x,y,z,0,t*2+q.s*.2,fi,1)}
    for(const q of G.items)if(q.s>S-1.5){const[x,y,z,fi]=spot(q.a,R-q.y-.15,q.s,S);ITEM[q.k].put(x,y,z,0,Math.sin(t*2)*.6,fi,1.1);halo.put(x,y,z-.3,0,0,0,3,undefined,1,WARM)}}
  drawMe(G,k,dt,t);
  const c=T.camera,tall=view.a<.8;if(T.title){c.position.set(tall?.1:.5,-R+1.75,tall?4.3:3.6);c.lookAt(tall?.1:.15,-R+(tall?.75:.95),0)}
  else{const q=near(view.lift??0,k.y*.4,dt||1,9);view.lift=q;const D=(tall?5.6:5)+Math.min(1.1,G.v*.022);c.position.set(view.x*.25,-R+2.75+q,-S+D);c.lookAt(view.kx*90,-R+1.75+q*.7+view.ky*60,-S-9)}
  T.sun.position.set(-3,9,-S+6);T.sun.target.position.set(0,-R,-S-6)}

/* ---------- what the rules say happened ---------- */
// words that pop up ride along with the student: this place is read anew in every picture
const HERE={valueOf:()=>(view.z||0)-.5};
function happened(e,G){const x=view.x||0,y=view.y||-R+.3,z=-G.s,s=T.sound,m=G.me;switch(e.k){
  case'place':if(e.first){T.say(PLACES[0].n,PLACES[0].say,2);break}s('place');T.say(PLACES[e.i%4].n,e.heal?'A heart back':e.i<4?PLACES[e.i].say:'Even faster now!',1.8);T.burst(-2,-1,z-5,16,5);T.burst(2,-1,z-5,16,5);break;
  case'hop':s('hop');T.puff(x,y,z+.3,'#ffffff',7,2.2,.15);break;
  case'land':s('land',60);T.puff(x,y,z,'#ffffff',9,2.8,.18);for(let i=0;i<8;i++)T.drop(x+J(.8),y,z+.2,'#d6f4ff',3.4,.12,.6);break;
  case'over_':view.over=(view.over||0)+1;s('close',200);T.pop('Hop! +5',x+1.6,y+1.5,HERE,'#bff0ff');break;
  case'close':s('close',200);T.pop('Close! +5',x+(noise(G.s)<.5?-1.7:1.7),y+1.4,HERE,'#ffe27a');break;
  case'pad':s('pad');T.pop('Zoom! +15',x+1.7,y+1.4,HERE,'#ffb52e');for(let i=0;i<14;i++)T.drop(x+J(1),y,z,i%2?'#ffb52e':'#ffffff',4,.13,.6);break;
  case'star':s('star',35,e.n);{const[a,b]=spot(e.a,R-e.y,G.s,G.s);T.burst(a,b,z-.5,5,2.6,.08,['#ffd23a','#ffffff'])}break;
  case'crash':s('crash');T.shake(.4);view.hurt=0;for(let i=0;i<30;i++)T.drop(x+J(1),y+.4,z-.5,i%3?'#8fdcff':'#ffffff',5.4,.18,.9);T.puff(x,y+.5,z-.4,'#ffffff',14,3.6,.3);T.pop({duck:'Quack!',roller:'Boing!',wall:'Splash!',beam:'Bonk!',fan:'Bonk!'}[e.o.k],x+1.7,y+1.5,HERE,'#bff0ff');if(G.hearts>0)T.say(G.hearts===1?'Last heart':`${G.hearts} hearts left`,{duck:'Steer around the ducks',roller:'Hop over the low rollers',wall:'Aim for the open gap early',beam:'Watch which way it turns',fan:'Slip between the blades'}[e.o.k],1.2);break;
  case'saved':s('saved');T.pop('Bubble saved you!',x+1.7,y+1.5,HERE,'#8fe3ff');for(let i=0;i<18;i++)T.drop(x+J(1.6),y+.6+J(1.4),z,'#bff0ff',4,.13,.8);break;
  case'smash':s('smash');T.pop('+20',x+1.5,y+1.6,HERE,'#ffd23a');for(let i=0;i<16;i++)T.drop(x+J(2),y+1+J(1),z-1,i%3?'#'+INK[G.place%4][i%2].getHexString():'#ffffff',6,.2,.9);break;
  case'back':s('back');T.fade(.4);me.again();break;
  case'item':s(e.p==='turbo'?'whoosh':'power');T.say(POWERS[e.p].n,{magnet:'Stars fly to you',turbo:'Smash through everything!',bubble:'Takes one bump for you'}[e.p],1.3);T.burst(x,y+.6,z-1.4,12,3.4,.08);break;
  case'spent':s('spent');break}}
T.open([me]).then(()=>{Object.assign(T,{me,view,PLACES,draw,float})}).catch(failed);
