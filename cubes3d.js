/* The look and the controls of Cube Club. What slides, melts and counts is in cubes-rules.js; puzzle-kit.js has what all small puzzle games share.
   One place on the board is 2 wide, the board lies around 0,0 on the floor, z comes toward the player. The bigger the number, the taller the cube. */
import {THREE,P,V,clamp,mix,ease,TAU,part,join,ball,cube,rod,slab,flatSlab,canvas,texture,solid,starGeo,tone,hiss,notes,step5,FONT,PAPER,paintWood,makeKit} from './puzzle-kit.js?v=202612251600';
import {newGame,N,DIR} from './cubes-rules.js?v=202612251600';
const O='stroke="#1b2440" stroke-width="3"',box=(x,y,s,c,n='')=>`<rect x="${x}" y="${y}" width="${s}" height="${s}" rx="${s*.2}" fill="${c}" ${O}/><text x="${x+s/2}" y="${y+s*.76}" text-anchor="middle" font-family="Anton,Impact,sans-serif" font-size="${s*.72}" fill="#1b2440">${n}</text>`,POW={
  time:{n:'Late bell',d:'45 more seconds, right now',i:`<circle cx="24" cy="26" r="16" fill="#ffd45a" ${O}/><path d="M24 17v9l6 5" ${O}/><path d="M19 5h10" stroke="#e5453a" stroke-width="5"/>`},
  undo:{n:'Take it back',d:'Five times you can take back your last slide',i:`<path d="M15 6 6 16l9 10" stroke="#2f8bff" stroke-width="6"/><path d="M8 16h20a12 12 0 0 1 0 24H14" stroke="#2f8bff" stroke-width="6"/>`},
  broom:{n:'Broom',d:'Twice you can sweep the five smallest cubes away',i:`<path d="M34 4 22 26" stroke="#b9793f" stroke-width="5"/><path d="M14 24l16 9-7 12L5 35z" fill="#ffc62e" ${O}/><path d="M12 34l-3 5M19 37l-3 6" ${O}/>`},
  twin:{n:'Twins',d:'New cubes often match a cube right beside them',i:box(3,14,20,'#ffb347','8')+box(25,14,20,'#ffb347','8')},
  star:{n:'Star cubes',d:'Now and then a star comes that melts with any cube',i:box(8,10,32,'#ffffff')+`<path d="M24 14l4 8 9 1-7 6 2 9-8-5-8 5 2-9-7-6 9-1z" fill="#ffc62e" ${O}/>`},
  crown:{n:'Big numbers',d:'Every cube of 128 and more counts double',i:box(10,20,26,'#b056f0','128').replace(/font-size="[^"]*"/,'font-size="12"')+`<path d="M12 18V6l6 5 5-8 5 8 6-5v12z" fill="#ffc62e" ${O}/>`}};
const CLOCK='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><circle cx="12" cy="13" r="8.5"/><path d="M12 8.5V13l3 2M9 2h6"/></svg>';
const K=makeKit({id:'cubes3d',win:'CUBES',title:'Cube Club',text:'Every slide moves all cubes at once. Two cubes with the same number melt into one that is twice as big. Can you make 1,024?',
  how:['<kbd>Arrow keys</kbd> or <kbd>W A S D</kbd> slide all cubes','or drag the mouse'],howTouch:['Swipe to slide all cubes'],
  fov:24,back:'#c98f55',under:'#c3b3a4',fill:1.9,sunny:2.2,powers:POW,next:G=>`For your first ${2**G.best}`,music:{bpm:112,root:220,swing:.12,chords:[[0,4,7,12],[5,9,12,17],[-3,0,4,9],[-5,2,7,11]]},hurry:G=>G.time<25?1.25:1,
  newGame:()=>newGame(),hud:G=>({main:[CLOCK,`${Math.floor(Math.ceil(G.time)/60)}:${String(Math.ceil(G.time)%60).padStart(2,'0')}`,G.time<25],where:`Biggest ${(2**G.best).toLocaleString('en-US')}`,extra:`${G.moves} ${G.moves===1?'slide':'slides'}`,hint:hint(G)}),
  info:G=>`Biggest cube ${(2**G.best).toLocaleString('en-US')}, ${G.moves} slides`,ended:G=>G.full?'The board is full':'Time is up',
  sounds:{slide:()=>hiss(500,1100,.09,.16,.8),melt:v=>{tone(step5(v),step5(v+1),.14,.2,'triangle');tone(step5(v+5),step5(v+5),.1,.07,'sine',.03);hiss(300,140,.06,.2,1)},best:v=>notes([step5(v+2),step5(v+4),step5(v+6),step5(v+9)],.07,.3,.15),wall:()=>tone(150,110,.08,.2,'square'),undo:()=>notes([600,460,340],.05,.1,.12),broom:()=>{for(let i=0;i<4;i++)hiss(1400+i*500,3200,.12,.2,.7,i*.1)},stuck:()=>notes([330,277,220],.14,.25,.15,'square'),star:()=>notes([1047,1319,1568,2093],.05,.22,.1,'sine')},
  begin(){view.clear();dying=[];from=null;pushT=0},happened,draw,key,down,move,up(){from=null},letGo(){from=null}});
const{mesh,many,scene}=K;
const undoB=K.act('undo','Take back','<path d="M8 4 3 9l5 5"/><path d="M4 9h10a6 6 0 0 1 0 12H8"/>',()=>{if(!K.G.undo())K.sound('bad')}),broomB=K.act('broom','Broom','<path d="m17 2-5 11M7 12l8 4-3.500 6L3 17.500z"/>',()=>{if(!K.G.broom())K.sound('bad')});
const hint=G=>{if(G.stuck)return G.brooms>0?'No slide is left. Use the broom!':G.undos>0?'No slide is left. Take one back!':'No slide is left';if(K.best>0)return'';return G.moves<2?(K.touch()?'Swipe in any direction':'Slide the cubes with the arrow keys'):G.merges<2?'Bring two cubes with the same number together':G.moves<40&&G.best>3?'Tip: keep your biggest cube in a corner':''};

/* ---------- the math corner: a chalkboard on the floor, big pencils, rulers and dice ---------- */
const COL=['','#fff1d6','#ffdc8c','#ffb347','#ff8a4a','#ff5f57','#f0489a','#b45cf5','#6c70f7','#2f96ff','#13c4ae','#ffc400','#31395f','#e9eef8','#22283d'],INK=v=>v<=4||v===11||v===13||v===10?'#1b2440':'#ffffff';
{const L=[],B=8.9;L.push(part(flatSlab(B+.9,.36,B+.9,.5,.09),'#b9793f',[0,.08,0]),part(flatSlab(B,.06,B,.3,.02),'#1f4d43',[0,.255,0]));
 for(let y=0;y<N;y++)for(let x=0;x<N;x++)L.push(part(flatSlab(1.98,.05,1.98,.28,.02),'#2d6a5c',[(x-1.5)*2.12,.285,(y-1.5)*2.12]));
 const pencil=(x,z,a,l,c)=>{const q=new THREE.Matrix4().makeRotationY(a).setPosition(x,.42,z),g=join([part(new THREE.CylinderGeometry(.42,.42,l,6),c,[0,0,0],[0,0,Math.PI/2]),part(new THREE.ConeGeometry(.42,1,6),'#f3d3a2',[l/2+.5,0,0],[0,0,-Math.PI/2]),part(new THREE.ConeGeometry(.16,.38,6),'#27304f',[l/2+.83,0,0],[0,0,-Math.PI/2]),part(rod(.44,.44,.4,18),'#c9d2e0',[-l/2-.1,0,0],[0,0,Math.PI/2]),part(rod(.41,.41,.5,18),'#ff8fa3',[-l/2-.5,0,0],[0,0,Math.PI/2])]);g.applyMatrix4(q);return g};
 L.push(pencil(-9.4,-4.4,.5,5,'#ffc62e'),pencil(8.7,-4.9,2.2,4.6,'#2f8bff'),pencil(8.4,5.2,-.7,4.6,'#ff5a4d'),pencil(-1.5,-8.4,.12,5.4,'#37c97a'),pencil(2.4,9.2,-.15,5.4,'#b45cf5'));
 const rule=(x,z,a)=>{const g=join([part(slab(7,1.1,.14,.08,.03),'#ffe08a',[0,.1,0],[-Math.PI/2,0,0]),...Array.from({length:27},(_,i)=>part(cube,'#8a5a14',[-3.25+i*.25,.18,-.38+(i%4?0:.08)],[0,0,0],[.03,.01,i%4?.18:.34]))]);g.applyMatrix4(new THREE.Matrix4().makeRotationY(a).setPosition(x,0,z));return g};L.push(rule(11.8,.4,1.35),rule(-11.8,2.8,1.9));
 const die=(x,z,a,s,c)=>{const g=[part(slab(1.5,1.5,1.5,.2,.1),c,[0,.75,0])];for(const[u,v]of[[-.36,-.36],[.36,.36],[0,0],[-.36,.36],[.36,-.36]])g.push(part(rod(.13,.13,.03,14),'#fff',[u,1.505,v]));for(const[u,v]of[[-.32,-.32],[.32,.32],[0,0]])g.push(part(rod(.13,.13,.03,14),'#fff',[u,.75+v,.755],[Math.PI/2,0,0]));const j=join(g);j.applyMatrix4(new THREE.Matrix4().makeRotationY(a).scale(V(s,s,s)).setPosition(x,-.02,z));return j};L.push(die(7.4,-.9,.4,1,'#ff5a4d'),die(8.9,.9,1.1,.8,'#2f8bff'),die(-10.4,-1.4,.3,.85,'#37c97a'),die(1.2,-6.7,.7,.75,'#ff5a4d'),die(4.8,-6.9,.2,.9,'#ffb400'),die(-3.4,7.4,.5,.9,'#2f8bff'));
 mesh(join(L),solid,scene).matrixAutoUpdate=false;
 const floor=mesh(new THREE.PlaneGeometry(120,120).rotateX(-Math.PI/2),new THREE.MeshStandardMaterial({map:texture(canvas(512,512,(x,w,h)=>{paintWood('#e0ab70')(x,w,h);x.strokeStyle='rgba(110,60,20,.38)';x.lineWidth=3;for(let i=0;i<8;i++){x.beginPath();x.moveTo(0,i*64);x.lineTo(w,i*64);x.moveTo((i*197)%w,i*64);x.lineTo((i*197)%w,i*64+64);x.stroke()}}),[11,11]),roughness:.7}),scene,false);floor.position.y=-.1;
 const rug=mesh(new THREE.CircleGeometry(8.6,60).rotateX(-Math.PI/2),new THREE.MeshStandardMaterial({color:'#4f79c9',roughness:.95}),scene,false),rim=mesh(new THREE.RingGeometry(7.7,8.1,60).rotateX(-Math.PI/2),new THREE.MeshStandardMaterial({color:'#f6e7c4',roughness:.95}),scene,false);rug.position.y=-.075;rim.position.y=-.06}

/* ---------- the cubes ---------- */
await document.fonts.load('40px Anton').catch(()=>{});
const cubeM=many(flatSlab(1.84,1,1.84,.26,.1).translate(0,.5,0),new THREE.MeshStandardMaterial({color:'#fff',roughness:.42}),40),starM=many(starGeo(.62,.12).rotateX(-Math.PI/2),new THREE.MeshStandardMaterial({color:'#ffc62e',emissive:'#ff9d00',emissiveIntensity:.35,roughness:.3}),6),crownM=many(join([part(new THREE.CylinderGeometry(.5,.44,.26,20,1,true),'#ffc400',[0,.13,0]),part(rod(.46,.46,.06,20),'#e09a00',[0,.05,0]),...[0,1,2,3,4].map(i=>part(new THREE.ConeGeometry(.17,.36,4),'#ffc400',[Math.cos(i*TAU/5)*.46,.38,Math.sin(i*TAU/5)*.46])),...[0,1,2,3,4].map(i=>part(ball,'#ff5a4d',[Math.cos(i*TAU/5)*.47,.6,Math.sin(i*TAU/5)*.47],[0,0,0],[.075,.075,.075]))]),new THREE.MeshStandardMaterial({vertexColors:true,side:THREE.DoubleSide,roughness:.3,metalness:.2}),1);
const numM=Array.from({length:14},(_,v)=>v?many(new THREE.PlaneGeometry(1.5,1.5).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({map:texture(canvas(192,192,(x,w)=>{const s=String(2**v);x.font=[0,150,120,88,68][s.length]+'px '+FONT;x.textAlign='center';x.textBaseline='middle';x.fillStyle=INK(v);x.fillText(s,w/2,w/2+8)})),transparent:true,depthWrite:false,toneMapped:false}),18,false):null);
const tall=v=>.42+Math.min(v,12)*.105,world=(x,y)=>[(x-1.5)*2.12,(y-1.5)*2.12],B0=.31;

/* ---------- what happened ---------- */
const view=new Map();let dying=[],from=null,pushT=0,pushD=[0,0],bumpT=0,tilt=[0,0],sweepT=0;
function happened(e){const G=K.G;switch(e.k){
  case'slide':{K.sound('slide');pushT=.35;pushD=DIR[e.d];for(const c of G.gone){const w=view.get(c.id);if(w){view.delete(c.id);dying.push({...w,to:c.to,x1:c.x,y1:c.y,t:0})}}G.gone=[];break}
  case'melt':{const w=view.get(e.c.id);if(w)w.melt=.11;K.sound('melt',25,e.v);const[x,z]=world(e.c.x,e.c.y);if(e.v>2)K.pop(x+.2,B0+tall(e.v)+.6,z-1.15,'+'+e.pts,'#fff27a',18+e.v*2);if(e.v>=5)K.burst(x,B0+tall(e.v),z,4+e.v,[COL[e.v],'#fff'],2.4,.12);if(e.v>=7){K.flash(x,B0+tall(e.v),z,COL[e.v],3.5,.4);K.shake(.05+e.v*.015)}break}
  case'best':if(e.v>=4){K.sound('best',30,e.v);K.say((2**e.v).toLocaleString('en-US')+'!',e.v===10?'You did it. Can you go on?':'Your biggest cube so far',e.v>6?1.3:.8);me.cheer(e.v>6?1.8:.9);if(e.v>=9)K.burst(0,1.5,0,70,PAPER,6,.18)}break;
  case'wall':K.sound('wall',120);bumpT=.2;pushD=DIR[e.d];break;case'add':if(e.c.star)K.sound('star');break;case'undo':K.sound('undo');view.clear();for(const c of G.cubes)see(c).s=1;break;
  case'broom':K.sound('broom');sweepT=.5;for(const c of e.l){const w=view.get(c.id);if(w){view.delete(c.id);dying.push({...w,fly:1,t:0})}}K.shake(.12);me.cheer(.8);break;
  case'stuck':K.sound('stuck');if(!e.help)K.say('No slide is left','',1.4);me.sad(e.help?1:4);break;case'tick':K.sound('tick');break;case'over':me.sad(9);break}}
const see=c=>{let w=view.get(c.id);if(!w){const[x,z]=world(c.x,c.y);w={x,z,v:c.v,star:c.star,s:0,wait:.09,melt:0,pop:0,h:tall(c.v)};view.set(c.id,w)}return w};

/* ---------- controls ---------- */
const go=d=>K.G.slide(d);
function key(c,again){if(again)return;const d={ArrowRight:'right',KeyD:'right',ArrowLeft:'left',KeyA:'left',ArrowUp:'up',KeyW:'up',ArrowDown:'down',KeyS:'down'}[c];if(d)go(d);else if(c==='KeyU'&&!undoB.hidden)undoB.click();else if(c==='KeyB'&&!broomB.hidden)broomB.click()}
function down(x,y){from=[x,y]}
function move(x,y,h){if(!h||!from)return;const a=x-from[0],b=y-from[1];if(Math.max(Math.abs(a),Math.abs(b))<26)return;from=null;go(Math.abs(a)>Math.abs(b)?a>0?'right':'left':b>0?'down':'up')}

/* ---------- drawing one moment ---------- */
let me=null;
function draw(G,dt,t){const T=innerHeight>innerWidth*1.02,sm=innerHeight<430,D=[0,-1.5,-1];
  if(T)K.fit([[-5,0,-7.4],[5,0,-7.4],[-5,0,5.1],[5,0,5.1]],D,K.title?{top:innerHeight*.13,bottom:innerHeight*.27,left:6,right:6}:{top:innerHeight*.15,bottom:84,left:4,right:4});
  else K.fit([[-8.2,0,4.2],[5,0,-5],[-5,0,5.1],[8.2,0,3],[-7,3.2,2]],D,K.title?{top:innerHeight*.15,bottom:innerHeight*.27,left:10,right:10}:{top:sm?46:64,bottom:sm?8:16,left:10,right:10});
  K.lamp([-6,16,7],[0,0,0],11,42);pushT=Math.max(0,pushT-dt);bumpT=Math.max(0,bumpT-dt);sweepT=Math.max(0,sweepT-dt);
  const all=[cubeM,starM,crownM,...numM.slice(1)];for(const g of all)g.begin();const shake=bumpT>0?Math.sin(bumpT/.2*Math.PI)*.16:0,big=G.cubes.reduce((a,b)=>!b.star&&(!a||b.v>a.v)?b:a,null);
  const put=(x,y,z,v,star,h,s,r=0)=>{if(s<=.02)return;cubeM.put(x,y,z,r,r*.7,0,s,star?'#ffffff':COL[v]||COL[14],h*s,s);if(r)return;const top=y+h*s+.012;if(star)starM.put(x,top+.05,z,0,Math.sin(t*2)*.25,0,s*(1+Math.sin(t*5)*.05));else numM[Math.min(v,13)].put(x,top,z,0,0,0,s)};
  for(const c of G.cubes){const w=see(c),[x,z]=world(c.x,c.y),f=1-Math.exp(-dt*26);w.x+=(x-w.x)*f;w.z+=(z-w.z)*f;if(w.wait>0)w.wait-=dt;else w.s=Math.min(1,w.s+dt*7);if(w.melt>0){w.melt-=dt;if(w.melt<=0){w.v=c.v;w.star=c.star;w.pop=1}}else{w.v=c.v;w.star=c.star}w.pop=Math.max(0,w.pop-dt*4.5);w.h+=(tall(w.v)-w.h)*(1-Math.exp(-dt*14));
    const k=w.s*(1+Math.sin(w.pop*Math.PI)*.16),y=B0+(c===big&&c.v>4?Math.abs(Math.sin(t*2.2))*.05:0);put(w.x+pushD[0]*shake,y,w.z+pushD[1]*shake,w.v,w.star,w.h,k);if(c===big&&c.v>=7&&!w.star)crownM.put(w.x-.62,y+w.h*k+.02,w.z-.62,-.15,t*.6,.2,.68)}
  for(const id of view.keys())if(!G.cubes.some(c=>c.id===id))view.delete(id);
  for(let i=dying.length;i--;){const d=dying[i];d.t+=dt;if(d.fly){if(d.t>.8){dying.splice(i,1);continue}put(d.x+d.t*11,B0+Math.sin(Math.min(1,d.t*1.3)*Math.PI)*2.6,d.z-d.t*2,d.v,d.star,d.h,1-d.t*.8,d.t*7)}else{if(d.t>.11){dying.splice(i,1);continue}const[x,z]=world(d.x1,d.y1),f=1-Math.exp(-dt*26);d.x+=(x-d.x)*f;d.z+=(z-d.z)*f;put(d.x,B0,d.z,d.v,d.star,d.h*.97,.98)}}
  for(const g of all)g.end();undoB.hidden=!G.powers.has('undo');undoB.disabled=G.undos<1;broomB.hidden=!G.powers.has('broom');broomB.disabled=G.brooms<1;const a=`Take back (${G.undos})`,b=`Broom (${G.brooms})`;if(undoB.lastChild.textContent!==a)undoB.lastChild.textContent=a;if(broomB.lastChild.textContent!==b)broomB.lastChild.textContent=b;
  // the student pushes along with every slide
  tilt[0]+=((pushT>0?pushD[0]:0)-tilt[0])*Math.min(1,dt*14);tilt[1]+=((pushT>0?pushD[1]:0)-tilt[1])*Math.min(1,dt*14);const ry=T?.2:.72;me.root.scale.setScalar(T?3.1:3.5);me.root.position.set(T?-3:-6.9,-.06,T?-6.3:2.4);me.root.rotation.y=ry;
  // which way the slide goes, seen from the student
  const m=ease(clamp(Math.hypot(...tilt)*1.2)),lx=tilt[0]*Math.cos(ry)-tilt[1]*Math.sin(ry),lz=tilt[0]*Math.sin(ry)+tilt[1]*Math.cos(ry);
  me.act(dt,t,(A,B)=>{if(m>.01)P.blend(A,P.build(B,{hip:[lx*.04,-.03,lz*.03],hips:[0,lx*14,0],chest:[6+lz*8,lx*24,0],head:[-2,lx*16,0],armL:{u:[.45+lx*.5,-.12,.55+lz*.35],f:[lx*.75,.12,.6+lz*.3]},armR:{u:[-.45+lx*.5,-.12,.55+lz*.35],f:[lx*.75,.12,.6+lz*.3]},legL:{at:[.12,.068,.03],out:12},legR:{at:[-.12,.068,-.03],out:12}}),m)},[T?-14:-7,12])}
K.start(async bar=>{me=await K.student(3);bar(.8);let s=12;const rnd=()=>((s=(s*16807)%2147483647)/2147483647),G=newGame({rnd});[[0,3,9],[1,3,7],[2,3,5],[3,3,3],[0,2,6],[1,2,4],[2,2,3],[0,1,2],[3,2,1],[1,1,1]].forEach(([x,y,v],i)=>{G.cubes[i]={id:100+i,x,y,v}});G.best=9;G.events=[];for(const c of G.cubes)Object.assign(see(c),{s:1,wait:0});return G});
