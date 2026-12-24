/* The look and the controls of Yarn Link. The boards, the ways of the yarn and the points are in yarn-rules.js; puzzle-kit.js has what all small puzzle games share.
   The board is always 8 wide and lies around 0,0 on the rug; z comes toward the player. */
import {THREE,P,V,clamp,mix,ease,TAU,J,seeded,part,join,ball,cube,rod,slab,flatSlab,canvas,texture,solid,starGeo,tone,hiss,notes,step5,PAPER,paintWood,signs,makeKit} from './puzzle-kit.js?v=202612240955';
import {newGame,LEVELS} from './yarn-rules.js?v=202612240955';
const O='stroke="#1b2440" stroke-width="3"',yarnI=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" ${O}/><path d="M${x-r*.7} ${y-r*.3}q${r*.8} ${-r*.5} ${r*1.4} ${r*.2}M${x-r*.8} ${y+r*.3}q${r*.8} ${-r*.5} ${r*1.5} ${r*.2}" stroke="#fff" stroke-width="2.5"/>`,POW={
  time:{n:'Late bell',d:'40 more seconds, right now',i:`<circle cx="24" cy="26" r="16" fill="#ffd45a" ${O}/><path d="M24 17v9l6 5" ${O}/><path d="M19 5h10" stroke="#e5453a" stroke-width="5"/>`},
  paw:{n:'Helping paw',d:'Once on every board, a cat lays one yarn for you',i:`<ellipse cx="24" cy="31" rx="12" ry="10" fill="#f59a3c" ${O}/><g fill="#f59a3c" ${O}><circle cx="9" cy="21" r="5"/><circle cx="19" cy="12" r="5"/><circle cx="30" cy="12" r="5"/><circle cx="39" cy="21" r="5"/></g>`},
  gold:{n:'Star yarn',d:'One yarn has stars. Link it last for 300 points more',i:yarnI(24,26,17,'#a45cf5')+`<path d="M36 2l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z" fill="#ffd23a" ${O}/>`},
  begin:{n:'Head start',d:'The longest yarn already lies on every new board',i:`<path d="M10 36V14h26v20" stroke="#2f8bff" stroke-width="6"/><circle cx="10" cy="37" r="7" fill="#2f8bff" ${O}/><circle cx="36" cy="35" r="7" fill="#2f8bff" ${O}/>`},
  snack:{n:'Snack break',d:'Every finished board gives you 8 more seconds',i:`<circle cx="24" cy="25" r="17" fill="#d99a55" ${O}/><g fill="#5a3520"><circle cx="18" cy="19" r="3"/><circle cx="30" cy="22" r="3"/><circle cx="21" cy="32" r="3"/><circle cx="33" cy="32" r="2.500"/></g>`},
  neat:{n:'Tidy hands',d:'A board done in one go is worth 300 more, not 100',i:`<path d="M24 5l5 12 13 1-10 8 3 13-11-7-11 7 3-13L6 18l13-1z" fill="#37c97a" ${O}/><path d="M17 24l5 5 9-9" stroke="#fff" stroke-width="4"/>`}};
const CLOCK='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><circle cx="12" cy="13" r="8.5"/><path d="M12 8.5V13l3 2M9 2h6"/></svg>';
const K=makeKit({id:'yarn3d',win:'YARN',title:'Yarn Link',text:'Link the balls of the same color with yarn. No yarn may cross another one, and every square of the board needs yarn.',
  how:['<kbd>Hold</kbd> the mouse on a ball and draw','or arrow keys, <kbd>Space</kbd> takes the yarn'],howTouch:['Put a finger on a ball and draw to its twin'],
  fov:24,back:'#d9a56c',under:'#c9a890',fill:1.9,sunny:2.1,powers:POW,next:G=>`On to board ${G.n+1} of ${LEVELS.length}. You keep the power until the end`,music:{bpm:92,root:208,swing:.28,chords:[[0,4,7,11],[-3,0,4,7],[5,9,12,16],[2,5,9,12]]},hurry:G=>G.time<25?1.25:1,
  newGame:()=>newGame(),hud:G=>({main:[CLOCK,`${Math.floor(Math.ceil(G.time)/60)}:${String(Math.ceil(G.time)%60).padStart(2,'0')}`,G.time<25],where:`Board ${Math.min(LEVELS.length,G.n+1)} of ${LEVELS.length}`,extra:`${G.filled()} of ${G.room()} squares`,hint:hint(G)}),
  info:G=>`${G.done} ${G.done===1?'board':'boards'} finished, ${G.neat} in one go`,ended:G=>G.won?'Every board is done!':'Time is up',
  sounds:{grab:()=>{tone(300,420,.07,.15,'triangle');hiss(900,1600,.06,.08,1)},lay:n=>{tone(step5(n%14),step5(n%14)*1.01,.09,.1,'triangle');hiss(2600,2000,.03,.05,1)},back:()=>tone(330,260,.05,.09,'triangle'),link:n=>{notes([step5(5+n),step5(7+n),step5(9+n)],.055,.22,.16)},cut:()=>{hiss(4200,1500,.09,.22,1.2);tone(420,190,.12,.1,'square')},purr:()=>{for(let i=0;i<9;i++)tone(68,60,.045,.28,'triangle',i*.055)},meow:()=>{tone(620,880,.12,.14,'sawtooth');tone(880,520,.25,.12,'sawtooth',.11)},gaps:()=>notes([392,370,330],.1,.16,.14)},
  begin(){see=[];sel=-1;pawT=0;dropT=1},happened,draw,key,down,move,up,letGo});
const{mesh,many,scene}=K;
const pawB=K.act('paw','Helping paw','<ellipse cx="12" cy="16" rx="5.500" ry="4.500"/><circle cx="5" cy="10.500" r="1.900"/><circle cx="9.500" cy="6" r="1.900"/><circle cx="14.500" cy="6" r="1.900"/><circle cx="19" cy="10.500" r="1.900"/>',()=>{if(!K.G.paw())K.sound('bad')});
const hint=G=>{if(G.mode!=='play')return'';if(gapT>0)return`Everything is linked, but ${gapN} ${gapN===1?'square is':'squares are'} still empty`;if(K.best>0||G.n>1)return'';if(G.n===1)return G.since<9?'Every square needs yarn. A long way around is often right':'';const l=G.linked();return l<1?`${K.touch()?'Put a finger':'Hold the mouse'} on a ball and draw to its twin`:l<G.ends.length-1?'Yarns may not cross each other':'Fill every square'};

/* ---------- the reading corner ---------- */
const COL=['#f0453a','#2f8dff','#ffca2e','#2fc065','#a45cf5','#ff8a2a','#ff8fc4','#37d3e0','#f7f3ea'],DARK=COL.map(c=>'#'+new THREE.Color(c).multiplyScalar(.5).getHexString()),PALE=COL.map(c=>new THREE.Color('#33407a').lerp(new THREE.Color(c),.3));
const woolG=c=>join([part(ball,c,[0,0,0],[0,0,0],[.29,.29,.29]),...[[0,0,0],[.5,.2,0],[1,.6,0],[1.5,1.1,0],[2.1,.4,.3],[2.6,.9,.8],[.8,1.6,.4]].map((r,i)=>part(new THREE.TorusGeometry(.275-(i%3)*.02,.052,5,18),new THREE.Color(c).multiplyScalar(i%2?1:.84),[0,0,0],r))]);
{const L=[],r=seeded(5);
 L.push(part(flatSlab(8.9,.34,8.9,.55,.09),'#e8b878',[0,.1,0]),part(flatSlab(8.2,.05,8.2,.24,.02),'#232c58',[0,.27,0]));
 for(const[x,z]of[[-4.24,-4.24],[4.24,-4.24],[-4.24,4.24],[4.24,4.24]])L.push(part(rod(.09,.09,.06,14),'#a8703a',[x,.28,z]));
 // baskets full of wool, cushions, books and needles around it
 const basket=(x,z,s,c)=>{for(let i=0;i<5;i++)L.push(part(new THREE.TorusGeometry(1.05+i*.05,.13,8,26),i%2?'#c98d4e':'#b57a3e',[x,.13+i*.2*s,z],[Math.PI/2,0,0],[s,s,s]));L.push(part(rod(1.05,1,.1,26),'#8f5a2c',[x,.3,z],[0,0,0],[s,1,s]));c.forEach((q,i)=>{const a=i*TAU/c.length;L.push(part(woolG(q),'#fff',[x+Math.cos(a)*.55*s,.85*s,z+Math.sin(a)*.55*s],[a,i,0],[1.7*s,1.7*s,1.7*s]))})};
 const tint=(g,c)=>g;basket(-6.6,-3.4,1.15,[]);basket(7,3.1,1.05,[]);
 const cush=(x,z,s,c,d)=>{L.push(part(ball,c,[x,.38*s,z],[0,0,0],[1.5*s,.42*s,1.5*s]),part(ball,d,[x,.76*s,z],[0,0,0],[.16*s,.08*s,.16*s]),part(new THREE.TorusGeometry(1.46*s,.07*s,8,34),d,[x,.38*s,z],[Math.PI/2,0,0]))};cush(6.9,-3,1.05,'#5b8def','#2f5cc0');cush(-11,-1.2,1.2,'#ef6f6c','#b53b3f');cush(11.6,1,1.25,'#62c08a','#2f8a57');cush(-2.6,-8,1.1,'#ffc94f','#d1912a');cush(3.4,-8.4,1.2,'#b07cf0','#7a45bb');cush(-9.8,6.6,1.1,'#5b8def','#2f5cc0');
 for(const[x,z,a,n]of[[10.3,-4.6,.3,3],[-9.4,-6,-.4,4],[4.6,7.6,.2,2],[-4.6,9,.5,3]])for(let i=0;i<n;i++){const c=PAPER[(i+n)%5];L.push(part(slab(2,1.4,.3,.05,.02),c,[x+i*.08,.16+i*.31,z],[-Math.PI/2,0,a+i*.12]),part(cube,'#fff8e8',[x+i*.08,.16+i*.31,z],[0,a+i*.12,0],[1.9,.22,1.44]))}
 mesh(join(L),solid,scene).matrixAutoUpdate=false;
 const W=[];[[-6.6,-3.4,1.15,[0,1,2,3]],[7,3.1,1.05,[4,5,7,6]]].forEach(([x,z,s,c])=>c.forEach((q,i)=>{const a=i*TAU/4+.5,g=woolG(COL[q]);g.applyMatrix4(new THREE.Matrix4().compose(V(x+Math.cos(a)*.56*s,1.02*s,z+Math.sin(a)*.56*s),new THREE.Quaternion().setFromEuler(new THREE.Euler(i,i*2,0)),V(1.75*s,1.75*s,1.75*s)));W.push(g)}));mesh(join(W),solid,scene);
 const rug=mesh(new THREE.CircleGeometry(9,64).rotateX(-Math.PI/2),new THREE.MeshStandardMaterial({roughness:.95,map:texture(canvas(1024,1024,(x,w)=>{const C=['#f7e6c8','#e2725b','#f7e6c8','#3f9c9a','#f7e6c8','#f2b24a','#fbf0dc'];C.forEach((c,i)=>{x.fillStyle=c;x.beginPath();x.arc(512,512,512-[0,26,96,122,196,220,300][i],0,TAU);x.fill()});x.strokeStyle='rgba(90,50,30,.13)';x.lineWidth=2;for(let i=8;i<512;i+=9){x.beginPath();x.arc(512,512,i,0,TAU);x.stroke()}}))}),scene,false);rug.position.set(0,-.05,.4);
 const floor=mesh(new THREE.PlaneGeometry(120,120).rotateX(-Math.PI/2),new THREE.MeshStandardMaterial({map:texture(canvas(512,512,(x,w,h)=>{paintWood('#d9a56c')(x,w,h);x.strokeStyle='rgba(110,60,20,.4)';x.lineWidth=3;for(let i=0;i<8;i++){x.beginPath();x.moveTo(0,i*64);x.lineTo(w,i*64);x.moveTo((i*197)%w,i*64);x.lineTo((i*197)%w,i*64+64);x.stroke()}}),[11,11]),roughness:.7}),scene,false);floor.position.y=-.08}

/* ---------- the board, the yarn and the balls. All are made for squares of 1 and get smaller on bigger boards ---------- */
const Y0=.3,tileM=many(flatSlab(.94,.06,.94,.12,.02),new THREE.MeshStandardMaterial({color:'#fff',roughness:.8}),81,false);tileM.receiveShadow=true;
class Helix extends THREE.Curve{constructor(o){super();this.o=o}getPoint(t,q=V()){const a=t*TAU*1.5+this.o;return q.set(t,Math.cos(a)*.072,Math.sin(a)*.072)}}
const ropeG=join([0,1].map(i=>part(new THREE.TubeGeometry(new Helix(i*Math.PI),12,.088,6),i?'#d2d2d2':'#ffffff'))),wool=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.85}),ropeM=many(ropeG,wool,100),bendM=many(new THREE.SphereGeometry(.158,12,8),new THREE.MeshStandardMaterial({color:'#fff',roughness:.85}),100);
const ballM=many(woolG('#ffffff'),wool,20),badgeM=many(rod(.2,.2,.03,22),new THREE.MeshStandardMaterial({color:'#fff',roughness:.7}),20,false),signM=signs(.02).slice(0,9).map(g=>many(g,new THREE.MeshBasicMaterial({color:'#ffffff'}),2,false)),ringM=many(new THREE.TorusGeometry(.5,.045,6,4).rotateZ(Math.PI/4).rotateX(Math.PI/2),new THREE.MeshBasicMaterial({color:'#ffffff'}),1,false),starM=many(starGeo(.17,.05),new THREE.MeshStandardMaterial({color:'#ffd23a',emissive:'#ff9d00',emissiveIntensity:.5,roughness:.3}),2);
/* the cat: curled up over two squares, its head lies on its paws. +x is where the head is */
const FUR='#f59a3c',STR='#cf6d1c',CREAM='#fff0d8',cat=new THREE.Group(),catHead=new THREE.Group();scene.add(cat);cat.add(catHead);
const catB=mesh(join([part(ball,FUR,[-.2,.3,-.03],[0,0,0],[.72,.36,.41]),part(ball,FUR,[-.55,.27,.02],[0,0,0],[.4,.32,.4]),...[-.62,-.38,-.14,.1].map((x,i)=>part(new THREE.TorusGeometry(.335-(i===0?.03:0),.03,6,16,Math.PI*.72),STR,[x,.31,-.03],[0,Math.PI/2,0],[1.12,1.06,1]).rotateX(.0)),
  part(ball,CREAM,[.42,.12,.28],[0,.3,0],[.24,.1,.11]),part(ball,CREAM,[.5,.12,-.16],[0,-.2,0],[.22,.1,.1]),part(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(-.9,.16,.1),V(-.82,.13,.38),V(-.45,.12,.47),V(-.05,.12,.43)]),18,.085,8),FUR,[0,0,0]),part(ball,CREAM,[-.02,.12,.425],[0,0,0],[.12,.088,.09])]),solid,cat);
const headG=join([part(ball,FUR,[0,0,0],[0,0,0],[.31,.27,.32]),part(ball,CREAM,[.2,-.09,0],[0,0,0],[.13,.1,.17]),part(ball,'#e8728a',[.325,-.045,0],[0,0,0],[.025,.022,.035]),...[-1,1].flatMap(s=>[part(new THREE.ConeGeometry(.115,.22,4),FUR,[-.03,.27,s*.18],[s*.2,.78,0]),part(new THREE.ConeGeometry(.065,.14,4),'#ffb9a8',[.03,.255,s*.18],[s*.2,.78,-.1]),part(new THREE.TorusGeometry(.055,.014,6,12,Math.PI),'#3a2418',[.283,.03,s*.125],[0,Math.PI/2+s*-.35,Math.PI])]),...[-.09,0,.09].map(z=>part(slab(.035,.13,.03,.012,.005),STR,[.1,.255,z],[0,0,-1.1]))]);mesh(headG,solid,catHead);
/* the paw that helps: it comes in from above and pulls the yarn along */
const paw=mesh(join([part(ball,FUR,[0,.2,0],[0,0,0],[.3,.24,.33]),part(rod(.2,.27,3.4,18),FUR,[0,1.75,-.55],[-.3,0,0]),...[.6,1.1,1.6,2.1].map(y=>part(new THREE.TorusGeometry(.245-(y-.6)*.022,.03,6,20),STR,[0,.1+y,-.04-(y)*.31],[Math.PI/2-.3,0,0])),...[-.18,0,.18].map(x=>part(ball,CREAM,[x,.12,.22],[0,0,0],[.105,.1,.13]))]),solid,scene);paw.visible=false;

/* ---------- what happened ---------- */
let see=[],sel=-1,pawT=0,pawC=0,dropT=0,gapT=0,gapN=0,pointT=0,purrT=0,linkT=[],wave=0;const S=()=>8/K.G.N,at=i=>[(i%K.G.N-(K.G.N-1)/2)*S(),(Math.floor(i/K.G.N)-(K.G.N-1)/2)*S()],colr=c=>COL[c];
function happened(e){const G=K.G;switch(e.k){
  case'grab':K.sound('grab');gapT=0;see[e.c]=Math.min(see[e.c]||1,G.L[e.c].length);break;case'lay':K.sound('lay',25,e.len);break;case'back':K.sound('back');see[e.c]=G.L[e.c].length;break;
  case'link':{K.sound('link',30,e.n);linkT[e.c]=.6;const[x,z]=at(e.i);K.burst(x,.7,z,10,[colr(e.c),'#fff'],2.2,.09);K.flash(x,.8,z,colr(e.c),2.2,.35);pointT=.8;if(G.mode==='play')me.cheer(.5);break}
  case'cut':{K.sound('cut');const[x,z]=at(e.i);see[e.c]=G.L[e.c].length;K.burst(x,.6,z,6,[COL[e.c]],1.5,.08);break}
  case'purr':{K.sound('purr',500);purrT=1.4;const[x,z]=at(G.cat[0]);K.pop(x,1.4,z,'Purrr','#ffe1b8',24);break}
  case'gaps':K.sound('gaps');gapT=4;gapN=e.n;break;case'paw':K.sound('meow');pawT=1.15;pawC=e.c;see[e.c]=1;G.L.forEach((l,c)=>see[c]=Math.min(see[c]||0,l.length));break;
  case'clear':K.sound('win');K.say(e.neat?'Done in one go!':'All linked up!',`${e.pts} points${e.gold?', star yarn last':e.quick>0?`, ${e.quick} of them for being quick`:''}`,1.7);K.burst(0,1,0,60,PAPER,5.5,.16);me.cheer(1.9);wave=1.6;gapT=0;break;
  case'board':see=G.L.map(()=>0);linkT=[];dropT=1;sel=-1;gapT=0;wave=0;break;case'tick':K.sound('tick');break;case'over':if(G.won){me.cheer(9);K.burst(0,1,0,90,PAPER,7,.17)}else me.sad(9);break}}

/* ---------- controls ---------- */
const ray=new THREE.Raycaster(),plane=new THREE.Plane(V(0,1,0),-.55),hit=V();
function square(x,y,out){const G=K.G;ray.setFromCamera({x:x/innerWidth*2-1,y:1-y/innerHeight*2},K.camera);if(!ray.ray.intersectPlane(plane,hit))return-1;let a=Math.floor((hit.x+4)/S()),b=Math.floor((hit.z+4)/S());if(!out&&(a<0||b<0||a>=G.N||b>=G.N))return-1;return clamp(b,0,G.N-1)*G.N+clamp(a,0,G.N-1)}
function down(x,y){const i=square(x,y);sel=-1;if(i>=0)K.G.grab(i)}
function move(x,y,h){if(h&&K.G.cur>=0)K.G.pull(square(x,y,true))}
function up(){K.G.drop()}function letGo(){if(K.G&&sel<0)K.G.drop()}
function key(c,again){const G=K.G,d={ArrowRight:[1,0],KeyD:[1,0],ArrowLeft:[-1,0],KeyA:[-1,0],ArrowUp:[0,-1],KeyW:[0,-1],ArrowDown:[0,1],KeyS:[0,1]}[c];if(c==='KeyH'&&!again&&!pawB.hidden){pawB.click();return}if(sel<0){if(d||c==='Space'||c==='Enter'){G.drop();sel=G.ends[Math.max(0,G.ends.findIndex((_,i)=>!G.full(i)))][0]}return}
  if(d){const x=sel%G.N+d[0],y=Math.floor(sel/G.N)+d[1];if(x<0||y<0||x>=G.N||y>=G.N)return;const i=y*G.N+x;if(G.cur>=0){const k=G.cur;if(!G.step1(i)){K.sound('bad',120);return}sel=i;if(G.mode==='play'&&G.full(k))G.drop()}else{sel=i;K.sound('click')}}
  else if((c==='Space'||c==='Enter')&&!again){if(G.cur>=0)G.drop();else if(!G.grab(sel))K.sound('bad')}}

/* ---------- drawing one moment ---------- */
let me=null;
function draw(G,dt,t){const T=innerHeight>innerWidth*1.02,sm=innerHeight<430,D=[0,-1.75,-1],s=S();
  if(T)K.fit([[-4.5,0,-6.6],[4.5,0,-6.6],[-4.5,0,4.6],[4.5,0,4.6],[-1,3.2,-6.2]],D,K.title?{top:innerHeight*.13,bottom:innerHeight*.27,left:6,right:6}:{top:innerHeight*.17,bottom:80,left:4,right:4});
  else K.fit([[-7.4,0,3.9],[4.7,0,-4.5],[-4.7,0,4.6],[7.4,0,3],[-6.4,3,2]],D,K.title?{top:innerHeight*.15,bottom:innerHeight*.27,left:10,right:10}:{top:sm?46:66,bottom:sm?8:16,left:10,right:10});
  K.lamp([-6,16,7],[0,0,0],10.5,42);dropT=Math.max(0,dropT-dt*1.6);gapT-=dt;pointT-=dt;purrT-=dt;wave-=dt;
  const all=[tileM,ropeM,bendM,ballM,badgeM,ringM,starM,...signM];for(const g of all)g.begin();
  const own=Array(G.N*G.N).fill(-1);G.L.forEach((l,c)=>{see[c]=l.length?Math.min(l.length,Math.max(1,(see[c]||1)+dt*(pawT>0&&pawC===c?l.length/.95:32))):0;l.forEach((i,k)=>{if(k<see[c])own[i]=c})});
  for(let i=0;i<G.N*G.N;i++){const[x,z]=at(i),c=own[i],k=clamp(dropT*2-(i%G.N+Math.floor(i/G.N))/(G.N*2)),gap=gapT>0&&c<0&&!G.cat.includes(i);tileM.put(x,Y0+(gap?.05+Math.sin(t*9)*.04:0),z,0,0,0,s*(1-k),gap?'#ffe08a':c<0?'#33407a':PALE[c])}
  const y=Y0+.2*s;G.L.forEach((l,c)=>{const n=see[c],C=colr(c);linkT[c]=Math.max(0,(linkT[c]||0)-dt);const hop=k=>(linkT[c]>0?Math.max(0,Math.sin((linkT[c]/.6)*Math.PI-k*.12))*.22*s:0)+(wave>0?Math.max(0,Math.sin(t*9-k*.5))*.12*s*Math.min(1,wave*2):0);
    for(let k=0;k<l.length-1&&k<n-1;k++){const[x,z]=at(l[k]),[u,v]=at(l[k+1]),f=Math.min(1,n-1-k),a=Math.atan2(-(v-z),u-x),h=y+hop(k);ropeM.put(x,h,z,0,a,0,s*f,C,s,s);bendM.put(mix(x,u,f),h,mix(z,v,f),0,0,0,s,C)}});
  G.ends.forEach((e,c)=>{const C=colr(c),done=G.full(c),held=G.cur===c;e.forEach((i,k)=>{const[x,z]=at(i),q=clamp(1.35-dropT*1.8-c*.04),b=s*(done?.98:1.16)*q*(held&&G.L[c][0]===i?1.1+Math.sin(t*10)*.04:1),h=Y0+.3*s*q+(done?0:Math.abs(Math.sin(t*2.2+c))*.03)+dropT*2;
      ballM.put(x,h,z,done?0:0,c*1.3+k+(linkT[c]>0?t*9:0),0,b,C);const r=.44;badgeM.put(x,h+.305*b,z+.06*b,.2,0,0,b,DARK[c]);signM[c].put(x,h+.327*b,z+.065*b,-Math.PI/2+.2,0,0,b*.82);if(c===G.gold)starM.put(x+.36*s,h+.42*s+Math.sin(t*4)*.04,z-.3*s,-.6,0,t*1.5,s*1.3)})});
  if(sel>=0&&!K.title){const[x,z]=at(sel);ringM.put(x,Y0+.09,z,0,0,0,s*(1.28+Math.sin(t*7)*.04),G.cur>=0?colr(G.cur):'#ffffff')}
  for(const g of all)g.end();
  cat.visible=G.cat.length>0;if(cat.visible){const[a,b]=G.cat.map(at),k=1+Math.sin(t*1.7)*.022,q=clamp(1.2-dropT*1.5);cat.position.set((a[0]+b[0])/2,Y0,(a[1]+b[1])/2);cat.rotation.y=Math.abs(a[0]-b[0])>.1?0:-Math.PI/2;cat.scale.setScalar(s*.98*q);catB.scale.set(1,k,1);const w=ease(clamp(purrT*3));catHead.position.set(.56,.3+w*.16+Math.sin(t*1.7)*.008,.05);catHead.rotation.set(Math.sin(t*6)*.12*w,-.95*(cat.rotation.y?0:1),.3+w*.15)}
  pawT=Math.max(0,pawT-dt);paw.visible=pawT>0;if(pawT>0){const l=G.L[pawC],n=clamp((see[pawC]||1)-1,0,l.length-1.001),i=Math.floor(n),[x,z]=at(l[i]),[u,v]=at(l[i+1]);paw.position.set(mix(x,u,n-i),y+.05+Math.max(0,.2-pawT)*20,mix(z,v,n-i));paw.scale.setScalar(Math.max(.9,s))}
  pawB.hidden=!G.powers.has('paw');pawB.disabled=G.paws<1;
  // the student sits by and watches the yarn
  const h=G.cur>=0?at(G.L[G.cur].at(-1)):[0,0];look+=(clamp((T?h[0]*5:h[1]*-4),-24,24)-look)*Math.min(1,dt*5);me.root.scale.setScalar(T?3.1:3.3);me.root.position.set(T?-2.9:-6.1,-.05,T?-5.5:2.2);me.root.rotation.y=T?.25:.72;const p=ease(clamp(Math.min(pointT*5,1)));
  me.act(dt,t,(A,B)=>{if(p>0)P.blend(A,P.build(B,{hip:[0,-.01,0],hips:[0,8,0],chest:[4,12,0],head:[4,10,0],armL:{u:[.6,-.1,.75],f:[.4,.1,.9]},armR:{u:[-.4,-.75,.3],f:[-.1,-.5,.8]},legL:{at:[.11,.068,.02],out:12},legR:{at:[-.11,.068,-.02],out:12}}),p)},[T?-14:-6,look+8])}
let look=0;
K.start(async bar=>{me=await K.student(3);bar(.8);let s=4;const rnd=()=>((s=(s*16807)%2147483647)/2147483647),G=newGame({rnd,first:6});G.sol.slice(0,4).forEach(q=>{G.grab(q[0]);for(const i of q.slice(1))G.pull(i);G.drop()});G.events=[];see=G.L.map(l=>l.length);return G});
