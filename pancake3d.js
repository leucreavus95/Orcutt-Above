/* The look, the sound and the controls of Pancake Tower. What counts is decided in pancake-rules.js; this draws it.
   The tower grows up from a breakfast table in the park; y = 0 is the top of the first pancake. Everything is made in code. */
import {kit,failed,THREE,K,PI,TAU,V,clamp,mix,ease,J,near,noise,turnTo,LOOK,HOST,part,rod,ring,box,orb,bar,slab,flat,star,shift,solid,shiny,soft,mesh,texture,repeat} from './arcade-kit.js?v=202612261027';
import {newGame,PLACES,POWERS,WAYS} from './pancake-rules.js?v=202612261027';
const col=c=>new THREE.Color(c),SIZE=1.7,GROUND=-4.2;

/* ---------- pictures for the bar on top and the button ---------- */
const HEART='<path d="M40 70C14 50 6 38 6 25a17 17 0 0 1 34-5 17 17 0 0 1 34 5c0 13-8 25-34 45z" fill="#ff5d6c" stroke="#8c1c33" stroke-width="4"/>',CAKE='<ellipse cx="40" cy="56" rx="34" ry="13" fill="#b86a24"/><ellipse cx="40" cy="50" rx="34" ry="13" fill="#f3c77a"/><ellipse cx="40" cy="40" rx="33" ry="13" fill="#b86a24"/><ellipse cx="40" cy="34" rx="33" ry="13" fill="#f0b45c"/><path d="M32 26l14-3 6 8-14 4z" fill="#fff3a0" stroke="#d8a92c" stroke-width="2"/>',
  ICON={slow:'<path d="M26 14h20v10l10 10v34H18V34l8-10z" fill="#a8551c"/><path d="M24 6h24v10H24z" fill="#e8392f"/><path d="M22 42h30v18H22z" fill="#fff0c8"/>',bubble:'<circle cx="40" cy="38" r="29" fill="#8fe3ff" opacity=".6" stroke="#fff" stroke-width="5"/><path d="M24 29c3-7 8-10 14-11" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round"/>',gold:'<path d="M10 36l34-14 26 12-34 16z" fill="#fff3a0"/><path d="M10 36l26 14v16L10 52z" fill="#ffd23a"/><path d="M36 50l34-16v16L36 66z" fill="#e8ae1c"/>'},svg=(s,l='')=>`<svg viewBox="0 0 80 76" ${l?`role="img" aria-label="${l}"`:'aria-hidden="true"'}>${s}</svg>`;

let T,me,view={y:0};
const T_=await kit({id:'pancake',name:'Pancake Tower',tag:'Giant pancakes slide in from every side! Jump on time, land on top and build the tallest breakfast in the world.',over:'What a breakfast!',fov:38,after:1200,
  how:['<kbd>Space</kbd>or a click jumps','Land right in the middle for more points'],touch:['Tap anywhere to jump','Land right in the middle for more points'],
  newGame,snap:G=>({y:G.top+G.me.y,x:G.me.x,z:G.me.z,at:G.next?G.next.at:0,jump:[G.n,G.made,G.me.out>0,!!G.next].join()}),
  press:(c,G)=>{if(c==='Space'||c==='KeyW'||c==='ArrowUp')G.jump()},down:(x,y,G)=>G.jump(),
  tune:{bpm:118,fast:G=>114+Math.min(44,G.n*.4),key:G=>[0,5,2,-3][G.place%4],bass:[0,null,4,null,7,null,4,null,5,null,9,null,7,4,2,null],high:[12,16,null,19,null,16,12,null,17,null,21,19,null,16,14,null]},
  sounds:({tone,hiss,notes})=>({jump:()=>tone(300,640,.15,.13,'triangle'),thud:()=>tone(160,90,.09,.14,'triangle'),send:()=>hiss(500,1300,.3,.07,.8),dash:()=>hiss(900,2600,.2,.13,1.2),land:()=>{hiss(500,160,.12,.22,.7);tone(190,110,.12,.22,'triangle')},perfect:n=>notes([659,831,988].map(f=>f*2**(Math.min(n,12)/12)),.16,.14,.045),duck:()=>hiss(2200,700,.18,.12,2),missed:()=>tone(420,260,.2,.08,'triangle'),
    crash:()=>{hiss(1300,160,.35,.4,.7);tone(170,60,.26,.3,'triangle');[523,415,330].forEach((f,i)=>tone(f,f*.97,.15,.08,'square',.14+i*.1))},saved:()=>{notes([1568,1319,1047],.14,.12,.05);hiss(5200,2200,.3,.18)},spent:()=>tone(520,260,.2,.1,'triangle'),place:()=>notes([523,659,784,1047,1319],.24,.12,.08),back:()=>tone(330,620,.14,.08,'triangle')}),
  hint:(G,t)=>{const q=G.next;if(!q||G.me.out)return'';if(q.k==='spatula'&&!(view.spat>2))return'Stay down, do not jump!';return G.n<3&&q.k!=='spatula'&&q.at<5.5&&!G.me.air?t?'Tap to jump!':'<kbd>Space</kbd> to jump!':''},
  info:G=>{T.$('end').querySelector('h2').textContent=G.n<8?'A small snack!':G.n<45?'Good breakfast!':'What a breakfast!';return`${G.n} pancake${G.n===1?'':'s'}, ${G.perfects} right in the middle, ${Math.round(G.top)} meters tall`},
  hud(G,dt,set){const l=Object.keys(POWERS).filter(k=>G.power[k]>0),n=k=>POWERS[k].secs?Math.ceil(G.power[k]):'';set('more',[G.hearts,G.n,l.map(k=>k+n(k)).join()].join('|'),()=>T.$('more').innerHTML=`<div role="img" aria-label="${G.hearts} hearts">${innerWidth<620?svg(HEART)+G.hearts:svg(HEART).repeat(Math.max(0,G.hearts))}</div><div role="img" aria-label="${G.n} pancakes">${svg(CAKE)}${G.n}</div>${l.map((k,i)=>`<div class="pw" style="--i:${i}" role="img" aria-label="${POWERS[k].n}">${svg(ICON[k])}${n(k)}</div>`).join('')}`);set('place',G.place,v=>T.$('where').textContent=PLACES[v].n)},
  resize(a){view.a=a;(view.camera||T.camera).fov=a<.8?50:38},
  wipe(){view.y=0;view.hurt=0;view.cx=view.cz=0;view.spat=0;if(me)me.again()},draw,happened});
T=T_;view.camera=T.camera;T.camera.far=300;T.camera.near=.5;
const {many,halo}=T;

/* ---------- pancakes ---------- */
const lathe=(l,n=40)=>new THREE.LatheGeometry(l.map(p=>new THREE.Vector2(...p)),n),side=lathe([[0,0],[.9,.0],[.965,.12],[1,.4],[.99,.66],[.95,.88],[.9,.96]]),face=lathe([[.93,.92],[.88,.985],[.7,1],[0,1]]),brim=lathe([[.86,.988],[.8,1.012],[.77,1.012],[.74,1]]);
const spots=(c,n,r)=>Array.from({length:n},(_,i)=>{const a=i*2.4,q=.2+.6*Math.sqrt((i+.5)/n);return orb(c,Math.cos(a)*q,1,Math.sin(a)*q,r,r*.8,r)}),rim=(c,n,r)=>Array.from({length:n},(_,i)=>{const a=i/n*TAU+noise(i)*.3;return orb(c,Math.cos(a)*.985,.35+noise(i+3)*.35,Math.sin(a)*.985,r,r*1.5,r)});
const CAKES=[['#f5cd86','#c97f34','#e6a955'],['#f1c98e','#c4803c','#dfa557',...spots('#4a58c8',9,.075),...rim('#4a58c8',14,.06)],['#8f5a38','#5e3520','#7a4a2c',...spots('#f7e7cf',8,.05),...rim('#4a2a18',14,.05)],['#ffc2d2','#ee8aa8','#f8a8c0',...spots('#ff5d86',8,.07),...rim('#ff5d86',12,.055)],['#f0bd62','#b8742a','#d9983c',...Array.from({length:7},(_,i)=>{const u=-.72+i*.24,l=Math.sqrt(.8-u*u);return[box('#f7d487',u,1,0,.055,.09,l*2),box('#f7d487',0,1,u,l*2,.09,.055)]}).flat(),...rim('#b8742a',22,.05)]].map(([a,b,c,...more])=>many([part(side,a),part(face,b),part(brim,c),...more],soft,34,true));
// syrup runs over the edge of a pancake that lies right in the middle
const syrup=many([part(rod(.62,.66,.05,30),'#9a4a12',[0,1.02,0]),...Array.from({length:9},(_,i)=>{const a=i/9*TAU+noise(i*3)*.35,l=.35+noise(i+7)*.5,c=Math.cos(a),s=Math.sin(a);return[bar('#9a4a12',[c*.5,1.025,s*.5],[c*.965,1.02,s*.965],.075),part(rod(.07,.07,l,8),'#9a4a12',[c,1-l/2,s]),orb('#9a4a12',c,1-l,s,.085,.12,.085)]}).flat()],new THREE.MeshStandardMaterial({vertexColors:true,roughness:.15}),34);
const GIFT={slow:many([part(rod(.2,.24,.5,16),'#a8551c',[0,.28,0]),part(rod(.09,.18,.18,14),'#a8551c',[0,.6,0]),part(rod(.11,.11,.12,14),'#e8392f',[0,.74,0]),part(rod(.245,.25,.22,16),'#fff0c8',[0,.27,0])],shiny,2,true),bubble:many([orb('#8fe3ff',0,.42,0,.36),orb('#ffffff',-.12,.56,.26,.09,.06,.05)],new THREE.MeshStandardMaterial({vertexColors:true,transparent:true,opacity:.75,roughness:.1}),2),gold:many([part(slab(.66,.4,.42,.05,.04),'#ffd23a',[0,.26,0]),part(star(.17,.5,.05),'#ffffff',[0,.28,.23])],shiny,2,true)};
const spatula=mesh([part(slab(1.7,1.35,.12,.3,.05),'#d79a52',[0,0,0],[-PI/2,0,0]),...[-.4,0,.4].map(z=>box('#8a5528',-.05,.03,z,.95,.09,.13)),bar('#d79a52',[.7,0,0],[1.5,.18,0],.13,12),bar('#c98a44',[1.45,.16,0],[5,.5,0],.15,12),orb('#c98a44',5,.5,0,.17)],soft);T.scene.add(spatula);
const film=new THREE.MeshStandardMaterial({color:'#bff0ff',transparent:true,opacity:.24,roughness:.08,metalness:.1,depthWrite:false}),bub=new THREE.Mesh(new THREE.SphereGeometry(1.2,28,20),film);T.scene.add(bub);

/* ---------- the breakfast table in the park ---------- */
const clothT=texture(1024,1024,(x,w,h)=>{x.fillStyle='#ffffff';x.fillRect(0,0,w,h);const n=20;for(let i=0;i<n;i++)for(let j=0;j<n;j++){const k=(i%2)+(j%2);x.fillStyle=['#ffffff','#a9d3f5','#5fa9e8'][k];x.fillRect(i*w/n,j*h/n,w/n+1,h/n+1)}}),blue=new THREE.MeshLambertMaterial({color:'#7db9ec'}),top=new THREE.Mesh(new THREE.CylinderGeometry(6.4,6.4,.16,56),[blue,new THREE.MeshLambertMaterial({map:clothT}),blue]);top.position.y=-.86;top.receiveShadow=true;T.scene.add(top);
const table=mesh([part(rod(6.25,6.25,.3,48),'#b97a42',[0,-1.08,0]),part(rod(.5,.7,2.8,18),'#a8692f',[0,-2.6,0]),part(rod(1.9,2.2,.3,24),'#a8692f',[0,GROUND+.15,0]),
  part(lathe([[0,0],[1.5,0],[1.7,.06],[2.75,.3],[2.8,.36],[2.7,.38],[1.7,.16],[0,.14]],48),'#fffaf2',[0,-.78,0]),part(ring(2.5,.035,48),'#ff8a5c',[0,-.45,0],[PI/2,0,0]),
  // a glass of juice, a fork, strawberries
  part(rod(.62,.52,1.6,24),'#ffa62e',[-4.2,.02,-1.6]),part(rod(.68,.56,.3,24),'#fff6e0',[-4.2,.85,-1.6]),part(rod(.05,.05,1.6,8),'#ff5d8f',[-4,1.3,-1.6],[0,0,-.25]),
  ...[0,1,2].map(i=>bar('#c9d2e2',[3.7+i*.2,-.74,.6],[3.7+i*.2,-.74,1.5],.055)),bar('#c9d2e2',[3.65,-.74,1.5],[4.15,-.74,1.5],.07),bar('#c9d2e2',[3.9,-.74,1.5],[3.9,-.74,3.4],.09),
  ...[[-3.6,2.2],[-3.1,2.7],[-4,2.8]].flatMap(([x,z],i)=>[part(new THREE.ConeGeometry(.3,.62,14),'#ff4f6e',[x,-.5,z],[PI+.25*(i-1),0,.2]),part(new THREE.ConeGeometry(.24,.12,7),'#4fae58',[x,-.17,z])])],soft);T.scene.add(table);
const grassT=repeat(texture(256,256,(x,w,h)=>{x.fillStyle='#74c966';x.fillRect(0,0,w,h);x.fillStyle='#80d271';x.fillRect(0,0,w,h/2);for(let i=0;i<260;i++){x.fillStyle=i%2?'rgba(255,255,255,.10)':'rgba(20,90,40,.12)';x.fillRect(noise(i*3)*w,noise(i*7)*h,2,5)}})),grass=new THREE.Mesh(new THREE.PlaneGeometry(280,220).rotateX(-PI/2),new THREE.MeshLambertMaterial({map:grassT}));grassT.repeat.set(40,32);grass.position.set(0,GROUND,-60);grass.receiveShadow=true;T.scene.add(grass);
const pond=new THREE.Mesh(new THREE.CircleGeometry(1,48).rotateX(-PI/2),new THREE.MeshLambertMaterial({color:'#6cc4f0'}));pond.scale.set(13,1,6);pond.position.set(9,GROUND+.03,-24);T.scene.add(pond);
const tree=many([part(rod(.22,.32,2.2,9),'#8a5a35',[0,1.1,0]),orb('#4fae58',0,3.1,0,1.55,1.4,1.5),orb('#5cbc62',.8,2.6,.4,1),orb('#469f50',-.85,2.7,.2,1.05),orb('#68c86c',.1,3.9,.2,.95)],soft,30,true);
const FLAG=['#ff5d6c','#ffc62e','#58c86a','#36a0e8','#a878f0'],bunting=mesh([...[-1,1].map(q=>part(rod(.12,.14,9,10),'#ffffff',[q*13,GROUND+4.5,-11])),...Array.from({length:22},(_,i)=>{const at=i=>{const u=i/21*2-1;return[u*12.8,GROUND+8.7-2.2*(1-u*u),-11]},p=at(i);return[part(flat([[-.36,0],[.36,0],[0,-.85]],.03,.01),FLAG[i%5],p),...(i<21?[bar('#ffffff',p,at(i+1),.025)]:[])]}).flat()],soft);T.scene.add(bunting);
/* ---------- what hangs in the sky ---------- */
const puffPs=(c,d)=>[orb(c,0,0,0,1.5,.8,.9),orb(c,1.2,-.12,.1,.95,.6,.7),orb(c,-1.2,-.16,0,.95,.58,.7),orb(c,.45,.5,-.1,.85,.6,.6),orb(d,0,-.42,.1,1.7,.36,.8)],white=many(puffPs('#ffffff','#e2ecfa'),new THREE.MeshBasicMaterial({vertexColors:true}),70),
  bloon=many([part(new THREE.SphereGeometry(2,20,14),'#ffffff',[0,3.4,0],[0,0,0],[1,1.12,1]),part(new THREE.CylinderGeometry(1.2,.5,1.3,16),'#ffffff',[0,1.5,0]),part(ring(1.98,.12,28),'#ffffff',[0,3.4,0]),box('#b97a42',0,-.1,0,.95,.75,.95),...[-1,1].map(s=>bar('#7a5230',[s*.42,.2,.3],[s*.5,1.1,.3],.03))],soft,8),BLOON=['#ff5d6c','#ffc62e','#58c86a','#a878f0'].map(col),
  bird=many([orb('#ffffff',0,0,0,.34,.2,.2),orb('#ffffff',.36,.12,0,.16),part(new THREE.ConeGeometry(.06,.2,8),'#ff9f3a',[.57,.1,0],[0,0,-PI/2]),part(flat([[0,0],[-.18,.62],[.2,.05]],.04,.01),'#e6edf8',[0,.1,.05],[.5,0,0]),part(flat([[0,0],[-.18,.62],[.2,.05]],.04,.01),'#d6e0f0',[0,.1,-.12],[-.5,0,0])],soft,12),
  dots=many(new THREE.SphereGeometry(1,6,5),new THREE.MeshBasicMaterial({transparent:true,fog:false,toneMapped:false}),110),moon=mesh([orb('#f6edcf',0,0,0,4.6),...[[-1.6,1.4,1.1],[1.5,.4,1.4],[-.4,-1.7,.9],[2,-1.9,.7],[.3,2.6,.7]].map(([x,y,r])=>orb('#e2d5ae',x,y,Math.sqrt(4.6**2-x*x-y*y)-.12,r,r,.2))],new THREE.MeshBasicMaterial({vertexColors:true,fog:false,transparent:true}),false);moon.position.set(8,47,-38);T.scene.add(moon);
const SKY=[[0,'#a9e0ff'],[12,'#7cc6fb'],[22,'#5a9df0'],[31,'#3a4fb4'],[42,'#1a1c58']].map(([h,c])=>[h,col(c)]),now=col('#a9e0ff');function skyAt(y){let i=0;while(i<SKY.length-2&&y>SKY[i+1][0])i++;return now.copy(SKY[i][1]).lerp(SKY[i+1][1],clamp((y-SKY[i][0])/(SKY[i+1][0]-SKY[i][0])))}

/* ---------- the student ---------- */
me=await T.student(HOST&&HOST.look||LOOK,SIZE);Object.assign(me,{yaw:.3,up:0,oops:0});const LEG=(a,b,c,d,k=1)=>({legL:{at:[.11,a,b],knee:[.18,k?.4:0,1],pitch:c},legR:{at:[-.11,a+d,b-d*.6],knee:[-.18,k?.4:0,1],pitch:c}});
const tall=(q,t)=>T.B3(q,{hips:[-4,0,0],chest:[-8,0,0],head:[-6,0,0],armL:{u:[.72,.68,.12],f:[.5,.86,.08]},armR:{u:[-.72,.68,.12],f:[-.5,.86,.08]},...LEG(.05,-.03,24,.03,0)}),
  wide=(q,t)=>T.B3(q,{hips:[4,0,0],chest:[6,0,Math.sin(t*5)*3],head:[-2,0,0],armL:{u:[.95,.22+Math.sin(t*9)*.06,.1],f:[.86,.45,.15]},armR:{u:[-.95,.22-Math.sin(t*9)*.06,.1],f:[-.86,.45,.15]},...LEG(.08,.02,8,.02,0)}),
  crouch=(q,t)=>T.B3(q,{hip:[0,-.1,-.03],hips:[16,0,0],chest:[12,0,0],head:[-14,0,0],armL:{u:[.7,-.55,.2],f:[.5,-.4,.6]},armR:{u:[-.7,-.55,.2],f:[-.5,-.4,.6]},legL:{at:[.12,.068,.02],knee:[.25,0,1],out:10},legR:{at:[-.12,.068,-.02],knee:[-.25,0,1],out:10}});
function drawMe(G,k,dt,t){const m=G.me,P=me.P,rate=r=>dt?1-Math.exp(-dt*r):1,out=m.out>0,q=G.next;let x=k.x,y=k.y,z=k.z,spin=0;
  if(T.title){x=0;z=0;y=0}me.up+=((m.air&&!out?1:0)-me.up)*rate(22);me.oops+=((out?1:0)-me.oops)*rate(18);
  if(T.title)T.POSE.cheer(P,t*.8);else T.POSE.ready(P,t);if(me.up>.01){tall(me.A,t);if(m.vy<1)K.blend(me.A,wide(me.B,t),clamp((1-m.vy)/5));K.blend(P,me.A,me.up)}
  const close=q&&q.k!=='spatula'&&!m.air&&!out?clamp((5-q.at)/2.5):0,sq=Math.max(close*.55,m.squash>0?Math.sin(clamp(m.squash/.16)*PI)*.9:0);view.crouch=mix(view.crouch||0,sq,rate(20));if(view.crouch>.02&&!T.title)K.blend(P,crouch(me.A,t),view.crouch);if(me.oops>.01){T.POSE.flail(me.A,t);K.blend(P,me.A,me.oops)}
  view.hurt=out?view.hurt+dt:0;if(out){const f=clamp(view.hurt/1.05),w=view.from||[1,0];y+=Math.sin(f*PI)*1.7;x-=w[0]*Math.sin(f*PI)*1.1;z-=w[1]*Math.sin(f*PI)*.6;spin=ease(f)*TAU*(w[0]||1)}
  const look=T.title?.12:view.turn*.55+(q&&!out?WAYS[q.way][0]*.55:0);me.yaw+=turnTo(look-me.yaw)*rate(9);view.x=x;view.up=y;view.z=z;
  me.at.position.set(x,y,z);me.at.rotation.set(0,me.yaw,0);me.tip.rotation.set(0,0,spin);me.pose(dt,1,20);me.at.updateMatrixWorld(true);
  bub.visible=!!G.power.bubble&&!out&&!T.title;if(bub.visible){const w=Math.sin(t*5)*.03;bub.position.set(x,y+.82,z);bub.scale.set(1+w,1-w,1)}
  if(!T.title)T.shade.put(x,G.top+.03,z,0,0,0,.5-Math.min(.2,m.y*.12))}

/* ---------- drawing one moment ---------- */
function cake(x,y,z,q,u=1,s=1){CAKES[q.c%5].put(x,y,z,0,(q.id||0)*6,0,q.r*u,q.h*s,q.r*u);if(q.good)syrup.put(x,y,z,0,(q.id||0)*9,0,q.r*u*1.004,q.h*s,q.r*u*1.004)}
const WARM=col('#ffc62e');
function draw(G,k,dt,t){const m=G.me,tallS=view.a<.8,c=T.camera;view.turn=tallS?.72:.36;drawMe(G,k,dt,t);
  let y=G.top;const l=G.tower,sq=m.squash>0?Math.sin(clamp(m.squash/.16)*PI):0;for(let i=l.length-1;i>=0&&i>l.length-32;i--){const q=l[i],on=i===l.length-1;y-=q.h;cake(q.x,y,q.z,q,on?1+sq*.05:1,on?1-sq*.14:1)}
  spatula.visible=false;const q=G.next,tp=l[l.length-1];if(q&&!T.title){const[wx,wz]=WAYS[q.way],at=k.at,x=tp.x+wx*at,z=tp.z+wz*at;if(q.k==='spatula'){spatula.visible=true;spatula.position.set(x,G.top+1.15+Math.sin(t*7)*.05,z);spatula.rotation.set(0,wz?PI/2:wx<0?PI:0,0)}
      else{const stop=q.halt>0&&q.at<5.9,j=stop?Math.sin(t*46)*.05:0;cake(x+wx*j,G.top+.015,z+wz*j,q);if(q.gift){GIFT[q.gift].put(x,G.top+q.h,z,0,t*2,0,1.15);halo.put(x,G.top+q.h+.45,z,0,view.turn,0,2.4,undefined,1,WARM)}if(dt&&!stop&&Math.random()<dt*14)T.puff(x+wx*q.r,G.top+.1,z+wz*q.r,'#fff6e0',1,1,.13)}}
  // the camera looks at the tower from one corner and climbs with it
  const want=G.top+.4+m.y*.25;view.y=near(view.y,want,dt||1,5);view.cx=near(view.cx||0,k.x,dt||1,5);view.cz=near(view.cz||0,k.z,dt||1,5);
  if(T.title){c.position.set(tallS?0:.6,2.6,tallS?9.8:7.6);c.lookAt(0,tallS?.1:.35,0)}else{const D=tallS?17.5:13.2,a=view.turn;c.position.set(view.cx+Math.sin(a)*D,view.y+(tallS?7.4:4.9),view.cz+Math.cos(a)*D);c.lookAt(view.cx,view.y+(tallS?.4:.5),view.cz)}
  const H=T.title?0:view.y,sky=skyAt(H);T.scene.background.copy(sky);T.scene.fog.color.copy(sky);T.scene.fog.near=mix(24,40,clamp((H-20)/10));T.scene.fog.far=mix(95,140,clamp((H-20)/10));const dark=clamp((H-24)/14);T.sun.intensity=mix(2.2,1.9,dark);T.hemi.intensity=mix(2.1,1.75,dark);
  bunting.visible=table.visible=top.visible=pond.visible=H<24;if(H<26)for(let i=0;i<28;i++){const a=(i/28-.5)*PI*1.25+.35,r=19+noise(i)*13;tree.put(-Math.sin(a)*r,GROUND,-Math.cos(a)*r+2,0,i,0,1.3+noise(i+7)*.9)}
  for(let i=0;i<46;i++){const yy=9+noise(i*3)*30,x=((noise(i*7)*80+t*(.4+noise(i)*.5))%80)-46,z=-9-noise(i*5)*26;if(Math.abs(yy-H)<24)white.put(x,yy,z,0,.3,0,.8+noise(i+2)*1.1)}
  for(let i=0;i<5;i++)bloon.put(-22+i*8.4+Math.sin(t*.2+i)*1.2,7+(i*7.3)%19+Math.sin(t*.5+i*2)*.4,-15-noise(i)*9,0,t*.1+i,0,.85,undefined,undefined,BLOON[i%4]);
  for(let i=0;i<8;i++){const x=((noise(i*9)*60+t*2.6)%60)-34;bird.put(x,6+noise(i*4)*16+Math.sin(t*2+i)*.3,-9-noise(i)*7,0,0,Math.sin(t*2+i)*.08,.9,.9+Math.sin(t*11+i*2)*.25,.9)}
  if(dark>0)for(let i=0;i<100;i++)dots.put((noise(i*3)-.6)*100,20+noise(i*5+1)*62,-46,0,0,0,(.07+noise(i+9)*.13)*(1+.3*Math.sin(t*3+i))*dark);moon.visible=dark>0;moon.material.opacity=dark;moon.position.set(tallS?-31:-24,Math.max(52,H+5),-44);
  if(H>38)for(let i=0;i<16;i++)white.put((i%8)*7-34+Math.sin(i*5)*2,H-9-noise(i)*3,-7-noise(i+3)*13,0,.3,0,1.4+noise(i)*.8);
  T.sun.position.set(view.cx-7,H+16,view.cz+10);T.sun.target.position.set(view.cx,H-1,view.cz)}

/* ---------- what the rules say happened ---------- */
// words that pop up stay beside the student while the tower grows: this place is read anew in every picture
const BY={valueOf:()=>(view.up||0)+1.7},CRUMB=['#f5cd86','#f1c98e','#8f5a38','#ffc2d2','#f0bd62'];
function happened(e,G){const m=G.me,{x,z}=m,y=G.top,s=T.sound,sx=view.a<.8?1.9:2.2;switch(e.k){
  case'place':if(e.first){T.say(PLACES[0].n,PLACES[0].say,2);break}s('place');T.say(PLACES[e.i].n,e.heal?'A heart back':PLACES[e.i].say,1.8);break;
  case'send':s('send');break;case'dash':s('dash');break;case'jump':s('jump');T.puff(x,y+.05,z,'#fff6e0',4,1.6,.13);break;case'thud':s('thud',80);break;case'missed':s('missed');break;
  case'land':s('land');T.puff(x,y,z,'#fff6e0',7,2.6,.16);if(e.good){s('perfect',0,e.row);T.pop(`${e.row>1?`Perfect x${Math.min(5,e.row)}`:'Perfect!'} +${e.p}`,x+sx,BY,z,'#ffd23a');T.burst(x,y+.1,z,12+Math.min(12,e.row*2),4.2,.1)}else T.pop(`${Math.abs(e.off)<.8?'Nice!':'Wobbly!'} +${e.p}`,x+sx,BY,z);break;
  case'duck':view.spat=(view.spat||0)+1;s('duck');T.pop('Smart! +15',x+sx,BY,z,'#bff0ff');break;
  case'item':s('power');T.say(POWERS[e.p].n,{slow:'Everything gets slow and sticky',bubble:'Takes one bump for you',gold:'Double points'}[e.p],1.3);T.burst(x,y+1,z,12,3.4,.08);break;
  case'crash':case'saved':{const q=e.q,[wx,wz]=WAYS[q.way];view.from=[wx,wz];view.hurt=0;if(q.k!=='spatula')for(let i=0;i<26;i++)T.drop(x+wx*1.2+J(1.6),y+.3,z+wz*1.2+J(1),i%3?CRUMB[q.c%5]:'#fff0a0',5,.2,.9);if(e.k==='saved'){s('saved');T.pop('Bubble saved you!',x+sx,BY,z,'#8fe3ff');break}s('crash');T.shake(.35);T.pop(q.k==='spatula'?'Bonk!':'Splat!',x+sx,BY,z,'#bff0ff');if(G.hearts>0)T.say(G.hearts===1?'Last heart':`${G.hearts} hearts left`,{spatula:'Stay down when the spatula comes',stop:'Wait until it moves again',thick:'Thick ones need an early jump'}[q.k]||'Jump just before it reaches you',1.3);break}
  case'spent':s('spent');break;case'back':s('back');break}}
T.open([me]).then(()=>{Object.assign(T,{me,view,PLACES,draw})}).catch(failed);
