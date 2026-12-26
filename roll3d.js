/* The look and the controls of Locker Roll. The rooms, the clock and the points are decided in roll-rules.js; puzzle-kit.js has what all small puzzle games share.
   One tile is 1 wide, its middle on whole numbers, its top at y=0. The student rides on top of the locker and hops along when it tips. */
import {THREE,P,V,clamp,mix,ease,TAU,J,any,$,CALM,seeded,part,join,ball,cube,rod,slab,flatSlab,canvas,texture,solid,starGeo,tone,hiss,notes,step5,FONT,PAPER,makeKit} from './puzzle-kit.js?v=202612260551';
import {newGame,covers,tip,DIRS,ROLL,ROOMS} from './roll-rules.js?v=202612260551';
const I={clock:'<circle cx="24" cy="26" r="16" fill="#ffd45a" stroke="#1b2440" stroke-width="3"/><path d="M24 17v9l6 5" stroke="#1b2440" stroke-width="3.4"/><path d="M19 5h10" stroke="#e5453a" stroke-width="5"/>',glue:'<path d="M15 20h18v20a4 4 0 0 1-4 4H19a4 4 0 0 1-4-4z" fill="#fff" stroke="#1b2440" stroke-width="3"/><path d="M19 20l3-9h4l3 9z" fill="#ff7a3d" stroke="#1b2440" stroke-width="3"/><path d="M24 11V4" stroke="#1b2440" stroke-width="3"/><path d="M15 28h18v8H15z" fill="#4fc3ff"/>',map:'<path d="M6 12l12-5 12 5 12-5v29l-12 5-12-5-12 5z" fill="#c9f2c7" stroke="#1b2440" stroke-width="3"/><path d="M12 30c6-10 10 2 16-6l4-5" stroke="#e5453a" stroke-width="3.4" stroke-dasharray="1 6"/><path d="M30 13l7 7m0-7l-7 7" stroke="#e5453a" stroke-width="3.4"/>',tape:'<circle cx="22" cy="25" r="16" fill="#8d97b8" stroke="#1b2440" stroke-width="3"/><circle cx="22" cy="25" r="7" fill="#fff" stroke="#1b2440" stroke-width="3"/><path d="M22 41h20v-6H33" fill="#8d97b8" stroke="#1b2440" stroke-width="3"/>',slow:'<path d="M10 34c0-14 24-16 26-2z" fill="#57b56a" stroke="#1b2440" stroke-width="3"/><path d="M36 32c2-8 9-8 8-2-1 4-5 4-8 4H8" stroke="#1b2440" stroke-width="3" fill="#a7dd9c"/><path d="M14 35v5M30 35v5" stroke="#1b2440" stroke-width="4"/>',gold:'<path d="M24 5l6 12 13 2-10 9 3 14-12-7-12 7 3-14-10-9 13-2z" fill="#ffc62e" stroke="#1b2440" stroke-width="3"/>'};
const POW={clock:{n:'Extra time',d:'20 more seconds on the clock, right now',i:I.clock},glue:{n:'Sticky glue',d:'The first fall in every room does not happen',i:I.glue},map:{n:'Treasure map',d:'Arrows show your next two moves',i:I.map},tape:{n:'Super tape',d:'Thin glass does not break any more',i:I.tape},slow:{n:'Lazy clock',d:'The clock runs slower from now on',i:I.slow},gold:{n:'Gold stars',d:'Every star is worth 60 points',i:I.gold}};
const CLOCK='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><circle cx="12" cy="13" r="8.5"/><path d="M12 8.5V13l3 2M9 2h6"/></svg>';

const K=makeKit({id:'roll3d',win:'ROLL',title:'Locker Roll',text:'Tip the locker over the floating floor until it stands in the golden hole. Do not let it hang over the edge.',
  how:['<kbd>←</kbd><kbd>↑</kbd><kbd>↓</kbd><kbd>→</kbd>tip the locker','or click the side it should fall to'],howTouch:['Swipe the way the locker should fall'],
  fov:26,back:'#9fd8ea',under:'#a9b8c9',fill:2,sunny:2.4,powers:POW,next:G=>`Room ${G.n+1} of ${ROOMS} is next`,music:{bpm:108,root:196},hurry:G=>G.time<12?1.25:1,
  newGame:()=>newGame({tall:innerHeight>innerWidth}),
  hud:G=>({main:[CLOCK,Math.ceil(G.time),G.time<10],where:`Room ${Math.min(ROOMS,G.n+1)} of ${ROOMS}`,extra:`Moves ${G.moves} (best ${G.room.par})`,hint:hint(G)}),
  info:G=>`${G.n} of ${ROOMS} rooms, ${G.perfect} with the fewest moves, ${G.stars} stars`,ended:G=>G.n>=ROOMS?`School is out! ${G.bonus} points for time left`:'The bell rings',
  sounds:{roll:h=>{tone(h?190:150,80,.12,.3);hiss(500,220,.09,.22,.8)},star:()=>notes([1047,1319,1568],.05,.2),fall:()=>tone(520,90,.8,.16,'triangle'),break:()=>{for(let i=0;i<5;i++)hiss(5200-i*500,2600,.09,.2,3,i*.03);tone(480,80,.7,.14,'triangle',.1)},button:()=>{tone(300,220,.07,.25,'square');notes([392,523],.09,.2,.14)},sink:()=>{tone(180,520,.3,.22);notes([523,659,784],.08,.25,.14)},saved:()=>{tone(260,520,.12,.2);tone(520,260,.14,.16,'sine',.12)},room:()=>{for(let i=0;i<6;i++)tone(step5(i),step5(i)*1.01,.08,.05,'triangle',i*.055)}},
  begin(){pose=null},happened,draw,key,down:(x,y)=>{from=[x,y];went=false},move,up:(x,y)=>{if(from&&!went&&!K.touch())toward(x,y);from=null},letGo(){from=null}});
const{scene,mesh,many,camera}=K;
const hint=G=>{if(G.room.button&&!G.open&&G.n<9)return'The red button builds the missing bridge';if(G.n===3&&G.moves<4)return'Thin glass breaks when the locker <b>stands</b> on it. Lying down is fine';if(K.best>0||G.n>2)return'';if(G.n===0)return K.touch()?'Swipe to tip the locker. It has to <b>stand</b> in the golden hole':'Tip the locker with <kbd>←</kbd><kbd>↑</kbd><kbd>↓</kbd><kbd>→</kbd>. It has to <b>stand</b> in the golden hole';return G.n===1?'Lying down, it covers two tiles. Standing up, only one':''};

/* ---------- far below: the school grounds from high up ---------- */
const LOW=-17,ground=new THREE.Group();scene.add(ground);
{const map=texture(canvas(1024,1024,(x,w)=>{const r=seeded(5);x.fillStyle='#7cc67a';x.fillRect(0,0,w,w);for(let i=0;i<26;i++){x.fillStyle=i%2?'#84ce80':'#74bd74';x.fillRect(0,i*40,w,40)}
  // roads, the running track with its field, basketball and parking
  x.fillStyle='#8f97a8';x.fillRect(0,470,w,58);x.fillRect(452,0,54,w);x.strokeStyle='#fff';x.lineWidth=3;x.setLineDash([18,16]);x.beginPath();x.moveTo(0,499);x.lineTo(w,499);x.moveTo(479,0);x.lineTo(479,w);x.stroke();x.setLineDash([]);
  x.lineWidth=52;x.strokeStyle='#d9694b';x.beginPath();x.roundRect(585,605,350,320,150);x.stroke();x.lineWidth=2;x.strokeStyle='#fff';for(const o of[-24,-8,8,24]){x.beginPath();x.roundRect(585-o,605-o,350+o*2,320+o*2,150+o);x.stroke()}x.lineWidth=4;x.strokeRect(650,660,220,210);x.beginPath();x.moveTo(650,765);x.lineTo(870,765);x.stroke();x.beginPath();x.arc(760,765,32,0,TAU);x.stroke();
  x.fillStyle='#e8a15a';x.fillRect(80,620,250,160);x.strokeRect(95,632,220,136);x.beginPath();x.moveTo(205,632);x.lineTo(205,768);x.stroke();x.beginPath();x.arc(205,700,24,0,TAU);x.stroke();x.fillStyle='#4aa3dc';x.fillRect(90,830,230,110);x.fillStyle='#fff';for(let i=1;i<4;i++)x.fillRect(90,830+i*27,230,3);
  x.fillStyle='#a3aaba';x.fillRect(600,60,330,330);x.fillStyle='#fff';for(let i=0;i<9;i++){x.fillRect(620+i*36,80,3,80);x.fillRect(620+i*36,290,3,80)}for(let i=0;i<14;i++){x.fillStyle=any(['#ff5a4d','#ffc62e','#2f8bff','#fff','#8d4be0']);x.beginPath();x.roundRect(626+(i%8)*36,i<8?90:300,24,54,7);x.fill();x.fillStyle='#2b3a5c';x.fillRect(629+(i%8)*36,(i<8?90:300)+13,18,10)}}));
 const g=mesh(new THREE.PlaneGeometry(90,90).rotateX(-Math.PI/2),new THREE.MeshLambertMaterial({map}),ground,false,false);g.position.y=LOW;
 const B=[],r=seeded(9),box=(x,z,w,h,d,c,t)=>{B.push(part(flatSlab(w,h,d,.2,.08),c,[x,LOW+h/2,z]),part(flatSlab(w+.5,.4,d+.5,.2,.08),t,[x,LOW+h,z]))};box(-24,-26,26,3,11,'#f2d6a8','#c9574a');box(-33,-14,8,3.4,14,'#f2d6a8','#c9574a');box(-13,-13,8,4.2,10,'#ffe7bf','#3f77b8');
 for(const[x,y,z,w,d]of[[-14.5,4.6,-15,2,1.6],[-11.5,4.6,-11,1.4,2.4],[-14.6,4.6,-10.4,1.5,1.5],[-30,3.4,-26,3,2],[-20,3.4,-27,2,2]]){B.push(part(flatSlab(w,.9,d,.15,.06),'#dfe6ef',[x,LOW+y,z]),part(rod(.5,.5,.1,20),'#7d8aa3',[x,LOW+y+.47,z]))}for(let i=0;i<3;i++)B.push(part(cube,'#7fc4ea',[-12.6+i*1.6-1,LOW+4.45,-13],[0,0,.0],[1.1,.12,1.6]));for(let i=0;i<4;i++)B.push(part(cube,'#5b86b8',[-15.8+i*2,LOW+2.3,-7.96],[0,0,0],[1.2,1.5,.1]),part(cube,'#5b86b8',[-8.96,LOW+2.3,-16.6+i*2.3],[0,0,0],[.1,1.5,1.3]));
 for(let i=0;i<46;i++){const x=(r()-.5)*86,z=(r()-.5)*86;if(Math.abs(x+2)<4||Math.abs(z)<4||x>4&&z>5||x>6&&z<-6||x<-4&&z<-6||x<-14&&z>8&&z<40)continue;const s=.8+r()*.9;B.push(part(rod(.18,.24,1,8),'#8a5a35',[x,LOW+.5,z]),part(ball,i%3?'#3f9f55':'#58b45a',[x,LOW+1.3*s+.5,z],[0,0,0],[s,s*1.1,s]))}
 const o=mesh(join(B),solid,ground,false,false);o.matrixAutoUpdate=false}
const puffs=many(new THREE.IcosahedronGeometry(1,3),new THREE.MeshLambertMaterial({emissive:'#8fb4cc',emissiveIntensity:.35}),70,false),CL=(()=>{const r=seeded(31);return Array.from({length:10},(_,i)=>({x:(i%5-2)*11+(r()-.5)*5,z:(i<5?-15:12)+(r()-.5)*7,y:-7-r()*4,s:1+r()*.8,p:Array.from({length:6},(_,k)=>[(k-2.5)*.85,(r()-.3)*.5,(r()-.5)*.9,.7+r()*.55])}))})();

/* ---------- the floor ---------- */
const tileG=flatSlab(.96,.3,.96,.09,.035).translate(0,-.15,0),N=90;
const floorM=many(tileG,new THREE.MeshStandardMaterial({roughness:.5}),N),underM=many(flatSlab(.9,.24,.9,.09,.03).translate(0,-.41,0),new THREE.MeshStandardMaterial({color:'#2f6fb4',roughness:.6}),N);
const glassT=texture(canvas(256,256,(x,w)=>{x.fillStyle='#bfeefd';x.fillRect(0,0,w,w);x.strokeStyle='#5aa9cf';x.lineWidth=5;x.lineJoin='round';for(const l of[[[0,70],[60,96],[92,60],[150,110],[256,84]],[[92,60],[110,0]],[[150,110],[132,170],[176,256]],[[132,170],[60,190],[0,236]],[[150,110],[214,160],[256,166]]]){x.beginPath();l.forEach(([a,b],i)=>i?x.lineTo(a,b):x.moveTo(a,b));x.stroke()}x.strokeStyle='#fff';x.lineWidth=9;x.beginPath();x.moveTo(26,226);x.lineTo(66,170);x.stroke()}));
const flatUV=g=>{const p=g.attributes.position,u=new Float32Array(p.count*2);for(let i=0;i<p.count;i++){u[i*2]=p.getX(i)+.5;u[i*2+1]=p.getZ(i)+.5}g.setAttribute('uv',new THREE.BufferAttribute(u,2));return g};
const glassM=many(flatUV(flatSlab(.96,.12,.96,.09,.03).translate(0,-.06,0)),new THREE.MeshStandardMaterial({map:glassT,roughness:.15,transparent:true,opacity:.86}),20);
const bridgeM=many(flatUV(tileG.clone()),new THREE.MeshStandardMaterial({map:texture(canvas(128,128,(x,w)=>{x.fillStyle='#ff9a3d';x.fillRect(0,0,w,w);x.fillStyle='#fff1d6';for(let i=-1;i<4;i++){x.beginPath();x.moveTo(i*44,128);x.lineTo(i*44+128,0);x.lineTo(i*44+146,0);x.lineTo(i*44+18,128);x.fill()}})),roughness:.5}),6),ghostM=many(flatUV(new THREE.PlaneGeometry(.92,.92).rotateX(-Math.PI/2)),new THREE.MeshBasicMaterial({map:texture(canvas(128,128,(x)=>{x.strokeStyle='#fff';x.lineWidth=9;x.setLineDash([20,14]);x.strokeRect(10,10,108,108)})),transparent:true,opacity:.75,depthWrite:false}),6,false);
const button=mesh(join([part(rod(.33,.36,.07,32),'#fff',[0,.03,0]),part(rod(.25,.27,.12,32),'#e5352b',[0,.1,0])]));
const hole=new THREE.Group();scene.add(hole);{const p=[];for(const[x,z,w,d]of[[0,-.47,.98,.07],[0,.47,.98,.07],[-.47,0,.07,.98],[.47,0,.07,.98]])p.push(part(flatSlab(w,.36,d,.02,.015),'#ffc62e',[x,-.14,z]),part(cube,'#e09a00',[x*1.02,-.7,z*1.02],[0,0,0],[w,.8,d]));mesh(join(p),new THREE.MeshStandardMaterial({vertexColors:true,roughness:.35,emissive:'#ffb000',emissiveIntensity:.25}),hole)}
const beamT=texture(canvas(8,128,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'rgba(255,225,120,0)');g.addColorStop(1,'rgba(255,225,120,.75)');x.fillStyle=g;x.fillRect(0,0,w,h)})),beam=mesh(new THREE.CylinderGeometry(.5,.5,1.5,4,1,true).rotateY(Math.PI/4).scale(1.28,1,1.28).translate(0,.75,0),new THREE.MeshBasicMaterial({map:beamT,transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,opacity:.55}),hole,false,false);
const starM=many(starGeo(.27,.09),new THREE.MeshStandardMaterial({color:'#ffc62e',roughness:.3,metalness:.2,emissive:'#ff9d00',emissiveIntensity:.3}),6),arrowM=many((()=>{const s=new THREE.Shape([[-.12,.3],[-.12,-.02],[-.3,-.02],[0,-.34],[.3,-.02],[.12,-.02],[.12,.3]].map(([a,b])=>new THREE.Vector2(a,-b)));return new THREE.ShapeGeometry(s).rotateX(-Math.PI/2)})(),new THREE.MeshBasicMaterial({color:'#e5352b',transparent:true,opacity:.85,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3}),2,false);

/* ---------- the locker: 1 wide, 2 high, 1 deep around its middle ---------- */
const lockerMat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.4,transparent:true}),locker=new THREE.Group(),lockerIn=new THREE.Group();locker.add(lockerIn);scene.add(locker);
{const c='#2f7fd6',p=[part(slab(.94,1.96,.9,.07,.04),c)],front=(s)=>{const z=s*.455;p.push(part(slab(.78,1.76,.04,.05,.015),'#4b9bee',[0,0,z]));for(let i=0;i<4;i++)p.push(part(slab(.42,.045,.03,.02,.01),'#1d4f91',[0,.7-i*.1,z+s*.015]));p.push(part(slab(.07,.3,.07,.03,.015),'#f2f5fa',[s*.27,-.02,z+s*.03]),part(slab(.3,.16,.02,.02,.005),'#fff',[0,.2,z+s*.02]))};front(1);front(-1);
 // stickers on the sides, and strong corners
 for(const s of[-1,1]){p.push(part(starGeo(.17,.02),s>0?'#ffc62e':'#ff7fa6',[s*.475,.35,.1],[0,s*Math.PI/2,.2]),part(rod(.16,.16,.02,28),s>0?'#37c9a4':'#ff9a3d',[s*.475,-.35,-.12],[0,0,Math.PI/2]));for(const y of[-.97,.97])p.push(part(slab(.96,.09,.92,.03,.02),'#1f5da8',[0,y*.97,0]))}
 mesh(join(p),lockerMat,lockerIn)}
const centre=s=>s.how===1?V(s.x+.5,.5,s.z):s.how===2?V(s.x,.5,s.z+.5):V(s.x,1,s.z),Q0=new THREE.Quaternion(),Q1=new THREE.Quaternion(),AX=V(),PV=V(),C=V();
let pose=null,me=null;   // pose: {q: how the locker is turned at rest}
const MAN=.92;let yaw=0,yawTo=0,still=0,land=9;

/* ---------- what happened ---------- */
const W=s=>[s.x+(s.how===1?.5:0),s.z+(s.how===2?.5:0)];
function happened(e){const G=K.G;switch(e.k){
  case'room':pose=null;K.sound('room');if(G.n&&G.n%4===0)K.say(`Room ${G.n+1}`,'',1);break;
  case'again':pose=null;break;
  case'roll':break;case'land':thud(G,e.how);break;
  case'star':K.sound('star');K.burst(e.x,.5,e.z,10,['#ffc62e','#fff2a8'],1.6,.07);K.pop(e.x,.9,e.z,'+'+e.p,'#ffe27a');break;
  case'button':K.sound('button');K.say('The bridge is open!','',1);thud(G,G.s.how);break;
  case'fall':K.sound('fall');me.sad(1);K.pop(...at(G),'-3 seconds','#ff9aa5',24);break;
  case'break':K.sound('break');K.burst(G.s.x,0,G.s.z,26,['#bfeefd','#fff','#8fd4f0'],2.4,.13);K.pop(...at(G),'-3 seconds','#ff9aa5',24);break;
  case'saved':K.sound('saved');K.say('Glue!','That would have been a fall',1);K.shake(.15);break;
  case'done':K.sound('sink');me.cheer(1);{const[x,z]=G.room.hole;K.flash(x,.4,z,'#ffd94f',3.4,.5);K.burst(x,.4,z,e.best?46:22,PAPER,2.6,.09);K.pop(x,1.6,z,'+'+e.p,'#ffe27a',34);if(e.best)K.say(G.streak>1?`Fewest moves, ${G.streak} in a row!`:'Fewest moves!',`${e.more} more seconds`,1.1);else K.say(`${e.more} more seconds`,`It can be done in ${G.room.par} moves`,1.1)}break;
  case'tick':K.sound('tick');break;case'over':if(G.n>=ROOMS)me.cheer(9);else me.sad(9);break}}
const at=G=>{const[x,z]=W(G.s);return[x,1.4,z]};
function thud(G,h){K.sound('roll',30,h);land=0;const[x,z]=W(G.s);if(!CALM)K.burst(x,.03,z,5,'#ffffff',.9,.05)}

/* ---------- controls ---------- */
let from=null,went=false;const go=d=>{K.sound('click',60);K.G.roll(d)};
function key(c,again){if(again)return;const d={ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',ArrowUp:'up',KeyW:'up',ArrowDown:'down',KeyS:'down'}[c];if(d)K.G.roll(d)}
const way=(dx,dy)=>Math.abs(dx)>Math.abs(dy)?dx>0?'right':'left':dy>0?'down':'up';
function move(x,y,held){if(!held||!from||went)return;const dx=x-from[0],dy=y-from[1];if(Math.hypot(dx,dy)>26){K.G.roll(way(dx,dy));went=true}}
function toward(x,y){const c=C.copy(locker.position),[a,b]=K.onScreen(c.x,c.y,c.z);if(Math.hypot(x-a,y-b)>12)go(way(x-a,y-b))}

/* ---------- drawing one moment ---------- */
let view=null;const DARK=new THREE.Color('#8ed6c4'),PALE=new THREE.Color('#fff6e2'),tint=new THREE.Color();
function draw(G,dt,t){const r=G.room,s=G.s;
  // the camera shows the whole room and moves over softly to the next one
  const b=[r.box[0]-.7,r.box[1]-.7,r.box[2]+.7,r.box[3]+.7];if(!view||K.title)view=b;else view=view.map((v,i)=>mix(v,b[i],1-Math.exp(-dt*6)));
  const[x0,z0,x1,z1]=view,tall=innerHeight>innerWidth,pts=[];for(const x of[x0,x1])for(const z of[z0,z1])pts.push([x,-.4,z]);for(const x of[x0,x1])pts.push([x,2.3,z0+.8]);K.fit(pts,[-.1,-1,-(tall?.55:.72)],K.title?{top:innerHeight*.17,bottom:innerHeight*.3,left:20,right:20}:{top:tall?84:58,bottom:tall?60:16,left:12,right:12});
  const cx=(x0+x1)/2,cz=(z0+z1)/2;K.lamp([cx-4.5,10,cz+4],[cx,0,cz],Math.max(x1-x0,z1-z0)*.62+1.5,30);ground.position.set(cx*.9,0,cz*.9);
  puffs.begin();for(const c of CL){const x=((c.x+t*.35+30)%60)-30;for(const[a,e,f,q]of c.p)puffs.put(cx+x+a*c.s,c.y+e,cz+c.z+f,0,0,0,q*c.s)}puffs.end();
  // tiles fly up one after another when a room begins, and drop when it is done
  const gone=G.mode==='sink'?clamp((.45-G.wait)/.45):0;
  const lift=(x,z)=>{const d=(Math.abs(x-r.start.x)+Math.abs(z-r.start.z))*.035;let y=0;if(rise<1){const k=clamp((rise*1.35-d)/.45);y=-(1-ease(k))*7}if(gone>0)y-=Math.pow(clamp(gone*1.5-d*.8),2)*14;return y};
  if(room!==r){room=r;rise=K.title?1:0}rise=Math.min(1,rise+dt/.75);
  floorM.begin();underM.begin();glassM.begin();bridgeM.begin();ghostM.begin();button.visible=false;
  for(const[k,v]of r.tiles){const[x,z]=k.split(',').map(Number),y=lift(x,z);if(x===r.hole[0]&&z===r.hole[1])continue;if(v===1){if(!(G.mode==='fall'&&G.end==='break'&&x===s.x&&z===s.z))glassM.put(x,y,z)}else if(v===2){if(G.open)bridgeM.put(x,y-(1-ease(open))*3,z);else ghostM.put(x,y-.02,z)}else{tint.copy((x+z)&1?PALE:DARK);floorM.put(x,y,z,0,0,0,1,tint);underM.put(x,y,z);if(v===3){button.visible=true;button.position.set(x,y-(G.open?.07:0),z)}}}
  open=G.open?Math.min(1,open+dt*4):0;floorM.end();underM.end();glassM.end();bridgeM.end();ghostM.end();
  hole.position.set(r.hole[0],lift(...r.hole),r.hole[1]);beam.material.opacity=.42+Math.sin(t*3)*.14;
  starM.begin();for(const k of G.left){const[x,z]=k.split(',').map(Number);starM.put(x,.52+Math.sin(t*2.6+x)*.06+lift(x,z),z,-.35,t*1.7+x,0,1)}starM.end();
  arrowM.begin();const h=K.title?null:G.hint();if(h){let a=s;h.slice(0,2).forEach((d,i)=>{a=tip(a,d);const[x,z]=W(a);arrowM.put(x,.015,z,0,{up:0,down:Math.PI,left:Math.PI/2,right:-Math.PI/2}[d],0,i?.75:1.1+Math.sin(t*7)*.08)})}arrowM.end();
  body(G,dt,t);
  // it turns to glass while it stands in front of the hole
  const dz=s.z-r.hole[1],hide=!K.title&&s.how!==1&&dz>0&&dz<3&&Math.abs(s.x-r.hole[0])<=1&&G.mode!=='sink';see=mix(see,hide?.4:1,1-Math.exp(-dt*10));lockerMat.opacity=see;lockerMat.depthWrite=see>.9}
let room=null,rise=1,open=0,see=1;
function body(G,dt,t){const s=G.s;if(!pose){pose={q:new THREE.Quaternion(),done:0};lockerIn.quaternion.identity();me.root.visible=true}
  let hop=0;const m=G.mode;
  if(m==='roll'||m==='fall'&&G.end==='fall'){if(pose.moves!==G.moves){pose.moves=G.moves;pose.q.copy(lockerIn.quaternion);yawTo=Math.atan2(DIRS[G.dir][0],DIRS[G.dir][1]);still=0}
    const[dx,dz]=DIRS[G.dir],f=G.from,c0=centre(f),along=dx?f.how===1:f.how===2,e=along?1:.5;let p=m==='roll'?clamp(1-G.wait/ROLL):1,extra=0;p=p*p*(1.6-.6*p);if(m==='fall')extra=.95-G.wait;
    PV.set(c0.x+dx*e,0,c0.z+dz*e);AX.set(dz,0,-dx);Q1.setFromAxisAngle(AX,p*Math.PI/2+extra*2.6);C.copy(c0).sub(PV).applyQuaternion(Q1).add(PV);if(extra){C.x+=dx*extra*1.6;C.z+=dz*extra*1.6;C.y-=extra*extra*11}
    locker.position.copy(C);lockerIn.quaternion.copy(Q1).multiply(pose.q);pose.end=true;
    const a=c0,b=centre(s),y0=a.y*2,y1=b.y*2;hop=p;const q=ease(p);me.root.position.set(mix(a.x,b.x,q)+dx*extra*2.2,mix(y0,y1,q)+Math.sin(p*Math.PI)*.75-extra*extra*8.5+(m==='fall'?extra*1.7:0),mix(a.z,b.z,q)+dz*extra*2.2)}
  else{if(pose.end){pose.end=false;// comes to rest on exact quarter turns
      const q=lockerIn.quaternion,E=new THREE.Matrix4().makeRotationFromQuaternion(q),a=E.elements.map(v=>Math.round(v));q.setFromRotationMatrix(new THREE.Matrix4().fromArray(a))}
    const c=centre(s);let y=0;if(m==='come'){const k=rise<1?clamp((rise-.45)/.55):clamp(1-G.wait/.45);y=(1-k*k)*9}if(m==='sink'){const k=.95-G.wait;y=-k*k*9}if(m==='fall'){const k=.95-G.wait;y=-k*k*11}
    locker.position.set(c.x,c.y+y,c.z);me.root.position.set(c.x,c.y*2+y*(m==='fall'?.93:1),c.z);if(m==='come'&&y>0)hop=.5}
  land+=dt;still+=dt;if(still>1.4&&m==='still'||K.title)yawTo=K.title?.35:0;const turn=Math.atan2(Math.sin(yawTo-yaw),Math.cos(yawTo-yaw));yaw+=clamp(turn*(1-Math.exp(-dt*12)),-dt*14,dt*14);me.root.rotation.y=yaw;
  const u=hop?Math.sin(Math.min(1,hop)*Math.PI):0,f=m==='fall'||m==='sink'?1:0,d=land<.22&&m==='still'?Math.sin(land/.22*Math.PI):0;air=mix(air,f,1-Math.exp(-dt*12));
  me.act(dt,t,(A,B)=>{if(u>.01)P.blend(A,P.build(B,{hip:[0,-.02,0],hips:[6,0,0],chest:[12,0,0],head:[4,0,0],armL:{u:[.9,-.1,.15],f:[.8,.35,.3]},armR:{u:[-.9,-.1,.15],f:[-.8,.35,.3]},legL:{at:[.11,.17,.04],knee:[.2,0,1],pitch:18},legR:{at:[-.11,.14,-.03],knee:[-.2,0,1],pitch:26}}),u);
    if(d>.01)P.blend(A,P.build(B,{hip:[0,-.07,0],hips:[10,0,0],chest:[16,0,0],head:[2,0,0],armL:{u:[.75,-.55,.15],f:[.6,-.2,.5]},armR:{u:[-.75,-.55,.15],f:[-.6,-.2,.5]},legL:{at:[.12,.068,0],knee:[.3,0,1],out:14},legR:{at:[-.12,.068,-.02],knee:[-.3,0,1],out:14}}),d*.9);
    if(air>.01)P.blend(A,P.build(B,{hip:[0,0,0],hips:[-4,0,0],chest:[-6,0,Math.sin(t*9)*4],head:[8,0,0],armL:{u:[.8,.55,.2],f:[.55,.8,.15+Math.sin(t*14)*.2]},armR:{u:[-.8,.55,.2],f:[-.55,.8,.15-Math.sin(t*14)*.2]},legL:{at:[.13,.12+Math.sin(t*11)*.03,.05],pitch:20},legR:{at:[-.13,.12-Math.sin(t*11)*.03,-.05],pitch:20}}),air)})}
let air=0;
K.start(async bar=>{me=await K.student(MAN);bar(.8);let s=4;const G=newGame({rnd:()=>((s=(s*16807)%2147483647)/2147483647),tall:false});G.n=5;G.enter();G.mode='still';G.wait=0;G.events=[];return G});
