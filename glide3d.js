/* The look, the sound and the controls of Glide Hockey. What happens in the game is decided in glide-rules.js; this draws it. */
import * as P from './play-kit.js?v=202612262230';
import * as Y from './play-yard.js?v=202612262230';
import {newGame,W,L,GOAL,DISC,PUCK,GOALS,HEARTS,POWERS,FOES,bot,SKILL} from './glide-rules.js?v=202612262230';
const {THREE,V,clamp,mix,ease,PI,TAU,noise,scene,part,box,rod,slab,mesh,solid,shiny,mark,puff,burst,sound,tone,hiss,say,pop,teach,men,kid,wear,run,K,I,SIZE,$}=P;
const US='#ff7a2f',THEM='#2f8be8',LOW=-.55;

/* ---------- the schoolyard and the giant table ---------- */
Y.sky();P.hemi.groundColor.set('#b9c8d8');Y.grass(170,130,0,-20,{y:LOW-.03});Y.school(0,-27,60,13);
{const o=[];for(let i=0;i<22;i++){const a=i/22*TAU,r=20+noise(i)*7,x=Math.sin(a)*r,z=Math.cos(a)*r;if(z<-10&&Math.abs(x)<9||z>8&&Math.abs(x)<11)continue;o.push(...Y.tree(x,z,1.25+noise(i+9)*.5,i))}for(let i=0;i<11;i++)o.push(...Y.bush(-25+i*5,-13.5,1.1,i));mesh(o,solid,false)}
Y.floor(26,24,0,0,'#8d95a5',{y:LOW,speck:.06});
P.crowd([...Y.seats(0,-8.6,12,4,0),...Y.seats(-8.2,-2.8,8,3,PI/2,.3),...Y.seats(8.2,-2.8,8,3,-PI/2,.3)].map(f=>[f[0],f[1]+LOW,...f.slice(2)]));
P.sign('GLIDE HOCKEY',4.6,.86,'#27304f','#ffd23a',[0,2.75,-6.3]);mesh([-2.1,2.1].map(x=>part(rod(.07,.08,3.6,12),'#39415c',[x,1.2,-6.4])),solid);
{const top=P.texture(P.canvas(1100,1800,(c,w,h)=>{c.fillStyle='#f4f8fc';c.fillRect(0,0,w,h);const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'rgba(47,139,232,.2)');g.addColorStop(.47,'rgba(47,139,232,.05)');g.addColorStop(.53,'rgba(255,122,47,.05)');g.addColorStop(1,'rgba(255,122,47,.2)');c.fillStyle=g;c.fillRect(0,0,w,h);c.fillStyle='rgba(40,70,110,.3)';const s=44;for(let x=s/2;x<w;x+=s)for(let y=s/2;y<h;y+=s){c.beginPath();c.arc(x,y,3.6,0,7);c.fill()}
    c.lineWidth=14;c.strokeStyle='#e8483f';c.beginPath();c.moveTo(0,h/2);c.lineTo(w,h/2);c.stroke();c.lineWidth=10;c.beginPath();c.arc(w/2,h/2,190,0,7);c.stroke();c.fillStyle='#e8483f';c.beginPath();c.arc(w/2,h/2,24,0,7);c.fill();for(const[y,k]of[[0,THEM],[h,US]]){c.strokeStyle=k;c.lineWidth=12;c.beginPath();c.arc(w/2,y,300,0,7);c.stroke()}}));
  const m=new THREE.Mesh(new THREE.PlaneGeometry(2*W,2*L).rotateX(-PI/2),new THREE.MeshStandardMaterial({map:top,roughness:.22}));m.receiveShadow=true;scene.add(m);
  const o=[box('#e9eef6',0,LOW/2-.02,0,2*W+.5,-LOW,2*L+.5)],T=.24,H=.3;for(const s of[-1,1]){const c=s<0?THEM:US;for(const q of[-1,1]){o.push(part(slab(T,H,L,.1,.05),c,[q*(W+T/2),H/2-.02,s*L/2]));const l=W-GOAL+T;o.push(part(slab(l,H,T,.1,.05),c,[q*(GOAL+l/2),H/2-.02,s*(L+T/2)]))}
    // the goal: a dark pocket behind the gap, with a net frame over it
    o.push(box('#141a2c',0,-.16,s*(L+.62),2*GOAL+.1,.3,1.24),part(rod(.05,.05,.95,12),'#ffffff',[-GOAL-.04,.47,s*(L+.12)]),part(rod(.05,.05,.95,12),'#ffffff',[GOAL+.04,.47,s*(L+.12)]),part(rod(.05,.05,2*GOAL+.18,12),'#ffffff',[0,.94,s*(L+.12)],[0,0,PI/2]));for(const q of[-1,1])o.push(box(c,q*(GOAL+.08),.05,s*(L+.72),.12,.5,1.1));o.push(box(c,0,.05,s*(L+1.25),2*GOAL+.28,.5,.12))}
  for(const x of[-1,1])for(const z of[-1,1])o.push(part(rod(.2,.24,.12,16),'#39415c',[x*W,LOW+.02,z*L]));mesh(o,shiny)}
const nets=[-1,1].map(s=>{const t=P.texture(P.canvas(256,128,(c,w,h)=>{c.clearRect(0,0,w,h);c.strokeStyle='#ffffff';c.lineWidth=3;for(let i=0;i<=16;i++){c.beginPath();c.moveTo(i*16,0);c.lineTo(i*16,h);c.stroke()}for(let i=0;i<=8;i++){c.beginPath();c.moveTo(0,i*16);c.lineTo(w,i*16);c.stroke()}})),m=new THREE.Mesh(new THREE.PlaneGeometry(2*GOAL,1.3),new THREE.MeshBasicMaterial({map:t,transparent:true,opacity:.65,side:THREE.DoubleSide,depthWrite:false}));m.position.set(0,.6,s*(L+.68));m.rotation.x=s*-1.05+(s>0?0:0);scene.add(m);return m});
const flash=[-1,1].map(s=>{const m=mark('soft',1,s<0?'#ffd23a':'#ff5d5d',6);m.scale.set(4,1,2.4);m.position.set(0,.03,s*(L-.6));m.visible=false;return m});
// what a power opens: green posts show how wide their goal is
const wide=mesh([-1,1].flatMap(q=>[part(rod(.09,.09,.5,14),'#5ccf7f',[q*GOAL*1.35,.36,-L-.12]),part(P.ballG,'#5ccf7f',[q*GOAL*1.35,.66,-L-.12],[0,0,0],[.12,.12,.12])]).concat([-1,1].map(q=>box('#141a2c',q*GOAL*1.18,.15,-L-.1,GOAL*.34,.33,.3))),shiny);

/* ---------- pucks, discs, springs, the hamster ---------- */
const pucks=[0,1,2].map(i=>{const g=new THREE.Group();scene.add(g);const c=['#e8483f','#8a56d6','#ffc21f'][i];mesh([part(rod(PUCK,PUCK,.13,40),c,[0,.1,0]),part(new THREE.TorusGeometry(PUCK-.02,.035,10,40).rotateX(PI/2),'#ffffff',[0,.165,0]),part(new THREE.CircleGeometry(.13,5).rotateX(-PI/2),'#ffffff',[0,.168,0])],shiny,true,g);return{g,t:P.trail(16,.14),s:mark('soft',.9,'#1b2440',2)}});
const discs=[US,THEM].map(c=>{const g=new THREE.Group();scene.add(g);mesh([part(rod(DISC*.94,DISC*.8,.12,44),'#ffffff',[0,.12,0]),part(new THREE.TorusGeometry(DISC-.07,.075,14,54).rotateX(PI/2),c,[0,.13,0]),part(rod(DISC*.62,DISC*.62,.02,40),'#39415c',[0,.185,0]),part(new THREE.TorusGeometry(DISC*.62,.018,8,44).rotateX(PI/2),c,[0,.194,0])],shiny,true,g);return{g,s:mark('soft',1.5,'#1b2440',2),r:mark('ring',1.35,c,4)}});
const springs=[0,1].map(()=>{const g=new THREE.Group();scene.add(g);mesh([part(rod(.3,.36,.16,30),'#8a56d6',[0,.08,0]),part(rod(.2,.2,.2,24),'#ffffff',[0,.24,0]),part(P.ballG,'#b98af0',[0,.36,0],[0,0,0],[.34,.16,.34]),...[0,1,2,3,4].map(i=>part(P.ballG,'#ffffff',[Math.cos(i*TAU/5)*.2,.46,Math.sin(i*TAU/5)*.2],[0,0,0],[.055,.03,.055]))],shiny,true,g);return g});
const ham=new THREE.Group();scene.add(ham);mesh([part(P.ballG,'#e0a45c',[0,.2,0],[0,0,0],[.2,.2,.18]),part(P.ballG,'#fff3e0',[0,.17,-.09],[0,0,0],[.13,.14,.11]),part(P.ballG,'#e0a45c',[0,.42,-.03],[0,0,0],[.17,.15,.15]),part(P.ballG,'#fff3e0',[0,.38,-.14],[0,0,0],[.09,.06,.06]),part(P.ballG,'#ff9d9d',[0,.405,-.2],[0,0,0],[.02,.016,.016]),...[-1,1].flatMap(s=>[part(P.ballG,'#c98544',[s*.12,.55,0],[0,0,0],[.055,.055,.03]),part(P.ballG,'#1b2440',[s*.07,.45,-.16],[0,0,0],[.022,.028,.02]),part(P.ballG,'#ff9d9d',[s*.08,.03,-.08],[0,0,0],[.05,.03,.08]),part(P.ballG,'#e0a45c',[s*.18,.24,-.09],[0,0,s*.6],[.045,.09,.045])]),part(rod(.13,.15,.05,20),'#ff7a2f',[0,.56,0])],solid,true,ham);

/* ---------- the students ---------- */
const RIV=[kid('#f0c9a4','F','#c98a3a','D','A',wear('hoodie','#36a3e8','#ffffff'),wear('shorts','#27304f'),run('#ffffff','hightops')),kid('#6d4327','P','#17110e','C','E',wear('jersey','#8a56d6','#ffffff',{seam:'#5a2fa0'}),wear('joggers','#22242c'),run('#ffd23a')),kid('#c98d62','W','#2a1c14','A','D',wear('tee','#18a08c'),wear('leggings','#27304f'),run('#ff5d6c')),kid('#8a5a3a','T','#1f1814','B','C',wear('sweater','#2f62c8','#ffffff'),wear('jeans','#2b3f66','#2b3f66',{cuff:'#3a5487',seam:'#c9a15a'}),run('#ffffff')),kid('#e3b08a','Q','#8d8d94','B','B',wear('hoodie','#dfe9f5','#2f8be8'),wear('leggings','#2f5f9f'),run('#2f8be8'))];
const LOOKS=[P.LOOK,RIV[0]];let dressed=0;const clothes=n=>{if(dressed===n||!RIV[n])return;dressed=n;men[1].st.set(RIV[n]).catch(()=>{dressed=-1})};
const RIDE={hip:[0,-.075,-.02],hips:[14,0,0],chest:[22,0,0],head:[-10,0,0],armL:{u:[.86,-.42,.1],f:[.55,-.35,.75]},armR:{u:[-.86,-.42,.1],f:[-.55,-.35,.75]},legL:{at:[.135,.068,.075],out:14},legR:{at:[-.135,.068,-.075],out:14}},
  RAM={hip:[0,-.12,.0],hips:[24,0,0],chest:[40,0,0],head:[-26,0,0],armL:{u:[.55,-.55,-.65],f:[.35,-.35,-.85]},armR:{u:[-.55,-.55,-.65],f:[-.35,-.35,-.85]},legL:{at:[.135,.068,.075],out:14},legR:{at:[-.135,.068,-.075],out:14}},
  HOP={hip:[0,-.03,0],hips:[0,0,0],chest:[-6,0,0],head:[-10,0,0],armL:{u:[.62,.72,.2],f:[.25,.95,.15]},armR:{u:[-.62,.72,.2],f:[-.25,.95,.15]},legL:{at:[.135,.068,.075],out:14},legR:{at:[-.135,.068,-.075],out:14}},
  DROOP={hip:[0,-.05,0],hips:[8,0,0],chest:[30,0,0],head:[40,0,0],armL:{u:[.3,-.95,.18],f:[.05,-.95,.3]},armR:{u:[-.3,-.95,.18],f:[-.05,-.95,.3]},legL:{at:[.135,.068,.075],out:14},legR:{at:[-.135,.068,-.075],out:14}};
const TQ=new THREE.Quaternion(),AX=V(),UP=V(0,1,0);
function student(q,m,G,dt,t){const s=q.s,k=m.r/DISC,d=discs[m.i],p=G.pucks.reduce((a,b)=>!a||Math.hypot(b.x-m.x,b.z-m.z)<Math.hypot(a.x-m.x,a.z-m.z)?b:a,null),end=G.phase==='done'||G.phase==='pick'||G.phase==='over',base=m.i?0:PI;
  // they turn a little towards the puck, and to the camera after the match
  let face=P.title?m.i?.35:PI*.12:end?(m.i?0:PI*.08):base+clamp(P.wrap(Math.atan2(p.x-m.x,p.z-m.z)-base),-.75,.75);q.yaw=q.fresh?face:q.yaw+P.wrap(face-q.yaw)*(1-Math.exp(-dt*7));
  // everything leans into the way it speeds up
  const lx=P.near(q,'lx',clamp(m.ax*.0065+m.vx*.018,-.34,.34),9,dt),lz=P.near(q,'lz',clamp(m.az*.0065+m.vz*.018,-.34,.34),9,dt),lean=Math.hypot(lx,lz),y=.07+Math.sin(t*3+m.i*2)*.012;
  d.g.position.set(m.x,y,m.z);d.g.scale.set(k,1,k);AX.set(lz,0,-lx);if(lean>1e-4)AX.divideScalar(lean);else AX.set(1,0,0);TQ.setFromAxisAngle(AX,lean*.4);d.g.quaternion.copy(TQ);d.s.position.set(m.x,.012,m.z);d.s.scale.setScalar(1.6*k);d.r.visible=!P.title&&!m.cool&&G.phase==='play'&&!m.i;d.r.position.set(m.x,.02,m.z);d.r.scale.setScalar((1.5+Math.sin(t*6)*.05)*k);
  q.at.visible=true;q.at.scale.setScalar(m.tall);q.at.position.set(m.x,y+.194,m.z);q.at.rotation.set(0,0,0);q.feet=q.grip=q.first=null;q.air=0;
  // the soles stay flat on the disc: the whole student leans with it, and the body a little more
  q.tip.position.set(0,.43*SIZE,0).applyQuaternion(TQ);q.tip.quaternion.copy(TQ).multiply(AXQ.setFromAxisAngle(UP,q.yaw));
  K.step(q.P,0,0,0);P.upper(q,RIDE,1,true);const c=Math.cos(q.yaw),n=Math.sin(q.yaw),f=(lx*n+lz*c),l=(lx*c-lz*n);P.upper(q,{...RIDE,hips:[14+f*30,0,-l*30],chest:[22+f*46,0,-l*52],head:[-10-f*20,0,l*20]},1,true);
  P.upper(q,RAM,P.near(q,'ram',m.dash>0?1:0,m.dash>0?26:7,dt),true);const good=end?(G.res==='won')===!m.i:G.phase==='goal'&&G.winner===undefined?G.by===m.i:G.by===m.i,rest=!P.title&&(end||G.phase==='goal');
  P.upper(q,{...HOP,hip:[0,-.05+Math.abs(Math.sin(t*7))*.04,0]},P.near(q,'glad',rest&&good?1:0,8,dt),true);P.upper(q,DROOP,P.near(q,'sad',rest&&!good?1:0,6,dt),true);P.pose(q)}
const AXQ=new THREE.Quaternion();

/* ---------- drawing one moment ---------- */
const cp=V(),cl=V(),FLOOR=new THREE.Plane(V(0,1,0),0);let msX=0,msY=0,lastPtr=-9,glow=[0,0],camX=0;
function draw(G,dt,t){men.forEach((q,i)=>student(q,G.men[i],G,dt,t));
  pucks.forEach((o,i)=>{const p=G.pucks[i];o.g.visible=o.s.visible=!!p&&!(p.out>.5);if(!p||p.out>.5){o.t.clear?.();o.t.visible=false;return}const y=p.out?-Math.min(.35,p.out*1.2):.03;o.g.position.set(p.x,y,p.z);o.g.rotation.y=p.spin;o.s.position.set(p.x,.011,p.z);const v=Math.hypot(p.vx,p.vz);if(v>8&&Math.random()<dt*50)puff(p.x,.1,p.z,v>13?'#ffb03a':'#bfe6ff',.34,.35,0,.2,0,.6,.4)});
  springs.forEach((g,i)=>{const s=G.springs[i];g.visible=!!s;if(s){g.position.set(s.x,0,s.z);const k=1+s.hit*.28*Math.sin(s.hit*9);g.scale.set(k,2-k,k)}});ham.visible=!P.title&&G.guard;ham.position.set(Math.sin(t*2.2)*.7,Math.abs(Math.sin(t*6))*.06,L-.12);wide.visible=!P.title&&G.powers.has('open');
  flash.forEach((m,i)=>{glow[i]=Math.max(0,glow[i]-dt);m.visible=glow[i]>0;m.material.opacity=Math.min(1,glow[i])*(.55+.45*Math.sin(t*22))});
  I.target=null;if(!P.title&&I.ptr.mouse){if(I.ptr.x!==msX||I.ptr.y!==msY){msX=I.ptr.x;msY=I.ptr.y;lastPtr=t}if(I.mx||I.mz)lastPtr=-99;if(t-lastPtr<30){const w=P.pointOn(I.ptr.x,I.ptr.y,FLOOR);if(w)I.target=w}}
  const a=P.camera.aspect,tall=a<.8,over=G.phase==='done'||G.phase==='pick'||G.phase==='over';P.sunAt(0,0,8,[-5,13,5]);nets[1].visible=!P.title&&!over;
  if(P.title){P.camTo(cp.set(.2,1.95,tall?7.2:6.3),cl.set(tall?-.1:.2,tall?.8:1.05,1),0,dt,tall?52:40);return}
  const w=clamp(1.7/a,1,1.25);camX+=(G.men[0].x*.1-camX)*(1-Math.exp(-dt*3));const x=camX,y=tall?12.6:7.2*w,z=tall?9.4:8.6*w,lz=tall?.9:.55,fv=tall?46:45;
  if(G.phase==='intro'){const k=ease((2.3-G.wait)/1.8);P.camTo(cp.set(mix(1.1,x,k),mix(1.6,y,k),mix(-.1,z,k)),cl.set(mix(.1,x*.6,k),mix(1,0,k),mix(-L+.9,lz,k)),G.wait>2.3?0:9,dt,mix(tall?54:42,fv,k));return}
  if(over){const m=G.men[0];P.camTo(cp.set(m.x*.8+.5,2.3,m.z+4.3),cl.set(m.x*.95,1.05,m.z-.3),3.2,dt,tall?50:42);return}
  P.camTo(cp.set(x,y,z),cl.set(x*.6,0,lz),5,dt,fv)}

/* ---------- what the rules say happened ---------- */
Object.assign(P.SOUND,{clack:(d,v)=>{tone(700+(v||0)*30,420,.05,.4,'triangle');hiss(3400,1200,.04,.35)},bank:()=>{tone(320,220,.05,.28,'triangle');hiss(1600,700,.03,.2)},spring:()=>{tone(260,780,.16,.3,'triangle');tone(520,1200,.12,.14,'sine',.03)},air:()=>hiss(900,2600,.18,.25),horn:()=>{for(const f of[311,392,466])tone(f,f*.99,.55,.13,'sawtooth')},drop:()=>{tone(300,90,.2,.3)}});
function happened(e,G){const me=G.men[0];switch(e.k){
  case'match':clothes(G.round);G.by=undefined;for(const q of men){P.soften(q);q.s={}}say(e.f.n,`${e.f.s}. First to ${GOALS} goals`,2.2);sound('tick');break;
  case'go':sound('go');say('Go!','',.8);teach('move',9);break;
  case'hit':sound('clack',50,Math.min(12,e.v));if(e.v>3){burst(e.p.x,.2,e.p.z,['#ffffff','#ffd23a'],e.dash?12:5,2.6,.05);if(e.dash)P.shakeIt(.16)}if(!e.m.i){P.taught('move');if(G.goals[0]||G.t>12)teach('bump',7)}break;
  case'bank':sound('bank',60);break;case'spring':sound('spring');burst(e.q.x,.5,e.q.z,['#b98af0','#ffffff'],7,2.2,.05);break;
  case'dash':if(!e.m.i){sound('air');P.taught('bump')}for(let i=0;i<5;i++)puff(e.m.x-e.m.dx*.3+(Math.random()-.5)*.4,.08,e.m.z-e.m.dz*.3+(Math.random()-.5)*.4,'#e8f4ff',.35,.4,-e.m.dx*1.5,.3,-e.m.dz*1.5,.55,.7);break;
  case'guard':pop('The hamster got it!',0,1.2,L-.4,'#7dffa0',1.4);sound('good');sound('cheer');break;
  case'again':pop('New puck',e.p.x,.8,e.p.z,'#fff',.9);sound('tick');break;
  case'goal':G.by=e.i;sound('drop');sound('horn');glow[e.i]=1.2;P.shakeIt(.3);burst(e.x,.4,e.z,e.i?['#ff5d5d','#ffffff']:['#ffd23a','#ffffff','#ff7a2f'],24,4.5,.08);if(e.i){say('Their goal',`${G.goals[0]} to ${G.goals[1]}`,1);sound('aww')}else{say('Goal!',`+${e.n}`,1);P.cheerUp(1);sound('cheer')}break;
  case'gold':say('Next goal wins!','Two pucks',1.4);sound('whistle2');break;case'time':sound('whistle2');break;case'drop':sound('tick');break;
  case'done':G.by=e.won?0:1;if(e.won){say(e.last?'Glide Hockey champion!':'You won!',`+${e.n}`,2.2);sound('win');sound('big');P.confetti(me.x,3.6,me.z-1.8,110,4);P.cheerUp(1)}else{say(`${G.foe.n} won`,e.hearts?`${e.hearts} heart${e.hearts===1?'':'s'} left. Try again`:'No hearts left',2.2);sound('bad')}break;
  case'pick':clothes(G.round+1);P.offer(G);break}}
const S='stroke="#27304f" stroke-width="2.500"',DI=(x,y,r,c)=>`<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r*.45}" fill="${c}" ${S}/><ellipse cx="${x}" cy="${y-r*.1}" rx="${r*.68}" ry="${r*.27}" fill="#fff"/>`;
const ICONS={big:DI(40,48,33,US)+DI(40,24,13,US),open:`<path d="M10 66V26h60v40" fill="#141a2c" stroke="#fff" stroke-width="7" stroke-linejoin="round"/><path d="M28 48H14m0 0l8-8m-8 8l8 8M52 48h14m0 0l-8-8m8 8l-8 8" stroke="#5ccf7f" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,guard:`<circle cx="24" cy="22" r="9" fill="#c98544" ${S}/><circle cx="56" cy="22" r="9" fill="#c98544" ${S}/><ellipse cx="40" cy="42" rx="27" ry="25" fill="#e0a45c" ${S}/><ellipse cx="40" cy="52" rx="14" ry="10" fill="#fff3e0"/><circle cx="30" cy="38" r="4" fill="#1b2440"/><circle cx="50" cy="38" r="4" fill="#1b2440"/><circle cx="40" cy="47" r="3.500" fill="#ff8d8d"/>`,rocket:`<path d="M6 56l22-14-8 16 18-8-10 18z" fill="#ffb03a" stroke="#e8483f" stroke-width="3" stroke-linejoin="round"/>`+DI(52,32,22,'#e8483f'),slow:`<rect x="12" y="26" width="50" height="30" rx="6" fill="#fff" ${S}/><rect x="62" y="35" width="7" height="12" fill="#39415c"/><rect x="17" y="31" width="10" height="20" rx="2" fill="#e8483f"/>`,head:`<rect x="8" y="16" width="64" height="46" rx="8" fill="#16203f" ${S}/><text x="24" y="52" font-size="34" font-family="Anton,Impact,sans-serif" text-anchor="middle" fill="#ff9d5c">1</text><text x="56" y="52" font-size="34" font-family="Anton,Impact,sans-serif" text-anchor="middle" fill="#7cc0ff">0</text>`};
P.play({id:'glide',newGame:()=>newGame(),things:G=>[...G.men,...G.pucks],happened,draw,titleGame(){const G=newGame(()=>.4);G.start();G.events.length=0;G.wait=99;Object.assign(G.men[0],{x:-.75,z:2.2});Object.assign(G.men[1],{x:1.35,z:-.9});Object.assign(G.pucks[0],{x:.55,z:1.7});return G},looks:LOOKS,
  keys:{act:['Space','Enter','KeyJ']},move:true,tap:'act',buttons:[{k:'act',label:'Bump',big:true}],icons:ICONS,powers:POWERS,lives:G=>[G.hearts,HEARTS],round:G=>`Match ${G.round+1} of ${FOES.length}`,
  hud(G){const s=G.gold?'Next goal':Math.ceil(G.left);P.set('board',[...G.goals,s].join(),()=>{$('board').innerHTML=`<div><span>You</span><b style="color:#ff9d5c">${G.goals[0]}</b></div><div><b style="font-size:20px;color:${G.gold||s<11?'#ffd23a':'#fff'}">${s}</b></div><div><b style="color:#7cc0ff">${G.goals[1]}</b><span>${G.foe.n.split(' ').pop()}</span></div>`})},
  hints:{move:()=>P.touchy()?'Your left thumb glides. Hit the puck into the blue goal':'Glide with the mouse or WASD. Hit the puck into the blue goal',bump:()=>P.touchy()?'Bump gives you a burst of speed for a hard shot':'Click or press Space for a burst of speed and a hard shot'},
  why:G=>G.last?'Glide Hockey champion!':G.hearts?'Good game!':'Out of hearts',info:G=>`${G.stats.won} of ${FOES.length} matches won, ${G.stats.goals} goal${G.stats.goals===1?'':'s'}, ${G.stats.saves} save${G.stats.saves===1?'':'s'}`,
  tune:{bpm:G=>116+G.round*5,line:[0,0,7,0,5,5,3,7],lead:[12,15,12,10,7,10,12,7],key:-3},warm(on){for(const o of[...flash,...springs,ham,wide,...pucks.map(p=>p.g)])o.visible=on},wipe(){glow=[0,0]}});
if(P.QS.has('test'))window.GLIDE=P.door({newGame,bot,SKILL});
