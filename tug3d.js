/* The look, the sound and the controls of Splash Tug. What happens in the game is decided in tug-rules.js; this draws it. */
import * as P from './play-kit.js?v=202612260701';
import * as Y from './play-yard.js?v=202612260701';
import {newGame,HEARTS,LIMIT,FLY,BACK,POWERS,FOES,bot,SKILL} from './tug-rules.js?v=202612260701';
const {THREE,V,clamp,mix,ease,PI,TAU,noise,scene,part,box,bar,rod,mesh,solid,shiny,mark,puff,burst,sound,tone,hiss,say,pop,teach,men,kid,wear,run,K,SIZE,SIDES,$}=P;
const US='#ff7a2f',THEM='#2f8be8',PX=.92,PZ=1.45,WATER=.3;

/* ---------- the playground and the pool ---------- */
Y.sky();P.hemi.groundColor.set('#a9c98a');Y.grass(170,130,0,-20,{y:-.02});Y.school(0,-34,64,13);
{const o=[];for(let i=0;i<20;i++){const a=i/20*TAU,r=22+noise(i)*7,x=Math.sin(a)*r,z=Math.cos(a)*r*.8;if(z>4&&Math.abs(x)<17||z<-12&&Math.abs(x)<8)continue;o.push(...Y.tree(x,z,1.25+noise(i+9)*.5,i))}for(let i=0;i<13;i++)o.push(...Y.bush(-30+i*5,-14.5,1.1,i));mesh(o,solid,false)}
Y.floor(17,5.4,0,-.1,'#d9b98a',{speck:.1,paint(c){c.fillStyle='#eda568';c.fillRect(-8.5,-3,7,6);c.fillStyle='#7fb4dc';c.fillRect(1.5,-3,7,6);c.fillStyle='#ffffff';for(const s of[-1,1]){c.fillRect(s*1.55-.05,-2.7,.1,5.4);c.fillRect(s*8.3-.05,-2.7,.1,5.4)}}});
P.crowd([...Y.seats(-5.6,-7,9,4,.1),...Y.seats(5.6,-7,9,4,-.1)]);
P.sign('SPLASH TUG',4.8,.92,'#27304f','#ffd23a',[0,3.15,-5.6]);mesh([-2.2,2.2].map(x=>part(rod(.07,.08,3.6,12),'#39415c',[x,1.8,-5.7])),solid);
const oval=(rx,rz,n=80)=>Array.from({length:n},(_,i)=>{const a=i/n*TAU,c=Math.cos(a),s=Math.sin(a);return V(Math.sign(c)*Math.abs(c)**.6*rx,0,Math.sign(s)*Math.abs(s)**.6*rz)});
mesh([['#36c0ff',.12],['#ffffff',.3],['#ff5d6c',.47]].map(([c,y],i)=>part(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(oval(PX-i*.01,PZ-i*.01),true),110,.115,12,true),c,[0,y,0])),shiny);
const wet=new THREE.ShapeGeometry(new THREE.Shape(oval(PX,PZ).map(p=>new THREE.Vector2(p.x,p.z))),4).rotateX(-PI/2),waterT=P.texture(P.canvas(256,256,(c,w,h)=>{c.fillStyle='#4cc4f2';c.fillRect(0,0,w,h);c.strokeStyle='rgba(255,255,255,.55)';c.lineWidth=5;for(let i=0;i<26;i++){c.beginPath();c.ellipse(noise(i)*w,noise(i+50)*h,16+noise(i+90)*18,8+noise(i+20)*9,0,0,7);c.stroke()}}),1);
{const u=wet.attributes.uv,p=wet.attributes.position;for(let i=0;i<p.count;i++)u.setXY(i,p.getX(i)*.6,p.getZ(i)*.6)}
const water=new THREE.Mesh(wet,new THREE.MeshStandardMaterial({map:waterT,roughness:.15,transparent:true,opacity:.86}));water.position.y=WATER;water.receiveShadow=true;scene.add(water);
// a rubber duck keeps swimming in it
const duck=new THREE.Group();scene.add(duck);mesh([part(P.ballG,'#ffd23a',[0,.05,0],[0,0,0],[.15,.1,.11]),part(P.ballG,'#ffd23a',[.11,.17,0],[0,0,0],[.075,.075,.07]),part(new THREE.ConeGeometry(.03,.08,8).rotateZ(-PI/2),'#ff7a2f',[.2,.16,0]),part(P.ballG,'#1b2440',[.155,.2,.045],[0,0,0],[.012,.012,.012]),part(P.ballG,'#1b2440',[.155,.2,-.045],[0,0,0],[.012,.012,.012]),part(P.ballG,'#ffc21f',[-.15,.09,0],[0,0,.5],[.06,.03,.05])],shiny,true,duck);

/* ---------- the rope ---------- */
const ROPE=.84,rope=new THREE.Group();scene.add(rope);
const ropeT=P.texture(P.canvas(64,64,(c,w,h)=>{c.fillStyle='#d8b078';c.fillRect(0,0,w,h);c.strokeStyle='#a67a42';c.lineWidth=9;for(let i=-1;i<3;i++){c.beginPath();c.moveTo(i*32-20,h+4);c.lineTo(i*32+44,-4);c.stroke()}}),1),ropeM=new THREE.MeshStandardMaterial({map:ropeT,roughness:.9});
const cords=[-1,1].map(()=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(.034,.034,1,12,1).rotateZ(-PI/2).translate(.5,0,0),ropeM.clone());m.material.map=ropeT.clone();m.castShadow=true;rope.add(m);return m}),tails=[-1,1].map(()=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(.034,.034,1,12,1).rotateZ(-PI/2).translate(.5,0,0),cords[0].material);m.castShadow=true;rope.add(m);return m});
const knot=mesh([part(P.ballG,'#c79a5c',[0,0,0],[0,0,0],[.075,.065,.065]),part(new THREE.PlaneGeometry(.22,.34),'#e8483f',[0,-.22,.045]),part(new THREE.ConeGeometry(.11,.12,3).rotateX(PI),'#e8483f',[0,-.42,.03],[0,0,0],[1,1,.05])],new THREE.MeshStandardMaterial({vertexColors:true,side:THREE.DoubleSide,roughness:.7}),true,rope);
const line=(m,ax,ay,bx,by)=>{const l=Math.hypot(bx-ax,by-ay);m.position.set(ax,ay,0);m.rotation.z=Math.atan2(by-ay,bx-ax);m.scale.set(l,1,1);m.material.map.repeat.set(2,1)};
const rings=[0,1].map(i=>mark('disc',.95,i?THEM:US,3)),you=(()=>{const m=new THREE.Mesh(new THREE.ConeGeometry(.13,.24,4).rotateX(PI),new THREE.MeshBasicMaterial({color:'#ffd21f',toneMapped:false}));m.visible=false;scene.add(m);return m})();

/* ---------- the students ---------- */
const M=P.MATES,team=(c,s)=>[kid('#e3b08a','S','#8a4b26','C','B',wear('jersey',c,'#ffffff',{seam:s}),wear('jeans','#2b3f66','#2b3f66',{cuff:'#3a5487',seam:'#c9a15a'}),run('#ffffff')),kid('#8a5a3a','W','#1f1814','B','C',wear('jersey',c,'#ffffff',{seam:s}),wear('leggings','#27304f'),run('#ff5d6c')),kid('#f0c9a4','T','#c98a3a','D','A',wear('jersey',c,'#ffffff',{seam:s}),wear('shorts','#27304f'),run('#ffffff','hightops')),kid('#6d4327','P','#17110e','C','E',wear('jersey',c,'#ffffff',{seam:s}),wear('joggers','#22242c'),run('#2f8be8','hightops'))];
const mine=(k)=>({...k,top:wear('jersey',US,'#ffffff',{seam:'#a34610'})}),CLOTH=[['#36a3e8','#1a6fb0'],['#5f6fd8','#36439a'],['#18a08c','#0c6a5c'],['#8a56d6','#5a2fa0'],['#2f62c8','#183d8a'],['#39465f','#1f293d']];
const LOOKS=[P.LOOK,mine(M[2]),mine(M[3]),mine(M[4]),...team(...CLOTH[0])];let dressed=0;const clothes=n=>{if(dressed===n||!CLOTH[n])return;dressed=n;team(...CLOTH[n]).forEach((l,i)=>men[4+i].st.set(l).catch(()=>{dressed=-1}))};
const HOLD={chest:[4,0,0],head:[-2,0,0],armL:{u:[.4,-.8,.4],f:[-.2,.1,.9]},armR:{u:[-.4,-.8,.4],f:[.2,.1,.9]}},FLYING={chest:[26,0,0],head:[-22,0,0],armL:{u:[.75,.55,.35],f:[.35,.8,.4]},armR:{u:[-.75,.55,.35],f:[-.35,.8,.4]},legL:{u:[.1,-.8,-.5],f:[.05,-.3,-.9]},legR:{u:[-.1,-.95,.1],f:[-.05,-.6,-.7]}},SIT=t=>{const s=Math.sin(t*9)*.12;return{hip:[0,-.3,0],hips:[-6,0,0],chest:[4,0,0],head:[2,Math.sin(t*5)*14,0],armL:{u:[.8,.15+s,.3],f:[.45,.8,.3]},armR:{u:[-.8,.15-s,.3],f:[-.45,.8,.3]},legL:{at:[.13,.09,.3]},legR:{at:[-.13,.09,.3]}}};
const F=V(),TQ=new THREE.Quaternion(),TI=new THREE.Quaternion(),FQ=new THREE.Quaternion(),AX=V(),EU=new THREE.Euler(),goal={Left:V(),Right:V()},GRIP=V(1,0,0);
/* Pulling: the heels are planted, the body leans away from the others and both hands hold the rope. Each foot keeps its place on the ground until the body has gone too far, then it takes a step */
function pulls(q,m,G,dt,t){const d=m.side?-1:1,tl=m.tall,S=SIZE*tl,s=q.s,face=d*(PI/2-.7);q.at.visible=true;q.at.scale.setScalar(tl);q.first=q.feet=q.grip=null;q.air=0;
  const strong=G.tug[m.side],hold=!m.side&&G.hold?1:0,mineH=m.side&&G.surge>0?1:0,slip=m.side&&m.slipT>0?1:0,ready=G.phase==='play'?1:0;
  const lean=P.near(q,'lean',P.title?.24:.13+.13*ready+.13*strong+.13*Math.max(hold,mineH)-(m.side===0&&G.surge>0&&!G.hold?.3:0)-.34*slip,9,dt)+Math.sin(t*2.2+m.i*1.7)*.012,low=P.near(q,'low',.05+.05*Math.max(strong*.7,hold,mineH),9,dt);
  q.yaw=q.fresh?face:q.yaw+P.wrap(face-q.yaw)*(1-Math.exp(-dt*12));const c=Math.cos(q.yaw),n=Math.sin(q.yaw);q.at.position.set(m.x,0,m.z);q.at.rotation.set(0,q.yaw,0);
  // the lean is about the line across the rope, seen from the body
  AX.set(-n,0,c);TQ.setFromAxisAngle(AX,d*lean);const h=(.43-low)*SIZE,off=-d*Math.sin(lean)*h*.55;q.tip.quaternion.copy(TQ);q.tip.position.set(off*c,Math.cos(lean)*h,off*n);TI.copy(TQ).invert();
  K.step(q.P,0,0,0);P.upper(q,HOLD,1);
  const fore=d>0?'Left':'Right';s.ft??={};
  for(const k of SIDES){const W=(k===fore?.3:-.13)*d*tl,Zo=(k===fore?-.07:.1)*tl,want=m.x+W,f=s.ft[k]??={x:want,l:0};if(q.fresh)f.x=want,f.l=0;
    if(!f.l&&Math.abs(want+m.vx*.1-f.x)>(k===fore?.15:.2)&&!(s.ft[k==='Left'?'Right':'Left']?.l>0)){f.l=1;f.a=f.x}
    let y=0;if(f.l){f.l=Math.max(0,f.l-dt/.17);const u=1-f.l;f.x=mix(f.a,want+m.vx*.09,ease(u));y=Math.sin(u*PI)*.07}
    const wx=(f.x-m.x)/tl;F.set(wx*c-Zo/tl*n,.068*SIZE+y,wx*n+Zo/tl*c).sub(q.tip.position).applyQuaternion(TI).divideScalar(SIZE);const yaw=K.STAND[k].yaw+d*.25;K.setFoot(q.P,k,{x:F.x,y:F.y+.43,z:F.z,yaw,pitch:0,toe:0});FQ.setFromEuler(EU.set(-y*2,yaw,0));q.P.q[k+'Foot'].copy(TI).multiply(FQ);q.P.q[k+'ToeBase'].copy(q.P.q[k+'Foot'])}
  // hands on the rope: they hold one place on it, close to the chest
  const y=height(m.x),jerk=.05*strong,mid=m.x+off*.9+d*(.14-jerk)*tl;goal.Left.set(mid+.1*tl,y,0);goal.Right.set(mid-.1*tl,y,0);q.at.updateMatrixWorld(true);P.hands(q,goal,1,{grip:GRIP,up:-.9})}
let tallR=1,drop=0,out=0;const height=x=>ROPE*mix(1,mix(1,tallR,.7),clamp(x/3+.5))-drop;
function student(q,m,G,dt,t){m.slipT=Math.max(0,(m.slipT||0)-dt);if(!m.on){q.at.visible=false;q.fresh=true;q.s={};return}
  const end=G.phase==='done'||G.phase==='pick'||G.phase==='over',st=!end?0:m.wet>=FLY?3:m.wet>=0?2:1;if(st!==q.s.st){if(q.s.st!==undefined)P.melt(q,[.3,.4,.16,.2][st]);q.s.st=st;q.first=q.feet=q.grip=null;q.s.ft=null}
  if(!st)return pulls(q,m,G,dt,t);const S=SIZE;
  if(st>1){const face=m.side?-PI/2+.7:PI/2-.7;q.yaw=q.fresh?face:q.yaw+P.wrap((st===3?(m.side?-.5:.5):face)-q.yaw)*(1-Math.exp(-dt*8));q.at.visible=true;q.at.scale.setScalar(m.tall);q.at.position.set(m.x,m.y,m.z);q.at.rotation.set(0,q.yaw,0);q.tip.rotation.set(0,0,0);q.tip.position.set(0,.43*S,0);q.first=q.feet=q.grip=null;q.air=0;K.step(q.P,0,0,0);P.upper(q,st===3?SIT(t+m.i):FLYING,1,true);P.pose(q);return}
  q.tip.rotation.set(0,0,0);q.tip.position.set(0,.43*S,0);P.legs(q,m,dt,t,{face:m.side?-.5:.5});const win=(G.res==='won')===!m.side,still=1;
  P.upper(q,K.cheer(q.A,t+m.i*.4,m.i%2),P.near(q,'glad',win?1:0,7,dt));P.upper(q,K.sad(q.A,t+m.i),P.near(q,'sad',win?0:still,6,dt));P.pose(q)}

/* ---------- the timing bar ---------- */
document.body.insertAdjacentHTML('beforeend','<div id="meter" class="hud"><div id="zone"><i></i></div><div id="tick"></div><b id="hold"></b></div>');const meter=$('meter'),zone=$('zone'),tick=$('tick');
function bars(G){const on=!P.title&&G.phase==='play'&&!G.end;P.set('mshow',on,v=>meter.style.display=v?'block':'none');if(!on)return;const red=!!G.warned;P.set('mred',red+(G.hold?'h':''),()=>{meter.classList.toggle('red',red);meter.classList.toggle('held',!!G.hold);$('hold').textContent=red?G.hold?'Holding on!':P.touchy()?'Hold Pull!':'Hold it down!':''});
  P.set('mzone',G.zone.toFixed(3)+G.wide.toFixed(3),()=>{zone.style.left=(G.zone-G.wide/2+1)*50+'%';zone.style.width=G.wide*50+'%'});tick.style.left=(G.mark+1)*50+'%'}

/* ---------- drawing one moment ---------- */
const cp=V(),cl=V(),end_=(G,s)=>{let x=0;for(const m of G.men)if(m.on&&m.side===s)x=m.x;return x};
function draw(G,dt,t){const over=!P.title&&(G.phase==='done'||G.phase==='pick'||G.phase==='over');tallR=G.men[4].tall;drop=over?Math.min(ROPE-.05,drop+dt*(1+drop*6)*1.4):0;
  men.forEach((q,i)=>student(q,G.men[i],G,dt,t));const x=G.shift(),sag=over?0:.02,w=over?G.res==='won'?-1:1:0;let a=end_(G,0)-.35,b=end_(G,1)+.35;out=over?Math.min(1,out+dt*2.2):0;/* the winners pull the loose rope out over the pool */if(w<0)b=mix(b,x+.3,ease(out));if(w>0)a=mix(a,x-.3,ease(out));
  knot.position.set(x,Math.max(over?mix(.62,.08,ease(out*2-1)):0,height(x)-sag),0);knot.rotation.z=Math.sin(t*3)*.05+G.v*.4;const ya=height(a),yb=height(b),ta=w>0?.05:.75,tb=w<0?.05:.75;line(cords[0],a,ya,x,knot.position.y);line(cords[1],x,knot.position.y,b,yb);line(tails[0],a-ta,.04,a,ya);line(tails[1],b,yb,b+tb,.04);
  waterT.offset.set(Math.sin(t*.4)*.05,t*.02);water.position.y=WATER+Math.sin(t*2)*.008;duck.position.set(Math.sin(t*.35)*.35,WATER+.02+Math.sin(t*2.4)*.015,.95+Math.cos(t*.5)*.12);duck.rotation.y=Math.sin(t*.3)*1.2;duck.rotation.z=Math.sin(t*2)*.08;
  for(const m of rings)m.visible=false;const me=G.men[0];rings[0].visible=!P.title&&!over;rings[0].position.set(me.x-.05,.012,me.z);you.visible=!P.title&&G.phase!=='done'&&!over;you.position.set(me.x-.35,2.12+Math.sin(t*4)*.05,me.z);you.rotation.y=t*2;bars(G);
  const as=P.camera.aspect,tall=as<.8;P.sunAt(0,0,8.5,[-5,13,6]);
  if(P.title){P.camTo(cp.set(tall?-1.4:-.6,1.8,tall?6.6:5.6),cl.set(tall?-2.2:-.6,1.05,-.2),0,dt,tall?46:38);return}
  const wide=clamp(2.16/as,1,1.5),f=x*.35;
  if(G.phase==='intro'){const k=ease((2.3-G.wait)/1.8);if(tall)P.camTo(cp.set(mix(1,-10.2,k),mix(1.7,5.2,k),mix(4.4,4.3,k)),cl.set(mix(3.4,-1.7,k),mix(.9,.35,k),mix(-.1,.15,k)),G.wait>2.3?0:9,dt,mix(46,50,k));else P.camTo(cp.set(mix(2.4,-.35,k),mix(1.6,2.7,k),mix(4.4,8.7*wide,k)),cl.set(mix(3.6,-.35,k),mix(1,.75,k),0),G.wait>2.3?0:9,dt,mix(42,36,k));return}
  if(over){const s=G.res==='won'?1:-1;P.camTo(cp.set(s*.1,2.1,tall?6.4:5.4),cl.set(tall?0:-s*.7,.85,0),3.5,dt,tall?50:42);return}
  const near=G.surge?.92:1;if(tall)P.camTo(cp.set(-10.2+f,5.2,4.3),cl.set(-1.7+f,.35,.15),4,dt,50);else P.camTo(cp.set(-.35+f,2.7,8.7*wide*near),cl.set(-.35+f,.75,0),4,dt,36)}

/* ---------- what the rules say happened ---------- */
Object.assign(P.SOUND,{pull:(d,v)=>{tone(120+(v||0)*14,190+(v||0)*18,.14,.35,'triangle');hiss(700,300,.1,.25)},warn:()=>{tone(300,620,.32,.18,'square');tone(150,310,.32,.2,'triangle')},heave:()=>{hiss(260,140,.5,.5,1.2);tone(110,70,.5,.35,'sawtooth')},splash:()=>{hiss(2600,500,.55,.6,.6);hiss(900,300,.4,.4,.7,.05);tone(240,70,.2,.3)},slip:()=>tone(900,240,.3,.2,'sine')});
const dust=m=>{for(let i=0;i<3;i++)puff(m.x+(Math.random()-.5)*.5,.08,m.z+Math.random()*.3,'#e6d3ae',.22,.45,(m.side?1:-1)*.5,.4,.2,.45,.8)};
function happened(e,G){const me=G.men[0];switch(e.k){
  case'match':clothes(G.round);drop=0;for(const q of men){P.soften(q);q.s={}}say(e.f.n,e.f.s,2.2);sound('tick');break;
  case'go':sound('go');say('Pull!','',.8);teach('pull',10);break;
  case'pull':sound('pull',0,Math.min(8,e.row));P.taught(e.row>2?'pull':'');for(const m of G.men)if(m.on&&!m.side)dust(m);pop(e.best?`Perfect! +${e.n}`:`+${e.n}`,me.x+.5,1.95,.2,e.best?'#ffd23a':'#fff');if(e.row===5||e.row===10||e.row===20){pop(`${e.row} in a row`,me.x-1.4,2.3,0,'#7dffa0');P.cheerUp(.8);sound('cheer')}break;
  case'miss':sound('bad');pop('Too soon or too late',me.x+.3,1.95,.2,'#ffb3a8');break;
  case'warn':sound('warn');teach('hold',6);P.taught('pull');break;
  case'heave':sound('heave');P.shakeIt(.22);for(const m of G.men)if(m.on&&m.side)dust(m);break;
  case'held':sound('good');pop(`Held on! +${e.n}`,me.x,2.1,.2,'#7dffa0',1.2);P.taught('hold');break;
  case'trip':e.m.slipT=1;sound('slip');pop('Whoops, a banana peel!',e.m.x,2.1,0,'#ffd23a',1.2);break;
  case'time':say(e.won?'Time! You were ahead':'Time! They were ahead','',1.2);sound('whistle2');break;
  case'fly':sound('aww');break;
  case'splash':{const m=e.m;sound('splash');burst(m.x,WATER+.1,m.z,['#ffffff','#8fdcff','#4cc4f2'],22,4.6,.09);for(let i=0;i<9;i++){const a=i/9*TAU;puff(m.x+Math.cos(a)*.3,WATER+.1,m.z+Math.sin(a)*.3,'#d8f4ff',.4,.6,Math.cos(a)*1.3,1.7,Math.sin(a)*1.3,.7,.8)}P.shakeIt(.25);break}
  case'done':for(const q of men)q.s.glad=q.s.sad=0;if(e.won){say(e.last?'Splash Tug champions!':'Into the pool!',`+${e.n}`,2.2);sound('win');sound('big');P.confetti(-2,3.6,-1.4,110,4);P.cheerUp(1)}else{say('You got wet',e.hearts?`${e.hearts} heart${e.hearts===1?'':'s'} left. Try again`:'No hearts left',2.2);sound('bad')}break;
  case'pick':clothes(G.round+1);P.offer(G);break}}
const S='stroke="#27304f" stroke-width="2.500"',ICONS={chalk:`<path d="M12 50c6-18 20-26 30-24l22 8c8 4 6 14-2 13l-14-3 4 14c0 8-10 12-20 10z" fill="#c98d62" ${S}/><g fill="#fff"><circle cx="24" cy="22" r="7"/><circle cx="40" cy="13" r="9"/><circle cx="57" cy="20" r="6"/><circle cx="66" cy="60" r="6"/></g>`,spikes:`<path d="M10 50V22h22l12 14 20 6c7 2 8 7 8 12z" fill="#ff5d6c" ${S}/><path d="M8 52h65v7H8z" fill="#fff" ${S}/><path d="M13 60l5 12 5-12zM29 60l5 12 5-12zM45 60l5 12 5-12zM60 60l5 12 5-12z" fill="#aab4c6" ${S}/>`,buddy:`<circle cx="29" cy="28" r="13" fill="#e3b08a" ${S}/><path d="M8 68c0-18 8-24 21-24s21 6 21 24z" fill="${US}" ${S}/><path d="M61 20v28M47 34h28" stroke="#5ccf7f" stroke-width="9" stroke-linecap="round"/>`,peel:`<path d="M40 14c4 14 4 22 0 30-8 4-18 8-30 24 18 2 26-4 32-12 2 8 4 12 2 18 10-4 12-12 10-20 8 6 12 8 18 8-4-14-12-20-22-22 2-10 0-20-4-28z" fill="#ffd23a" ${S}/><path d="M38 8h8l1 8h-8z" fill="#8a5530"/>`,drum:`<path d="M12 34v26c0 14 56 14 56 0V34z" fill="#e8483f" ${S}/><path d="M13 40l14 28 13-28 13 28 14-28" fill="none" stroke="#ffd23a" stroke-width="3"/><ellipse cx="40" cy="34" rx="28" ry="10" fill="#fff" ${S}/><path d="M18 8l18 22M64 8L46 30" stroke="#c98f52" stroke-width="5" stroke-linecap="round"/>`,snack:`<path d="M20 18h40l-5 54H25z" fill="#36a3e8" ${S}/><path d="M18 12h44v10H18z" fill="#fff" ${S}/><path d="M44 28L30 48h9l-4 16 16-22h-9z" fill="#ffd23a" ${S}/>`};
P.play({id:'tug',newGame:()=>newGame(),things:G=>G.men,happened,draw,titleGame(){const G=newGame(()=>.4);G.start();G.events.length=0;G.wait=99;return G},looks:LOOKS,
  keys:{act:['Space','Enter','KeyJ']},tap:'act',buttons:[{k:'act',label:'Pull',big:true}],icons:ICONS,powers:POWERS,lives:G=>[G.hearts,HEARTS],round:G=>`Match ${G.round+1} of ${FOES.length}`,
  hud(G){const s=Math.max(0,Math.ceil(LIMIT-G.left)),p=Math.round((1-G.pos)*50);P.set('board',[s,p].join(),()=>{$('board').innerHTML=`<div><span>You</span><i class="who"><i style="width:${clamp(p,2,98)}%"></i></i><span>Them</span></div><div><b${s<11?' style="color:#ff9d8c"':''}>${s}</b></div>`})},
  hints:{pull:()=>P.touchy()?'Tap when the white marker is in the green':'Click or press Space when the white marker is in the green',hold:()=>P.touchy()?'Red means they pull hard! Hold your thumb down until it is over':'Red means they pull hard! Hold the button or Space down until it is over'},
  why:G=>G.last?'Splash Tug champions!':G.hearts?'Good game!':'Out of hearts',info:G=>`${G.stats.won} of ${FOES.length} teams beaten, ${G.stats.perfect} perfect pull${G.stats.perfect===1?'':'s'}, best row ${G.stats.best}`,
  tune:{bpm:G=>108+G.round*5,line:[0,0,3,5,0,0,7,5],lead:[12,10,7,5,7,10,12,15],key:-5},warm(on){for(const o of[...rings,you])o.visible=on},wipe(){drop=0}});
if(P.QS.has('test'))window.TUG=P.door({newGame,bot,SKILL});
