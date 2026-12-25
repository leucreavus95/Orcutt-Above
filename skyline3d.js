/* The look, the sound and the controls of Skyline Roll. What lies where and what counts is decided in skyline-rules.js; this draws it.
   What is s meters along the road lies at z = -s, and the whole road goes down by FALL for each meter. Everything is made in code. */
import {kit,failed,THREE,K,PI,TAU,V,clamp,mix,ease,J,near,noise,turnTo,LOOK,HOST,part,rod,ring,box,orb,bar,slab,flat,star,solid,shiny,soft,mesh,texture,repeat} from './arcade-kit.js?v=202612251537';
import {newGame,PLACES,PLACE,POWERS,RAD,topAt,crateX} from './skyline-rules.js?v=202612251537';
const col=c=>new THREE.Color(c),FALL=.27,LEAN=-Math.atan(FALL),SEE=125,LONG=Math.hypot(1,FALL),SIZE=1.24,Y=(s,y)=>y-s*FALL;

/* ---------- pictures for the bar on top ---------- */
const HEART='<path d="M40 70C14 50 6 38 6 25a17 17 0 0 1 34-5 17 17 0 0 1 34 5c0 13-8 25-34 45z" fill="#ff5d6c" stroke="#8c1c33" stroke-width="4"/>',STAR='<path d="M40 5l10 22 24 3-18 16 5 24-21-12-21 12 5-24L6 30l24-3z" fill="#ffd23a" stroke="#a86a00" stroke-width="4" stroke-linejoin="round"/>',
  ICON={slow:'<circle cx="40" cy="40" r="30" fill="#fff" stroke="#36a0e8" stroke-width="7"/><path d="M40 21v20l13 8" stroke="#1b2440" stroke-width="7" fill="none" stroke-linecap="round"/>',magnet:'<path d="M12 10v28a28 28 0 0 0 56 0V10H50v28a10 10 0 0 1-20 0V10z" fill="#ff4f5e"/><path d="M12 10h18v13H12zM50 10h18v13H50z" fill="#fff"/>',shell:'<g fill="none" stroke-width="7"><circle cx="40" cy="38" r="30" stroke="#ff5d6c"/><circle cx="40" cy="38" r="22" stroke="#ffd23a"/><circle cx="40" cy="38" r="14" stroke="#36c0ff"/></g>'},svg=(s,l='')=>`<svg viewBox="0 0 80 76" ${l?`role="img" aria-label="${l}"`:'aria-hidden="true"'}>${s}</svg>`;

let T,me,view={y:0,x:0,roll:0,side:0};
const T_=await kit({id:'skyline',name:'Skyline Roll',tag:'Run inside a giant ball and roll down a road in the sky. It gets faster and faster, so watch the edges!',over:'What a roll!',fov:62,after:1100,
  how:['<kbd>A</kbd><kbd>D</kbd>or arrows steer','Stay on the road and dodge the crates'],touch:['Hold the left or right side to steer','Stay on the road and dodge the crates'],
  newGame,snap:G=>({s:G.s,x:G.me.x,y:G.me.y,jump:G.hearts+(G.me.out>0?'o':'')}),
  input:(keys,fingers)=>{let x=(keys.has('KeyD')||keys.has('ArrowRight')?1:0)-(keys.has('KeyA')||keys.has('ArrowLeft')?1:0);for(const f of fingers.values())x=f.x<innerWidth/2?-1:1;if(x)view.steered=true;return{x}},
  tune:{bpm:132,fast:G=>128+Math.min(40,G.s/80),key:G=>[0,-4,3,5][G.place%4],bass:[0,0,null,0,3,null,0,null,5,5,null,5,7,null,5,3],high:[12,null,19,null,15,null,19,22,null,19,null,24,null,22,19,null]},
  sounds:({tone,hiss,notes})=>({star:n=>{const f=880*2**([0,2,4,7,9,12][n%6]/12);tone(f,f*1.01,.1,.08,'square');tone(f*2,f*2,.16,.05,'sine',.04)},jump:()=>{tone(260,820,.3,.15,'triangle');hiss(700,3200,.35,.13)},land:v=>{tone(170,70,.13,Math.min(.32,v*.03),'triangle');hiss(700,200,.12,.16,.8)},close:()=>hiss(2600,900,.16,.13,2),crash:()=>{hiss(1500,160,.4,.4,.7);tone(190,55,.28,.32,'triangle');[523,415,330].forEach((f,i)=>tone(f,f*.97,.15,.08,'square',.14+i*.1))},fall:()=>tone(900,180,.85,.16,'triangle'),saved:()=>{notes([1568,1319,1047],.14,.12,.05);hiss(5200,2200,.3,.18)},spent:()=>tone(520,260,.2,.1,'triangle'),place:()=>notes([523,659,784,1047,1319],.24,.12,.08),back:()=>tone(330,620,.14,.08,'triangle')}),
  hint:(G,t)=>view.steered||G.s>200||G.me.out?'':t?'Hold the left or right side to steer':'Steer with <kbd>A</kbd> and <kbd>D</kbd>',
  info:G=>{T.$('end').querySelector('h2').textContent=G.s<250?'A bumpy start!':G.s<1600?'Nice roll!':'What a roll!';return`${Math.floor(Math.max(0,G.s)).toLocaleString('en-US')} meters, ${G.got} star${G.got===1?'':'s'}, reached ${PLACES[Math.min(3,G.place)].n}`},
  hud(G,dt,set){const l=Object.keys(POWERS).filter(k=>G.power[k]>0),n=k=>POWERS[k].secs?Math.ceil(G.power[k]):'';set('more',[G.hearts,G.got,l.map(k=>k+n(k)).join()].join('|'),()=>T.$('more').innerHTML=`<div role="img" aria-label="${G.hearts} hearts">${innerWidth<620?svg(HEART)+G.hearts:svg(HEART).repeat(Math.max(0,G.hearts))}</div><div role="img" aria-label="${G.got} stars">${svg(STAR)}${G.got}</div>${l.map((k,i)=>`<div class="pw" style="--i:${i}" role="img" aria-label="${POWERS[k].n}">${svg(ICON[k])}${n(k)}</div>`).join('')}`);set('place',G.place%4,v=>T.$('where').textContent=PLACES[v].n)},
  resize(a){const c=view.camera||T.camera;view.a=a;c.fov=a<.8?78:a<1.2?70:60;c.near=.3;c.far=330},
  wipe(){Object.assign(view,{fresh:true,steered:false,roll:0,side:0,hurt:0,tilt:0});if(me)me.again()},draw,happened});
T=T_;view.camera=T.camera;const {many,halo}=T;

/* ---------- the road ---------- */
const LOOKS=[{top:'#fff1dd',top2:'#ffdcb8',side:'#e0785c',edge:'#ff7a4a',crate:'#ff5d6c',rim:'#ffd23a'},{top:'#2c3278',top2:'#363e92',side:'#1a1d4e',edge:'#36f0ff',crate:'#ff4fc3',rim:'#ffffff'},{top:'#ffffff',top2:'#dcf3ea',side:'#58b8a0',edge:'#2fb48c',crate:'#8a5cf0',rim:'#ffe27a'},{top:'#5a3fae',top2:'#6b4cc6',side:'#33226e',edge:'#ffc62e',crate:'#36c9ff',rim:'#ffffff'}].map(l=>Object.fromEntries(Object.entries(l).map(([k,v])=>[k,col(v)]))),lookAt=s=>LOOKS[Math.floor(Math.max(0,s)/PLACE)%4];
const deck=many([box('#ffffff',0,-.32,0,1,.64,1)],soft,16,true,true),band=many([box('#ffffff',0,.012,0,1,.02,1)],soft,90,false,true),edge=many([box('#ffffff',0,0,0,1,1,1)],new THREE.MeshBasicMaterial({vertexColors:true}),34),under=many([part(new THREE.CylinderGeometry(.5,.06,1,4),'#ffffff',[0,-.5,0],[0,PI/4,0])],soft,16),
  ramp=many([part(new THREE.ExtrudeGeometry(new THREE.Shape([[0,0],[3.4,.95],[3.4,0]].map(p=>new THREE.Vector2(...p))),{depth:1,bevelEnabled:false}),'#ffb52e',[-.5,0,3.4],[0,PI/2,0])],soft,8,true),arrow=many([part(flat([[-.8,0],[0,.75],[.8,0],[.8,.42],[0,1.17],[-.8,.42]],.03,.01),'#ffffff',[0,0,0],[-PI/2,0,0])],new THREE.MeshBasicMaterial({vertexColors:true}),30);
const crate=many([part(slab(1,1,1,.08,.05),'#ffffff')],shiny,46,true),rims=many([-1,1].flatMap(a=>[-1,1].flatMap(b=>[box('#ffffff',a*.46,b*.46,0,.1,.1,1.04),box('#ffffff',a*.46,0,b*.46,.1,1.04,.1),box('#ffffff',0,a*.46,b*.46,1.04,.1,.1)])),shiny,46),face=many([orb('#ffffff',-.19,.08,.51,.11,.14,.04),orb('#ffffff',.19,.08,.51,.11,.14,.04),orb('#1b2440',-.19,.06,.55,.055,.075,.03),orb('#1b2440',.19,.06,.55,.055,.075,.03),bar('#1b2440',[-.32,.3,.52],[-.1,.23,.52],.028),bar('#1b2440',[.32,.3,.52],[.1,.23,.52],.028)],soft,30);
/* ---------- stars and helpers ---------- */
const gem=many([part(star(.42,.5,.17),'#ffc62e')],new THREE.MeshStandardMaterial({vertexColors:true,roughness:.3,emissive:'#ff9a00',emissiveIntensity:.45}),70),
  GIFT={slow:many([part(rod(.44,.44,.18,28),'#36a0e8',[0,0,0],[PI/2,0,0]),part(rod(.36,.36,.2,28),'#ffffff',[0,0,0],[PI/2,0,0]),bar('#1b2440',[0,0,.12],[0,.25,.12],.035),bar('#1b2440',[0,0,.12],[.16,-.1,.12],.035)],shiny,3,true),magnet:many([part(ring(.3,.13,20,PI),'#ff4f5e',[0,-.05,0],[0,0,PI]),...[-1,1].flatMap(s=>[part(rod(.13,.13,.24,12),'#ff4f5e',[s*.3,.06,0]),part(rod(.132,.132,.16,12),'#ffffff',[s*.3,.26,0])])],shiny,3,true),shell:many([[.46,'#ff5d6c',0],[.44,'#ffd23a',PI/3],[.42,'#36c0ff',PI*2/3]].map(([r,c,a])=>part(ring(r,.07,30),c,[0,0,0],[0,a,0])),shiny,3,true)};
/* ---------- the ball ---------- */
const ballG=new THREE.Group(),R0=RAD+.04,skin=new THREE.Mesh(new THREE.SphereGeometry(R0,36,24),new THREE.MeshStandardMaterial({color:'#d8f4ff',transparent:true,opacity:.17,roughness:.06,metalness:.1,depthWrite:false}));
const rings=mesh([part(new THREE.TorusGeometry(R0,.026,8,44),'#ffffff'),part(new THREE.TorusGeometry(R0,.026,8,44),'#ffffff',[0,0,0],[PI/2,0,0]),...[-1,1].map(s=>part(new THREE.TorusGeometry(R0*.8,.034,8,40),'#ff8a3a',[s*R0*.6,0,0],[0,PI/2,0]))],shiny,false);ballG.add(skin,rings);T.scene.add(ballG);
const rainbow=mesh([['#ff5d6c',0],['#ffd23a',PI/3],['#36c0ff',PI*2/3]].map(([c,a])=>part(new THREE.TorusGeometry(R0+.13,.045,8,48),c,[0,0,0],[0,a,0])),shiny,false);T.scene.add(rainbow);

/* ---------- the city far below, clouds, stars ---------- */
const tower=(w,h,wall,l)=>{const t=texture(256,512,(x,W,H)=>{x.fillStyle=wall;x.fillRect(0,0,W,H);for(let i=0;i<8;i++)for(let j=0;j<18;j++){x.fillStyle=l[Math.floor(noise(i*7+j*13+w)*l.length)];x.fillRect(i*32+7,j*28+8,18,16)}}),m=new THREE.MeshLambertMaterial({map:t,emissive:'#ffffff',emissiveMap:t,emissiveIntensity:.35});return{q:many(new THREE.BoxGeometry(w,h,w).translate(0,-h/2,0),m,60),m,w}};
const CITY=[tower(8,90,'#8a6a9c',['#ffe9a0','#ffd27a','#6d5486','#7c6192']),tower(11,90,'#5a6fae',['#cfe8ff','#ffe9a0','#4a5c96','#41528a']),tower(6.5,90,'#c07a86',['#fff0c0','#a5626f','#ffd9a0','#a5626f'])],roof=many([box('#ffffff',0,.3,0,1,.6,1),box('#ffffff',.2,1.2,.15,.3,1.8,.3)],soft,150);
const cloud=many([orb('#ffffff',0,0,0,3.2,1.5,2),orb('#ffffff',2.6,-.3,.2,2.2,1.1,1.6),orb('#ffffff',-2.7,-.4,0,2.1,1,1.5)],new THREE.MeshBasicMaterial({vertexColors:true}),70),spark=many(new THREE.SphereGeometry(1,6,5),new THREE.MeshBasicMaterial({fog:false,toneMapped:false}),120),
  planet=many([orb('#ffb35c',0,0,0,3,3,3),part(ring(4.7,.42,48),'#ffe9b8',[0,0,0],[1.25,.25,0],[1,1,.3])],new THREE.MeshLambertMaterial({vertexColors:true,fog:false}),12),sunball=new THREE.Mesh(new THREE.CircleGeometry(17,48),new THREE.MeshBasicMaterial({color:'#fff0b0',fog:false,toneMapped:false,transparent:true}));T.scene.add(sunball);
const MOOD=[{sky:'#ff9f7c',fog:'#ffb48c',sunc:'#ffe2c0',sun:2,hemi:2,low:'#e8a0a8'},{sky:'#141848',fog:'#262c74',sunc:'#c8d4ff',sun:1.5,hemi:1.8,low:'#6a5ad0'},{sky:'#7cc8f8',fog:'#b4e2fc',sunc:'#fff6e0',sun:2.1,hemi:2.1,low:'#bfe4f4'},{sky:'#1c0f48',fog:'#3a1f78',sunc:'#ffe0f4',sun:1.7,hemi:1.9,low:'#a070e0'}].map(m=>({...m,sky:col(m.sky),fog:col(m.fog),sunc:col(m.sunc),low:col(m.low)})),now={sky:col('#ff9f7c'),fog:col('#ffb48c'),sunc:col('#ffe2c0'),low:col('#e8a0a8'),sun:2,hemi:2};

/* ---------- the student, running inside the ball ---------- */
me=await T.student(HOST&&HOST.look||LOOK,SIZE);Object.assign(me,{up:0,oops:0,yaw:PI});me.at.rotation.order='YXZ';const Q=new THREE.Quaternion(),AX=V(),FEET=.62;
function drawMe(G,k,dt,t){const m=G.me,P=me.P,rate=r=>dt?1-Math.exp(-dt*r):1,out=m.out>0,q=G.at(k.s),v=T.title||out?0:G.v*(G.power.slow>0?.62:1);let x=k.x,y=k.y,lift=0;
  // the last meters of a platform with a ramp go up
  if(q&&q.jump&&!out&&!m.air){lift=clamp((k.s-(q.e-3.4))/3.4)*.95}if(m.air&&!out)view.ramp=near(view.ramp||0,0,dt||1,6);else view.ramp=lift;y+=view.ramp;
  me.up+=((m.air&&!out?1:0)-me.up)*rate(14);me.oops+=((out?1:0)-me.oops)*rate(18);if(T.title)T.POSE.cheer(P,t*.8);else me.run(dt,t,clamp(v/9,1,2.7),{});if(me.up>.02){T.POSE.fly(me.A,t);K.blend(P,me.A,me.up)}if(me.oops>.02){T.POSE.flail(me.A,t);K.blend(P,me.A,me.oops)}
  view.hurt=out?(view.hurt||0)+dt:0;let back=0,spin=0;if(out&&m.why==='crate'){const f=clamp(view.hurt/.95);y+=Math.sin(f*PI)*1.5;back=Math.sin(f*PI*.5)*2.5;spin=ease(f)*TAU}
  const X=x,Yw=Y(k.s,y),Z=-k.s+back;Object.assign(view,{px:X,py:Yw,pz:Z});const sq=m.squash>0?Math.sin(clamp(m.squash/.18)*PI)*.13:0;
  view.lean=near(view.lean||0,out||T.title?0:clamp(m.vx/10,-1,1),dt||1,10);me.yaw+=turnTo((T.title?.3:PI-view.lean*.6)-me.yaw)*rate(14);
  const blink=!(m.safe>0&&!out&&!T.title&&G.phase==='play'&&Math.sin(t*26)<-.35);me.at.visible=blink;me.at.position.set(X,Yw-FEET*(1-sq*.4),Z);me.at.rotation.set(0,me.yaw,view.lean*.16);me.tip.rotation.set(spin?-spin:0,0,0);me.at.scale.setScalar(1);me.pose(dt,m.air||out?2:1,16);me.at.updateMatrixWorld(true);
  // the ball turns the way it rolls
  if(dt&&!T.title){const dx=out?0:m.vx*dt,dz=(out?G.v*.35:v)*dt,l=Math.hypot(dx,dz);if(l>1e-5)ballG.quaternion.premultiply(Q.setFromAxisAngle(AX.set(-dz/l,0,-dx/l),l/RAD))}
  ballG.position.set(X,Yw,Z);ballG.scale.set(1+sq,1-sq,1+sq);rings.visible=blink;rainbow.visible=!!G.power.shell&&!out&&!T.title;if(rainbow.visible){rainbow.position.set(X,Yw,Z);rainbow.rotation.set(t*.9,t*1.7,0)}
  if(G.power.magnet>0&&!out)halo.put(X,Yw,Z,0,0,0,3.4+Math.sin(t*9)*.4,undefined,1,RED);if(G.power.slow>0&&!out)halo.put(X,Yw,Z,0,0,0,3.6,undefined,1,BLUE);
  if(!T.title&&q&&!out&&Math.abs(x-q.x)<q.w/2)T.shade.put(X,Y(k.s,topAt(q,x))+.05+view.ramp*(m.air?0:1),-k.s,LEAN,0,Math.atan(q.lean),.75-Math.min(.35,Math.max(0,m.y-topAt(q,x)-RAD)*.1));
  if(dt&&!m.air&&!out&&!T.title&&Math.random()<dt*(10+Math.abs(view.lean)*30))T.puff(X-view.lean*.4+J(.4),Yw-RAD+.05,Z+.6,'#ffffff',1,1.2,.1)}
const RED=col('#ff5d6c'),BLUE=col('#5ac8ff'),WARM=col('#ffc62e'),WHITE=col('#ffffff'),FLASH=col('#fff6c0'),RAINBOW=['#ff5d6c','#ff9f3a','#ffd23a','#58d86a','#36c0ff','#a878f0'].map(col),dim=col('#fff');

/* ---------- drawing one moment ---------- */
function draw(G,k,dt,t){const S=T.title?0:k.s,A=k.ahead||0,f=dt&&!view.fresh?1-Math.exp(-dt*1.5):1,p=T.title?0:G.place%4,M=MOOD[p],gt=G.t+(G.me.out>0?0:A),tall=view.a<.8,c=T.camera;
  for(const q of['sky','fog','sunc','low'])now[q].lerp(M[q],f);now.sun=mix(now.sun,M.sun,f);now.hemi=mix(now.hemi,M.hemi,f);T.scene.background.copy(now.sky);T.scene.fog.color.copy(now.fog);T.scene.fog.near=60;T.scene.fog.far=SEE+45;T.hemi.intensity=now.hemi;T.hemi.groundColor.copy(now.low);T.sun.intensity=now.sun;T.sun.color.copy(now.sunc);
  drawMe(G,k,dt,t);
  // the platforms
  for(const q of G.road){if(q.s>S+SEE)break;const L=lookAt(q.s+1),mid=(q.s+q.e)/2,len=q.e-q.s,r=Math.atan(q.lean),z=-mid,y=Y(mid,q.h),far=Math.floor(Math.max(0,q.s+1)/PLACE)%4===3;deck.put(q.x,y-.02,z,LEAN,0,r,q.w,1,len*LONG,L.side);
    const n=Math.max(2,Math.round(len/4)),st=len/n;for(let i=0;i<n;i++){const s=q.s+(i+.5)*st;if(s<S-12||s>S+SEE)continue;band.put(q.x,Y(s,q.h),-s,LEAN,0,r,q.w,1,st*LONG,far?dim.copy(L.top).lerp(RAINBOW[(i+q.n*2)%6],.42):i&1?L.top:L.top2)}
    for(const a of[-1,1]){const w=q.w/2-.1;edge.put(q.x+a*w*Math.cos(r),y+a*w*Math.sin(r)+.05,z,LEAN,0,r,.2,.16,len*LONG,L.edge)}
    under.put(q.x,y-.62,z,LEAN,0,0,Math.min(q.w,6),3.4,len*.5,L.side);
    if(q.jump){const s=q.e-3.4,u=clamp((q.e+1.8-S)/1.6);if(u<=0)continue;/* it sinks once you are over it, so it never covers the view */ramp.put(q.x,Y(s,q.h)+.01,-s,LEAN,0,r,q.w-.5,u,LONG);for(let i=0;i<2;i++)arrow.put(q.x+(i-.5)*Math.min(2.4,q.w*.4),Y(s+1,q.h)+.36*u,-s-.6,LEAN+.27,0,r,.85,1,.85,Math.sin(t*9-i)>0?WHITE:FLASH)}
    else if(q.lean)for(let i=0;i<3;i++){const s=q.s+len*(.12+i*.16);arrow.put(q.x,Y(s,q.h)+.04,-s,LEAN,q.lean>0?PI/2:-PI/2,0,.8,1,.8,L.edge)}}
  for(const o of G.crates){const d=o.s-S;if(d>SEE||d<-3.4||o.gone)continue;const L=lookAt(o.s),u=o.size*clamp((d+3.4)/1.4),q=G.at(o.s),x=crateX(o,gt),y=Y(o.s,(q?topAt(q,x):o.h)+u/2),r=q?Math.atan(q.lean):0;crate.put(x,y,-o.s,LEAN,0,r,u,undefined,undefined,L.crate);rims.put(x,y,-o.s,LEAN,0,r,u,undefined,undefined,L.rim);if(d<60)face.put(x,y,-o.s,LEAN,0,r,u);}
  for(const q of G.stars)if(q.s<S+95&&q.s>S-2)gem.put(q.x,Y(q.s,q.y)+Math.sin(t*3+q.s)*.06,-q.s,0,t*2.4+q.s*.2,0,1);
  for(const q of G.items)if(q.s>S-2&&q.s<S+SEE){const y=Y(q.s,q.y)+Math.sin(t*3)*.1+.1;GIFT[q.k].put(q.x,y,-q.s,0,Math.sin(t*2)*.6,0,1.15);halo.put(q.x,y,-q.s-.3,0,0,0,3.2,undefined,1,WARM)}
  // the camera behind the ball; it looks down the road and does not follow a fall
  const road=G.road.find(q=>q.e>S)||G.road[0],base=road.h+RAD,ty=Math.max(base-.5,Math.min(k.y,base+3.5)),fr=view.fresh;view.y=fr?ty:near(view.y,ty,dt,6);view.x=fr?k.x:near(view.x,k.x,dt,9);view.fresh=false;const H=T.title?RAD:view.y;
  if(T.title){c.position.set(tall?.2:.6,Y(-3.6,H)+.1+(tall?.5:0),tall?5.4:3.9);c.lookAt(tall?0:.1,Y(0,H)+(tall?.15:.12),0)}else{const D=tall?8.4:6.6,U=tall?4.4:3.1;c.position.set(view.x*.93,Y(S-D,H)+U-.6,-S+D);c.lookAt(view.x,Y(S+9,H)+(tall?.4:.9),-S-9)}
  // everything around
  const ch=c.position.y,sunset=T.title||S<PLACE*.98;sunball.visible=sunset||S>PLACE*4&&p===0;if(sunball.visible){sunball.position.set(c.position.x-34,ch-26,-S-250);sunball.material.opacity=clamp((PLACE-S%(PLACE*4))/80)}
  for(let i=Math.floor((S-10)/13);i*13<S+175;i++)for(const a of[-1,1])for(let j=0;j<2;j++){const n=i*4.1+a*2.3+j*9.7,s=i*13+noise(n)*6,w=Math.floor(Math.max(0,s)/PLACE)%4,x=a*(20+j*21+noise(n+1)*12);if(w<2){const B=CITY[Math.floor(noise(n+2)*3)],y=Y(s,road.h)-7-noise(n+3)*22+j*9;B.q.put(x,y,-s,0,0,0,1);roof.put(x,y,-s,0,0,0,B.w+.5,1,B.w+.5,ROOF[Math.floor(noise(n+4)*4)])}
      else if(w===2){if(noise(n+5)<.8)cloud.put(x*.8+Math.sin(t*.2+n)*2,Y(s,road.h)-5-noise(n+3)*13+j*7,-s,0,noise(n)*2,0,1.1+noise(n+6)*1.5)}else if(!j&&i%4===0&&a>0===(i%8===0))planet.put(x*1.7,Y(s,road.h)-2+noise(n+3)*9,-s,.2,noise(n)*3,.2,1.3+noise(n+6),undefined,undefined,TINT[Math.floor(noise(n+7)*4)])}
  for(const B of CITY)B.m.emissiveIntensity=near(B.m.emissiveIntensity,p===1&&!T.title?.95:.35,dt||1,2);
  if(p&1&&!T.title)for(let i=0;i<110;i++){const a=(noise(i*3)-.5)*2.6;spark.put(c.position.x+Math.sin(a)*240,ch-60+noise(i*7)*190,-S-Math.cos(a)*240,0,0,0,(.35+noise(i+5)*.6)*(1+.35*Math.sin(t*3+i)))}
  T.sun.position.set(view.px-7,Y(S,H)+17,-S+9);T.sun.target.position.set(view.px,Y(S,H),-S-5)}
const ROOF=['#ffb09a','#8fa8e8','#ffd9a0','#c89ae0'].map(col),TINT=['#ffffff','#ff9fc8','#9fdcff','#b8f0b0'].map(col);

/* ---------- what the rules say happened ---------- */
// words that pop up ride along with the student: these places are read anew in every picture
const BY={valueOf:()=>(view.py||0)+1.3},HERE={valueOf:()=>view.pz||0},at=(a=1.8)=>({valueOf:()=>(view.px||0)+a});
function happened(e,G){const m=G.me,s=T.sound,x=m.x,y=Y(G.s,m.y),z=-G.s;switch(e.k){
  case'place':if(e.first){T.say(PLACES[0].n,PLACES[0].say,1.8);break}s('place');T.say(PLACES[e.i%4].n,e.heal?'A heart back':e.i<4?PLACES[e.i].say:'Once more, even faster!',1.7);T.burst(x-3,y+1,z-7,16,5);T.burst(x+3,y+1,z-7,16,5);break;
  case'jump':s('jump');T.pop('Big jump! +10',at(),BY,HERE,'#ffd23a');T.puff(x,y-.5,z,'#ffffff',8,2.6,.18);break;
  case'land':s('land',80,e.v);T.puff(x,y-RAD,z,'#ffffff',Math.min(10,3+e.v),2.6,.17);break;
  case'close':s('close',200);T.pop('Close! +5',at(e.x>x?-1.9:1.9),BY,HERE,'#ffe27a');break;
  case'star':s('star',35,e.n);T.burst(e.x,Y(G.s,e.y),z-.6,5,2.6,.09,['#ffd23a','#ffffff']);break;
  case'item':s('power');T.say(POWERS[e.p].n,{slow:'Everything gets slower',magnet:'Stars fly to you',shell:'Saves you once'}[e.p],1.2);T.burst(x,y+.4,z-1,12,3.4,.09);break;
  case'saved':s('saved');T.pop('Rainbow saved you!',at(),BY,HERE,'#8fe3ff');for(let i=0;i<22;i++)T.drop(x+J(1.6),y+J(1.4),z,'#'+RAINBOW[i%6].getHexString(),4.4,.14,.8);break;
  case'crash':view.hurt=0;if(e.why==='crate'){s('crash');T.shake(.4);for(let i=0;i<20;i++)T.drop(x+J(1.4),y+.2,z-1,i%2?'#'+lookAt(G.s).crate.getHexString():'#ffffff',5.4,.17,.8);T.pop('Bonk!',at(),BY,HERE,'#bff0ff')}else s('fall');if(G.hearts>0)T.say(G.hearts===1?'Last heart':`${G.hearts} hearts left`,e.why==='fall'?'Stay between the bright edges':e.o.go?'This crate slides, watch its way':'Look for the open side early',1.2);break;
  case'spent':s('spent');break;case'back':s('back');T.fade(.4);view.fresh=true;me.again();break}}
T.open([me]).then(()=>{Object.assign(T,{me,view,PLACES,draw})}).catch(failed);
