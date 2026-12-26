/* The look, the sound and the controls of Museum Dash. What counts is decided in museum-rules.js; this draws it.
   The museum is cut open like a doll's house: one cell of the rules is S wide, the student is at z = 0, the front of the walls at z = FRONT. Everything is made in code. */
import {kit,failed,THREE,K,PI,TAU,V,clamp,mix,ease,J,near,noise,turnTo,LOOK,HOST,part,rod,ring,box,orb,bar,slab,flat,star,shift,solid,shiny,soft,glow,mesh} from './arcade-kit.js?v=202612261146';
import {newGame,PLACES,PLACE,POWERS,DIRS,W,beamOn} from './museum-rules.js?v=202612261146';
const col=c=>new THREE.Color(c),S=1.6,SIZE=1.36,FRONT=.8,X=x=>(x-4)*S,Y=y=>y*S;

/* ---------- pictures for the bar on top ---------- */
const HEART='<path d="M40 70C14 50 6 38 6 25a17 17 0 0 1 34-5 17 17 0 0 1 34 5c0 13-8 25-34 45z" fill="#ff5d6c" stroke="#8c1c33" stroke-width="4"/>',STAR='<path d="M40 5l10 22 24 3-18 16 5 24-21-12-21 12 5-24L6 30l24-3z" fill="#ffd23a" stroke="#a86a00" stroke-width="4" stroke-linejoin="round"/>',
  ICON={freeze:'<g stroke="#8fe3ff" stroke-width="8" stroke-linecap="round"><path d="M40 7v62M13 22l54 32M67 22L13 54"/></g>',magnet:'<path d="M12 10v28a28 28 0 0 0 56 0V10H50v28a10 10 0 0 1-20 0V10z" fill="#ff4f5e"/><path d="M12 10h18v13H12zM50 10h18v13H50z" fill="#fff"/>',bubble:'<circle cx="40" cy="38" r="29" fill="#8fe3ff" opacity=".6" stroke="#fff" stroke-width="5"/><path d="M24 29c3-7 8-10 14-11" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round"/>'},svg=(s,l='')=>`<svg viewBox="0 0 80 76" ${l?`role="img" aria-label="${l}"`:'aria-hidden="true"'}>${s}</svg>`;
const SIDE=['up','right','down','left'],KEY={ArrowUp:'up',KeyW:'up',ArrowDown:'down',KeyS:'down',ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',Space:'up'};

let T,me,view={y:0,x:0};
const T_=await kit({id:'museum',name:'Museum Dash',tag:'Your magnet shoes pull you from wall to wall. Dash through the museum at night, grab the stars and stay above the foam!',over:'What a night!',fov:34,after:1100,
  how:['<kbd>←</kbd><kbd>↑</kbd><kbd>→</kbd><kbd>↓</kbd>dash until a wall stops you','Wait for a gap in the light beams'],touch:['Swipe to dash until a wall stops you','Wait for a gap in the light beams'],
  newGame,snap:G=>({x:G.me.x,y:G.me.y,foam:G.foam,jump:[G.me.out>0].join()}),
  press:(c,G)=>{if(KEY[c])G.go(KEY[c])},swipe:(d,G)=>G.go(SIDE[d]),
  // a tap or a click beside the student works too: it dashes to that side
  tap:(x,y,G)=>{const p=V(X(G.me.x),Y(G.me.y),0).project(T.camera),dx=x-(p.x+1)/2*innerWidth,dy=y-(1-p.y)/2*innerHeight;if(Math.hypot(dx,dy)>14)G.go(Math.abs(dx)>Math.abs(dy)?dx>0?'right':'left':dy<0?'up':'down')},
  tune:{bpm:126,fast:G=>120+Math.min(44,G.far*.09),key:G=>[0,3,5,-2][G.place%4],bass:[0,null,0,3,null,5,null,3,0,null,0,7,null,5,3,null],high:[12,null,15,null,19,null,17,15,12,null,15,null,22,19,null,17]},
  sounds:({tone,hiss,notes})=>({dash:()=>{hiss(700,2600,.13,.17,1.3);tone(240,520,.09,.09,'triangle')},land:()=>{tone(190,110,.08,.24,'triangle');hiss(900,300,.05,.14,1)},turn:()=>tone(180,140,.06,.08,'triangle'),coin:n=>tone(760*2**((n%12)/12),780*2**((n%12)/12),.09,.09,'triangle'),zap:()=>{tone(900,120,.3,.16,'sawtooth');hiss(3000,500,.25,.2)},bonk:()=>{tone(320,90,.2,.26,'triangle');tone(1200,700,.12,.08,'square',.05)},foam:()=>{hiss(700,200,.4,.35,.7);tone(300,140,.3,.14,'sine')},saved:()=>{notes([1568,1319,1047],.14,.12,.05);hiss(5200,2200,.3,.18)},spent:()=>tone(520,260,.2,.1,'triangle'),place:()=>notes([523,659,784,1047,1319],.24,.12,.08),back:()=>tone(330,620,.14,.08,'triangle')}),
  hint:(G,t)=>{if(G.me.out||G.me.dir)return'';const w=G.way.find(q=>q.x===G.me.x&&q.y===G.me.y);return G.dashes<3&&w?t?`Swipe ${w.go}!`:`<kbd>${{up:'↑',left:'←',right:'→'}[w.go]}</kbd> to dash ${w.go}!`:''},
  info:G=>{T.$('end').querySelector('h2').textContent=G.far<25?'A short visit!':G.far<150?'Good dash!':'What a night!';return`${G.got} star${G.got===1?'':'s'}, ${Math.round(G.far*1.5)} meters up, as far as the ${PLACES[Math.min(3,G.place)].n}`},
  hud(G,dt,set){const l=Object.keys(POWERS).filter(k=>G.power[k]>0),n=k=>POWERS[k].secs?Math.ceil(G.power[k]):'';set('more',[G.hearts,G.got,l.map(k=>k+n(k)).join()].join('|'),()=>T.$('more').innerHTML=`<div role="img" aria-label="${G.hearts} hearts">${innerWidth<620?svg(HEART)+G.hearts:svg(HEART).repeat(Math.max(0,G.hearts))}</div><div role="img" aria-label="${G.got} stars">${svg(STAR)}${G.got}</div>${l.map((k,i)=>`<div class="pw" style="--i:${i}" role="img" aria-label="${POWERS[k].n}">${svg(ICON[k])}${n(k)}</div>`).join('')}`);set('place',G.place%4,v=>T.$('where').textContent=PLACES[v].n)},
  resize(a){view.a=a},wipe(){view.fresh=true;view.hurt=0;view.land=0;if(me)me.again()},draw,happened});
T=T_;T.camera.far=120;T.camera.near=2;const {many,halo}=T;

/* ---------- the building: stones, the wall behind the tunnels, ledges ---------- */
const HALL=[{a:'#e9c894',b:'#e2bd84',back:'#a8704a',edge:'#fff4da'},{a:'#4a5fc4',b:'#4458b8',back:'#343c86',edge:'#9fdcff'},{a:'#f3e8e4',b:'#eadbd6',back:'#b84a60',edge:'#f0c050'},{a:'#7a55c4',b:'#7049ba',back:'#43307e',edge:'#7ff0e0'}].map(q=>Object.fromEntries(Object.entries(q).map(([k,v])=>[k,col(v)]))),hall=y=>HALL[Math.floor(Math.max(0,y)/PLACE)%4];
const stone=many([box('#e4e4e4',0,0,-.1,S,S,FRONT*2-.2),box('#ffffff',0,0,FRONT-.16,S*.94,S*.94,.32)],soft,360,true),behind=many([box('#ffffff',0,0,-FRONT-.05,S,S,.1),box('#d8d8d8',0,-S*.2,-FRONT+.02,S,.07,.06)],soft,150,false,true),edge=many([box('#ffffff',0,-S/2-.03,.03,S+.1,.13,FRONT*2+.08)],soft,300,false,true);
/* ---------- what is shown in the glass cases ---------- */
const frame=many([part(slab(S*2-.34,S*2-.34,.12,.14,.04),'#ffffff',[0,0,0])],soft,44,false,true),glass=many([part(slab(S*2-.66,S*2-.66,.08,.1,.02),'#ffffff',[0,0,.06])],soft,44,false,true),FR=['#b07a3e','#8fb8ff','#f0c050','#b48cff'].map(col),BG=['#5b3a26','#141a48','#fff7ea','#1e1545'].map(col);
const bone='#fff6e2',SHOW=[
  // the skull of a dinosaur, an ammonite
  [orb(bone,-.25,.2,.1,.52,.45,.22),part(slab(.95,.34,.3,.12,.05),bone,[.42,.05,.1]),part(slab(.95,.17,.26,.07,.04),bone,[.33,-.36,.1],[0,0,-.12]),orb('#5b3a26',-.12,.3,.3,.14,.14,.07),orb('#5b3a26',.72,.14,.26,.06,.05,.05),...[0,1,2,3,4].map(i=>part(new THREE.ConeGeometry(.055,.17,6),'#ffffff',[.1+i*.17,-.18,.2],[PI,0,0]))],
  [...Array.from({length:22},(_,i)=>{const a=i*.5,r=.12+i*.032;return orb(i%2?'#ffb86a':'#f2a04c',Math.cos(a)*r,Math.sin(a)*r,.08,.07+i*.0085,.07+i*.0085,.13)})],
  // a planet with a ring, a rocket
  [orb('#ffb35c',0,0,.12,.56,.56,.3),part(ring(.86,.07,36),'#ffe9b8',[0,0,.16],[1.15,.3,0],[1,1,.5]),orb('#ff8f5c',-.15,.2,.36,.22,.1,.05),...[[-.85,.8],[.9,.75],[-.8,-.85],[.75,-.9]].map(([x,y])=>orb('#ffffff',x,y,.1,.05))],
  [...shift([part(rod(.26,.3,.85,18),'#ffffff'),part(new THREE.ConeGeometry(.26,.5,18),'#ff5d6c',[0,.67,0]),orb('#58c8ff',0,.14,.24,.13,.13,.08),part(flat([[0,0],[.34,-.32],[0,.36]],.05,.01),'#ff5d6c',[.22,-.3,0]),part(flat([[0,0],[-.34,-.32],[0,.36]],.05,.01),'#ff5d6c',[-.22,-.3,0]),part(new THREE.ConeGeometry(.2,.5,14),'#ffc62e',[0,-.66,0],[PI,0,0])],0,.02,.12)].map(g=>g.rotateZ(-.5)),
  // a painting, a vase
  [box('#ffd23a',-.45,.35,.07,.8,.9,.03),box('#36a0e8',.5,.45,.08,.7,.7,.03),box('#ff5d6c',.3,-.5,.09,1.1,.7,.03),orb('#1b2440',-.4,-.35,.12,.28,.28,.03),orb('#ffffff',.5,.45,.13,.18,.18,.03),bar('#1b2440',[-.9,.9,.14],[.9,-.2,.14],.03)],
  [part(new THREE.LatheGeometry([[0,-.75],[.3,-.75],[.34,-.68],[.6,-.1],[.55,.25],[.22,.5],[.2,.7],[.32,.85]].map(p=>new THREE.Vector2(...p)),24),'#3f8fe0',[0,-.05,.1],[0,0,0],[1,1,.35]),part(ring(.6,.05,24),'#ffffff',[0,-.13,.1],[PI/2,0,0],[1,.38,1]),part(ring(.5,.04,24),'#ffd23a',[0,.24,.1],[PI/2,0,0],[1,.38,1])],
  // crystals, a crown
  [[0,.1,.3,1.25,'#7ff0e0',0],[-.42,-.15,.22,.9,'#58c8ff',.4],[.42,-.12,.23,.95,'#ff8fd0',-.4],[.75,-.4,.15,.55,'#7ff0e0',-.8],[-.76,-.42,.15,.55,'#ffd23a',.8]].map(([x,y,r,h,c,z])=>[part(new THREE.CylinderGeometry(r,r,h*.7,6),c,[x,y,.12],[0,.3,z],[1,1,.6]),part(new THREE.ConeGeometry(r,h*.35,6),'#ffffff',[x-Math.sin(z)*h*.52,y+Math.cos(z)*h*.52,.12],[0,.3,z],[1,1,.6])]).flat(),
  [part(flat([[-.75,-.45],[.75,-.45],[.9,.5],[.42,.05],[0,.75],[-.42,.05],[-.9,.5]],.14,.04),'#ffc62e',[0,0,.02]),box('#fff0a0',0,-.4,.2,1.5,.16,.06),...[[-.9,.55,'#ff5d6c'],[0,.8,'#58c8ff'],[.9,.55,'#7cf06a']].map(([x,y,c])=>orb(c,x,y,.12,.13)),orb('#ff5d6c',0,-.05,.2,.15,.15,.08)]].map(l=>many(l,shiny,44));
/* ---------- beams, guards, stars, helpers, foam ---------- */
const lamp=many([part(rod(.2,.26,.2,14),'#5a6282',[0,S/2-.12,0]),orb('#ffffff',0,S/2-.24,0,.13,.09,.13)],soft,40),ray=many(new THREE.CylinderGeometry(.085,.085,S-.5,10),new THREE.MeshBasicMaterial({toneMapped:false}),40),rays=many(new THREE.CylinderGeometry(.22,.22,S-.45,12),new THREE.MeshBasicMaterial({toneMapped:false,transparent:true,opacity:.35,depthWrite:false}),40),PINK=col('#ff4fb0'),RED=col('#ff86c8'),DIM=col('#8a90b0');
const guard=many([orb('#f4f7ff',0,0,0,.42,.36,.4),part(rod(.44,.44,.1,24),'#ff9f2e',[0,-.05,0]),part(slab(.52,.24,.1,.11,.02),'#1b2440',[0,.08,.35],[-.1,0,0]),orb('#7ff0ff',-.12,.09,.41,.065,.075,.03),orb('#7ff0ff',.12,.09,.41,.065,.075,.03),bar('#8a94b4',[0,.32,0],[0,.52,0],.025),orb('#ff5d6c',0,.55,0,.065),part(new THREE.ConeGeometry(.2,.2,14),'#8fe3ff',[0,-.42,0],[PI,0,0])],shiny,14,true),
  door=many([box('#ffc62e',0,0,FRONT-.05,.34,1.12,.3),box('#1b2440',0,.33,FRONT+.11,.35,.16,.02,0,0,.5),box('#1b2440',0,0,FRONT+.11,.35,.16,.02,0,0,.5),box('#1b2440',0,-.33,FRONT+.11,.35,.16,.02,0,0,.5)],soft,28);
const gem=many([part(star(.3,.5,.13),'#ffffff',[0,0,0])],new THREE.MeshStandardMaterial({vertexColors:true,roughness:.3,emissive:'#7a4a00'}),190),GOLD=col('#ffcf30');
const GIFT={freeze:many([part(slab(.62,.62,.6,.1,.05),'#a8e8ff',[0,0,0]),...[0,1,2].map(i=>part(rod(.035,.035,.46,6),'#ffffff',[0,0,.32],[0,0,i*PI/3]))],shiny,3),magnet:many([part(ring(.24,.11,20,PI),'#ff4f5e',[0,-.05,0],[0,0,PI]),...[-1,1].flatMap(s=>[part(rod(.11,.11,.2,12),'#ff4f5e',[s*.24,.05,0]),part(rod(.112,.112,.14,12),'#ffffff',[s*.24,.22,0])])],shiny,3),bubble:many([orb('#8fe3ff',0,0,0,.36),orb('#ffffff',-.12,.14,.26,.09,.06,.05)],new THREE.MeshStandardMaterial({vertexColors:true,transparent:true,opacity:.75,roughness:.1}),3)};
const film=new THREE.MeshStandardMaterial({color:'#bff0ff',transparent:true,opacity:.24,roughness:.08,metalness:.1,depthWrite:false}),bub=new THREE.Mesh(new THREE.SphereGeometry(.95,28,20),film);T.scene.add(bub);
const suds=many(new THREE.SphereGeometry(1,16,12),new THREE.MeshLambertMaterial({color:'#ffffff',emissive:'#5a7fa8',emissiveIntensity:.35}),90),pool=new THREE.Mesh(new THREE.BoxGeometry(60,40,1.6),new THREE.MeshLambertMaterial({color:'#cfeaff',emissive:'#5a7fa8',emissiveIntensity:.35}));T.scene.add(pool);const FOAM=['#ffffff','#e4f4ff','#d2ebff'].map(col),ICE=['#b8ecff','#9fe0ff','#cdf4ff'].map(col);

/* ---------- the student ---------- */
me=await T.student(HOST&&HOST.look||LOOK,SIZE);Object.assign(me,{fly:0,oops:0,turn:0,yaw:.2});
// the shoes pull: feet first, legs straight, the arms trail behind
const pull=(q,t)=>T.B3(q,{hips:[-4,0,0],chest:[-6,Math.sin(t*20)*3,0],head:[4,0,0],armL:{u:[.62,.78,.1],f:[.4,.9,.12+Math.sin(t*22)*.08]},armR:{u:[-.62,.78,.1],f:[-.4,.9,.12-Math.sin(t*22)*.08]},legL:{at:[.07,.03,.03],knee:[.1,0,1],pitch:6},legR:{at:[-.07,.05,-.03],knee:[-.1,0,1],pitch:6}}),
  duck=(q,t)=>T.B3(q,{hip:[0,-.11,-.03],hips:[18,0,0],chest:[14,0,0],head:[-18,0,0],armL:{u:[.75,-.5,.2],f:[.5,-.3,.6]},armR:{u:[-.75,-.5,.2],f:[-.5,-.3,.6]},legL:{at:[.14,.068,.03],knee:[.3,0,1],out:14},legR:{at:[-.14,.068,-.03],knee:[-.3,0,1],out:14}});
const LEAN=f=>f[1]<0?0:f[1]>0?PI:f[0]*PI/2;
function drawMe(G,k,dt,t){const m=G.me,P=me.P,rate=r=>dt?1-Math.exp(-dt*r):1,out=m.out>0;let x=k.x,y=k.y,spin=0;me.fly+=((m.dir&&!out?1:0)-me.fly)*rate(34);me.oops+=((out?1:0)-me.oops)*rate(20);
  if(T.title)T.POSE.cheer(P,t*.8);else T.POSE.ready(P,t);if(me.fly>.01)K.blend(P,pull(me.A,t),me.fly);const sq=m.land>0&&!out?Math.sin(clamp(1-m.land/.14)*PI):0;view.land=mix(view.land||0,sq,rate(40));if(view.land>.02)K.blend(P,duck(me.A,t),view.land);if(me.oops>.01){T.POSE.flail(me.A,t);K.blend(P,me.A,me.oops)}
  if(out){const f=ease(1-m.out/.75);x=mix(m.x,m.ox,f);y=mix(m.y,m.oy,f);spin=ease(1-m.out/.75)*TAU*(view.side||1)}
  const want=LEAN(m.face);if(view.fresh){me.turn=want}me.turn+=turnTo(want-me.turn)*rate(26);me.yaw+=turnTo((T.title?.12:.25)-me.yaw)*rate(10);
  const px=X(x)+Math.sin(me.turn)*(S/2-me.HIP-.02),py=Y(y)-Math.cos(me.turn)*(S/2-me.HIP-.02);view.px=px;view.py=py;
  me.at.position.set(px,py-me.HIP,0);me.at.rotation.set(0,0,0);me.tip.rotation.set(0,me.yaw,me.turn+spin,'ZYX');me.pose(dt,m.dir||out?2:1,24);me.at.visible=!(m.safe>0&&!T.title&&Math.sin(t*26)<-.45);me.at.updateMatrixWorld(true);
  bub.visible=!!G.power.bubble&&!out&&!T.title;if(bub.visible){const w=Math.sin(t*5)*.03;bub.position.set(px,py,0);bub.scale.set(1+w,1-w,1)}}

/* ---------- drawing one moment ---------- */
const CY=col('#8fe3ff');
function draw(G,k,dt,t){const m=G.me,tall=view.a<.8,c=T.camera,rate=r=>dt?1-Math.exp(-dt*r):1;drawMe(G,k,dt,t);
  // the camera follows upwards and lets you see more above than below
  const rows=tall?10.8/S/view.a:7.1,H=rows*S,D=H/2/Math.tan(c.fov*PI/360)+FRONT,ty=Y(m.dir==='up'?mix(m.y,m.ty,.5):m.y)+H*.11,tx=tall?clamp(X(m.dir?mix(m.x,m.tx,.4):m.x),-2.3,2.3):0;view.y=view.fresh?ty:near(view.y,ty,dt,10);view.x=view.fresh?tx:near(view.x,tx,dt,8);view.fresh=false;
  if(T.title){c.position.set(tall?0:.4,Y(1)+(tall?.4:.5),tall?12.5:10.2);c.lookAt(tall?0:.0,Y(1)+(tall?.1:.05),0)}else{c.position.set(view.x*1.02,view.y+.9,D);c.lookAt(view.x,view.y,0)}
  const mid=T.title?1:view.y/S,half=T.title?(tall?4.5:3.5):rows/2+1.3,wide=(T.title?(tall?3:6):half*view.a+.6),cx=T.title?4:4+view.x/S,y0=Math.floor(mid-half),y1=Math.ceil(mid+half),x0=Math.floor(cx-wide),x1=Math.ceil(cx+wide);
  for(let y=y0;y<=y1;y++){const h=hall(y);for(let x=x0;x<=x1;x++){if(!G.open(x,y)){stone.put(X(x),Y(y),0,0,0,0,1,1,1,(x+y)&1?h.a:h.b);continue}behind.put(X(x),Y(y),0,0,0,0,1,1,1,h.back);for(const[dx,dy,r]of[[0,-1,0],[0,1,PI],[1,0,PI/2],[-1,0,-PI/2]])if(!G.open(x+dx,y+dy))edge.put(X(x),Y(y),0,0,0,r,1,1,1,h.edge)}}
  // glass cases where the wall is thick enough
  if(!T.title)for(let y=Math.floor(y0/3)*3;y<=y1;y+=3)for(let x=x0-((x0%3+3)%3);x<=x1;x+=3){let ok=true;const sx=x+(noise(y*7+x)<.5?0:1);for(let i=0;i<4;i++)if(G.open(sx+(i&1),y+(i>>1)))ok=false;if(!ok||y<-2)continue;const p=Math.floor(Math.max(0,y)/PLACE)%4,X0=X(sx+.5),Y0=Y(y+.5);frame.put(X0,Y0,FRONT+.05,0,0,0,1,1,1,FR[p]);glass.put(X0,Y0,FRONT+.05,0,0,0,1,1,1,BG[p]);SHOW[p*2+(noise(y*3+x*5)<.5?0:1)].put(X0,Y0,FRONT+.16)}
  for(const q of G.stars.values())if(q.y>y0&&q.y<y1)gem.put(X(q.x),Y(q.y),.1,0,t*2.4+q.y*.4,0,1,1,1,GOLD);
  for(const q of G.items)if(!q.got&&q.y>y0&&q.y<y1){const b=Math.sin(t*4)*.06;GIFT[q.k].put(X(q.x),Y(q.y)+b,.15,0,Math.sin(t*2)*.5,0,1.1);halo.put(X(q.x),Y(q.y)+b,-.2,0,0,0,2.2,undefined,1,CY)}
  for(const b of G.beams)if(b.y>y0-1&&b.y<y1+1){const on=beamOn(b,G.t),soon=!on&&beamOn(b,G.t+.45),r=b.flat?PI/2:0,x=X(b.x),y=Y(b.y),lit=on?PINK:soon&&Math.sin(t*40)>0?RED:DIM;lamp.put(x,y,0,0,0,r,1,1,1,lit);lamp.put(x,y,0,0,0,r+PI,1,1,1,lit);
    if(on){const w=1+Math.sin(t*50)*.15;ray.put(x,y,0,0,0,r,w,1,w,RED);rays.put(x,y,0,0,0,r,w,1,w,PINK);halo.put(x,y,.1,0,0,0,1.7,undefined,1,PINK)}else ray.put(x,y,0,0,0,r,soon?.35:.16,1,soon?.35:.16,soon?RED:DIM)}
  for(const b of G.bots)if(b.y>y0-1&&b.y<y1+1){const o=G.botAt(b),x=X(b.x),y=Y(b.y),v=G.botAt(b,G.t+.05)-o;for(const s of[-1,1])door.put(x+s*(S/2+.12),y,0);if(Math.abs(o)<1.45)guard.put(x+o*S,y+Math.sin(t*5+b.id*9)*.05,0,0,clamp(v*9,-1,1)*.5,-clamp(v*9,-1,1)*.16)}
  // the foam from below
  const f=Y(k.foam),ice=G.power.freeze>0,C=ice?ICE:FOAM;pool.visible=!T.title;pool.material.color.set(ice?'#a8e4ff':'#dff1ff');pool.position.set(0,f-20.35,FRONT+.35);if(!T.title&&f>Y(y0)-2)for(let i=0;i<54;i++){const a=(i%27)/26-.5,w=ice?0:Math.sin(t*2.2+i*1.7)*.13;suds.put(view.x+a*(wide*2+2)*S+J(0),f-.32+w-(i>26?.25:0)+noise(i)*.18,FRONT+.4+(i>26?.6:.1),0,0,0,.42+noise(i*3)*.34,undefined,undefined,C[i%3])}if(dt&&!ice&&!T.title&&Math.random()<dt*7&&f>Y(y0)-1)T.puff(view.x+J(wide*2.4),f+.1,1.6,'#ffffff',1,.8,.12);
  const p=hall(mid);T.scene.background.copy(p.back).multiplyScalar(.6);T.scene.fog.color.copy(T.scene.background);T.scene.fog.near=80;T.scene.fog.far=140;T.hemi.intensity=2.15;T.sun.intensity=2;const sx=T.title?0:view.x,sy=T.title?Y(1):view.y;T.sun.position.set(sx-7,sy+11,24);T.sun.target.position.set(sx,sy,0)}

/* ---------- what the rules say happened ---------- */
// words that pop up stay beside the student: this place is read anew in every picture
const BY={valueOf:()=>(view.py||0)+(view.a<.8?1.5:1.25)},side=()=>({valueOf:()=>(view.px||0)+((view.px||0)>0?-2:2)});
function happened(e,G){const m=G.me,s=T.sound,x=X(m.x),y=Y(m.y);switch(e.k){
  case'place':if(e.first){T.say(PLACES[0].n,PLACES[0].say,1.6);break}s('place');T.say(PLACES[e.i%4].n,e.heal?'A heart back':e.i<4?PLACES[e.i].say:'And up you go!',1.6);break;
  case'dash':{s('dash',50);const[dx,dy]=DIRS[e.d];T.puff(X(e.x)-dx*.5,Y(e.y)-dy*.5,.2,'#ffffff',4,1.8,.12);break}case'turn':s('turn');break;
  case'land':s('land',50);T.puff(X(e.x)+e.d[0]*.6,Y(e.y)+e.d[1]*.6,.3,'#fff6e0',5,2.2,.12);break;
  case'star':s('coin',35,e.n);if(e.n%3===0)T.drop(X(e.x),Y(e.y),.4,'#ffe27a',2.4,.09,.4);break;
  case'item':s('power');T.say(POWERS[e.p].n,{freeze:'The foam stands still',magnet:'Stars fly to you',bubble:'Takes one bump for you'}[e.p],1.2);T.burst(X(e.x),Y(e.y),.5,12,3.4,.09);break;
  case'saved':s('saved');T.pop('Bubble saved you!',side(),BY,0,'#8fe3ff');T.burst(x,y,.5,14,4,.09,['#bff0ff','#ffffff']);break;
  case'crash':view.side=m.x>m.ox?1:-1;s({beam:'zap',bot:'bonk',foam:'foam'}[e.why]);T.shake(.3);T.burst(x,y,.6,14,4,.1,e.why==='foam'?['#ffffff','#bfe8ff']:e.why==='beam'?['#ff8fd0','#ffffff']:['#ffc62e','#ffffff']);T.pop({beam:'Zap!',bot:'Bonk!',foam:'Splash!'}[e.why],side(),BY,0,'#bff0ff');if(G.hearts>0)T.say(G.hearts===1?'Last heart':`${G.hearts} hearts left`,{beam:'Go when the beam is off',bot:'Let the guard fly by first',foam:'Keep going up'}[e.why],1.2);break;
  case'spent':s('spent');break;case'back':s('back');break}}
T.open([me]).then(()=>{Object.assign(T,{me,view,PLACES,draw})}).catch(failed);
