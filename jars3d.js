/* The look and the controls of Paint Sort. The jars, the pouring and the points are in jars-rules.js; puzzle-kit.js has what all small puzzle games share. */
import {THREE,P,V,clamp,mix,ease,TAU,J,any,CALM,seeded,part,join,ball,cube,rod,slab,flatSlab,canvas,texture,solid,star,starGeo,tone,hiss,notes,step5,FONT,PAPER,paintWood,signs,makeKit} from './puzzle-kit.js?v=202612260738';
import {newGame,FULL,PICS,NEEDS,done,fits,solve} from './jars-rules.js?v=202612260738';
const O='stroke="#1b2440" stroke-width="3"',jar=(x,a,b)=>`<path d="M${x} 8v28a5 5 0 0 0 5 5h6a5 5 0 0 0 5-5V8" fill="#eef6ff" ${O}/><path d="M${x+2} ${b?18:26}h12v9h-12z" fill="${a}"/><path d="M${x+2} 28h12v6a4 4 0 0 1-4 5h-4a4 4 0 0 1-4-5z" fill="${b||a}"/>`,POW={
  jar:{n:'Extra jar',d:'One more empty jar for every picture',i:`<path d="M8 8v28a5 5 0 0 0 5 5h8a5 5 0 0 0 5-5V8" fill="#eef6ff" ${O}/><path d="M37 14v20M27 24h20" stroke="#37c97a" stroke-width="6"/>`},
  undo:{n:'Nine undos',d:'Take back nine pours in every picture, not three',i:`<path d="M14 12L6 21l9 8" stroke="#2f8bff" stroke-width="5"/><path d="M8 21h20a11 11 0 0 1 0 21H16" stroke="#2f8bff" stroke-width="5"/>`},
  time:{n:'Extra time',d:'40 more seconds, right now',i:`<circle cx="24" cy="26" r="16" fill="#ffd45a" ${O}/><path d="M24 17v9l6 5" ${O}/><path d="M19 5h10" stroke="#e5453a" stroke-width="5"/>`},
  fast:{n:'Quick hands',d:'Pouring takes only half as long',i:`<path d="M27 4L10 27h12l-3 17 19-25H26z" fill="#ffc62e" ${O}/>`},
  eye:{n:'Sharp eye',d:'Shows a good pour when you think for a while',i:`<path d="M4 24c8-13 32-13 40 0-8 13-32 13-40 0z" fill="#fff" ${O}/><circle cx="24" cy="24" r="8" fill="#2f8bff" ${O}/><circle cx="24" cy="24" r="3" fill="#1b2440"/>`},
  gold:{n:'Golden color',d:'One color in every picture is worth four times as much',i:`<path d="M24 5l5 12 13 1-10 9 3 13-11-7-11 7 3-13-10-9 13-1z" fill="#ffc62e" ${O}/>`}};
const CLOCK='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><circle cx="12" cy="13" r="8.5"/><path d="M12 8.5V13l3 2M9 2h6"/></svg>';
const K=makeKit({id:'jars3d',win:'JARS',title:'Paint Sort',text:'Pour from jar to jar until every jar has only one color. Every sorted jar paints a part of your picture.',
  how:['<kbd>Click</kbd> a jar, then the jar to pour into','or arrow keys and <kbd>Space</kbd>, <kbd>U</kbd> takes back'],howTouch:['Tap a jar, then the jar to pour into'],
  fov:24,back:'#bfe3dc',under:'#c9b59a',fill:1.9,sunny:2.1,powers:POW,next:G=>`${G.pics} of ${PICS} pictures are done. You keep the power until the end`,music:{bpm:96,root:208,swing:.25},hurry:G=>G.time<25?1.25:1,
  newGame:()=>newGame(),hud:G=>({main:[CLOCK,`${Math.floor(Math.ceil(G.time)/60)}:${String(Math.ceil(G.time)%60).padStart(2,'0')}`,G.time<25],where:`Picture ${Math.min(PICS,G.n+1)} of ${PICS}`,extra:G.combo>1?`Combo x${Math.min(5,G.combo)}`:'',hint:hint(G)}),
  info:G=>`${G.pics} ${G.pics===1?'picture':'pictures'} painted, ${G.finished} jars sorted`,ended:G=>G.won?'The gallery is full!':'The bell rings',
  sounds:{lift:()=>tone(420,560,.06,.12,'triangle'),back:()=>tone(360,240,.08,.12,'triangle'),pour:n=>{for(let i=0;i<4+n*2;i++)tone(260+i*34,330+i*40,.07,.09,'sine',.16+i*.05);hiss(900,1500,.3,.07,.8,.15)},done:n=>{for(let i=0;i<4;i++)tone(step5(3+i*2+n),step5(3+i*2+n),.22,.13,'triangle',i*.06);tone(170,120,.08,.25)},splat:()=>{hiss(700,250,.2,.3,.7);tone(200,90,.15,.2)},undo:()=>notes([500,420],.06,.08),stuck:()=>notes([240,200,160],.12,.16,.13,'square'),pic:()=>{for(let i=0;i<6;i++)tone(900+i*70,880+i*70,.05,.06,'sine',i*.06)},gold:()=>notes([1047,1319,1568,2093],.05,.25,.12,'sine')},
  begin(G){sel=-1;cur=-1;want=null;blobs.length=0;pos.length=0;look=0},happened,draw,key,down,letGo(){}});
const{scene,mesh,many}=K;
const undoB=K.act('undo','Undo 3','<path d="M8 5 4 9.500 8 14M4.500 9.500H14a5 5 0 0 1 0 10H9"/>',()=>{sel=-1;if(!K.G.undo())K.sound('bad')}),againB=K.act('restart','Start over','<path d="M19 12a7 7 0 1 1-2.200-5.100M19.500 3v5h-5"/>',()=>{sel=-1;if(!K.G.again())K.sound('bad')});
const hint=G=>{if(G.mode!=='play')return'';if(G.stuck>.3)return G.undos?'Nothing fits any more. Take back a pour':'Nothing fits any more';if(K.best>0||G.n>0)return'';return G.moves<1?sel<0?`${K.touch()?'Tap':'Click'} a jar to pick it up`:`Now ${K.touch()?'tap':'click'} the jar to pour into`:G.moves<4?'Paint only goes on its own color, or into an empty jar':G.moves<7?'Fill a jar with one color to paint your picture':''};
const COL=['#ea3a30','#ff8b1f','#ffd92e','#2ba550','#b0e23e','#2560e6','#62cdfb','#8b45dd','#ff8ac6','#8c5230'];

/* ---------- the pictures: which color goes where, on a sheet of 100 by 100. The last list is always there ---------- */
const o=(x,y,r,q=r)=>`M${x-r} ${y}a${r} ${q} 0 1 0 ${2*r} 0a${r} ${q} 0 1 0 ${-2*r} 0z`,BG='M0 0H100V100H0z',eye=(x,y,r)=>[['#fff',o(x,y,r)],['#1b2440',o(x+r*.2,y,r*.55)]];
const PIC=[
  [[[6,BG],[5,'M0 66Q12 60 25 66T50 66T75 66T100 66V100H0z'],[0,'M20 58H80L69 76H31zM48 12V52H20zM53 20V52H78z']],[['#fff',o(18,20,8,5)+o(26,17,8,6)+o(82,14,8,5)]]],
  [[[6,BG],[3,'M0 70Q50 58 100 72V100H0z'],[2,'M26 44H74V82H26z'],[0,'M17 46L50 16L83 46zM44 60H57V82H44zM66 18H73V34H66z']],[['#fff','M31 52H40V61H31zM62 52H70V61H62z'],['#fff8c8',o(16,16,7)]]],
  [[[5,BG],[1,o(45,46,27,18)+'M66 46L92 28V64z'],[2,'M34 30Q43 46 34 62L43 64Q52 46 43 28zM50 29Q58 46 50 63L57 62Q65 46 57 31zM36 28Q46 14 58 29z'],[3,'M4 100Q-1 86 8 76T8 56Q19 68 13 80T18 100zM22 100Q18 90 25 84T26 72Q34 82 30 90T34 100z'],[8,o(66,96,9)+o(77,91,11)+o(90,96,10)]],[...eye(27,41,5),['#d6f3ff',o(14,24,3)+o(10,14,2)+o(20,32,2)]]],
  [[[7,BG],[6,'M50 10Q70 32 64 68H36Q30 32 50 10z'],[0,'M35 46L17 74H37zM65 46L83 74H63zM50 10Q59 19 62.500 31H37.500Q41 19 50 10z'],[1,'M39 69H61L57 84L50 96L43 84z'],[2,o(82,20,10)+'M16 18l2 5 5 2-5 2-2 5-2-5-5-2 5-2zM86 52l1.500 4 4 1.500-4 1.500-1.500 4-1.500-4-4-1.500 4-1.500z']],[['#fff',o(50,45,8)],['#7fd2ff',o(50,45,5.5)]]],
  [[[4,BG],[9,'M31 50H69L50 97z'],[8,o(37,43,15)],[2,o(63,43,15)],[6,o(50,26,15)],[0,o(50,9,5.5)]],[['rgba(90,40,10,.35)','M38 58L58 78L56 82L36 62zM62 58L42 78L44 82L64 62z'],['#fff',o(33,37,3,4)+o(59,37,3,4)+o(46,19,3,4)]]],
  [[[6,BG],[4,'M0 76Q50 64 100 78V100H0z'],[7,o(30,34,20,17)+o(70,34,20,17)+o(35,58,14,12)+o(65,58,14,12)],[1,o(29,34,9)+o(71,34,9)+o(35,58,5.5)+o(65,58,5.5)],[9,o(50,46,4,22)+'M49 27Q44 14 37 13L38 11Q48 12 51 26zM51 27Q56 14 63 13L62 11Q52 12 49 26z'],[0,o(14,84,6)+o(86,86,6)+o(50,90,5)]],[['#fff',o(14,84,2.2)+o(86,86,2.2)+o(50,90,2)]]],
  [[[6,BG],[2,'M0 72H100V100H0z'],[5,'M0 52H100V75Q88 70 75 75T50 75T25 75T0 74z'],[3,o(83,60,10,9)+o(29,80,8,7)+o(65,80,8,7)+'M10 74L22 66V78z'],[4,'M17 77Q18 38 47 38T77 77z'],[1,o(47,52,7)+o(32,64,6)+o(62,64,6)],[0,o(82,17,11)]],[...eye(86,57,3),['#fff',o(24,18,9,5)+o(33,15,8,6)]]],
  [[[6,BG],[4,'M0 72H100V100H0z'],[0,'M16 44H62V72H16zM23 24H35V44H23zM20 20H38V26H20z'],[9,'M0 84H100V89H0zM8 89H14V94H8zM30 89H36V94H30zM52 89H58V94H52zM74 89H80V94H74z'],[5,'M58 28H86V72H58z'],[2,'M64 36H80V52H64z'+o(15,56,4.5)],[3,'M53 21H91V29H53zM12 69H89V75H12z'],[1,o(27,77,9)+o(49,77,9)+o(75,77,9)]],[['#fff',o(34,11,6,5)+o(43,7,7,5)+o(54,5,6,4)+o(27,77,3)+o(49,77,3)+o(75,77,3)]]],
  [[[8,BG],[7,'M26 40H74V82H26zM14 27H33V82H14zM67 27H86V82H67z'],[0,'M9 29L23.500 6L38 29zM62 29L76.500 6L91 29zM37 41L50 22L63 41z'],[9,'M41 82V64Q50 54 59 64V82z'],[2,o(23.5,42,4.5)+o(76.5,42,4.5)+o(23.5,60,4.5)+o(76.5,60,4.5)],[3,'M0 78Q50 70 100 78V90H0z'],[5,'M0 88Q12 84 25 88T50 88T75 88T100 88V100H0z'],[1,o(50,11,8)]],[['#fff',o(8,18,6,4)+o(95,40,8,4)]]],
  [[[5,BG],[2,o(82,17,11)],[9,o(50,52,23,29)+'M29 33L30 15L45 27zM71 33L70 15L55 27z'],[1,'M50 41L45 47H55z'+o(42,82,5,3.5)+o(58,82,5,3.5)],[7,'M28 48Q18 62 32 78Q40 62 34 46zM72 48Q82 62 68 78Q60 62 66 46z'],[8,o(50,67,11,13)],[3,o(12,78,9,5)+o(88,76,9,5)+o(16,94,9,4)+o(84,95,9,4)],[0,'M30 49Q50 60 70 49V56Q50 67 30 56zM60 56L68 72L60 74L55 60z'],[6,o(41,36,9)+o(59,36,9)]],[['#6b4326','M0 84H100V89H0z'],['#1b2440',o(41,36,4.5)+o(59,36,4.5)],['#fff',o(42.5,34.5,1.6)+o(60.5,34.5,1.6)+o(12,14,1)+o(30,8,1)+o(8,40,1)+o(92,44,1)]]]];
const sheet=canvas(512,512),sx=sheet.getContext('2d'),sheetT=texture(sheet);let shown='',spread=[];// spread: [color, how far]
function paintSheet(n,on){sx.setTransform(5.12,0,0,5.12,0,0);sx.fillStyle='#fffdf6';sx.fillRect(0,0,100,100);const[L,E]=PIC[n%PICS];for(const[c,d]of L){const p=new Path2D(d),k=on(c);sx.save();sx.fillStyle='#fbf8ef';sx.fill(p);if(k<1){sx.globalAlpha=.17;sx.fillStyle=COL[c];sx.fill(p);sx.globalAlpha=1}if(k>0){sx.save();sx.clip(p);sx.fillStyle=COL[c];if(k<1){sx.beginPath();for(let i=0;i<=40;i++){const a=i/40*TAU,r=k*84*(1+Math.sin(a*7+c)*.12*(1-k)+Math.sin(a*3+c*2)*.1);sx.lineTo(50+Math.cos(a)*r,50+Math.sin(a)*r)}sx.fill()}else sx.fillRect(0,0,100,100);sx.restore()}sx.lineWidth=1;sx.lineJoin='round';sx.strokeStyle='#39405c';sx.stroke(p);sx.restore()}for(const[c,d]of E){sx.fillStyle=c;sx.fill(new Path2D(d))}sheetT.needsUpdate=true}

/* ---------- the art room ---------- */
const easel=new THREE.Group(),shelves=[0,1].map(()=>{const g=new THREE.Group();scene.add(g);mesh(join([part(slab(9.4,.3,1.7,.08,.04),'#c98a4c',[0,-.15,0]),part(slab(9.2,.16,1.5,.05,.03),'#8f5728',[0,-.36,0]),...[-1,1].map(s=>part(slab(.22,.9,1.2,.06,.03),'#8f5728',[s*3.9,-.7,-.2]))]),solid,g);return g});scene.add(easel);
{const L=[part(slab(5.5,5.5,.16,.05,.03),'#e9ddc4',[0,2.75,-.1]),part(slab(6,.28,.6,.06,.03),'#b9793f',[0,-.14,.12]),part(slab(.3,8.4,.2,.05,.03),'#a86a34',[0,2.4,-.35]),part(slab(1.6,.3,.4,.06,.03),'#b9793f',[0,5.68,-.05])];for(const s of[-1,1])L.push(part(slab(.26,8.8,.2,.05,.03),'#b9793f',[s*1.6,1.9,-.3],[0,0,s*.13]));mesh(join(L),solid,easel);const p=mesh(new THREE.PlaneGeometry(5.2,5.2),new THREE.MeshBasicMaterial({map:sheetT,color:'#f3f0ea',toneMapped:false}),easel,false,false);p.position.set(0,2.75,.005)}
const room=new THREE.Group();scene.add(room);
{const L=[],r=seeded(3);
 // a wall of paper drawings, a string of flags, cupboards with brushes and pots
 for(let i=0;i<16;i++){const x=-17+i*2.6+r()*.6,y=9.4+(i%2)*2.7+r()*.4,c=PAPER[i%5];L.push(part(slab(1.7,2.1,.05,.04,.01),'#fffdf6',[x,y,-2.4],[0,0,r()*.16-.08]),part(ball,c,[x,y+.1,-2.36],[0,0,0],[.5,.5,.02]),part(slab(1.1,.3,.03,.05,.01),PAPER[(i+2)%5],[x,y-.65,-2.36]))}
 for(let i=0;i<30;i++)L.push(part(new THREE.CylinderGeometry(.42,.42,.05,3),PAPER[i%5],[-16+i*1.35,14.3-Math.sin(i/29*Math.PI*3)**2*.7,-2.2],[-Math.PI/2,0,0],[1,1,1]));
 mesh(join(L),solid,room);
 const wall=mesh(new THREE.PlaneGeometry(120,70),new THREE.MeshStandardMaterial({map:texture(canvas(512,512,(x,w)=>{x.fillStyle='#a9d9d0';x.fillRect(0,0,w,w);for(let i=0;i<60;i++){x.fillStyle=any(['rgba(255,255,255,.12)','rgba(60,140,130,.1)']);x.beginPath();x.arc(r()*w,r()*w,4+r()*16,0,TAU);x.fill()}}),[9,5]),roughness:.95}),room,false);wall.position.set(5,20,-2.6)}
const floor=mesh(new THREE.PlaneGeometry(120,50).rotateX(-Math.PI/2),new THREE.MeshStandardMaterial({map:texture(canvas(512,512,(x,w,h)=>{paintWood('#d9a86c')(x,w,h);x.strokeStyle='rgba(110,60,20,.35)';x.lineWidth=3;for(let i=0;i<9;i++){x.beginPath();x.moveTo(0,i*64);x.lineTo(w,i*64);x.stroke()}for(let i=0;i<16;i++){x.fillStyle=COL[i%10];x.globalAlpha=.5;x.beginPath();x.ellipse((i*137)%w,(i*83)%h,7+i%5*3,5+i%3*3,i,0,TAU);x.fill();x.globalAlpha=1}}),[10,5]),roughness:.6}),scene,false);floor.position.set(5,-2,20);

/* ---------- the jars: the paint always stays level, however the jar is held ---------- */
const JH=2.5,JR=.44,uni=[],liquidG=new THREE.CylinderGeometry(JR-.05,JR-.05,JH-.1,28,1,true),MAXJ=12;
const liquidM=()=>{const u={up:{value:new THREE.Vector2(0,1)},c:{value:Array.from({length:5},()=>new THREE.Color())},f:{value:[0,0,0,0,0]},w:{value:0},lit:{value:0}};uni.push(u);return new THREE.ShaderMaterial({uniforms:u,side:THREE.DoubleSide,vertexShader:'varying vec3 q;varying vec3 nn;void main(){q=position;nn=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec3 q;varying vec3 nn;uniform vec2 up;uniform vec3 c[5];uniform float f[5];uniform float w;uniform float lit;
void main(){float e=${(JH/2-.05).toFixed(3)}*abs(up.y)+${(JR-.05).toFixed(3)}*abs(up.x),h=(dot(q.xy,up)+e)/(2.*e)+sin(q.x*7.+w*9.)*.012*lit;if(h>f[4])discard;vec3 k=c[4];for(int i=3;i>=0;i--)if(h<f[i])k=c[i];float top=smoothstep(f[4]-.018,f[4]-.012,h);
if(!gl_FrontFacing)gl_FragColor=vec4(mix(c[4],vec3(1.),.28),1.);else{float s=.62+.5*max(0.,dot(normalize(nn),normalize(vec3(-.35,.25,1.))));gl_FragColor=vec4(mix(k*s,vec3(1.),top*.25),1.);}
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`})};
const glassM=new THREE.MeshStandardMaterial({color:'#f2fbff',transparent:true,opacity:.2,roughness:.08,depthWrite:false}),rimM=new THREE.MeshStandardMaterial({color:'#f6fcff',roughness:.15,transparent:true,opacity:.85}),shineM=new THREE.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:.42,depthWrite:false});
const glassG=new THREE.CylinderGeometry(JR,JR,JH,30,1,true),rimG=join([part(new THREE.TorusGeometry(JR+.01,.05,10,32),'#fff',[0,JH/2,0],[Math.PI/2,0,0]),part(rod(JR+.02,JR-.02,.12,30),'#fff',[0,-JH/2,0])]),shineG=slab(.07,JH*.72,.01,.03,.002);
const jars=Array.from({length:MAXJ},()=>{const g=new THREE.Group();scene.add(g);const l=mesh(liquidG,liquidM(),g,true,false),a=mesh(glassG,glassM,g,false,false),b=mesh(rimG,rimM,g,false,false),s=mesh(shineG,shineM,g,false,false);s.position.set(-.24,.05,JR-.05);a.renderOrder=2;b.renderOrder=3;s.renderOrder=4;return g});
const lidM=many(join([part(rod(JR+.07,JR+.07,.26,28),'#ffffff',[0,.08,0]),part(rod(JR-.05,JR-.05,.2,24),'#ffffff',[0,-.1,0]),part(rod(.16,.18,.14,18),'#ffffff',[0,.27,0])]),solid,MAXJ),starM=many(starGeo(.3,.1),new THREE.MeshStandardMaterial({color:'#ffd23a',emissive:'#ff9d00',emissiveIntensity:.4,roughness:.3}),2),blobM=many(ball,new THREE.MeshStandardMaterial({color:'#fff',roughness:.25}),40),flowM=many(rod(.075,.055,1,12),new THREE.MeshStandardMaterial({color:'#fff',roughness:.3}),4),shadeM=many(new THREE.TorusGeometry(.62,.055,8,34).rotateX(Math.PI/2),new THREE.MeshBasicMaterial({color:'#ffffff'}),3,false);
const maskM=many(new THREE.PlaneGeometry(.42,.5),new THREE.MeshBasicMaterial({map:texture(canvas(96,112,(x,w,h)=>{x.fillStyle='#fff';x.font='bold 96px '+FONT;x.textAlign='center';x.textBaseline='middle';x.fillText('?',w/2,h/2+6)})),transparent:true,opacity:.8,depthWrite:false}),40,false);maskM.renderOrder=3;

const signM=signs(.004).map(g=>many(g,new THREE.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:.5,depthWrite:false}),10,false));signM.forEach(m=>m.renderOrder=3);

/* ---------- what happened ---------- */
const blobs=[],pos=[];let look=0,pointT=0;
function happened(e){const G=K.G;switch(e.k){
  case'pour':K.sound('pour',30,e.n);break;case'poured':{const p=place(e.p.b,G.J.length);K.burst(p[0],p[1]+JH/2-.3,.3,4,[COL[e.p.c]],1.3,.09);break}
  case'done':{K.sound('done',30,e.m);if(e.c===G.gold)K.sound('gold');const[x,y]=place(e.i,G.J.length);K.pop(x,y+JH/2+.5,.5,'+'+e.pts,'#fff27a',28+e.m*3);for(let i=0;i<7;i++)blobs.push({x:x+J(.3),y:y+JH/2,z:.4,c:e.c,t:-i*.035,s:.26-i*.022,h:2+J(1.4),last:i===0});K.burst(x,y+JH/2,.4,14,[COL[e.c],'#fff'],2.6,.1);if(e.m>1)K.say('Combo x'+e.m,'',.7);me.cheer(.8);pointT=1.1;break}
  case'undo':K.sound('undo');break;case'stuck':K.sound('stuck');K.say('All mixed up!','10 seconds lost, start over',1.3);me.sad(1.5);K.shake(.25);break;
  case'clear':K.sound('win');K.say('A masterpiece!',`${e.pts} points`,1.9);{const q=easel.position;K.burst(q.x,q.y+3,1,70,PAPER,5,.15)}me.cheer(2.4);break;
  case'pic':K.sound('pic');sel=-1;want=null;spread=[];pos.length=0;shown='';if(!e.again)inT=1;look=0;break;case'tick':K.sound('tick');break;case'over':me.cheer(9);sel=-1;break}}

/* ---------- controls ---------- */
let sel=-1,cur=-1,want=null,inT=0,T=false;const ray=new THREE.Raycaster(),plane=new THREE.Plane(V(0,0,1),0),hit=V();
// where jar i of n stands: two shelves
const row1=n=>Math.ceil(n/2),place=(i,n)=>{const a=row1(n),r=i<a?0:1,k=r?i-a:i,m=r?n-a:a;return[3.4+(k-(m-1)/2)*Math.min(1.42,8.2/m),(r?0:3.75)+JH/2+.05,r]};
function jarAt(x,y){ray.setFromCamera({x:x/innerWidth*2-1,y:1-y/innerHeight*2},K.camera);if(!ray.ray.intersectPlane(plane,hit))return-1;const n=K.G.J.length;let b=-1,d=1;for(let i=0;i<n;i++){const[a,c]=place(i,n),k=Math.max(Math.abs(hit.x-a)/.71,Math.abs(hit.y-c-.1)/1.8);if(k<d){d=k;b=i}}return b}
function choose(i){const G=K.G;look=0;if(i<0){if(sel>=0)K.sound('back');sel=-1;return}if(want)return;if(sel<0){if(!G.J[i].length||done(G.J[i])){K.sound('bad');return}sel=i;K.sound('lift');return}if(i===sel){sel=-1;K.sound('back');return}
  if(fits(G.J,sel,i)){want=[sel,i,.9];sel=-1;return}if(G.J[i].length&&!done(G.J[i])){sel=i;K.sound('lift')}else K.sound('bad')}
function down(x,y){cur=-1;choose(jarAt(x,y))}
function key(c,again){const G=K.G,n=G.J.length;if(c==='KeyU'||c==='KeyZ'){if(!again)undoB.click();return}if(c==='KeyR'){if(!again)againB.click();return}if(cur<0){if(/^Arrow|Space|Enter|Key[WASD]/.test(c))cur=0;return}const a=row1(n);if(c==='ArrowRight'||c==='KeyD')cur=(cur+1)%n;else if(c==='ArrowLeft'||c==='KeyA')cur=(cur+n-1)%n;else if(c==='ArrowDown'||c==='KeyS'){if(cur<a)cur=Math.min(n-1,cur+a)}else if(c==='ArrowUp'||c==='KeyW'){if(cur>=a)cur=Math.min(a-1,cur-a)}else if((c==='Space'||c==='Enter')&&!again)choose(cur)}

/* ---------- drawing one moment ---------- */
let me=null,tip=null;const GREY=new THREE.Color('#5d647c'),cc=COL.map(c=>new THREE.Color(c));
function draw(G,dt,t){T=innerHeight>innerWidth*1.02;const sm=innerHeight<430,ti=K.title;
  if(T)K.fit([[-1.1,-.5,.6],[7.9,-.5,.6],[-1.1,14,0],[7.9,14,0]],[0,-.07,-1],ti?{top:innerHeight*.12,bottom:innerHeight*.24,left:6,right:6}:{top:92,bottom:78,left:4,right:4});
  else K.fit([[-1.3,-1.2,.6],[17.2,-1.2,.6],[-1.3,7.3,0],[17.2,7.3,0]],[0,-.07,-1],ti?{top:innerHeight*.17,bottom:innerHeight*.32,left:10,right:10}:{top:sm?48:62,bottom:sm?48:60,left:10,right:10});
  K.lamp([-4,17,16],[T?3.4:7,5,0],T?10.5:11.5,50);floor.position.y=T?-6:-2;room.position.set(0,T?2.4:-2.4,0);easel.position.set(T?2.3:11.6,T?8.3:.35,T?-1:-.6);easel.scale.setScalar(T?1:1.18);shelves.forEach((s,i)=>s.position.set(3.4,i?0:3.75,0));
  if(want){want[2]-=dt;if(G.pour(want[0],want[1])||want[2]<0)want=null}inT=Math.max(0,inT-dt*1.3);pointT=Math.max(0,pointT-dt);look+=dt;
  if(look<4||!G.powers.has('eye')||G.pours.length||G.mode!=='play')tip=null;else if(!tip)tip=G.hint()||[-1,-1];
  const n=G.J.length;for(const m of[lidM,starM,blobM,flowM,shadeM,maskM,...signM])m.begin();
  jars.forEach((g,i)=>{g.visible=i<n;if(i>=n)return;const u=uni[i],p=G.pours.find(p=>p.a===i),q=G.pours.find(p=>p.b===i);let[x,y]=place(i,n),z=0,r=0;const j=G.J[i],home=pos[i]??={y:0};home.y=mix(home.y,sel===i?.55:cur===i&&!ti?.12:0,1-Math.exp(-dt*18));if(tip&&tip[0]===i)home.y=mix(home.y,.3+Math.sin(t*6)*.12,.2);y+=home.y;if(inT>0){const k=clamp(inT*1.7-i*.05);y+=k*k*9}
    let k=0;if(p){const f=p.t/p.far,[tx,ty]=place(p.b,n),s=tx>=x?1:-1,go=f<.3?ease(f/.3):f>.8?ease((1-f)/.2):1;k=clamp((f-.3)/.5);const left=j.length+p.n*(1-k),full=1.62-left/FULL*.62;r=-s*go*full;const X=s*JR,Y=JH/2,lx=X*Math.cos(r)-Y*Math.sin(r),ly=X*Math.sin(r)+Y*Math.cos(r),gx=tx-s*.06-lx,gy=ty+JH/2+.42-ly;x=mix(x,gx,go);y=mix(y,gy,go);z=Math.sin(Math.min(1,go)*Math.PI/2)*.5;
      if(k>0&&k<1){const bot=ty-JH/2+.1+(G.J[p.b].length-p.n*(1-k))/FULL*(JH-.35),head=ty+JH/2+.4;flowM.put(tx-s*.02,(head+bot)/2,.12,0,0,0,1,COL[p.c],head-bot)}}
    if(q){const f=q.t/q.far;k=clamp((f-.3)/.5)}
    g.position.set(x,y,z);g.rotation.z=r;u.up.value.set(Math.sin(r),Math.cos(r));u.w.value=t;u.lit.value=mix(u.lit.value,(p||q||sel===i)?1:0,1-Math.exp(-dt*5));
    // the layers that can be seen now, and how high each one reaches
    const L=j.map((c,h)=>[h<G.dark[i]&&!done(j)?GREY:cc[c],1]);if(q)for(let h=0;h<q.n;h++)L[L.length-1-h][1]=0;if(q){let m=q.n*k;for(let h=q.n;h>0;h--){const w=L[L.length-h];w[1]=Math.min(1,m);m-=w[1]}}if(p&&k<1)L.push([cc[p.c],p.n*(1-k)]);
    let a=0;const top=.045,step=.86/FULL;for(let h=0;h<5;h++){const w=L[Math.min(h,L.length-1)];if(h<L.length)a+=w[1];u.f.value[h]=L.length?a>0?top+a*step:0:0;if(w)u.c.value[h].copy(w[0])}
    if(!p)for(let h=0;h<Math.min(G.dark[i],j.length);h++)if(!done(j))maskM.put(x,y-JH/2+.05+(top+(h+.5)*step)*(JH-.1),z+JR+.02);
    if(!p)L.forEach((w,h)=>{if(w[0]!==GREY&&w[1]===1)signM[j[h]].put(x,y-JH/2+.05+(top+(h+.5)*step)*(JH-.1),z+JR+.01,0,0,0,.82)});
    if(done(j)&&!q){const o=home.lid=Math.min(1,(home.lid||0)+dt*4);lidM.put(x,y+JH/2+.08+(1-ease(o))*1.3,z,0,0,0,1,COL[j[0]]);if(j[0]===G.gold)starM.put(x,y,JR+.12,0,Math.sin(t*2)*.5,0,1)}else home.lid=0;
    if(!ti&&(cur===i||tip&&tip[1]===i))shadeM.put(x,place(i,n)[1]-JH/2+.04,0,0,0,0,1,tip&&tip[1]===i?'#ffd23a':'#ffffff')});
  // paint flies from a sorted jar onto the canvas
  const ex=easel.position.x,ey=easel.position.y+2.75*easel.scale.y,ez=easel.position.z+.3;for(let i=blobs.length;i--;){const b=blobs[i];b.t+=dt/.62;if(b.t<0)continue;if(b.t>=1){blobs.splice(i,1);if(b.last){K.sound('splat');spread.push([b.c,.02]);K.burst(ex,ey,ez,16,[COL[b.c]],3,.13);K.shake(.12)}continue}const k=b.t;blobM.put(mix(b.x,ex,k),mix(b.y,ey,k)+Math.sin(k*Math.PI)*b.h,mix(b.z,ez,k)+Math.sin(k*Math.PI)*1.2,0,0,0,b.s,COL[b.c])}
  for(const s of spread)s[1]=Math.min(1,s[1]+dt*1.7);
  // the canvas shows what is sorted; colors on their way are not there yet
  const fly=new Set(blobs.filter(b=>b.last).map(b=>b.c)),has=new Set(G.J.filter((j,i)=>done(j)&&!G.pours.some(p=>p.b===i)).map(j=>j[0])),on=c=>{if(!has.has(c)||fly.has(c))return 0;const s=spread.find(s=>s[0]===c);return s?s[1]:ti?1:0},sig=G.n+':'+NEEDS[G.n%PICS].map(c=>on(c).toFixed(2)).join();if(sig!==shown&&!(G.phase==='over'&&G.won)){shown=sig;paintSheet(G.n,on)}
  if(G.gold>=0&&G.mode==='play'&&!ti){/* a golden star in the corner of the sheet, in front of its color */const s=easel.scale.x;starM.put(ex+2.2*s,easel.position.y+4.95*s,ez,0,Math.sin(t*2)*.4,0,1);blobM.put(ex+1.5*s,easel.position.y+4.95*s,ez-.1,0,0,0,.26,COL[G.gold])}
  for(const m of[lidM,starM,blobM,flowM,shadeM,maskM,...signM])m.end();
  const l=`Undo ${G.undos}`;if(undoB.lastChild.textContent!==l)undoB.lastChild.textContent=l;undoB.disabled=G.undos<1||!G.back.length;againB.disabled=!G.back.length;
  const h=T?4.6:5.2;me.root.scale.setScalar(h);me.root.position.set(T?6.4:15.9,T?8.15:-1.98,T?.2:.8);me.root.rotation.y=T?-.35:-.45;const f=ease(Math.min(1,pointT*4));
  // points at the picture when it gets a new color
  me.act(dt,t,(A,B)=>{if(f>0)P.blend(A,P.build(B,{hip:[0,-.01,0],hips:[0,-10,0],chest:[-2,-14,0],head:[-3,-20,0],armL:{u:[.35,-.85,.2],f:[.1,-.6,.7]},armR:{u:[-.75,.05,.5],f:[-.7,.35,.55]},legL:{at:[.11,.068,.02],out:12},legR:{at:[-.11,.068,-.02],out:12}}),f)},[sel>=0?6:2,T?-14:-22]);ledge.visible=T}
// on a tall screen the student and the easel stand on a third, higher shelf
const ledge=mesh(join([part(slab(9.4,.3,2.6,.08,.04),'#c98a4c',[3.4,8,-.2]),part(slab(9.2,.16,2.3,.05,.03),'#8f5728',[3.4,7.78,-.2])]),solid);
K.start(async bar=>{me=await K.student(4.4);bar(.8);let s=5;const rnd=()=>((s=(s*16807)%2147483647)/2147483647),G=newGame({rnd,first:5});const w=solve(G.J)||[];for(const[a,b]of w.slice(0,17)){G.pour(a,b);for(let i=0;i<60;i++)G.step()}G.events=[];return G});
