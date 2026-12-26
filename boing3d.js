/* The look, the sound and the controls of Big Bounce. What counts is decided in boing-rules.js; this draws it.
   You see the trampoline from the side: x to the right, y up, the field and the school behind it. Everything is made in code. */
import {kit,failed,THREE,K,PI,TAU,V,clamp,mix,ease,J,near,noise,turnTo,LOOK,HOST,part,rod,ring,box,orb,bar,slab,flat,star,shift,paint,solid,shiny,soft,mesh,texture,repeat,FONT} from './arcade-kit.js?v=202612260951';
import {newGame,WIDE,PERFECT,PLACES,POWERS} from './boing-rules.js?v=202612260951';
const col=c=>new THREE.Color(c),SIZE=1.7,HIP=.43*SIZE,GROUND=-1.25;

/* ---------- pictures for the bar on top ---------- */
const HEART='<path d="M40 70C14 50 6 38 6 25a17 17 0 0 1 34-5 17 17 0 0 1 34 5c0 13-8 25-34 45z" fill="#ff5d6c" stroke="#8c1c33" stroke-width="4"/>',STAR='<path d="M40 5l10 23 25 2-19 16 6 25-22-13-22 13 6-25L5 30l25-2z" fill="#ffc62e" stroke="#a86a00" stroke-width="3"/>',
  ICON={magnet:'<path d="M14 8h16v30a10 10 0 0 0 20 0V8h16v30a26 26 0 0 1-52 0z" fill="#e8392f"/><path d="M14 8h16v13H14zM50 8h16v13H50z" fill="#f1f4fa"/>',spring:'<path d="M16 66h48M20 56l40-9M20 44l40-9M20 32l40-9M16 14h48" stroke="#58c86a" stroke-width="9" stroke-linecap="round" fill="none"/>',cushion:'<path d="M10 20c10-6 50-6 60 0 5 12 5 26 0 38-10 6-50 6-60 0-5-12-5-26 0-38z" fill="#ff8ac0" stroke="#a83a70" stroke-width="4"/><circle cx="40" cy="39" r="5" fill="#a83a70"/>'},svg=(s,l='')=>`<svg viewBox="0 0 80 76" ${l?`role="img" aria-label="${l}"`:'aria-hidden="true"'}>${s}</svg>`;

let T,me,view={y:0,D:12};
const T_=await kit({id:'boing',name:'Big Bounce',tag:'The biggest trampoline in the world is on the school field! Flip, land on your feet and bounce up to the edge of space.',over:'What a show!',fov:40,after:1200,
  how:['Hold <kbd>D</kbd>to front flip','Hold <kbd>A</kbd>to back flip','Let go to land on your feet'],touch:['Hold the right side to front flip','Hold the left side to back flip','Let go to land on your feet'],
  newGame,snap:G=>({x:G.me.x,y:G.me.y,ang:G.me.ang,jump:G.jumps+(G.me.out?'o':'')}),press(){},
  input:(keys,fingers)=>{let x=(keys.has('KeyD')||keys.has('ArrowRight')?1:0)-(keys.has('KeyA')||keys.has('ArrowLeft')?1:0);for(const f of fingers.values())x=f.x<innerWidth/2?-1:1;return{x}},
  tune:{bpm:124,fast:G=>120+Math.min(34,G.jumps*.5),key:G=>[0,4,-3,2][G.place%4],bass:[0,null,7,0,null,7,4,null,5,null,9,5,null,9,7,null],high:[12,null,16,19,null,16,null,12,14,null,17,21,null,19,16,null]},
  sounds:({tone,hiss,notes})=>({boing:h=>{tone(120+h*2,420+h*9,.24,.24,'triangle');tone(90,190,.16,.2,'sine');hiss(300,900,.1,.08)},flip:()=>hiss(700,2400,.24,.14,1.5),fine:()=>notes([659,880],.14,.12,.06),perfect:n=>notes([784,988,1175,1568].map(f=>f*2**(Math.min(n,5)/12)),.17,.14,.05),star:n=>{const f=880*2**([0,2,4,7,9,12][n%6]/12);tone(f,f*1.01,.1,.08,'square');tone(f*2,f*2,.16,.05,'sine',.04)},
    flop:()=>{hiss(500,120,.3,.36,.7);tone(170,60,.26,.3,'triangle');[523,415,330].forEach((f,i)=>tone(f,f*.97,.15,.08,'square',.14+i*.1))},splash:()=>{hiss(2400,300,.5,.36,.6);tone(300,120,.2,.16,'triangle')},saved:()=>{hiss(500,1200,.3,.2);notes([784,1047],.16,.12,.07)},spring:()=>{for(let i=0;i<4;i++)tone(300+i*150,520+i*190,.1,.13,'triangle',i*.06)},place:()=>notes([523,659,784,1047,1319],.24,.12,.08),back:()=>tone(330,620,.14,.08,'triangle')}),
  hint:(G,t)=>{const m=G.me;if(m.out||G.flips>2||G.t>45)return'';if(!m.hold&&Math.abs(m.ang)<.6)return m.vy>0?t?'Hold the left or right side to flip':'Hold <kbd>A</kbd> or <kbd>D</kbd> to flip':'';return m.hold&&light(G)===3?'Green light: let go now!':''},
  info:G=>{T.$('end').querySelector('h2').textContent=G.flips<3?'That was wobbly!':G.best<20?'Nice flips!':'What a show!';return`${G.flips} flip${G.flips===1?'':'s'}, ${G.got} star${G.got===1?'':'s'}, highest jump ${G.best} meters`},
  hud(G,dt,set){const l=Object.keys(POWERS).filter(k=>G.power[k]>0),n=k=>POWERS[k].secs?Math.ceil(G.power[k]):'';set('more',[G.hearts,G.got,l.map(k=>k+n(k)).join()].join('|'),()=>T.$('more').innerHTML=`<div role="img" aria-label="${G.hearts} hearts">${innerWidth<620?svg(HEART)+G.hearts:svg(HEART).repeat(Math.max(0,G.hearts))}</div><div role="img" aria-label="${G.got} stars">${svg(STAR)}${G.got}</div>${l.map((k,i)=>`<div class="pw" style="--i:${i}" role="img" aria-label="${POWERS[k].n}">${svg(ICON[k])}${n(k)}</div>`).join('')}`);set('place',G.place,v=>T.$('where').textContent=PLACES[v].n);
    lift.hidden=G.phase!=='play';dot.style.bottom=clamp(G.me.y/Math.max(1,G.top))*100+'%';set('light',light(G),v=>dot.style.background=['#ffd23a','#ff5d6c','#ffd23a','#4fe06a'][v])},
  resize(a){view.a=a;(view.camera||T.camera).fov=a<.8?52:40},
  wipe(){view.y=0;view.hurt=0;view.turns=0;view.dip=0;if(me)me.again()},draw,happened});
T=T_;view.camera=T.camera;T.camera.far=300;T.camera.near=.5;
const {many,halo}=T,lift=Object.assign(document.createElement('div'),{id:'lift',hidden:true}),dot=document.createElement('i');lift.setAttribute('aria-hidden','true');lift.append(dot);document.body.append(lift);
/* The light on the trampoline and on the height bar: green if you would land on your feet when you let go now. 0 no flip yet, 1 no, 2 only just, 3 yes */
const light=G=>{if(Math.abs(G.me.ang)<2)return 0;const e=Math.abs(G.guess());return e<Math.min(.5,G.slack()*.7)?3:e<G.slack()?2:1};

/* ---------- the trampoline: a cloth that gives way under the feet ---------- */
const RT=WIDE+.55,bedT=texture(512,512,(x,w,h)=>{x.fillStyle='#24315f';x.fillRect(0,0,w,h);x.translate(w/2,h/2);for(const[r,c]of[[250,'#2f7fe0'],[205,'#24315f'],[150,'#3a4d92'],[142,'#24315f']]){x.fillStyle=c;x.beginPath();x.arc(0,0,r,0,TAU);x.fill()}x.fillStyle='#ffd23a';x.beginPath();for(let i=0;i<10;i++){const a=i/10*TAU-PI/2,r=i%2?42:100;x.lineTo(Math.cos(a)*r,Math.sin(a)*r)}x.fill()});
const bedG=new THREE.PlaneGeometry(RT*2,RT*2,28,28).rotateX(-PI/2);{const p=bedG.attributes.position;for(let i=0;i<p.count;i++){let x=p.getX(i)/RT,z=p.getZ(i)/RT;const X=x*Math.sqrt(1-z*z/2),Z=z*Math.sqrt(1-x*x/2);p.setX(i,X*RT);p.setZ(i,Z*RT);bedG.attributes.uv.setXY(i,(X+1)/2,(1-Z)/2)}}const bed=new THREE.Mesh(bedG,new THREE.MeshLambertMaterial({map:bedT,side:THREE.DoubleSide}));bed.receiveShadow=true;T.scene.add(bed);
const lie=g=>g.rotateX(PI/2);T.scene.add(mesh([...Array.from({length:12},(_,i)=>part(lie(new THREE.TorusGeometry(RT+.42,.3,10,5,TAU/12)),i%2?'#ffffff':'#ff4f6e',[0,0,0],[0,i*TAU/12,0],[1,.55,1])),part(lie(ring(RT+.42,.09,40)),'#8d97ab',[0,-.2,0]),...Array.from({length:8},(_,i)=>{const a=(i+.5)*TAU/8,x=Math.cos(a)*(RT+.4),z=Math.sin(a)*(RT+.4);return[bar('#8d97ab',[x,-.2,z],[x*1.03,GROUND,z*1.03],.08),orb('#3a4358',x*1.03,GROUND+.05,z*1.03,.14,.07,.14)]}).flat()],shiny));
const lampM=new THREE.MeshBasicMaterial({toneMapped:false}),lamps=many(new THREE.SphereGeometry(.12,10,8),lampM,24),LAMP=['#fff3c4','#ff5d6c','#ffd23a','#4fe06a'].map(col);
const mats=mesh([-1,1].flatMap(s=>[part(slab(2.7,.5,4.4,.14,.08),s<0?'#36a0e8':'#a878f0',[s*(RT+2.35),-.42,0]),part(slab(2.7,.5,4.4,.14,.08),s<0?'#2f8ccc':'#9566dc',[s*(RT+2.35),-.94,0]),box('#ffffff',s*(RT+2.35),-.165,0,2.3,.02,.14)]),soft);T.scene.add(mats);

/* ---------- the field, the school and the town ---------- */
const grassT=repeat(texture(256,256,(x,w,h)=>{x.fillStyle='#63bf5a';x.fillRect(0,0,w,h);x.fillStyle='#6fca64';x.fillRect(0,0,w,h/2);for(let i=0;i<260;i++){x.fillStyle=i%2?'rgba(255,255,255,.10)':'rgba(20,90,40,.12)';x.fillRect(noise(i*3)*w,noise(i*7)*h,2,5)}})),grass=new THREE.Mesh(new THREE.PlaneGeometry(260,120).rotateX(-PI/2),new THREE.MeshLambertMaterial({map:grassT}));grassT.repeat.set(40,18);grass.position.set(0,GROUND,-40);grass.receiveShadow=true;T.scene.add(grass);
const track=new THREE.Mesh(new THREE.PlaneGeometry(260,7).rotateX(-PI/2),new THREE.MeshLambertMaterial({map:repeat(texture(64,256,(x,w,h)=>{x.fillStyle='#d9694a';x.fillRect(0,0,w,h);x.fillStyle='#fff';for(let i=0;i<=4;i++)x.fillRect(0,i*(h-6)/4,w,6)}))}));track.position.set(0,GROUND+.02,-11);T.scene.add(track);
const wins=(x0,y0,n,m,dx,dy,z)=>Array.from({length:n*m},(_,i)=>{const x=x0+(i%n)*dx,y=y0+Math.floor(i/n)*dy;return[box('#ffffff',x,y,z,1.5,1.5,.1),box(noise(i*3+x0)<.25?'#ffe7a0':'#7cc4ea',x,y,z+.06,1.2,1.2,.1),box('#ffffff',x,y,z+.12,.08,1.2,.05),box('#ffffff',x,y,z+.12,1.2,.08,.05)]}).flat();
const signT=texture(512,96,(x,w,h)=>{x.fillStyle='#2c3f7a';x.fillRect(0,0,w,h);x.fillStyle='#fff';x.font='64px '+FONT;x.textAlign='center';x.textBaseline='middle';x.fillText('GO, JUMPERS!',w/2,h/2+4)}),G0=GROUND,school=mesh([box('#d9785a',0,G0+3.4,-20,24,6.8,7),box('#c4664a',0,G0+.4,-16.6,24.1,.8,.4),box('#fff3e0',0,G0+6.9,-20,24.6,.4,7.6),box('#fff3e0',0,G0+4.2,-16.2,6.6,8.4,1.2),part(flat([[-3.9,0],[3.9,0],[0,2.3]],1.4,.05),'#e8a04a',[0,G0+8.4,-16.9]),part(rod(.75,.75,.14,24),'#ffffff',[0,G0+7.3,-15.5],[PI/2,0,0]),bar('#24315f',[0,G0+7.3,-15.38],[0,G0+7.75,-15.38],.05),bar('#24315f',[0,G0+7.3,-15.38],[.32,G0+7.2,-15.38],.05),box('#8a4a34',-.72,G0+1.35,-15.55,1.35,2.7,.12),box('#8a4a34',.72,G0+1.35,-15.55,1.35,2.7,.12),...wins(-10.4,G0+2,4,2,2.1,2.7,-16.45),...wins(4.1,G0+2,4,2,2.1,2.7,-16.45),bar('#c9d2e2',[9.6,G0+6.9,-18],[9.6,G0+11.6,-18],.07),part(flat([[0,0],[2.1,-.3],[0,-1.2]],.05,.01),'#ffc62e',[9.65,G0+11.5,-18])],soft);T.scene.add(school);const signM=new THREE.Mesh(new THREE.PlaneGeometry(5.6,1.05),new THREE.MeshLambertMaterial({map:signT}));signM.position.set(0,G0+4.6,-15.55);T.scene.add(signM);
const tree=many([part(rod(.22,.32,2.2,9),'#8a5a35',[0,1.1,0]),orb('#4fae58',0,3.1,0,1.55,1.4,1.5),orb('#5cbc62',.8,2.6,.4,1),orb('#469f50',-.85,2.7,.2,1.05),orb('#68c86c',.1,3.9,.2,.95)],soft,30,true),house=many([box('#ffffff',0,2.4,0,5,4.8,4),part(flat([[-3,0],[3,0],[0,2.2]],4.6,.03).translate(0,0,-2.3),'#7d4a4a',[0,4.8,0]),...wins(-1.3,1.7,2,2,2.6,1.9,2.02)],soft,26),HOUSE=['#ffe0b0','#bfe0f2','#f6c4c4','#d6ecc0','#e6d2f4'].map(col);
const tent=mesh([-1,1].flatMap(s=>[0,1,2].map(i=>part(slab(6.4,.5,1,.08,.05),['#36a0e8','#ffc62e','#ff5d6c'][i],[s*15,GROUND+.3+i*.6,-7.2-i*1]))),soft);T.scene.add(tent);
/* ---------- what hangs in the sky ---------- */
const puffPs=(c,d)=>[orb(c,0,0,0,1.5,.8,.9),orb(c,1.2,-.12,.1,.95,.6,.7),orb(c,-1.2,-.16,0,.95,.58,.7),orb(c,.45,.5,-.1,.85,.6,.6),orb(d,0,-.42,.1,1.7,.36,.8)],white=many(puffPs('#ffffff','#e2ecfa'),new THREE.MeshBasicMaterial({vertexColors:true}),70),
  rain=many([...puffPs('#7d8bb0','#5f6c94').map(g=>g.scale(.62,.72,.62)),...[-1,1].flatMap(s=>[orb('#ffffff',s*.26,.02,.6,.14,.17,.07),orb('#1d2436',s*.25,-.01,.66,.07,.09,.05),bar('#2a3354',[s*.42,.25,.6],[s*.12,.16,.66],.035)]),part(ring(.13,.032,12,PI),'#2a3354',[0,-.3,.62])],soft,8,true),
  bloon=many([part(new THREE.SphereGeometry(2,20,14),'#ffffff',[0,3.4,0],[0,0,0],[1,1.12,1]),part(new THREE.CylinderGeometry(1.2,.5,1.3,16),'#ffffff',[0,1.5,0]),part(ring(1.98,.12,28),'#ffffff',[0,3.4,0]),box('#b97a42',0,-.1,0,.95,.75,.95),...[-1,1].map(s=>bar('#7a5230',[s*.42,.2,.3],[s*.5,1.1,.3],.03))],soft,8),BLOON=['#ff5d6c','#ffc62e','#58c86a','#a878f0'].map(col),
  bird=many([orb('#ffffff',0,0,0,.34,.2,.2),orb('#ffffff',.36,.12,0,.16),part(new THREE.ConeGeometry(.06,.2,8),'#ff9f3a',[.57,.1,0],[0,0,-PI/2]),part(flat([[0,0],[-.18,.62],[.2,.05]],.04,.01),'#e6edf8',[0,.1,.05],[.5,0,0]),part(flat([[0,0],[-.18,.62],[.2,.05]],.04,.01),'#d6e0f0',[0,.1,-.12],[-.5,0,0])],soft,12),
  dots=many(new THREE.SphereGeometry(1,6,5),new THREE.MeshBasicMaterial({transparent:true,fog:false,toneMapped:false}),110),moon=mesh([orb('#f6edcf',0,0,0,4.6),...[[-1.6,1.4,1.1],[1.5,.4,1.4],[-.4,-1.7,.9],[2,-1.9,.7],[.3,2.6,.7]].map(([x,y,r])=>orb('#e2d5ae',x,y,Math.sqrt(4.6**2-x*x-y*y)-.12,r,r,.2))],new THREE.MeshBasicMaterial({vertexColors:true,fog:false,transparent:true}),false);moon.position.set(8,47,-38);T.scene.add(moon);
const SKY=[[0,'#a9e0ff'],[12,'#7cc6fb'],[22,'#5a9df0'],[31,'#3a4fb4'],[42,'#1a1c58']].map(([h,c])=>[h,col(c)]),now=col('#a9e0ff');function skyAt(y){let i=0;while(i<SKY.length-2&&y>SKY[i+1][0])i++;return now.copy(SKY[i][1]).lerp(SKY[i+1][1],clamp((y-SKY[i][0])/(SKY[i+1][0]-SKY[i][0])))}
/* ---------- stars and powers ---------- */
const starG=many([part(star(.42,.5,.16),'#ffc62e')],new THREE.MeshStandardMaterial({vertexColors:true,roughness:.3,emissive:'#ff9a00',emissiveIntensity:.45}),16,true),magnetPs=[part(ring(.3,.1,16,PI),'#e8392f',[0,0,0],[0,0,PI]),...[-.3,.3].flatMap(x=>[part(rod(.1,.1,.22,12),'#e8392f',[x,.1,0]),part(rod(.105,.105,.16,12),'#f1f4fa',[x,.28,0])])],ITEM={magnet:many(shift(magnetPs,0,0,0,1.6),shiny,3,true),spring:many([...[-.36,-.18,0,.18,.36].map((y,i)=>part(lie(ring(.32,.07,20)),i%2?'#8af09a':'#58c86a',[0,y,0],[.16,0,0])),part(rod(.42,.42,.08,20),'#ffffff',[0,.52,0]),part(rod(.42,.42,.08,20),'#ffffff',[0,-.52,0])],shiny,3,true),cushion:many([orb('#ff8ac0',0,0,0,.62,.42,.3),...[-1,1].flatMap(a=>[-1,1].map(b=>orb('#ffb8da',a*.52,b*.32,0,.13))),orb('#a83a70',0,0,.29,.07,.07,.04)],soft,3,true)};
const pillow=mesh([orb('#ff8ac0',0,0,0,1.5,.34,1.1),...[-1,1].flatMap(a=>[-1,1].map(b=>orb('#ffb8da',a*1.25,0,b*.85,.22)))],soft);pillow.position.y=.1;T.scene.add(pillow);

/* ---------- the student ---------- */
me=await T.student(HOST&&HOST.look||LOOK,SIZE);Object.assign(me,{yaw:PI/2-.4,tuck:0,up:0,oops:0});me.at.rotation.order='ZYX';const LEG=(a,b,c,d,k=1)=>({legL:{at:[.11,a,b],knee:[.18,k?.4:0,1],pitch:c},legR:{at:[-.11,a+d,b-d*.6],knee:[-.18,k?.4:0,1],pitch:c}});
const tall=(q,t)=>T.B3(q,{hips:[-4,0,0],chest:[-8,0,0],head:[-6,0,0],armL:{u:[.72,.68,.12],f:[.5,.86,.08]},armR:{u:[-.72,.68,.12],f:[-.5,.86,.08]},...LEG(.05,-.03,24,.03,0)}),
  wide=(q,t)=>T.B3(q,{hips:[4,0,0],chest:[6,0,Math.sin(t*5)*3],head:[-2,0,0],armL:{u:[.95,.22+Math.sin(t*9)*.06,.1],f:[.86,.45,.15]},armR:{u:[-.95,.22-Math.sin(t*9)*.06,.1],f:[-.86,.45,.15]},...LEG(.08,.02,8,.02,0)}),
  ball=q=>T.B3(q,{hips:[26,0,0],chest:[34,0,0],head:[18,0,0],armL:{u:[.42,-.55,.72],f:[-.12,-.5,.8]},armR:{u:[-.42,-.55,.72],f:[.12,-.5,.8]},legL:{at:[.1,.36,.2],knee:[.1,.7,1],pitch:18},legR:{at:[-.1,.34,.18],knee:[-.1,.7,1],pitch:20}}),
  land=(q,t)=>T.B3(q,{hip:[0,-.13,-.03],hips:[18,0,0],chest:[14,0,0],head:[-16,0,0],armL:{u:[.75,-.45,.35],f:[.6,-.1,.75]},armR:{u:[-.75,-.45,.35],f:[-.6,-.1,.75]},legL:{at:[.13,.068,.02],knee:[.3,0,1],out:10},legR:{at:[-.13,.068,-.02],knee:[-.3,0,1],out:10}});
function drawMe(G,k,dt,t){const m=G.me,P=me.P,rate=r=>dt?1-Math.exp(-dt*r):1,out=m.out>0,flop=out&&m.why!=='cloud';let x=k.x,y=k.y,ang=k.ang,h=HIP;view.dip=0;
  if(T.title){const b=Math.abs(Math.sin(t*2.6));x=0;y=b*.55;ang=0;view.dip=(1-b)*.12}
  me.tuck+=((m.hold&&!out?1:0)-me.tuck)*rate(17);me.up+=((!out&&m.vy>0||T.title?1:0)-me.up)*rate(9);me.oops+=((out?1:0)-me.oops)*rate(16);
  wide(P,t);K.blend(P,tall(me.A,t),me.up);if(me.tuck>.01)K.blend(P,ball(me.A),me.tuck);const sq=m.squash>0?Math.sin(clamp(m.squash/.16)*PI):0;if(sq>0)K.blend(P,land(me.A,t),sq*.9);if(me.oops>.01){T.POSE.flail(me.A,t);K.blend(P,me.A,me.oops)}
  if(sq&&!out)view.dip=sq*Math.min(.75,.3+G.v*.014);
  if(flop){view.hurt+=dt;const u=view.hurt,to=Math.sign(m.down||m.x||1)*PI/2,a0=m.why==='off'?m.ang:m.down,f=clamp(u/.22),g=ease(clamp((u-1)/.42)),bob=Math.abs(Math.sin(clamp((u-.1)/.85)*PI*2.5))*.55*(1-clamp(u/.95));ang=mix(mix(a0,to,ease(f)),0,g);h=mix(mix(HIP,.32,f),HIP,g);y=bob+Math.sin(g*PI)*.5;if(m.why==='off'){x=mix(x,Math.sign(x)*(RT+2.2),f)*(1-g)+g*0;y+=(1-g)*-.05*f;y+=Math.sin(g*PI)*1.6}else view.dip=Math.max(0,.42-bob)*(1-g)*clamp(u*8)}else view.hurt=0;
  me.at.visible=!(m.safe>0&&!out&&!T.title&&G.phase==='play'&&Math.sin(t*26)<-.35);const cy=y+h-view.dip;view.x=x;view.up=y;me.yaw+=turnTo((T.title?.2:PI/2-.42)-me.yaw)*rate(14);
  me.at.rotation.set(0,me.yaw,-ang);me.at.position.set(x-Math.sin(ang)*h,cy-Math.cos(ang)*h,0);me.pose(dt,1,18);me.at.updateMatrixWorld(true);
  const n=Math.floor((Math.abs(k.ang)+.6)/TAU);if(n>(view.turns||0)&&!out)T.sound('flip');view.turns=n;
  if(flop&&view.hurt<1.1&&view.hurt>.2)for(let i=0;i<4;i++){const a=t*4.5+i*PI/2;starG.put(x-Math.sin(ang)*-.75+Math.cos(a)*.55,cy+.75,Math.sin(a)*.5+.2,0,a,0,.5)}
  if(m.why==='cloud'&&(out||m.safe>.3)&&dt&&Math.random()<dt*40)T.drop(x+J(.7),cy+J(.6),.3,'#8fd8ff',2,.11,.6);
  // the cloth gives way, a shadow shows where you will land
  const p=bedG.attributes.position,d=view.dip;if(d>.001||view.flat!==1){for(let i=0;i<p.count;i++){const X=p.getX(i),Z=p.getZ(i),r2=(X*X+Z*Z)/(RT*RT),q=(X-clamp(x,-WIDE,WIDE))**2+Z*Z;p.setY(i,-.02-d*Math.exp(-q/2.6)*Math.max(0,1-r2)-.03*(1-r2))}p.needsUpdate=true;bedG.computeVertexNormals();view.flat=d>.001?0:1}
  if(Math.abs(x)<RT+3)T.shade.put(x,Math.abs(x)>RT?-.12:.02-d*.9,0,0,0,0,.75-Math.min(.35,y*.02),1,.5);return cy}
const WARM=col('#ffc62e'),GREEN=col('#4fe06a'),RED=col('#ff5d6c');

/* ---------- drawing one moment ---------- */
function draw(G,k,dt,t){const m=G.me,cy=drawMe(G,k,dt,t),c=T.camera,tallS=view.a<.8;
  if(T.title){c.position.set(tallS?0:.6,1.6,tallS?9.6:7.2);c.lookAt(tallS?0:.1,tallS?.3:.55,0)}
  else{const want=m.out&&m.why!=='cloud'?1:cy+clamp(m.vy*.13,-4.6,2.4)+.5,lo=tallS?3.1:2.4;view.y=near(view.y,Math.max(lo,want),dt||1,m.out?6:9);view.D=near(view.D,(tallS?14.8:9.9)+clamp(Math.abs(m.vy)*.16+k.y*.05,0,5.5),dt||1,3);view.cx=near(view.cx||0,(view.x||0)*(tallS?m.out?.85:.55:.3),dt||1,5);c.position.set(view.cx,view.y+.9,view.D);c.lookAt(view.cx,view.y,0)}
  const H=T.title?0:view.y,sky=skyAt(H);T.scene.background.copy(sky);T.scene.fog.color.copy(sky);T.scene.fog.near=mix(11,30,clamp((H-20)/10));T.scene.fog.far=mix(64,130,clamp((H-20)/10));const dark=clamp((H-24)/14);T.sun.intensity=mix(2.3,1.9,dark);T.hemi.intensity=mix(2.1,1.7,dark);
  school.visible=signM.visible=tent.visible=H<26;if(H<26){for(let i=0;i<16;i++){const q=i%2?1:-1,x=q*(14.5+Math.floor(i/2)*5.4+noise(i)*2);tree.put(x,GROUND,-14.5-noise(i+3)*7,0,i,0,1.1+noise(i+7)*.6)}for(let i=0;i<14;i++)house.put(-62+i*9.6+noise(i)*2,GROUND,-38-noise(i+5)*9,0,(noise(i+2)-.5)*.5,0,1+noise(i+8)*.5,undefined,undefined,HOUSE[i%5])}
  for(let i=0;i<46;i++){const y=9+noise(i*3)*24,x=((noise(i*7)*70+t*(.4+noise(i)*.5))%70)-35,z=-6-noise(i*5)*26;if(Math.abs(y-H)<22)white.put(x,y,z,0,0,0,.8+noise(i+2)*1.1)}
  for(let i=0;i<5;i++)bloon.put(-15+i*7.6+Math.sin(t*.2+i)*1.2,8+(i*7.3)%19+Math.sin(t*.5+i*2)*.4,-13-noise(i)*9,0,t*.1+i,0,.85,undefined,undefined,BLOON[i%4]);
  for(let i=0;i<8;i++){const x=((noise(i*9)*50+t*2.6)%50)-25;bird.put(x,5+noise(i*4)*16+Math.sin(t*2+i)*.3,-4-noise(i)*7,0,0,Math.sin(t*2+i)*.08,.9,.9+Math.sin(t*11+i*2)*.25,.9)}
  if(dark>0){for(let i=0;i<100;i++)dots.put((noise(i*3)-.5)*86,24+noise(i*5+1)*44,-44,0,0,0,(.07+noise(i+9)*.13)*(1+.3*Math.sin(t*3+i))*dark)}moon.visible=dark>0;moon.material.opacity=dark;
  const L=T.title||m.out?0:light(G),lc=LAMP[L];for(let i=0;i<20;i++){const a=i/20*TAU;lamps.put(Math.cos(a)*(RT+.78),.12,Math.sin(a)*(RT+.78),0,0,0,L===3?1.45:1,undefined,undefined,lc)}
  if(!T.title&&!m.out&&m.y>.3){if(L===3)halo.put(view.x,cy,-.6,0,0,0,4.4,undefined,1,GREEN);if(G.power.magnet>0)halo.put(view.x,cy,-.7,0,0,0,3.4+Math.sin(t*9)*.4,undefined,1,RED)}
  pillow.visible=!!G.power.cushion&&!T.title;if(pillow.visible)pillow.position.set(clamp(view.x,-2,2),.34-view.dip,0);
  if(!T.title){for(const q of G.stars)if(!q.got)starG.put(q.x,q.y+Math.sin(t*3+q.id*9)*.06,0,0,t*2+q.id*6,0,1);
    for(const q of G.clouds)if(!q.gone){const x=q.x+Math.sin((G.t+(k.ahead||0))*1.1+q.ph)*.3;rain.put(x,q.y,0,0,.12,0,1.15);if(dt&&Math.random()<dt*16)T.drop(x+J(.8),q.y-.5,.2,'#8fd8ff',1.2,.09,.7)}
    for(const q of G.items)if(!q.got){ITEM[q.k].put(q.x,q.y+Math.sin(t*3)*.1,0,0,Math.sin(t*2)*.7,0,1.15);halo.put(q.x,q.y,-.5,0,0,0,3.2,undefined,1,WARM)}}
  T.sun.position.set(-9,H+17,11);T.sun.target.position.set(0,H-1,0)}

/* ---------- what the rules say happened ---------- */
// words that pop up ride along with the student: this place is read anew in every picture
const BY={valueOf:()=>(view.up||0)+1.5};
function happened(e,G){const m=G.me,x=m.x,s=T.sound,sx=x>0?-2.1:2.1;switch(e.k){
  case'place':if(e.first){T.say(PLACES[0].n,PLACES[0].say,2);break}s('place');T.say(PLACES[e.i].n,e.heal?'A heart back':PLACES[e.i].say,1.8);break;
  case'go':s('boing',60,8);break;
  case'land':s('boing',60,G.v);if(e.good){s('perfect',0,e.m);T.burst(x,.3,.4,14+e.n*4,4.6,.11);T.pop(`${e.m>2?`Perfect x${e.m}`:'Perfect!'} +${e.p}`,x+sx,BY,0,'#ffd23a')}else if(e.n){s('fine');T.pop(`${e.n>1?e.n+' flips':'Flip'}! +${e.p}`,x+sx,BY,0)}for(let i=0;i<6;i++)T.puff(x+J(1),.1,J(.8),'#ffffff',1,2,.14);break;
  case'spring':s('spring');T.pop('Super spring!',x-sx,BY,0,'#8af09a');T.puff(x,.2,0,'#8af09a',12,3.6,.24);break;
  case'star':s('star',35,e.n);T.burst(e.x,e.y,.3,5,2.6,.08,['#ffd23a','#ffffff']);break;
  case'item':s('power');T.say(POWERS[e.p].n,{spring:'Your next flip shoots you up',magnet:'Stars fly to you',cushion:'Saves one bad landing'}[e.p],1.3);T.burst(e.x,e.y,.3,12,3.4,.08);break;
  case'saved':s('saved');T.pop('Soft landing!',x+sx,BY,0,'#ffb8da');for(let i=0;i<16;i++)T.drop(x+J(1.4),.6,.3,i%2?'#ffffff':'#ffb8da',4,.15,.9);break;
  case'crash':view.hurt=0;s(e.why==='cloud'?'splash':'flop');T.shake(.3);if(e.why==='cloud')for(let i=0;i<26;i++)T.drop(x+J(1),m.y+.8,.3,i%3?'#8fd8ff':'#ffffff',5,.16,.9);else T.puff(x,.2,.3,'#ffffff',12,3.2,.26);T.pop({cloud:'Splash!',off:'Whoops!',flop:'Flop!'}[e.why],x+sx,BY,0,'#bff0ff');if(G.hearts>0)T.say(G.hearts===1?'Last heart':`${G.hearts} hearts left`,{cloud:'Flip away from the rain clouds',off:'Flip left, then right, to stay in the middle',flop:'Let go when the light turns green'}[e.why],1.4);break;
  case'back':s('back');s('boing',60,8);break}}
T.open([me]).then(()=>{Object.assign(T,{me,view,PLACES,draw,light,sign:signM})}).catch(failed);
