/* The look, the sound and the controls of Spiral Stairs. What is where and what counts is decided in spiral-rules.js; this draws it.
   The tower stands on the y axis and turns; the student is always in front, at z = SPOT. Everything is made in code. */
import {kit,failed,THREE,K,PI,TAU,V,clamp,mix,ease,J,near,noise,turnTo,LOOK,HOST,part,ball,rod,ring,box,orb,bar,slab,star,shift,solid,shiny,soft,mesh,texture,FONT} from './arcade-kit.js?v=202612251118';
import {newGame,GAP,N,SLICE,HOP,TOWERS,POWERS,floorsOf} from './spiral-rules.js?v=202612251118';
const IN=1.72,OUT=4.1,SPOT=3.05,THICK=.36,col=c=>new THREE.Color(c);

/* ---------- pictures for the bar on top and the cards ---------- */
const HEART='<path d="M40 70C14 50 6 38 6 25a17 17 0 0 1 34-5 17 17 0 0 1 34 5c0 13-8 25-34 45z" fill="#ff5d6c" stroke="#8c1c33" stroke-width="4"/>',STAR='<path d="M40 6l10 22 24 3-18 16 5 24-21-12-21 12 5-24L6 31l24-3z" fill="#ffc62e" stroke="#a8700a" stroke-width="4"/>',
  ICON={bubble:'<circle cx="40" cy="38" r="29" fill="#8fe3ff" opacity=".6" stroke="#fff" stroke-width="5"/><path d="M24 29c3-7 8-10 14-11" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round"/>',comet:'<path d="M44 74C20 74 14 52 26 34c2 8 6 10 10 11C32 26 40 14 54 6c-3 14 14 24 14 44 0 14-10 24-24 24z" fill="#ff8a1f"/><path d="M44 72c-10 0-14-9-8-18 3 5 7 5 9 4 0-8 3-12 7-15 0 8 7 11 7 18s-6 11-15 11z" fill="#ffe04a"/>',magnet:'<path d="M14 8h16v30a10 10 0 0 0 20 0V8h16v30a26 26 0 0 1-52 0z" fill="#e8392f"/><path d="M14 8h16v13H14zM50 8h16v13H50z" fill="#f1f4fa"/>',heart:HEART,brush:'<path d="M50 6l18 14-26 30-14-11z" fill="#d8a565"/><path d="M28 39l14 11c-2 14-14 22-32 21 7-6 4-24 18-32z" fill="#3f86e0"/><path d="M26 41l14 11 4-5-14-11z" fill="#c9d0dd"/>'},svg=(s,l='')=>`<svg viewBox="0 0 80 76" ${l?`role="img" aria-label="${l}"`:'aria-hidden="true"'}>${s}</svg>`;

let T,me,view={};
const T_=await kit({id:'spiral',name:'Spiral Stairs',tag:'Bounce down the clock tower. Turn it, drop through the gaps and stay off the wet pink paint!',over:'What a drop!',fov:30,after:1100,
  how:['<kbd>A</kbd><kbd>D</kbd>or arrows go around the tower','Or hold the mouse button and drag','Three floors in one fall smash the next one'],touch:['Drag left and right to turn the tower','Three floors in one fall smash the next one'],
  newGame,snap:G=>({y:G.me.y,turn:G.turn,jump:G.level}),
  input:(keys,fingers)=>{const x=(keys.has('KeyD')||keys.has('ArrowRight')?1:0)-(keys.has('KeyA')||keys.has('ArrowLeft')?1:0);for(const f of fingers.values()){view.pull=(view.pull||0)+(f.x-(f.px??f.x0))*view.H/innerHeight/2.5;f.px=f.x}
    if(!fingers.size)view.pull*=.7;const drag=clamp(view.pull||0,-.14,.14);view.pull=(view.pull||0)-drag;if(x||Math.abs(drag)>.02)view.turned=true;return{x,drag}},
  tune:{bpm:122,fast:G=>120+Math.min(36,G.level*3.4),key:G=>[0,3,-4,5][G.level%4],bass:[0,null,7,null,3,null,7,null,-2,null,5,null,3,null,2,null],high:[15,null,12,19,null,15,null,12,14,null,17,null,10,14,null,17]},
  sounds:({tone,hiss,notes})=>({hop:()=>{tone(250,430,.11,.13,'triangle');hiss(700,300,.05,.08)},pass:n=>{const f=392*2**([0,2,4,7,9,12,14][Math.min(6,n-1)]/12);tone(f,f*1.02,.14,.13,'triangle');tone(f*2,f*2,.1,.05,'square',.03);hiss(1400,500,.12,.12)},hot:()=>{hiss(500,2600,.4,.2,.8);tone(300,900,.3,.1,'sawtooth')},smash:()=>{hiss(1100,160,.36,.42);tone(170,50,.3,.42,'triangle');tone(620,200,.12,.12,'square')},star:n=>{const f=880*2**([0,2,4,7,9,12][n%6]/12);tone(f,f*1.01,.1,.08,'square');tone(f*1.5,f*1.5,.12,.05,'triangle',.04)},
    splash:()=>{hiss(900,240,.35,.35,1.2);tone(240,70,.26,.28,'sine');tone(500,180,.12,.1,'square',.05)},saved:()=>{tone(500,1500,.12,.16,'sine');hiss(2600,900,.18,.16)},tower:()=>{for(let i=0;i<2;i++){tone(523,521,.9,.14,'sine',i*.5);tone(1310,1306,.5,.05,'sine',i*.5)}notes([659,784,1047],.2,.09,.1)},picked:()=>notes([523,784,1047],.16,.12,.07)}),
  hint:(G,t)=>!view.turned&&G.f<3?t?'You bounce by yourself. Drag left or right to turn the tower':'You bounce by yourself. Hold <kbd>A</kbd> or <kbd>D</kbd> to go around':G.f<3&&!G.level?'Drop through the gap':'',
  info:G=>{T.$('end').querySelector('h2').textContent=G.deepest<8?'Slippery start!':G.deepest<60?'Nice falling!':'What a drop!';return`${G.deepest} floors down, ${G.smashed} smashed, ${G.got} star${G.got===1?'':'s'}, ${G.level} tower${G.level===1?'':'s'} finished`},
  hud(G,dt,set){const l=Object.keys(POWERS).filter(k=>G.has[k]);set('more',[G.hearts,G.got,l.join()].join('|'),()=>T.$('more').innerHTML=`<div role="img" aria-label="${G.hearts} hearts">${G.hearts>5?svg(HEART)+G.hearts:svg(HEART).repeat(Math.max(0,G.hearts))}</div><div role="img" aria-label="${G.got} stars">${svg(STAR)}${G.got}</div>${l.map((k,i)=>`<div class="pw" style="--i:${i}" role="img" aria-label="${POWERS[k].n}">${svg(ICON[k])}</div>`).join('')}`);const n=Math.max(0,G.last-G.f);set('left',n,v=>T.$('where').textContent=v?`${v} to go`:'Landing!')},
  resize(a,w,h,title){const c=T_cam(),tan=Math.tan(c.fov*PI/360);view.a=a;view.H=title?(a<1?15:9.5):Math.max(11.3,8.1/a);view.d=view.H/2/tan;c.near=Math.max(1,view.d-16);c.far=view.d+80},
  wipe(){view.cy=null;view.turned=false;view.pull=0;view.sky=null;if(me)me.again()},draw,happened,warm:()=>{bub.visible=true}});
function T_cam(){return view.cam||(view.cam=(T||{}).camera||new THREE.PerspectiveCamera(30))}
T=T_;view.cam=T.camera;T.scene.fog=null;
const {many,halo}=T;

/* ---------- four towers, each with its own colors and sky ---------- */
const LOOKS=[{a:['#58b8f0','#ffd45a'],rim:'#ffffff',wall:'#fff1d6',up:'#2f7fd8',low:'#a5defa',sun:'#fff3d8',s:2.3,h:2},{a:['#7fd8a0','#fff4dc'],rim:'#ffffff',wall:'#ffd9e6',up:'#6f7fe0',low:'#ffc9de',sun:'#ffeef0',s:2.2,h:2},{a:['#ffc257','#8a6be0'],rim:'#fff0d0',wall:'#ffd0a0',up:'#6a3fa8',low:'#ff9d6a',sun:'#ffd29a',s:2.4,h:1.75},{a:['#8fa8ff','#5fe0d0'],rim:'#ffffff',wall:'#8f8fd0',up:'#141a4a',low:'#4a4aa0',sun:'#d5dcff',s:2.1,h:1.6}].map(q=>({...q,a:q.a.map(col),wall:col(q.wall),up:col(q.up),low:col(q.low),sun:col(q.sun)})),of=l=>LOOKS[l%4];
// one slice of a floor, in front of the tower, its top at y = 0
function wedge(r0,r1,h,b,gap=.012){const s=new THREE.Shape(),half=SLICE/2-gap,m=7;for(let i=0;i<=m;i++){const a=-half+i/m*half*2;s[i?'lineTo':'moveTo'](Math.sin(a)*r1,-Math.cos(a)*r1)}for(let i=m;i>=0;i--){const a=-half+i/m*half*2;s.lineTo(Math.sin(a)*r0,-Math.cos(a)*r0)}
  const g=new THREE.ExtrudeGeometry(s,{depth:h-b*2,bevelThickness:b,bevelSize:b*.6,bevelSegments:2,curveSegments:1});g.rotateX(-PI/2);g.translate(0,-h+b,0);return g}
const put=(ps,a,r,y=0)=>ps.map(g=>g.rotateY(a)),DRY=many([part(wedge(IN,OUT-.2,THICK,.05),'#ffffff'),part(wedge(OUT-.24,OUT,THICK+.05,.05),'#e4e6f2',[0,.02,0]),...[-1,1].map(s=>part(slab(.05,.012,1.7,.004,.002),'#dfe3ee',[Math.sin(s*SLICE*.36)*2.9,.002,Math.cos(s*SLICE*.36)*2.9],[0,s*SLICE*.36,0]))],solid,330,true),
  drip=(a,l,w)=>[part(rod(w,w,l,10),'#f01f8f',[Math.sin(a)*(OUT+.02),-l/2,Math.cos(a)*(OUT+.02)]),orb('#f01f8f',Math.sin(a)*(OUT+.02),-l,Math.cos(a)*(OUT+.02),w*1.25,w*1.5,w*1.25)],
  WET=many([part(wedge(IN,OUT,THICK,.05),'#8a1a66'),part(wedge(IN,OUT+.05,.16,.06,-.01),'#ff3aa6',[0,.05,0]),...drip(-.19,.42,.085),...drip(-.06,.62,.1),...drip(.08,.34,.08),...drip(.2,.54,.09),...[[-.12,2.5,.2],[.1,3.2,.26],[-.1,3.65,.15],[.13,2.2,.13]].map(([a,r,s])=>part(ball,'#ff8fce',[Math.sin(a)*r,.05,Math.cos(a)*r],[0,a,0],[s,.05,s*.8]))],shiny,130,true),
  signs=many([box('#ffd23a',0,.36,-.02,.62,.4,.04),...[-.22,.22].map(x=>bar('#8d5531',[x,.2,-.04],[x*1.2,0,-.06],.025)),bar('#8d5531',[0,.4,-.05],[0,0,-.3],.025)].map(g=>g.translate(0,.05,2.3)),solid,130,true),signT=many(new THREE.PlaneGeometry(.58,.36).translate(0,.41,2.305),new THREE.MeshLambertMaterial({map:texture(256,160,(x,w,h)=>{x.fillStyle='#ffd23a';x.fillRect(0,0,w,h);x.strokeStyle='#27304a';x.lineWidth=9;x.strokeRect(9,9,w-18,h-18);x.fillStyle='#27304a';x.font='62px '+FONT;x.textAlign='center';x.textBaseline='middle';x.fillText('WET',w/2,52);x.fillText('PAINT',w/2,112)})}),130),
  PAD=many([part(wedge(IN,OUT+.3,THICK+.3,.07),'#3fae5a'),part(wedge(IN+.35,OUT-.35,.1,.03,.0),'#ffffff',[0,.02,0]),part(star(.42,.5,.05),'#ffc62e',[0,.03,3.05],[-PI/2,0,0])],solid,40,true),
  spot=many(new THREE.CircleGeometry(1,18).rotateX(-PI/2),new THREE.MeshBasicMaterial({color:'#1c2050',transparent:true,opacity:.16,depthWrite:false}),60);
/* ---------- the middle of the tower ---------- */
const bricks=texture(1024,512,(x,w,h)=>{x.fillStyle='#d8d3c8';x.fillRect(0,0,w,h);for(let j=0;j<8;j++)for(let i=0;i<16;i++){const X=(i+(j%2?.5:0))*w/16,Y=j*h/8,v=238+noise(i*7+j*31)*17|0;x.fillStyle=`rgb(${v},${v-3},${v-8})`;for(const o of[0,-w])x.fillRect(X+3+o,Y+3,w/16-6,h/8-6)}
  for(let i=0;i<4;i++){const X=(i+.5)*w/4;x.fillStyle='#8a7f92';x.beginPath();x.arc(X,h*.4,44,PI,0);x.lineTo(X+44,h*.84);x.lineTo(X-44,h*.84);x.fill();x.fillStyle='#ffe9a0';x.beginPath();x.arc(X,h*.4,33,PI,0);x.lineTo(X+33,h*.82);x.lineTo(X-33,h*.82);x.fill();x.fillStyle='#8a7f92';x.fillRect(X-4,h*.33,8,h*.5);x.fillRect(X-34,h*.56,68,8);x.fillStyle='#f6f1e6';x.fillRect(X-54,h*.83,108,16)}});
const WALL=many(new THREE.CylinderGeometry(IN+.02,IN+.02,GAP,36,1,true),new THREE.MeshLambertMaterial({map:bricks}),18,false,true),BAND=many([part(ring(IN+.03,.09,40),'#ffffff',[0,0,0],[PI/2,0,0])],soft,18);
const clockT=texture(512,512,(x,w)=>{x.translate(w/2,w/2);x.fillStyle='#fffdf4';x.beginPath();x.arc(0,0,254,0,TAU);x.fill();x.fillStyle='#27304a';x.font='74px '+FONT;x.textAlign='center';x.textBaseline='middle';for(let i=1;i<=12;i++){const a=i*TAU/12;x.fillText(i,Math.sin(a)*190,-Math.cos(a)*190+4)}}),DIAL=many(new THREE.CircleGeometry(.92,32),new THREE.MeshLambertMaterial({map:clockT}),12),DIALR=many([part(ring(.95,.1,36),'#ffc62e'),part(rod(.98,.98,.3,32),'#c9963a',[0,0,-.17],[PI/2,0,0]),orb('#e8504a',0,0,.05,.08)],shiny,12,true),HAND=many(new THREE.BoxGeometry(1,1,.03).translate(0,.42,0),new THREE.MeshLambertMaterial(),24),INK=col('#27304a');
// other towers of the town far behind, and clouds
const FARW=many(new THREE.CylinderGeometry(1,1,8,20,1,true),new THREE.MeshLambertMaterial({map:bricks}),30),FARB=many([part(rod(1.2,1.2,.35,20),'#ffffff')],soft,30),cloud=many([orb('#ffffff',0,0,0,1.5,.8,.8),orb('#ffffff',-1.4,-.2,0,1,.6,.6),orb('#ffffff',1.35,-.15,0,1.1,.65,.6),orb('#ffffff',.5,.5,-.1,1,.7,.6)],new THREE.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:.55,depthWrite:false}),24),dot=many(new THREE.SphereGeometry(1,6,5),new THREE.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:0,toneMapped:false}),90);
const skyG=new THREE.PlaneGeometry(260,130,1,6);skyG.setAttribute('color',new THREE.BufferAttribute(new Float32Array(skyG.attributes.position.count*3),3));const sky=new THREE.Mesh(skyG,new THREE.MeshBasicMaterial({vertexColors:true,toneMapped:false,depthWrite:false}));sky.renderOrder=-9;sky.frustumCulled=false;T.scene.add(sky);
/* ---------- stars and the bubble ---------- */
const STAR3=many(star(.36,.5,.14),new THREE.MeshStandardMaterial({color:'#ffc62e',roughness:.3,emissive:'#ff9a00',emissiveIntensity:.5}),40,true),flies=[];
const film=new THREE.MeshStandardMaterial({color:'#bff0ff',transparent:true,opacity:.3,roughness:.08,metalness:.1,depthWrite:false}),bub=new THREE.Mesh(new THREE.SphereGeometry(1.18,28,20),film);T.scene.add(bub);const gleam=many([orb('#ffffff',-.5,.62,.58,.13,.18,.05),orb('#ffffff',-.64,.34,.64,.06,.08,.03)],new THREE.MeshBasicMaterial({transparent:true,opacity:.7}),2);
const FIRE=['#ff8a1f','#ffd23a','#ff5a2c'];

/* ---------- the student ---------- */
me=await T.student(HOST&&HOST.look||LOOK,1.62);Object.assign(me,{yaw:.3,dive:0,bad:0,go:0,lean:0});
// from one pose to another with the feet going straight there, so the knees never swing around
function over(P,A,k){const f=['Left','Right'].map(n=>[n,K.footOf(P,n),K.footOf(A,n)]);K.blend(P,A,k);for(const[n,a,b]of f){for(const q in a)a[q]=mix(a[q],b[q],k);K.setFoot(P,n,a)}}
const dive=(q,t)=>T.B3(q,{hips:[10,0,0],chest:[8,0,0],head:[-16,0,0],armL:{u:[.75,.62,-.1],f:[.45,.9,-.05]},armR:{u:[-.75,.62,-.1],f:[-.45,.9,-.05]},legL:{at:[.13,.3+Math.sin(t*22)*.012,.12],pitch:20},legR:{at:[-.13,.12-Math.sin(t*22)*.012,-.04],pitch:45}});
function drawMe(G,k,dt,t){const m=G.me,P=me.P,y=T.title?0:k.y,rate=r=>dt?1-Math.exp(-dt*r):1,go=T.title?0:clamp((view.was===undefined||!dt?0:(view.was-k.turn)/dt)/3.7,-1,1);view.was=k.turn;
  me.go+=(go-me.go)*rate(12);const yaw=T.title?.3:m.out>0?0:Math.abs(me.go)>.12?me.go*1.25:.12*m.face;me.yaw+=turnTo(yaw-me.yaw)*rate(13);
  me.dive+=((m.hot&&m.vy<0||m.vy<-13&&!T.title?1:0)-me.dive)*rate(11);me.bad+=((m.out>.12?1:0)-me.bad)*rate(16);let job=1;
  if(T.title)T.POSE.ready(P,t);else{K.jump(P,clamp((HOP-m.vy)/(HOP*2)),.32);if(m.squash>0)K.blend(P,K.land(me.A),Math.sin(clamp(m.squash/.14)*PI)*.75);if(me.dive>.02)over(P,dive(me.A,t),me.dive);if(me.bad>.02)over(P,T.POSE.flail(me.A,t),me.bad);job=2}
  me.at.visible=!(m.safe>0&&m.out<=0&&!T.title&&G.phase==='play'&&Math.sin(t*26)<-.35);me.at.position.set(0,y,SPOT);const s=1-(m.squash>0?Math.sin(clamp(m.squash/.14)*PI)*.07:0);me.at.scale.set(1+(1-s)*.6,s,1+(1-s)*.6);me.at.rotation.set(0,me.yaw,0);me.tip.rotation.set(0,0,-me.go*.1*(1-me.bad));
  me.pose(dt,job,m.squash>0?30:16);me.at.updateMatrixWorld(true);
  if(m.hot&&!T.title){halo.put(0,y+.9,SPOT-.5,0,0,0,3.6,undefined,1,HOT);if(dt)for(let i=0;i<2;i++)if(Math.random()<dt*55)T.puff(J(.7),y+1.5+J(.5),SPOT-.2,FIRE[Math.random()*3|0],1,1.6,.2)}
  bub.visible=!!G.has.bubble&&!T.title;if(bub.visible){const w=Math.sin(t*5)*.03;bub.position.set(0,y+.84,SPOT);bub.scale.set(1+w,1-w,1);gleam.put(0,y+.84,SPOT+.1)}}
const HOT=col('#ff9a2a');

/* ---------- drawing one moment ---------- */
const now={up:col('#2f7fd8'),low:col('#a5defa'),sun:col('#fff'),s:2.2,h:2,night:0},mixc=col('#fff');
function drawSky(l,mid,f,t){const L=of(l);for(const q of['up','low','sun'])now[q].lerp(L[q],f);now.s=mix(now.s,L.s,f);now.h=mix(now.h,L.h,f);now.night=mix(now.night,l%4===3?1:l%4===2?.25:0,f);T.sun.color.copy(now.sun);T.sun.intensity=now.s;T.hemi.intensity=now.h;T.hemi.groundColor.copy(now.low).lerp(WHITE,.15);
  const c=T.camera;sky.position.copy(c.position);sky.quaternion.copy(c.quaternion);sky.translateZ(-(view.d+60));const hh=(view.d+60)*Math.tan(c.fov*PI/360),p=skyG.attributes.position,q=skyG.attributes.color;for(let i=0;i<p.count;i++){mixc.copy(now.low).lerp(now.up,ease(clamp(p.getY(i)/hh*.5+.5)));q.setXYZ(i,mixc.r,mixc.g,mixc.b)}q.needsUpdate=true;
  // each layer goes by at its own pace
  const wrap=(v,s)=>((v%s)+s)%s-s/2,W=view.H*view.a;for(let i=0;i<14;i++){const z=-16-(i%3)*7,s=1+(i%3)*.35,Y=mid+wrap(noise(i*5)*60-mid*(.55-(i%3)*.12),46),X=wrap(noise(i*9+2)*70+t*(.35+(i%3)*.12),66);cloud.put(X,Y,z,0,0,0,s*1.5,s,s)}
  dot.m.material.opacity=now.night;if(now.night>.02)for(let i=0;i<80;i++)dot.put((noise(i*3)-.5)*90,mid+wrap(noise(i*7+1)*60-mid*.12,60),-38,0,0,0,.08+noise(i)*.13);
  for(let i=0;i<4;i++){const s=i%2?1:-1,z=-11-i*4.5,X=s*(7.6+i*3.4),r=1.5+(i%3)*.4,o=mid*(.5-i*.08);mixc.copy(L.wall).lerp(now.low,.42+i*.1);for(let j=-3;j<=3;j++){const Y=mid+(j+.5)*8+wrap(-o,8);FARW.put(X,Y,z,0,i*1.3,0,r,1,r,mixc);FARB.put(X,Y-4,z,0,0,0,r,1,r,mixc)}}}
const WHITE=col('#ffffff'),L4=[0,PI];
function draw(G,k,dt,t){const turn=T.title?Math.sin(t*.25)*.5+.4:k.turn,goal=T.title?0:Math.max(Math.min(-G.f*GAP,k.y),k.y-3.2),lag=T.title?dt?t:0:k.ahead||0;view.cy=view.cy===null||view.cy===undefined?goal:near(view.cy,goal,dt,goal<view.cy-4?16:9);const down=T.title?(view.a<1?1.1:1):view.H*.13,ty=view.cy-down+.6,f=dt?1-Math.exp(-dt*2.4):1;
  const c=T.camera,p=T.title?.3:.36;c.position.set(T.title&&view.a>1?-1.2:0,ty+Math.sin(p)*view.d,2+Math.cos(p)*view.d);c.lookAt(c.position.x,ty,2);c.updateMatrixWorld();T.sun.position.set(-7,ty+20,13);T.sun.target.position.set(0,ty-2,0);
  const hi=ty+view.H/2+4,lo=ty-view.H/2-4,here=G.floors.find(q=>q.f===G.f)||G.floors[0];drawSky(here.l,ty,view.sky===null?1:f,t);view.sky=1;
  for(const F of G.floors){const y=-F.f*GAP;if(y>hi||y<lo)continue;const L=of(F.l),spin=turn+G.angleOf(F,G.t+(T.title?0:lag)),g=F.gone||0;
    if(g<.75){const q=g?Math.max(0,1-g/.75):1,wild=F.broke?1.8:1;for(let i=0;i<N;i++){const s=F.s[i];if(s===0)continue;const a=spin+(i+.5)*SLICE,o=g*wild*(4+noise(i+F.f*13)*4),n=noise(i*3+F.f*7)-.5,X=Math.sin(a)*o+(Math.cos(a)>.3?Math.sign(Math.sin(a))*o*.9:0),Z=Math.cos(a)*o*(Math.cos(a)>0?.3:1),Y=y+g*2.4*wild-g*g*15,kind=F.pad?PAD:s===2?WET:DRY;kind.put(X,Y,Z,g*(3+n*3),a,g*n*6,q,q,q,F.pad||s===2?WHITE:L.a[F.f%2]);if(s===2&&!g){signs.put(X,Y,Z,0,a);signT.put(X,Y,Z,0,a)}}
      if(!g&&F.marks)for(const m of F.marks){const a=spin+m;spot.put(Math.sin(a)*SPOT,y+.075,Math.cos(a)*SPOT,0,a,0,.36,1,.24)}}
    if(F.sway&&!g)for(let i=0;i<3;i++){const a=spin+i*TAU/3;halo.put(Math.sin(a)*IN,y-.5,Math.cos(a)*IN,0,a,0,.01)}}
  const f0=Math.ceil(-hi/GAP);for(let i=f0;i<f0+16;i++){const y=-i*GAP;if(y<lo-GAP)break;if(i<-1)continue;const F=G.floors.find(q=>q.f===Math.max(0,i)),L=of(F?F.l:G.level),r=turn+noise(i)*0;WALL.put(0,y+GAP/2,0,0,r,0,1,1,1,L.wall);BAND.put(0,y+GAP-.36,0,0,r,0,1,1,1,L.a[1]);
    if(((i%4)+4)%4===1)for(const o of L4){const a=turn+o+i*.6,X=Math.sin(a)*(IN+.12),Z=Math.cos(a)*(IN+.12),Y=y+GAP*.52;if(Z<-1.2)continue;DIAL.put(X,Y,Z,0,a,0,1);DIALR.put(X-Math.sin(a)*.03,Y,Z-Math.cos(a)*.03,0,a,0,1);const w=t*.25+i;HAND.put(X+Math.sin(a)*.03,Y,Z+Math.cos(a)*.03,0,a,-w*12,.07,.7,1,INK);HAND.put(X+Math.sin(a)*.05,Y,Z+Math.cos(a)*.05,0,a,-w,.1,.46,1,INK)}}
  for(const s of G.stars){const F=G.floors.find(q=>q.f===s.f),y=-s.f*GAP+s.y;if(!F||F.gone||y<lo||y>hi)continue;const a=turn+G.angleOf(F,G.t+lag)+(s.k+.5)*SLICE;STAR3.put(Math.sin(a)*SPOT,y+Math.sin(t*3+s.f)*.05,Math.cos(a)*SPOT,0,t*2.6+s.f,0,1)}
  for(let i=flies.length;i--;){const q=flies[i];q.t+=dt*4.5;if(q.t>=1){flies.splice(i,1);continue}const e=q.t*q.t;STAR3.put(mix(q.x,0,e),mix(q.y,k.y+.9,e)+Math.sin(q.t*PI)*.5,mix(q.z,SPOT,e),0,q.t*9,0,1-e*.5)}
  drawMe(G,k,dt,t)}

/* ---------- what the rules say happened ---------- */
function happened(e,G){const m=G.me,s=T.sound,side=m.face>0?-1.7:1.7;switch(e.k){
  case'tower':if(e.first){T.say(TOWERS[0].n,TOWERS[0].say,1.9);break}T.say(TOWERS[e.i%4].n,e.i<4?TOWERS[e.i].say:'Longer, and with more wet paint!',1.7);break;
  case'hop':s('hop',40);T.puff(0,m.y+.05,SPOT,'#ffffff',4,1.8,.11);break;
  case'pass':s('pass',30,e.n);if(!m.hot&&!e.broke)T.pop('+'+e.p,side,m.y+.7,SPOT,e.n>2?'#ffd23a':'#ffffff');break;
  case'hot':s('hot');T.pop('Smash ready!',side*1.25,m.y+.7,SPOT,'#ffb04a');break;
  case'smash':s('smash');T.shake(.35);T.pop('SMASH! +'+e.p,-side*1.2,m.y+1.4,SPOT,'#ffb04a');for(let i=0;i<20;i++)T.drop(J(3),m.y-.2,SPOT+J(1),FIRE[i%3],5,.16,.8);break;
  case'star':{s('star',35,e.n);const x=Math.sin(e.a)*SPOT,z=Math.cos(e.a)*SPOT;if(Math.abs(e.a)>.36)flies.push({x,y:e.y,z,t:0});else T.burst(x,e.y,z,6,2.6,.08,['#ffc62e','#ffffff']);break}
  case'splash':s('splash');T.shake(.3);T.pop('Splash!',side,m.y+1.2,SPOT,'#ff9ad4');for(let i=0;i<22;i++)T.drop(J(.8),m.y+.1,SPOT+J(.5),i%4?'#ff3aa6':'#ff9ad4',4.6,.15,.9);if(G.hearts>0)T.say(G.hearts===1?'Last heart':`${G.hearts} hearts left`,'Look where you land before you drop',1.2);break;
  case'saved':s('saved');T.pop('Pop!',side,m.y+1.9,SPOT,'#bff0ff');for(let i=0;i<18;i++)T.drop(J(1.4),m.y+.8+J(1.4),SPOT,'#cff4ff',2.8,.08,.6);break;
  case'done':s('tower');T.burst(-2,m.y+1.4,SPOT,16,5);T.burst(2,m.y+1.4,SPOT,16,5);T.pop(e.dry?'A heart back!':`+${50+e.bonus}`,0,m.y+2.6,SPOT,'#8ff0a8');break;
  case'choose':T.offer('Tower finished!','Pick one',G.choice.map(p=>({...POWERS[p],icon:ICON[p]})),i=>G.pick(i));break;
  case'picked':s('picked');break}}
T.open([me]).then(()=>{Object.assign(T,{me,view,TOWERS,draw})}).catch(failed);
