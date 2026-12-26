/* ============================================================
   THE CRAFTING SCENE AT A WORKBENCH, used by realm-gather.js.
   The student steps up to the bench, the materials fly onto it,
   and three hits shape the piece: weapon, helm and chest are
   hammered on the anvil, gloves, legs and boots are stitched on
   the bench top. Every piece has more steps around those hits. A weapon
   is heated before, then cooled and sharpened. A helm and a chest are
   heated before, then bent and polished. Cloth is cut and folded
   before, and its thread is pulled tight at the end. The slab or the
   cloth itself changes shape little by little on the way (forms). Jewelry
   is melted in a cup, poured into a mould, carved, set with a gem and polished; a belt is
   sewn, with a gem on its buckle. The site then asks the masterwork question
   (B.forged), and once it is answered (finish) the student lifts
   the piece, and the site shows who can wear it (B.lifted).
   Raising a piece is the same scene with one hit and no question, and
   a protection stone (o.stone) has three hits and no question. A Skill Tome
   made of ten lower ones (o.stone with o.tome, its color) is bound on the bench top with three stitches.
   ============================================================ */
import * as THREE from './three.module.min.js';
import {GLTFLoader} from './three-gltf.js';
import {MeshoptDecoder} from './three-meshopt.js';
import {sample,place} from './realm-moves.js?v=202612262221';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),lerp=THREE.MathUtils.lerp,clamp=THREE.MathUtils.clamp,ease=x=>x*x*(3-2*x),wrap=a=>Math.atan2(Math.sin(a),Math.cos(a)),soft=(a,b,v)=>ease(clamp((v-a)/(b-a),0,1));
const RAR=['#e8e8ee','#4aa8ff','#b970ff','#ff8a1f'];
const HEAD=.205,TIP=.2;   // how far up the handle the hammer's head sits. Longer, and the hands end so close to the chest at the blow that the arms come through the sleeves. TIP: how far the head leans forward on it, so the face comes down flatter
const WIND=.8,LOOP=1.45,DROP=.3,GOOD=[-.26,.12],LEAD=.8;   // one hit: raise, drop, stay a moment, raise again. The same timing as gathering
const HOTOK=[.82,1.08],HOTTIME=1.9,DIP=1.3,TAPS=7,QUICK=3.4;   // a weapon: how hot is just right, seconds of holding to get to 1, and when the closing ring meets for the water. TAPS finish a polish or pull the thread tight, in QUICK seconds to count as good
const LAY=1.25,LIFT=2.75,BURST=.55;   // the light gathers until BURST, then it bursts out of the finished piece
const CALM=matchMedia('(prefers-reduced-motion:reduce)').matches,RNAME=['Finished!','Rare!','Epic!','Legendary!'];

/* ---------- the pieces ---------- */
// each is a list of parts: shape, 'main' (the set's colour), 'metal', 'trim' or 'dark', and where it sits. x runs along the bench, y is up; metres
const box=(w,h,d)=>new THREE.BoxGeometry(w,h,d),cyl=(a,b,h,n=12)=>new THREE.CylinderGeometry(a,b,h,n),ball=(r,x=1,y=1,z=1)=>new THREE.SphereGeometry(r,14,10).scale(x,y,z),dome=(r,x=1,y=1,z=1)=>new THREE.SphereGeometry(r,18,9,0,Math.PI*2,0,Math.PI/2).scale(x,y,z);
const blade=()=>{const s=new THREE.Shape([[0,-.036],[.36,-.03],[.45,0],[.36,.03],[0,.036]].map(p=>new THREE.Vector2(...p)));return new THREE.ExtrudeGeometry(s,{depth:.012,bevelEnabled:true,bevelSize:.012,bevelThickness:.008,bevelSegments:1}).rotateX(-Math.PI/2)};
// a breastplate lying on its back, the neck away from the student. to under 1: only the waist, k: a little larger for a second layer
const torso=(to=1,k=1)=>{const P=[[.122,-.17],[.118,-.1],[.142,-.02],[.16,.06],[.142,.125],[.08,.16]].map(([x,y])=>new THREE.Vector2(x*k,y));return new THREE.LatheGeometry(to<1?P.slice(0,3):P,20).scale(1,1,.64).rotateX(-Math.PI/2)};
const pair=f=>[-1,1].flatMap(f);
const PIECE={
  6:()=>[[blade(),'metal',-.1,.01,0],[box(.3,.012,.014),'main',.06,.034,0],[box(.036,.045,.2),'main',-.12,.024,0],[cyl(.016,.018,.14).rotateZ(Math.PI/2),'trim',-.2,.024,0],[ball(.028),'main',-.28,.024,0]],
  7:()=>[[dome(.135,1,1.16,1.06),'metal',0,.085,0],[cyl(.135,.128,.1,22),'metal',0,.04,0],[cyl(.141,.141,.026,22),'main',0,.092,0],[cyl(.135,.138,.018,22),'trim',0,-.006,0],[box(.02,.055,.21).rotateX(-.12),'main',0,.235,-.01],[box(.022,.13,.018),'main',0,.052,.142],
    ...pair(s=>[[box(.062,.024,.02).rotateY(s*.3),'dark',s*.05,.058,.13],[box(.05,.07,.016).rotateY(s*.75),'main',s*.108,.022,.098]])],
  8:()=>[[torso(),'metal',0,.1,0],[torso(.5,1.05),'main',0,.1,0],[cyl(.078,.082,.03,16).scale(1,1,.72).rotateX(-Math.PI/2),'main',0,.1,-.165],[cyl(.072,.072,.032,16).scale(1,1,.72).rotateX(-Math.PI/2),'dark',0,.1,-.166],[cyl(.128,.13,.035,20).scale(1,1,.65).rotateX(-Math.PI/2),'trim',0,.1,.165],[ball(.03,1,.5,1),'main',0,.205,-.03],
    ...pair(s=>[[dome(.075,1,.8,1.05).rotateZ(-s*.75),'main',s*.135,.1,-.115],[cyl(.078,.078,.014,16).rotateZ(-s*.75),'trim',s*.135,.1,-.115]])],
  9:()=>pair(s=>[[ball(.062,.95,.5,1.25),'main',s*.1,.034,.03],[cyl(.05,.066,.1,12).rotateX(Math.PI/2),'main',s*.1,.036,-.09],[cyl(.07,.072,.025,14).rotateX(Math.PI/2),'metal',s*.1,.038,-.145],[ball(.026,.8,.7,1.5),'main',s*.1-s*.062,.03,.02],[box(.075,.012,.05),'metal',s*.1,.066,.035]]),
  10:()=>[[box(.27,.045,.05),'trim',0,.03,-.17],[box(.05,.05,.056),'metal',0,.032,-.17],[box(.25,.055,.09),'main',0,.03,-.11],...pair(s=>[[cyl(.045,.066,.32,12).rotateX(Math.PI/2),'main',s*.068,.045,.07],[ball(.05,1,.45,1.2),'metal',s*.068,.086,.07],[cyl(.049,.049,.024,14).rotateX(Math.PI/2),'trim',s*.068,.045,.225]])],
  11:()=>pair(s=>[[cyl(.058,.05,.17,14),'main',s*.095,.115,-.04],[ball(.056,.95,.8,1.75),'main',s*.095,.045,.03],[box(.1,.022,.21),'trim',s*.095,.011,.015],[cyl(.065,.063,.035,14),'metal',s*.095,.195,-.04],[box(.108,.016,.04),'metal',s*.095,.075,.04]])};

// jewelry and belts are real models; these plain ones only stand in while those load
const loop=(r,t,y,o)=>[new THREE.TorusGeometry(r,t,8,24).rotateX(Math.PI/2),o||'metal',0,y,0];
const JPIECE={0:()=>[loop(.05,.008,.02),[ball(.03,1,.6,1.3),'main',0,.02,.07]],1:()=>[loop(.15,.02,.05,'main'),[box(.06,.06,.02),'metal',0,.05,.155]],2:()=>[loop(.065,.012,.02),[ball(.03),'main',0,.03,.075]],3:()=>[loop(.12,.008,.02),[ball(.035,1,.6,1),'main',0,.02,.13]]};

// each region makes its own: weapons are drawn whole, helms get a crest, and the rest carry the region's mark
const flat=(pts,k=1,h=.012)=>new THREE.ExtrudeGeometry(new THREE.Shape(pts.map(([x,y])=>new THREE.Vector2(x*k,y*k))),{depth:h,bevelEnabled:true,bevelSize:.003,bevelThickness:.003,bevelSegments:1}).rotateX(-Math.PI/2); // lies on the bench: x along it, y away from the student
const star=(n,a,b)=>Array.from({length:n*2},(_,i)=>{const r=i%2?b:a,t=i*Math.PI/n+Math.PI/2;return[Math.cos(t)*r,Math.sin(t)*r]});
const moon=(r,o,q)=>[...Array.from({length:19},(_,i)=>{const t=.7+i*(Math.PI*2-1.4)/18;return[Math.cos(t)*r,Math.sin(t)*r]}),...Array.from({length:17},(_,i)=>{const t=Math.PI*2-1-i*(Math.PI*2-2)/16;return[o+Math.cos(t)*q,Math.sin(t)*q]})];
const MARK={g:[[0,1],[.55,.35],[.55,-.3],[0,-1],[-.55,-.3],[-.55,.35]],e:[[0,1.1],[.25,.4],[.7,.1],[.6,-.6],[0,-.95],[-.6,-.6],[-.65,0],[-.3,.3]],t:[[0,1.1],[.45,.2],[.62,-.35],[.35,-.85],[0,-.95],[-.35,-.85],[-.62,-.35],[-.45,.2]],l:star(8,1,.5),d:moon(.95,.38,.7),s:star(6,1.05,.3),a:[[0,.45],[.85,.7],[.85,-.55],[0,-.75],[-.85,-.55],[-.85,.7]]};
const rod=(x0,x1,r=.014)=>[cyl(r,r*1.1,Math.abs(x1-x0),10).rotateZ(Math.PI/2),'trim',(x0+x1)/2,.03,0],bar=(r0,r1,h,rz,rx=0)=>cyl(r0,r1,h,8).rotateZ(rz).rotateX(rx);
const WEAPON={
  g:()=>[rod(-.33,.2),[flat([[0,-.012],[.05,-.055],[.12,-.05],[.25,0],[.12,.05],[.05,.055],[0,.012]]),'metal',.15,.02,0],[flat(MARK.g,.05).rotateY(.9),'main',.13,.03,.045],[flat(MARK.g,.05).rotateY(-.9+Math.PI),'main',.13,.03,-.045],[cyl(.022,.022,.05,10).rotateZ(Math.PI/2),'main',.12,.03,0]],
  e:()=>[rod(-.32,.24,.016),[flat([[-.05,.015],[-.1,.12],[0,.165],[.1,.12],[.05,.015]]),'metal',.17,.02,0],[flat([[-.05,-.015],[-.1,-.12],[0,-.165],[.1,-.12],[.05,-.015]]),'metal',.17,.02,0],[box(.12,.044,.05),'main',.17,.03,0],[new THREE.ConeGeometry(.02,.08,6).rotateZ(-Math.PI/2),'main',.28,.03,0],[ball(.026),'main',-.33,.03,0]],
  t:()=>[rod(-.34,.12),[box(.03,.026,.19),'metal',.13,.03,0],...[-1,0,1].map(s=>[flat([[0,-.012],[.13+(s?0:.05),-.01],[.12+(s?0:.05),-.026],[.2+(s?0:.05),0],[.12+(s?0:.05),.026],[.13+(s?0:.05),.01],[0,.012]]),'metal',.13,.02,s*.085]),[cyl(.024,.024,.05,10).rotateZ(Math.PI/2),'main',.09,.03,0],[ball(.024),'main',-.34,.03,0]],
  l:()=>[rod(-.3,.12),[flat(star(8,.105,.05),1,.016),'metal',.2,.02,0],[ball(.052),'main',.2,.036,0],[cyl(.028,.02,.045,10).rotateZ(Math.PI/2),'metal',.1,.03,0],[ball(.022),'main',-.31,.03,0]],
  d:()=>[rod(-.27,.02,.018),[flat(moon(.15,.06,.12)).rotateY(Math.PI*.5),'metal',.15,.02,.0],[cyl(.024,.024,.04,10).rotateZ(Math.PI/2),'main',.02,.03,0],[flat(moon(.03,.012,.022)),'main',-.29,.024,0]],
  s:()=>[rod(-.33,.16,.016),[box(.12,.1,.25),'metal',.18,.05,0],[box(.13,.11,.045),'main',.18,.05,0],...pair(s=>[[box(.135,.115,.02),'main',.18,.05,s*.115]]),[flat(star(6,.045,.014)),'main',.18,.104,0],[new THREE.OctahedronGeometry(.03),'main',-.34,.03,0]],
  a:()=>[rod(-.2,-.06,.012),[flat([[0,0],[.06,.05],[.2,.075],[.34,.05],[.44,0],[.34,-.05],[.2,-.075],[.06,-.05]]),'main',-.08,.02,0],[box(.44,.012,.01),'metal',.13,.038,0],[new THREE.ConeGeometry(.02,.09,8).rotateZ(Math.PI/2),'metal',-.24,.03,0],[cyl(.02,.02,.03,10).rotateZ(Math.PI/2),'metal',-.19,.03,0]]};
const round=(n,f)=>Array.from({length:n},(_,i)=>f(i/n*Math.PI*2,i));
const CREST={
  g:()=>pair(s=>[[bar(.008,.013,.15,-s*.7),'trim',s*.13,.23,0],[bar(.006,.01,.1,s*.1),'trim',s*.17,.29,0],[bar(.005,.009,.08,-s*1.35),'trim',s*.2,.25,.0]]),
  e:()=>pair(s=>[[bar(.02,.032,.1,-s*1.15),'dark',s*.165,.13,0],[bar(.002,.02,.13,-s*.25),'dark',s*.215,.2,0]]),
  t:()=>round(9,(t,i)=>[bar(.006,.013,i%2?.07:.11,-Math.sin(t)*.35,Math.cos(t)*.35),'main',Math.sin(t)*.125,i%2?.17:.19,Math.cos(t)*.13]),
  l:()=>[[new THREE.TorusGeometry(.13,.011,8,30),'main',0,.2,-.11],...round(8,t=>[box(.014,.05,.01).rotateZ(-t),'main',Math.sin(t)*.165,.2+Math.cos(t)*.165,-.11])],
  d:()=>[[dome(.152,1,1.25,1.1).rotateX(-.35),'main',0,.09,-.02],[new THREE.ConeGeometry(.05,.12,10).rotateX(-1.1),'main',0,.22,-.13],[flat(moon(.032,.013,.024)).rotateX(Math.PI/2),'metal',0,.17,.13]],
  s:()=>round(7,(t,i)=>[new THREE.OctahedronGeometry(.02).scale(1,i%2?2.4:3.6,1).rotateZ(-Math.sin(t)*.25).rotateX(Math.cos(t)*.25),'main',Math.sin(t)*.122,i%2?.17:.19,Math.cos(t)*.128]),
  a:()=>round(14,(t,i)=>[flat(MARK.g,.036,.004).rotateX(.6).rotateY(t+(t<Math.PI?1:-1)*1.2),'main',Math.sin(t)*.142,.12+(i%2)*.022,Math.cos(t)*.15])};
const crested=r=>PIECE[7]().filter((_,i)=>i!==4).concat(CREST[r]()); // the crest takes the place of the plain ridge
const marked=(r,k,at)=>at.map(([x,y,z,q=1])=>[flat(MARK[r],k*q,.008),'metal',x,y,z]);
const SPIKE=r=>'es'.includes(r)?pair(s=>[[new THREE.ConeGeometry(.022,.08,6).rotateZ(-s*.8),r==='e'?'dark':'metal',s*.185,.16,-.115]]):marked(r,.034,[[-.15,.158,-.115],[.15,.158,-.115]]);
const piece=(s,r)=>!r?PIECE[s]():s===6?WEAPON[r]():s===7?crested(r):[...PIECE[s](),...s===8?[...marked(r,.05,[[0,.215,.03]]),...SPIKE(r)]:marked(r,s===10?.032:.026,s===9?[[-.1,.075,.035],[.1,.075,.035]]:s===10?[[-.068,.108,.07],[.068,.108,.07]]:[[-.095,.09,.045],[.095,.09,.045]])];

// regions whose six pieces are real models, models/realm/gear/<set>-<slot>.glb. The others are drawn from the parts above.
// They lie and stand as those do. A new set also goes in RL_GEARPIC (realm-icons.js), which shows their pictures
const GEAR={g:'thornwood',e:'emberforged',t:'tidecaller',l:'sunspire',d:'duskweave',s:'frostbound',a:'archivist'},got={},asked={},JEWEL=['vigor','blade','guard','swift','vampire','endure','fury','focus'],gearKey=o=>(o.s<6?o.set:GEAR[o.reg])+'-'+o.s;
// loads a piece once. Resolves when pieceModel can use it, also when it could not be loaded
export const gearReady=o=>{const k=gearKey(o),pack=o.s<6&&(JEWEL.indexOf(o.set)>3?2:1);if(got[k]||!pack&&!GEAR[o.reg])return null;
  // jewelry and belts come 16 to a file, each under its own name
  if(pack)return asked[pack]||(asked[pack]=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync('models/realm/gear/jewel-'+pack+'.glb').then(g=>{g.scene.updateMatrixWorld(true);g.scene.traverse(q=>{if(q.isMesh){let n=q;while(n&&!/^[a-z]+-\d$/.test(n.name))n=n.parent;if(n&&!got[n.name])got[n.name]={geo:q.geometry.applyMatrix4(q.matrixWorld),map:q.material.map}}})}).catch(()=>{delete asked[pack]}));
  return asked[k]||(asked[k]=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync('models/realm/gear/'+k+'.glb').then(g=>{g.scene.updateMatrixWorld(true);g.scene.traverse(q=>{if(q.isMesh&&!got[k])got[k]={geo:q.geometry.applyMatrix4(q.matrixWorld),map:q.material.map}})}).catch(()=>{delete asked[k]}))};

/* ---------- the shapes a piece goes through ----------
   The model's own points, moved: a slab (0), the slab cut or beaten to the outline (1), the rough piece without its details (2),
   and the model itself (3). Returns the model's shape with the first three as morph targets. sizes: half length, half depth and height of the slab */
const SLAB={sew:[.15,.12,.022],6:[.16,.045,.05],7:[.12,.1,.035],8:[.12,.1,.035],0:[.075,.06,.035],2:[.075,.065,.035],3:[.11,.07,.035]};
export function forms(k,s,sew){const G=got[k];if(G.forms)return G.forms;const a=G.geo.attributes.position,n=a.count,ix=G.geo.index?Array.from(G.geo.index.array):Array.from({length:n},(_,i)=>i);
  // points that share a place are one point, so the shape has no open seams
  const id=new Map(),of=new Int32Array(n),P=[];for(let i=0;i<n;i++){const q=[a.getX(i),a.getY(i),a.getZ(i)],key=q.map(v=>Math.round(v*2000)).join();let j=id.get(key);if(j==null){id.set(key,j=P.length);P.push(q)}of[i]=j}
  const near=P.map(()=>new Set());for(let i=0;i<ix.length;i+=3)for(let j=0;j<3;j++){const u=of[ix[i+j]],v=of[ix[i+(j+1)%3]];if(u!==v){near[u].add(v);near[v].add(u)}}
  const box3=L=>[0,1,2].map(c=>{let lo=1e9,hi=-1e9;for(const q of L){if(q[c]<lo)lo=q[c];if(q[c]>hi)hi=q[c]}return[lo,hi]});
  let R=P;for(let t=0;t<14;t++)R=R.map((q,i)=>{const m=[0,0,0],N=near[i];if(!N.size)return q;for(const j of N)for(let c=0;c<3;c++)m[c]+=R[j][c];return q.map((v,c)=>v+(m[c]/N.size-v)*.6)});
  const B=box3(P),S=box3(R);R=R.map(q=>q.map((v,c)=>B[c][0]+(v-S[c][0])/Math.max(1e-6,S[c][1]-S[c][0])*(B[c][1]-B[c][0])));   // smoothing shrinks it: back to its size
  const[hx,hz,h]=SLAB[sew?'sew':s],[X,Y,Z]=B,c01=v=>clamp(v,0,1),fill=v=>c01(.5+(v-.5)*1.45),two=!P.some(q=>Math.abs(q[0])<.004),in0=two?Math.min(...P.map(q=>Math.abs(q[0]))):0,ex=Math.max(-X[0],X[1]);
  const up=q=>c01(.5+((q[1]-Y[0])/(Y[1]-Y[0])-.5)*2.2);
  const flat=R.map(q=>[q[0]*(sew?1.12:1.06),up(q)*h*.75,q[2]*(sew?1.12:1.06)]),slab=R.map(q=>{const w=Math.abs(q[0]),x=two?Math.sign(q[0])*fill((w-in0)/(ex-in0)):fill((q[0]+ex)/ex/2)*2-1;return[x*hx,up(q)*h,(fill((q[2]-Z[0])/(Z[1]-Z[0]))*2-1)*hz]});
  // a belt starts as a straight strip, the buckle in its middle, and curls into the loop
  if(s===1){const y0=Y[0],yh=Y[1]-Y[0],rim=Math.max(X[1],Z[1]);[slab,flat].forEach((L,k)=>R.forEach((q,i)=>{const t=Math.atan2(q[0],q[2])/Math.PI,o=c01((Math.hypot(q[0],q[2])/rim-.6)*2.5);L[i]=[t*(k?.27:.16),.014+o*.018,((q[1]-y0)/yh-.5)*(k?.085:.14)]}))}
  const g=G.geo.clone(),spread=L=>{const o=new Float32Array(n*3);for(let i=0;i<n;i++)o.set(L[of[i]],i*3);return o};
  const nor=L=>{const w=new THREE.BufferGeometry();w.setAttribute('position',new THREE.BufferAttribute(new Float32Array(L.flat()),3));w.setIndex(ix.map(i=>of[i]));w.computeVertexNormals();const m=w.attributes.normal,o=new Float32Array(n*3);for(let i=0;i<n;i++)o.set([m.getX(of[i]),m.getY(of[i]),m.getZ(of[i])],i*3);w.dispose();return o};
  g.setAttribute('position',new THREE.BufferAttribute(spread(P),3));{const m=g.attributes.normal;if(m){const o=new Float32Array(n*3);for(let i=0;i<n;i++)o.set([m.getX(i),m.getY(i),m.getZ(i)],i*3);g.setAttribute('normal',new THREE.BufferAttribute(o,3))}}
  const F=[slab,flat,R];g.morphAttributes.position=F.map(q=>new THREE.BufferAttribute(spread(q),3));g.morphAttributes.normal=F.map(q=>new THREE.BufferAttribute(nor(q),3));g.morphTargetsRelative=false;return G.forms=g}

// the finished piece as a model. o: s gear slot, reg region, sew, c: set colour, wood, metal. L makes a material from a colour.
// The workbench screen (realm-bench3d.js) shows the same one
// a protection stone: a shield of rock with a gold edge and a crystal in it
const SHIELD=[[0,1],[.38,.88],[.8,.8],[.82,.2],[.66,-.36],[.36,-.76],[0,-1.02],[-.36,-.76],[-.66,-.36],[-.82,.2],[-.8,.8],[-.38,.88]],slabOf=(k,h,b)=>new THREE.ExtrudeGeometry(new THREE.Shape(SHIELD.map(([x,y])=>new THREE.Vector2(x*k,y*k))),{depth:h,bevelEnabled:true,bevelSize:b,bevelThickness:b,bevelSegments:2}).rotateX(-Math.PI/2);
const STONE=()=>[[slabOf(.112,.018,.008),'trim',0,.008,0],[slabOf(.09,.03,.012),'metal',0,.012,0],[new THREE.OctahedronGeometry(.05).scale(.8,.6,1.25),'main',0,.056,0],...pair(s=>[[new THREE.OctahedronGeometry(.02).scale(.8,.7,1.3).rotateY(s*.6),'main',s*.058,.054,.012]])];
// a Skill Tome lying on the bench, as in its picture (art/items/skt*.webp): two covers and the spine in its color, pages, silver corners and a star
const BOOK=()=>{const w=.105,d=.14,cap=[[0,0],[-.05,0],[0,-.05]];return[[box(w*2,.012,d*2),'main',0,.008,0],[box(w*2,.012,d*2),'main',0,.062,0],[box(.014,.054,d*2),'main',-w+.003,.035,0],[box(w*2-.02,.044,d*2-.02),'trim',.002,.035,0],
  ...[[1,1,0],[-1,1,Math.PI/2],[-1,-1,Math.PI],[1,-1,-Math.PI/2]].flatMap(([x,y,a])=>[[flat(cap,1,.022).rotateY(a),'metal',x*(w+.004),.053,-y*(d+.004)],[flat(cap,1,.02).rotateY(a),'metal',x*(w+.004),.001,-y*(d+.004)]]),[flat(star(5,.052,.022),1,.01),'metal',0,.067,0]]};
export function pieceModel(o,L){const g=new THREE.Group(),c=new THREE.Color(o.c),parts=[],mats={main:L(o.sew?c.clone().multiplyScalar(.82):c),metal:L(o.sew?c.clone().lerp(new THREE.Color('#fff'),.45):o.metal||'#c3ccd3',{flatShading:false}),trim:L(o.wood||'#5d4230'),dark:L('#1d1a22')};
  if(o.tome){mats.main.color.set(o.c);mats.metal.color.set('#b9c0c8');mats.trim.color.set('#f3ead2');mats.metal.flatShading=true}else if(o.stone){mats.metal.color.set('#5f6a86');mats.trim.color.set('#d9a441');mats.main.flatShading=true}const real=got[gearKey(o)];if(real){Object.values(mats).forEach(m=>m.dispose());const m=L('#ffffff',{map:real.map}),q=new THREE.Mesh(real.geo,m);g.add(q);return{g,mats:{main:m},parts:[{q,at:V()}]}}
  for(const[geo,m,x,y,z]of o.tome?BOOK():o.stone?STONE():o.s<6?JPIECE[o.s]():piece(o.s,o.reg)){const q=new THREE.Mesh(geo,mats[m]);q.position.set(x,y,z);g.add(q);parts.push({q,at:V(x,y,z)})}
  return{g,mats,parts}}

export function makeForge(A,K){
  const{scene,me,B,camera,heightAt}=A,{chips,ring,onScreen,rigOf,benches}=K,TALL=K.TALL,L=(c,o)=>new THREE.MeshLambertMaterial({color:c,...o});
  let F=null,first=true,zoom=0,k=0,w=0,last=null,held=0,ham=null,needle=null,thread=null,halo=null,show=null,tongs=null,graver=null,blaze=null,shears=null,cloth=null,stone=null;const drops=[],puffs=[],AXIS=new THREE.Euler(),TURN=new THREE.Quaternion(),sparks=[],focus=V(),tmp=V();
  const sparkG=new THREE.TetrahedronGeometry(1),sparkM=['#ffe08a','#ff9a3a','#fff4cf'].map(c=>new THREE.MeshBasicMaterial({color:c}));
  function tools(){if(ham)return;const g=new THREE.Group(),m=(geo,mat,x,y,z)=>{const q=new THREE.Mesh(geo,mat);q.position.set(x,y,z);q.castShadow=true;g.add(q)};
    // sizes in student heights, the handle along +z, the striking face toward -y
    m(cyl(.0115,.0125,.28).rotateX(Math.PI/2),L('#a87440'),0,0,.09);m(box(.05,.075,.056),L('#8d979e',{flatShading:true}),0,.012,HEAD);m(box(.056,.026,.062),L('#c9d2d8',{flatShading:true}),0,-.037,HEAD);for(const q of g.children.slice(1))q.position.sub(V(0,0,HEAD)).applyAxisAngle(V(1,0,0),TIP).add(V(0,0,HEAD)),q.rotation.x=TIP;g.visible=false;scene.add(g);ham=g;
    needle=new THREE.Mesh(cyl(.004,.0015,.11,6),L('#eef3f6'));thread=new THREE.Mesh(cyl(.0025,.0025,1,5).translate(0,.5,0),new THREE.MeshBasicMaterial({color:'#fff1cf'}));needle.visible=thread.visible=false;scene.add(needle,thread);
    const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),r=x.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'rgba(255,255,255,.85)');r.addColorStop(.35,'rgba(255,255,255,.32)');r.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=r;x.fillRect(0,0,64,64);
    halo=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));halo.visible=false;scene.add(halo);
    blaze=halo.clone();blaze.material=halo.material.clone();blaze.material.color.set('#ff9a3a');scene.add(blaze);
    // tongs, 1 long from the hands (0) to the jaws (+z), stretched to reach the metal
    tongs=new THREE.Group();const iron=L('#4a4f55');for(const i of[-1,1]){const q=new THREE.Mesh(box(.016,.018,1).translate(0,0,.5),iron);q.position.x=i*.02;q.rotation.y=-i*.045;q.castShadow=true;tongs.add(q)}tongs.visible=false;scene.add(tongs);
    // shears: two blades that open and close, handles at 0, tips at +z. And the polishing cloth
    shears=new THREE.Group();for(const i of[-1,1]){const h=new THREE.Group(),b=new THREE.Mesh(box(.012,.01,.17).translate(0,0,.13),L('#dfe6ea')),r=new THREE.Mesh(new THREE.TorusGeometry(.024,.007,6,12).rotateX(Math.PI/2).translate(i*.02,0,-.005),L('#a8382f'));h.add(b,r);shears.add(h)}
    cloth=new THREE.Mesh(ball(.075,1.25,.4,1),L('#f1e4c3'));stone=new THREE.Mesh(box(.17,.035,.055),L('#8b9096',{flatShading:true}));// the fine chisel that carves jewelry: its tip at 0, the handle along -z
    graver=new THREE.Group();for(const[a,c]of[[cyl(.0035,.0012,.07,6).rotateX(Math.PI/2).translate(0,0,-.035),'#e8eef2'],[cyl(.006,.005,.05,8).rotateX(Math.PI/2).translate(0,0,-.09),'#aeb7bd'],[cyl(.015,.009,.07,10).rotateX(-Math.PI/2).translate(0,0,-.145),'#8a4b2c'],[ball(.0165).translate(0,0,-.182),'#8a4b2c']]){const q=new THREE.Mesh(a,L(c));q.castShadow=true;graver.add(q)}
    for(const q of[shears,cloth,stone,graver]){q.visible=false;scene.add(q)}
    show=makeShow()}
  /* the light of a finished piece, in the colour of its rarity: rays turning behind it, a beam up to the sky and rings running out over the ground */
  function makeShow(){const paint=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'));return new THREE.CanvasTexture(c)};
    const add=(M,o)=>new M({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:0,...o});
    const star=paint(256,256,x=>{x.translate(128,128);for(let i=0;i<14;i++){const a=i/14*6.283,w=i%2?.055:.1,l=i%2?92:126,g=x.createRadialGradient(0,0,6,0,0,l);g.addColorStop(0,'rgba(255,255,255,.75)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.beginPath();x.moveTo(0,0);x.lineTo(Math.cos(a-w)*l,Math.sin(a-w)*l);x.lineTo(Math.cos(a+w)*l,Math.sin(a+w)*l);x.fill()}});
    const up=paint(64,128,x=>{const g=x.createLinearGradient(0,0,64,0);for(let i=0;i<=8;i++)g.addColorStop(i/8,`rgba(255,255,255,${(Math.sin(i/8*Math.PI)**2.5).toFixed(3)})`);x.fillStyle=g;x.fillRect(0,0,64,128);x.globalCompositeOperation='destination-in';const v=x.createLinearGradient(0,0,0,128);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(.7,'rgba(0,0,0,.7)');v.addColorStop(.93,'rgba(0,0,0,.9)');v.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=v;x.fillRect(0,0,64,128)});
    const edge=paint(256,256,x=>{const g=x.createRadialGradient(128,128,70,128,128,126);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(.8,'rgba(255,255,255,.95)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,256,256)});
    const rays=[0,1].map(()=>new THREE.Sprite(add(THREE.SpriteMaterial,{map:star}))),beam=new THREE.Sprite(add(THREE.SpriteMaterial,{map:up})),
      rings=[0,1].map(()=>new THREE.Mesh(new THREE.PlaneGeometry(2,2).rotateX(-Math.PI/2),add(THREE.MeshBasicMaterial,{map:edge})));
    beam.center.set(.5,0);const all=[...rays,beam,...rings];all.forEach(q=>{q.visible=false;scene.add(q)});return{rays,beam,rings,all}}
  // the rays and the glow stand a step behind the piece as the camera sees it, and larger by as much, so they shine around the student and the piece and never over them
  const BEHIND=.9;
  function behind(q){const d=q.position.clone().sub(camera.position),l=d.length(),k=(l+BEHIND)/l;q.position.copy(camera.position).addScaledVector(d,k);q.scale.multiplyScalar(k)}
  // t: seconds since the light began to gather. at: where the piece is
  function light(t,at,r,dt){const c=F.o.tome?F.o.c:RAR[r],big=1+r*.16,b=t-BURST,on=soft(0,.25,b),out=b<0?0:Math.exp(-b*1.5);show.all.forEach(q=>{q.visible=true;q.material.color.set(c)});
    show.rays.forEach((q,i)=>{q.position.copy(at);if(!CALM)q.material.rotation+=dt*(i?-.35:.5);q.scale.setScalar((i?1.5:2.1)*big*(b<0?.15+.25*soft(0,BURST,t):.55+.45*on));behind(q);q.material.opacity=b<0?.3*soft(0,BURST,t):(.34+.45*out)*(i?.8:1)});
    show.beam.position.set(at.x,me.g.position.y,at.z);show.beam.scale.set(1.1*big*(.4+.6*on),4.8,1);show.beam.material.opacity=CALM||b<0?0:on*(.06+.75*out);
    show.rings.forEach((q,i)=>{const u=clamp((b-i*.22)/.9,0,1);q.position.set(at.x,me.g.position.y+.06,at.z);q.scale.setScalar(.2+ease(u)*2.6*big);q.material.opacity=u<=0||u>=1?0:(1-u)*.8});}
  const dark=()=>{if(show)show.all.forEach(q=>q.visible=false)};
  // specks of light: they fly into the piece while the light gathers, and drift up from it afterwards
  function speck(at,c,into){const q=new THREE.Mesh(sparkG,c),s=.01+Math.random()*.014,a=Math.random()*6.3,d=into?.55+Math.random()*.4:.1+Math.random()*.35,o=V(Math.cos(a)*d,(into?Math.random()-.3:Math.random()*.4-.1)*(into?.9:1),Math.sin(a)*d);q.scale.setScalar(.001);q.position.copy(at).add(o);scene.add(q);
    sparks.push({q,s,v:into?o.multiplyScalar(-2.6):V(o.x*.25,.35+Math.random()*.5,o.z*.25),t:into?.36:1+Math.random()*.7,g:into?0:.12})}

  // steam off the water
  function steam(at,n){for(let i=0;i<n&&puffs.length<40;i++){const q=new THREE.Sprite(new THREE.SpriteMaterial({map:halo.material.map,transparent:true,depthWrite:false,color:'#eef4f7'}));q.position.copy(at).add(V((Math.random()-.5)*.26,Math.random()*.08,(Math.random()-.5)*.26));scene.add(q);puffs.push({q,t:0,l:.8+Math.random()*.8,s:.22+Math.random()*.2,v:V((Math.random()-.5)*.25,.45+Math.random()*.5,(Math.random()-.5)*.25)})}}
  // builds the piece, and the plain bar or folded cloth it starts from
  function build(o){const{g,mats,parts}=pieceModel(o,L),c=new THREE.Color(o.c);for(const p of parts)p.q.castShadow=p.q.receiveShadow=true;
    const j=o.s<6,real=got[gearKey(o)],bm=L(o.sew?c.clone().lerp(new THREE.Color('#e8d9bb'),.35):j?new THREE.Color(o.metal||'#aab2b8').lerp(new THREE.Color('#aab2b8'),.35):'#aab2b8',{flatShading:true}),blank=new THREE.Group();
    if(o.sew)(real?[[.3,.022,.24,0]]:[[.3,.02,.24,0],[.27,.018,.2,.02],[.29,.016,.12,.037]]).forEach(([a,b,d,y])=>{const q=new THREE.Mesh(box(a,b,d),bm);q.position.set(0,y+.01,0);q.castShadow=true;blank.add(q)});else{const q=new THREE.Mesh(box(o.s===6?.32:j?SLAB[o.s][0]*2:.24,o.s===6?.055:.035,o.s===6?.09:j?SLAB[o.s][1]*2:.2),bm);q.position.y=.028;q.castShadow=true;blank.add(q)}
    // the model shows its own colours only as the details come: until then it is plain metal or cloth
    let morph=null,plain=null,strip=null;if(real){const q=parts[0].q;q.geometry=forms(gearKey(o),o.s,o.sew);q.updateMorphTargets();morph=q;plain={mix:{value:1},tint:{value:bm.color.clone()}};q.frustumCulled=false;
      if(o.s===1){strip=new THREE.Mesh(box(2,.026,1).translate(0,.021,0),bm);strip.castShadow=true;g.add(strip)}
      mats.main.side=THREE.DoubleSide;mats.main.onBeforeCompile=S=>{S.uniforms.uMix=plain.mix;S.uniforms.uTint=plain.tint;S.fragmentShader='uniform float uMix;uniform vec3 uTint;\n'+S.fragmentShader.replace('#include <map_fragment>','diffuseColor.rgb*=mix(texture2D(map,vMapUv).rgb,uTint,uMix);')};mats.main.customProgramCacheKey=()=>'forge'}
    // the gem of a jewel, held in the tongs until it is set. gemAt: where it sits
    let gem=null;if(j){gem=new THREE.Mesh(new THREE.OctahedronGeometry(o.s===1?.034:.042).scale(1,.75,1),L(c.clone(),{flatShading:true,emissive:c.clone().multiplyScalar(.35)}));gem.visible=false;gem.castShadow=true;g.add(gem)}
    // jewelry that is cast: the cup its metal melts in, the stream out of it, and the mould it runs into
    let cast=null;if(j&&!o.sew){const clay=L('#5b4a44',{side:THREE.DoubleSide}),melt=new THREE.MeshBasicMaterial({color:'#ff9a3a'}),cup=new THREE.Group(),mould=new THREE.Group(),S=[...SLAB[o.s]],sand=L('#c9a679',{flatShading:true}),pool=new THREE.Mesh(cyl(.047,.047,.006,16),melt),flow=new THREE.Mesh(cyl(.006,.004,1,6).translate(0,-.5,0),melt);
      const pot=new THREE.Mesh(new THREE.LatheGeometry([[0,0],[.036,0],[.046,.02],[.055,.075],[.061,.08],[.055,.083],[.049,.075],[.04,.02],[0,.012]].map(([x,y])=>new THREE.Vector2(x,y)),16),clay);pot.castShadow=true;pool.position.y=.066;cup.add(pot,pool);
      if(morph){const a=morph.geometry.morphAttributes.position[1];let x=0,lo=1e9,hi=-1e9;for(let i=0;i<a.count;i++){x=Math.max(x,Math.abs(a.getX(i)));lo=Math.min(lo,a.getZ(i));hi=Math.max(hi,a.getZ(i))}S[0]=x;S[1]=(hi-lo)/2;mould.position.z=(hi+lo)/2}   // the mould is as large as the outline it gives
      const w=S[0]+.03,d=S[1]+.03;for(const[a,h,b,x,y,z]of[[w*2,.012,d*2,0,.004,0],[w*2,.034,.024,0,.017,d-.012],[w*2,.034,.024,0,.017,.012-d],[.024,.034,d*2,w-.012,.017,0],[.024,.034,d*2,.012-w,.017,0]]){const q=new THREE.Mesh(box(a,h,b),sand);q.position.set(x,y,z);q.castShadow=true;mould.add(q)}
      cup.visible=mould.visible=flow.visible=false;g.add(cup,mould,flow);cast={cup,mould,flow,pool,melt,mats:[clay,melt,sand]}}
    g.add(blank);scene.add(g);const all=[...Object.values(mats),bm];return{g,parts,blank,all,morph,plain,gem,strip,cast,base:all.map(m=>m.color.clone()),show:0,want:0,heat:0,over:0,shine:0,bump:0}}
  const HOT=new THREE.Color('#ff8f2c'),EMB=new THREE.Color('#c44a04'),BLACK=new THREE.Color(0),PALE=new THREE.Color('#fff3c4');
  function shape(P,dt){P.show=lerp(P.show,P.want,Math.min(1,dt*(P.morph?6:9)));if(P.want-P.show<.002)P.show=P.want;P.bump=Math.max(0,P.bump-dt*5);const s=clamp(P.show,0,1);
    if(P.morph){const m=s*3,I=P.morph.morphTargetInfluences;for(let i=0;i<3;i++)I[i]=Math.max(0,1-Math.abs(m-i));P.plain.mix.value=1-soft(1.9,2.9,m);
      if(P.strip){const k=clamp(m,0,1);P.strip.visible=m<1.02;P.morph.visible=!P.strip.visible;P.strip.scale.set(lerp(.16,.27,k),1,lerp(.14,.085,k))}}   // the straight strip of a belt, until it curls
    else for(const p of P.parts){const a=soft(0,1,s);p.q.visible=s>.02;p.q.position.copy(p.at).multiplyScalar(.45+.55*a);p.q.scale.set(.5+.5*a,.35+.65*a,.5+.5*a)}
    // the plain slab around it wears away as the outline comes out of it
    P.blank.visible=!P.cast&&s<(P.morph?.2:.97);if(P.morph)P.blank.scale.set(1-s*.9,Math.max(.02,1-s*4.6),1-s*.9);else P.blank.scale.set(1+.25*Math.sin(s*3.1),Math.max(.02,1-s),Math.max(.05,1-s*.8));
    P.g.scale.set(1+P.bump*.07,1-P.bump*.18,1+P.bump*.07);
    P.all.forEach((m,i)=>{m.color.copy(P.base[i]).lerp(HOT,Math.min(1,P.heat*2.1)).lerp(PALE,P.over);m.emissive.copy(BLACK).lerp(EMB,P.heat*.8).lerp(PALE,P.shine*.05)});P.shine=Math.max(0,P.shine-dt*3.5)}
  function drop(P){if(!P)return;scene.remove(P.g);P.g.traverse(q=>q.geometry&&q.geometry.dispose());P.all.forEach(m=>m.dispose());if(P.gem)P.gem.material.dispose();if(P.cast)P.cast.mats.forEach(m=>m.dispose())}
  function spark(at,n,pow,cols=sparkM){for(let i=0;i<n&&sparks.length<120;i++){const q=new THREE.Mesh(sparkG,cols[i%cols.length]),a=Math.random()*6.3,s=.012+Math.random()*.016;q.scale.setScalar(s);q.position.copy(at);scene.add(q);sparks.push({q,s,v:V(Math.cos(a)*pow*Math.random(),pow*(.4+Math.random()*.8),Math.sin(a)*pow*Math.random()),t:.35+Math.random()*.45})}}
  const glowM={};const glowOf=c=>glowM[c]||(glowM[c]=[new THREE.MeshBasicMaterial({color:c}),new THREE.MeshBasicMaterial({color:'#ffffff'})]);

  // o: {kind:'craft'|'raise', s: gear slot, sew, c: set colour, mats: colours, fast: may be skipped, resume: already hammered, to: rarity after raising}
  function start(o){if(F||A.maze()||A.tied())return false;let b=null,bd=4.5;for(const q of benches){if(!q.g)continue;const d=Math.hypot(q.fx-me.x,q.fz-me.z);if(d<bd){bd=d;b=q}}if(!b||!rigOf())return false;
    tools();const S=b.g.scale.x,ax=Math.cos(b.yaw),az=-Math.sin(b.yaw),fx=Math.sin(b.yaw),fz=Math.cos(b.yaw),lx=(o.sew?-.1:.62)*S,lz=(o.sew?.27:.08)*S,py=b.g.position.y+(o.sew?.795:1.065)*S,off=(o.sew?.73:.84);
    const spot={x:b.x+ax*lx+fx*off,z:b.z+az*lx+fz*off,yaw:b.yaw+Math.PI},at=V(b.x+ax*lx+fx*lz,py,b.z+az*lx+fz*lz),P=build(o);P.g.position.copy(at);P.g.rotation.y=b.yaw;P.g.visible=false;
    F={o,b,spot,at,P,st:'go',t:0,s:0,hit:0,clean:0,good:false,shut:-1,need:o.kind==='raise'&&!o.stone?1:3,lift:null,side:1};first=true;if(o.kind==='raise'&&!o.stone)P.show=P.want=1;
    // metal starts at the fire and goes to the anvil, and a weapon ends at the water, where the bench has them. Cloth stays on the bench top
    if(o.kind==='craft'&&!o.resume&&(o.sew||b.fire)){const stop=(q,h,z,off)=>({spot:{x:q.x+fx*off,z:q.z+fz*off,yaw:spot.yaw},at:V(q.x+fx*z,q.y+h,q.z+fz*z)});F.way={bench:{spot,at}};F.h=F.tap=F.extra=0;
      if(o.sew){F.way.cloth=1;scrap(P);go('bench','lay')}
      else{const e=F.way.fire=stop(b.fire,.45,.6,1.22),p=e.spot;p.x-=ax*.46;p.z-=az*.46;p.yaw=Math.atan2(e.at.x-p.x,e.at.z-p.z);   // to the left of the fire, so it can be seen
        if(o.s===6)F.way.tub=stop(b.tub,.98,.02,.8);go('fire','lay')}}
    b.g.userData.ham.forEach(q=>q.visible=o.sew);b.lab.visible=false;if(o.sew)b.g.userData.ham.forEach(q=>q.visible=false);
    // the real model takes the drawn one's place as soon as it is here, usually while the student still walks to the bench
    const f=F,late=gearReady(o);if(late)late.then(()=>{if(F!==f)return;const a=f.P,n=build(o);for(const k of['show','want','heat','over','shine','bump'])n[k]=a[k];n.g.position.copy(a.g.position);n.g.quaternion.copy(a.g.quaternion);n.g.visible=a.g.visible;if(a.scrap){scrap(n);if(f.st!=='go'&&f.st!=='lay'&&f.st!=='cut')n.scrap.t=9}f.P=n;drop(a)});
    if(o.fast&&!o.resume&&!F.way)A.say('Hold '+(document.body.classList.contains('touch')?'the button':'F')+' to skip',2200);return true}
  // the strip that is cut off the cloth, and the chalk line the shears follow
  function scrap(P){const g=new THREE.Group(),m=L('#fff'),strip=new THREE.Mesh(box(.06,.02,.24).translate(.181,.01,0),m),line=new THREE.Mesh(box(.007,.002,.24).translate(0,0,-.12),L('#ffffff'));m.color.copy(P.base[P.base.length-1]);strip.castShadow=true;line.position.set(.152,.022,.12);g.add(strip,line);P.g.add(g);P.scrap={g,strip,line,t:0,cut:0};P.all.push(m);P.base.push(m.color.clone());P.all.push(line.material);P.base.push(line.material.color.clone());}
  function trim(P,dt){const c=P.scrap;if(!c)return;const left=clamp(1-c.cut,0,1);c.line.scale.z=Math.max(.001,left);c.line.position.z=-.12+.24*left;c.line.visible=left>.01&&!c.t;if(c.t){c.t+=dt;const u=ease(clamp(c.t/.6,0,1));c.strip.position.set(.09*u,0,.02*u);c.strip.rotation.y=-.3*u;c.strip.scale.setScalar(Math.max(.001,1-soft(.5,1,c.t)));c.g.visible=c.t<1}}
  // on to the next place, and what happens there
  function go(k,next){const p=F.way[k];F.spot=p.spot;F.at=p.at.clone();F.st='go';F.next=next;F.t=0;ring.className=''}
  function end(){if(!F)return;puffs.splice(0).forEach(d=>{scene.remove(d.q);d.q.material.dispose()});blaze.visible=tongs.visible=shears.visible=cloth.visible=stone.visible=graver.visible=false;drop(F.P);F.b.g.userData.ham.forEach(q=>q.visible=true);drops.splice(0).forEach(d=>scene.remove(d.q));ring.className='';dark();halo.visible=needle.visible=thread.visible=ham.visible=false;F=null}
  function toss(){const from=V(me.x,me.g.position.y+TALL*.5,me.z),n=F.o.mats.length;for(let i=0;i<n*2;i++){const c=F.o.mats[i%n],raise=F.o.kind==='raise',q=new THREE.Mesh(F.o.tome?box(.1,.032,.13):raise?new THREE.OctahedronGeometry(.055):i%n===0?cyl(.03,.03,.13,7).rotateZ(1.57):new THREE.IcosahedronGeometry(.045,0),L(c,{flatShading:true,...(raise&&!F.o.tome?{emissive:c,emissiveIntensity:.5}:{})}));q.castShadow=true;q.visible=false;scene.add(q);
      drops.push({q,c,t:-.1-i*.11,a:from.clone().add(V((Math.random()-.5)*.3,0,(Math.random()-.5)*.3)),b:F.at.clone().add(V((Math.random()-.5)*.2,.05,(Math.random()-.5)*.1))})}}
  const beat=()=>{const n=Math.max(0,Math.ceil((F.s-GOOD[1]-WIND-DROP)/LOOP));return{n,t:F.s-(WIND+DROP+n*LOOP)}};
  function press(){if(!F)return;if(F.st==='ask'){B.bench();return}if(F.st==='cool'){const t=F.t-DIP;if(F.shut===9||t>GOOD[1])return;F.shut=9;F.good=t>=GOOD[0];ring.className='on '+(F.good?'yes':'no');return}if(F.st==='tap'){tap();return}if(F.st!=='work')return;const b=beat();if(b.n>=F.need||F.shut===b.n||b.t<-LEAD)return;F.shut=b.n;const ok=b.t>=GOOD[0]&&b.t<=GOOD[1];if(ok){if(F.hit>b.n)clean();else F.good=true}ring.className='on '+(ok?'yes':'no')}
  function hit(){const g=F.good,o=F.o;F.good=false;if(A.sound)A.sound(o.sew&&(o.tome||o.kind!=='raise')?'sew':F.P.cast?'carve':'forge',g,F.hit);F.hit++;F.P.want=o.kind==='raise'&&!o.stone?1:F.way?(o.sew?2/3+F.hit*.06:F.P.cast?lerp(1/3,.5,F.hit/F.need):F.hit/F.need*(o.s===6?2/3:1/3)):F.hit/F.need;F.P.bump=1;const at=F.at.clone().add(V(0,.06,0));
    if(F.P.cast){F.P.bump=.25;spark(at,g?12:5,g?1.1:.7,glowOf(o.metal||'#ffe08a'))}else if(o.sew)spark(at,(g?14:7)+F.hit*4,g?1.3:.8,glowOf(o.c));else{spark(at,(g?30:14)+F.hit*6,g?2.6:1.7);F.P.heat=Math.max(F.P.heat,g?1:.85)}
    if(g)clean();if(o.kind==='raise')F.P.flash=1}
  // a hit in time counts, also when the key came just after the ring had closed and the hammer was already down
  function clean(){F.clean++;K.float(F.at.clone().add(V(0,.41,0)),F.o.sew?'Neat stitch!':F.P.cast?'Fine detail!':'Clean hit!')}
  // out of the fire: ok when it was let go at the right heat
  function hot(ok,say){if(ok){F.extra++;spark(F.at,22,2)}K.float(F.at.clone().add(V(0,.75,0)),ok?'Just right!':say);F.P.over=ok?0:F.P.over;F.free=false;if(A.sound&&ok&&!F.P.cast)A.sound('forge',1,0);go('bench',F.P.cast?'pour':'work')}
  // the next step in the same place
  function next(k){const f=F;f.st=k;f.t=f.s=f.h=f.tap=0;f.shut=-1;f.was=f.free=false;f.fan=0;ring.className='';if(k==='work')f.aim=1}
  // the three steps where the key is held: what to say, and how far the piece is shaped before and after
  const HELD={cut:['Hold to cut','Clean cut!','Too far!',0,1/3,'snip','fold'],fold:['Hold to fold','Neat fold!','Too tight!',1/3,2/3,'fold','work'],bend:['Hold to bend','Good curve!','Too much!',1/3,2/3,'bend','tap'],pour:['Hold to pour','Smooth pour!','Too much!',0,1/3,'pour','work'],set:['Hold to set the gem','Perfect fit!','Too hard!',.5,2/3,'set','tap']},FINISH=o=>o.sew?['Tap to pull tight','Nice and tight!']:o.s===6?['Tap to sharpen','Razor sharp!']:['Tap to polish','It shines!'];
  // quick taps: a rub of the cloth, or a pull on the thread
  function tap(){const f=F;if(f.tap>=1)return;const g=f.o.s===6;f.tap=Math.min(1,f.tap+1/TAPS+.001);f.yank=1;f.P.bump=f.o.sew?.35:0;f.P.want=lerp(f.o.sew?.85:2/3,1,f.tap);f.P.shine=f.o.sew?0:.5+f.tap*.5;if(A.sound)A.sound(f.o.sew?'tug':g?'whet':'rub',1,Math.round(f.tap*TAPS));spark(f.at.clone().add(V(0,.1,0)),g?9:3,g?1.7:.9,g?sparkM:glowOf(f.o.sew?f.o.c:'#fff6d0'));if(f.tap>=1)done(f.t<=QUICK)}
  function done(ok){F.over=.001;if(ok){F.extra++;K.float(F.at.clone().add(V(0,.35,0)),FINISH(F.o)[1]);spark(F.at.clone().add(V(0,.1,0)),18,1.8,glowOf(F.o.sew?F.o.c:'#fff6d0'))}F.P.shine=F.o.sew?.4:1;ring.className='on'+(ok?' yes':'')}
  // a strip for a belt is curled into its loop, not folded
  const heldOf=k=>k==='fold'&&F.o.s===1?['Hold to curl','Neat loop!','Too tight!',...HELD.fold.slice(3)]:HELD[k];
  function held3(ok){const f=F,k=f.st,H=heldOf(k);if(k==='cut')f.P.scrap.t=.001;f.P.want=k==='set'&&f.o.sew?1:H[4];if(k==='set'){f.P.bump=.4;spark(f.P.gem.getWorldPosition(V()),ok?22:8,1.6,glowOf(f.o.c))}K.float(f.at.clone().add(V(0,.45,0)),ok?H[1]:f.h>HOTOK[1]?H[2]:'Good enough');if(ok)f.extra++;if(A.sound)A.sound(H[5],1,3);next(H[6]);if(k==='set'&&f.o.sew){f.tap=1;f.over=.001;f.P.shine=.4}}   // the buckle's gem ends a belt
  function asked(){F.st='ask';F.t=0;F.P.want=1;ring.className='';if(F.o.kind==='raise')finish(F.o.to);else B.forged(F.o.resume?null:F.way?(F.clean+F.extra>=(F.P.cast?6:5)?3:Math.min(2,F.clean)):F.clean)}   // a piece has six steps, cast jewelry seven. One may go wrong: the rest count like three clean hits
  function finish(r){if(!F||F.st==='lift')return;if(F.st==='go'){me.x=F.spot.x;me.z=F.spot.z;F.P.g.visible=true}F.P.show=F.P.want=1;F.r=r;F.st='lift';F.t=0}

  /* ---------- the student's moves ---------- */
  const fix=(s,p)=>{if(F.lift)s.hand.addScaledVector(F.lift,soft(1,2,p));return s};
  // measures the last moment of the hammer blow once, so its face lands exactly on the piece whatever the ground is like
  function aim(piv){F.lift=V();const s=sample('hammer',2);place(ham,piv,TALL,s);const f=ham.localToWorld(V(0,-.05,HEAD)),want=F.at.clone().add(V(0,F.o.kind==='raise'?.09:.05,0));const d=piv.worldToLocal(want).sub(piv.worldToLocal(f)).divideScalar(TALL);F.lift.set(clamp(d.x,-.05,.05),clamp(d.y,-.12,.12),clamp(d.z,-.08,.08))}
  function swing(s){if(s<WIND)return[ease(s/WIND),0];s=(s-WIND)%LOOP;if(s<DROP)return[1+(s/DROP)**1.9,0];if(s<.5)return[2,Math.sin(Math.min(1,(s-DROP)/.13)*Math.PI/2)];const a=s-.5;return[lerp(2,1,ease(Math.min(1,a/(LOOP-.5)))),Math.max(0,1-a*5)]}
  // stitching: the left hand holds the cloth, the right one draws the thread up (p 1) and comes back down with the needle (p 2)
  function stitch(p){const q=p<1?0:soft(1,2,p),u=p<1?ease(p):1,y=(F.at.y-me.g.position.y)/TALL;return{left:V(.085,y+.055,.262),right:V(lerp(-.09,lerp(-.17,-.035,q),u),y+lerp(.07,lerp(.2,.06,q),u),lerp(.25,lerp(.19,.285,q),u)),hips:0,chest:lerp(0,lerp(-.12,.05,q),u),lean:lerp(.26,lerp(.2,.36,q),u),dip:.03,shift:.01,head:.28}}
  // carving: the left hand steadies the piece, the right one draws the chisel back (p 1) and pushes it along the metal (p 2)
  function carve(p){const q=p<1?0:soft(1,2,p),u=p<1?ease(p):1,y=(F.at.y-me.g.position.y)/TALL;return{left:V(.085,y+.05,.31),right:V(lerp(-.1,lerp(-.13,-.07,q),u),y+lerp(.1,lerp(.15,.085,q),u),lerp(.25,lerp(.215,.3,q),u)),hips:0,chest:lerp(0,lerp(-.1,.05,q),u),lean:lerp(.36,lerp(.32,.42,q),u),dip:.045,shift:.01,head:.24}}
  const reachOut=(k,y)=>({left:V(.1,lerp(.4,y,k),lerp(.12,.29,k)),right:V(-.1,lerp(.4,y,k),lerp(.12,.29,k)),hips:0,chest:0,lean:.2*k,dip:.02,shift:0,head:.2*k});

  // both hands on the tongs, y: how high, far: how far in front, dn: bent down
  const hold=(y,far,dn=0)=>({left:V(.035,y+.035,far-.07),right:V(-.035,y,far+.03),hips:0,chest:0,lean:.06+dn*.34,dip:.02+dn*.07,shift:.01,head:.12+dn*.2});

  // one moment of the finish: the sound starts with the light, the burst comes with the chord
  function lit(f,P,dt){const t=f.st==='show'?LIFT+f.t:f.t,at=P.g.position.clone().add(V(0,.08,0)),hue=f.o.tome?f.o.c:RAR[f.r],c=glowOf(hue);if(!f.rung){f.rung=1;if(A.sound)A.sound('made',1,f.r)}
    light(t,at,f.r,dt);if(f.st==='lift'&&(f.dust=(f.dust||0)+dt)>.03){f.dust=0;if(t<BURST-.1)speck(at,c[0],1);else if(t>BURST&&Math.random()<.35+f.r*.2)speck(at,c[Math.random()<.4?1:0])}
    if(!f.lit&&t>=BURST){f.lit=1;spark(at,CALM?10:26+f.r*12,2+f.r*.25,c);K.float(at.clone().add(V(0,.42,0)),f.o.say||(f.o.stone?'Protection stone!':RNAME[f.r]),(f.r||f.o.tome)&&hue)}
    const w=t<BURST?.75*soft(0,BURST,t):.75*Math.exp(-(t-BURST)*2.6)+.05;for(const m of P.all)m.emissive.lerp(TINT.set(hue).lerp(WHITE,.35),CALM?w*.4:w)}
  const TINT=new THREE.Color(),WHITE=new THREE.Color('#fff');

  // where a jewel's gem goes: over the thickest part of a ring's top, an earring or a pendant, and on a belt's buckle
  function gemAt(P,s){if(P.gemAt)return P.gemAt;const at=V(0,.03,0);if(P.morph){const a=P.morph.geometry.attributes.position;let lo=1e9,hi=-1e9,z0=1e9,z1=-1e9;for(let i=0;i<a.count;i++){z0=Math.min(z0,a.getZ(i));z1=Math.max(z1,a.getZ(i))}const z=s===2?(z0+z1)/2:s===1?z1-.015:lerp(z0,z1,.76);for(let i=0;i<a.count;i++)if(Math.abs(a.getZ(i)-z)<.025&&Math.abs(a.getX(i))<.025){lo=Math.min(lo,a.getY(i));hi=Math.max(hi,a.getY(i))}at.set(0,hi>0?s===1?hi:hi*.94:.04,z)}return P.gemAt=at}

  // the bar in the fire: it heats while the key is held. Letting go when the ring turns green takes it out; too long and it comes out too hot. Left alone it is done after a while
  function heat(dt){const f=F,on=A.useHeld();f.h+=dt*(on?1/HOTTIME:.05);f.fan=lerp(f.fan||0,on?1:0,Math.min(1,dt*7));const ok=f.h>=HOTOK[0]&&f.h<=HOTOK[1];
    if(on&&(f.blow=(f.blow||0)-dt)<=0){f.blow=.55;if(A.sound)A.sound('blow',1,f.h)}if(on&&Math.random()<dt*16)spark(f.at.clone().add(V((Math.random()-.5)*.2,.02,0)),1,1.1);
    f.P.heat=Math.min(.6,f.h*.58);f.P.over=clamp((f.h-HOTOK[1])*3,0,.8);
    if(f.h>1.35)hot(false,'Too hot!');else if(f.was&&!on&&f.h>=HOTOK[0])hot(ok,'Too hot!');else if(f.t>10)hot(false,'Hot enough');f.was=on}
  // cutting, folding and bending: the piece takes shape while the key is held. Letting go at the end is done well
  function press3(dt){const f=F,H=HELD[f.st],on=A.useHeld()&&(f.st==='cut'||f.free);f.h+=dt*(on?1/HOTTIME:.05);f.fan=lerp(f.fan||0,on?1:0,Math.min(1,dt*9));const u=clamp(f.h/.95,0,1),ok=f.h>=HOTOK[0]&&f.h<=HOTOK[1];
    f.P.want=f.st==='set'&&f.o.sew?lerp(.85,1,u):lerp(H[3],H[4],u);if(f.st==='cut')f.P.scrap.cut=u;
    if(on&&(f.blow=(f.blow||0)-dt)<=0){f.blow=f.st==='cut'?.3:.5;if(A.sound)A.sound(H[5],1,0)}
    if(f.h>1.3||f.was&&!on&&f.h>=HOTOK[0]||f.t>10)held3(ok&&f.t<=10);else f.was=on}
  // where the piece is held while the tongs have it, and which way it points
  function carried(r,dt){const f=F,P=f.P,yaw=f.b.yaw,h=r.fist('Left').add(r.fist('Right')).multiplyScalar(.5),fx=-Math.sin(yaw),fz=-Math.cos(yaw);let to,fast=12;
    if(f.st==='heat'){to=f.at.clone().add(V(0,Math.sin(f.t*9)*.006*(f.fan||0),0));AXIS.set(0,yaw+Math.PI/2,P.cast?0:-.35,'YXZ')}
    else if(f.st==='go'){const a=me.yaw||0;to=h.clone().add(V(Math.sin(a)*.42,.02,Math.cos(a)*.42));AXIS.set(0,a-Math.PI/2,0,'YXZ')}
    else{const q=f.t-DIP,dn=soft(-.12,.06,q)*(1-soft(.95,1.4,q)),up=soft(1.1,1.6,q);to=f.at.clone().add(V(0,-.4*dn+.14*(1-dn)*(1-up),0));AXIS.set(0,yaw,-Math.PI/2*(1-up),'YXZ');fast=22;P.dn=dn}
    P.g.position.lerp(to,1-Math.exp(-dt*fast));P.g.quaternion.slerp(TURN.setFromEuler(AXIS),1-Math.exp(-dt*10));
    // the jaws hold the near end
    const end=f.st==='cool'?V(-.2,0,0):P.cast?V(-.05,.06,0):V(-.13,.03,0);end.applyQuaternion(P.g.quaternion).add(P.g.position);tongs.visible=w>.25||f.st==='go';tongs.position.copy(h);tongs.lookAt(end);tongs.scale.set(1,1,Math.max(.1,h.distanceTo(end)))}
  function water(){const f=F,q=f.t-DIP,P=f.P;if(q>0&&!f.wet){f.wet=1;const g=f.good,top=V(f.at.x,f.b.tub.y+.62,f.at.z);if(g){f.extra++;K.float(top.clone().add(V(0,.75,0)),'Perfect!')}if(A.sound)A.sound('quench',g,0);steam(top,g?24:12);spark(top,g?16:8,1.5,glowOf('#8fdcff'))}
    if(f.wet&&q<1&&Math.random()<.35)steam(V(f.at.x,f.b.tub.y+.62,f.at.z),1);if(q>1.75)go('bench','tap')}

  // straight on to step `to`, for a classmate's work that is seen from its middle on (realm-matework.js)
  function jump(to){const f=F;if(!f)return;const P=f.P,sew=f.o.sew,past=/bend|cool|set|tap/.test(to);drops.splice(0).forEach(d=>scene.remove(d.q));P.g.visible=true;P.heat=sew||past?0:.6;f.hit=past?f.need:0;f.tap=f.over=0;
    if(P.scrap&&to!=='cut')P.scrap.t=9;if(to==='tap')f.wet=1;
    if(to==='ask'||!f.way&&to!=='work'){P.show=P.want=1;f.st='ask';f.t=0;return}
    P.show=P.want={fold:1/3,bend:1/3,cool:2/3,work:!f.way?0:sew?2/3:P.cast?1/3:0,set:sew?.85:.5,tap:sew?.85:2/3}[to]||0;
    if(f.way)go(to==='heat'?'fire':to==='cool'?'tub':'bench',to);else{f.st='work';f.s=f.t=0;f.aim=1}}

  return{get on(){return!!F},get st(){return F&&F.st},get state(){return F},start,finish,press,end,jump,get zoom(){return zoom},get k(){return k},focus,
    get sp(){return F&&F.spot},get side(){return 1},
    drive(dt,il){if(!F)return null;const f=F;f.t+=dt;if(A.maze()){end();return null}
      if((f.st==='ask'||f.st==='show')&&il>.25){end();return null}   // left it on the bench: it is still there next time
      if(f.st==='show'&&f.t>1.4){end();return null}
      if(f.st==='go'){const dx=f.spot.x-me.x,dz=f.spot.z-me.z,d=Math.hypot(dx,dz);if(d<.05||f.t>1.6){me.x=f.spot.x;me.z=f.spot.z;me.vx=me.vz=0;f.t=0;if(f.next&&f.next!=='lay'){f.st=f.next;f.next=null;f.s=f.tap=f.h=f.fan=0;f.was=f.free=false;f.shut=-1;if(f.st==='work')f.aim=1;return{x:0,z:0}}f.P.g.visible=f.o.kind==='raise'&&!f.o.stone||!!f.o.resume;if(f.o.resume){f.P.show=f.P.want=1;f.P.heat=f.o.sew?0:.5;f.st='ask'}else{f.st='lay';toss()}return{x:0,z:0}}
        const v=Math.min(3.4,d/dt);me.x+=dx/d*v*dt;me.z+=dz/d*v*dt;return{x:dx/d*v,z:dz/d*v}}
      // holding the key skips to the question
      if(f.way&&!A.useHeld())f.free=true;if(f.way&&f.o.fast&&f.st==='work'&&!f.told){f.told=1;A.say('Hold '+(document.body.classList.contains('touch')?'the button':'F')+' to skip',1800)}
      if(f.o.fast&&!f.o.resume&&(f.way?f.st==='work'&&f.free:f.st==='lay'||f.st==='work')){held=A.useHeld()?held+dt:0;if(held>.55){held=0;f.P.g.visible=true;f.P.show=f.P.want=1;f.P.heat=f.o.sew?0:.5;drops.splice(0).forEach(d=>scene.remove(d.q));f.hit=f.need;asked()}}
      if(f.st==='heat')heat(dt);else if(HELD[f.st])press3(dt);else if(f.st==='tap'){f.yank=Math.max(0,(f.yank||0)-dt*5);if(f.over){f.over+=dt;if(f.over>.75)asked()}else{f.tap+=dt*.1;f.P.want=lerp(f.o.sew?.85:2/3,1,Math.min(1,f.tap));if(f.tap>=1)done(f.t<=QUICK)}}
      return{x:0,z:0}},
    use(){return!F?null:F.st==='heat'?[F.h>=HOTOK[0]?'Let go!':F.P.cast?'Hold to melt':'Hold to heat',press]:HELD[F.st]?[F.h>=HOTOK[0]?'Let go!':heldOf(F.st)[0],press]:F.st==='tap'?F.over?null:[FINISH(F.o)[0],press]:F.st==='cool'&&F.t<DIP+GOOD[1]?['Cool it!',press]:F.st==='work'&&F.hit<F.need?[F.o.sew?'Stitch!':F.P.cast?'Carve!':'Hammer!',press]:F.st==='ask'?['Finish the piece',press]:null},
    // the pose for this frame, or null. Returns [pose, how much of it, tool, sinking on]
    body(piv,M,dt){if(!F||F.st==='go'&&!(F.next!=='lay')){w=lerp(w,0,Math.min(1,dt*9));if(ham&&!F)ham.visible=false;return w>.02&&last?[last,w,null,0]:null}
      const f=F,turn=wrap(f.spot.yaw-(me.yaw||0));me.yaw=(me.yaw||0)+turn*Math.min(1,dt*12);M.yaw=me.yaw;M.piv.rotation.y=M.yaw+M.off;w=lerp(w,1,Math.min(1,dt*11));let s,give=0,tool=null;const y=(f.at.y-me.g.position.y)/TALL;
      if(f.st==='lay'){s=reachOut(soft(0,.35,f.t)*(1-.5*soft(.7,LAY,f.t)),y+.14);if(f.t>=LAY&&f.way){f.st=f.way.fire?'heat':'cut';f.t=0;f.P.g.visible=true}else if(f.t>=LAY){f.st='work';f.s=0;f.P.g.visible=true;f.P.heat=f.o.sew?0:1;if(!f.o.sew&&!f.P.cast){piv.updateWorldMatrix(true,true);aim(piv)}}}
      else if(f.st==='heat'){const u=Math.sin(f.t*9)*.5*(f.fan||0);s=hold(.4+u*.012,.235+u*.02,1)}
      else if(f.st==='cut'){const u=clamp(f.h/.95,0,1),j=Math.sin(f.t*20)*.006*(f.fan||0);s={left:V(.05,y+.045,.3),right:V(-.1,y+.095+j,lerp(.125,.255,u)),hips:0,chest:lerp(-.08,.06,u),lean:lerp(.24,.34,u),dip:.035,shift:.01,head:.28}}
      else if(f.st==='fold'){const u=clamp(f.h/.95,0,1),a=Math.sin(u*Math.PI);s={left:V(lerp(.135,.075,u),y+.05+a*.07,lerp(.3,.27,u)),right:V(-lerp(.135,.075,u),y+.05+a*.07,lerp(.3,.27,u)),hips:0,chest:0,lean:lerp(.34,.27,u),dip:.035,shift:.01,head:.28}}
      else if(f.st==='bend'){const u=clamp(f.h/.95,0,1),j=Math.sin(f.t*16)*.004*(f.fan||0);s=hold(y+lerp(.05,.17,u)+j,lerp(.25,.21,u),.45-.3*u)}
      else if(f.st==='pour'){const u=clamp(f.h/.95,0,1);s=hold(y+.25,.2,.12+.1*u)}
      else if(f.st==='set'){const u=clamp(f.h/.95,0,1),j=Math.sin(f.t*18)*.003*(f.fan||0);s=hold(y+lerp(.2,.1,u)+j,f.o.sew?.2:.23,.4)}
      else if(f.st==='tap'){const q=f.yank||0;if(f.o.sew)s=stitch(1.55-.55*q);else{const a=f.tap*TAPS*2.4+(1-q)*.9;s={left:V(.1,y+.06,.37),right:V(-.03+Math.cos(a)*.045,y+.12+Math.sin(a)*.03,.39),hips:0,chest:.03*Math.cos(a),lean:.46,dip:.05,shift:.02,head:.2}}}
      else if(f.st==='go')s=hold(.52,.2);
      else if(f.st==='cool'){water();s=hold(lerp(.66,.5,f.P.dn||0),.23,.35*(f.P.dn||0))}
      else if(f.st==='work'){if(f.aim&&f.P.cast)f.aim=0;if(f.aim){f.aim=0;piv.updateWorldMatrix(true,true);aim(piv)}f.s+=dt;let p;[p,give]=swing(f.s);const n=Math.floor((f.s-WIND-DROP)/LOOP)+1;if(n>f.hit&&f.hit<f.need)hit();
        if(f.hit>=f.need){const q=f.s-(WIND+DROP+(f.need-1)*LOOP);if(q>.2)p=lerp(2,f.o.sew?1.6:0,soft(.2,.85,q));give=Math.max(0,1-q*4);if(q>.95){if(f.way&&f.way.tub)go('tub','cool');else if(f.way)next(f.o.s<6?'set':f.o.sew?'tap':'bend');else asked();if(!F)return null}}
        if(f.o.sew)s=stitch(p);else if(f.P.cast){s=carve(p);give=0}else{s=fix(sample('hammer',p),p);tool=ham}f.p=p}
      else if(f.st==='ask'){const q=Math.sin(f.t*1.7)*.012;if(f.o.sew)s=stitch(1.75+q*4);else if(f.P.cast)s=carve(1+q*4);else{s=sample('hammer',Math.max(0,q));tool=ham}f.p=1.75}
      else{const u=f.st==='show'?1:soft(.1,.75,f.t);s=reachOut(1,lerp(y+.06,.72,u));s.lean=lerp(.24,-.03,u);s.head=lerp(.25,-.02,u)}
      ham.visible=tool===ham&&w>.3;last=s;return[s,w,tool,give]},
    // after the body is posed: the piece, what flies, the ring and the light
    after(dt,r){k=lerp(k,F&&(F.st!=='go'||F.way&&F.next!=='lay')?1:0,1-Math.exp(-dt*2.8));if(k<.002)k=zoom=0;
      for(let i=sparks.length;i--;){const s=sparks[i];s.t-=dt;s.v.y-=(s.g==null?6:s.g)*dt;s.q.position.addScaledVector(s.v,dt);s.q.scale.setScalar(Math.max(.001,s.s*Math.min(1,s.t*4)));if(s.t<=0){scene.remove(s.q);sparks.splice(i,1)}}
      for(let i=puffs.length;i--;){const p=puffs[i];p.t+=dt;const u=p.t/p.l;p.q.position.addScaledVector(p.v,dt);p.q.scale.setScalar(p.s*(1+u*2.2));p.q.material.opacity=.6*Math.min(1,u*8)*(1-u);if(u>=1){scene.remove(p.q);p.q.material.dispose();puffs.splice(i,1)}}
      if(!F)return;const f=F,P=f.P;const fine=f.way&&(f.o.sew&&f.st!=='lift'&&f.st!=='show'&&f.st!=='go'||f.st==='tap'||f.st==='bend'||f.st==='set');zoom=lerp(zoom,f.o.s<6&&f.way?fine||f.st==='work'||f.st==='pour'?1.3:0:fine?1:0,1-Math.exp(-dt*3));   // close up for the finer work
      tmp.set(lerp(me.x,f.at.x,.5),me.g.position.y+(f.way&&f.way.fire&&(f.st==='heat'||f.st==='lay')?.62:.98),lerp(me.z,f.at.z,.5));focus.lerp(tmp,first||!f.way?1:1-Math.exp(-dt*5));first=false;
      const tong=f.way&&(f.st==='heat'||f.st==='cool'||f.st==='go'&&f.next!=='lay');if(tong)carried(r,dt);else if(f.way&&(f.st==='work'||f.st==='tap'||f.st==='bend'||f.st==='set'||f.st==='pour')){P.g.position.lerp(f.at,1-Math.exp(-dt*14));P.g.quaternion.slerp(TURN.setFromEuler(AXIS.set(0,f.b.yaw+(f.o.s===7||f.o.s===8?f.hit*Math.PI*2/3:f.o.s===2||f.o.s===1?1.15:0),0,'YXZ')),1-Math.exp(-dt*(f.hit?7:14)))}else if(f.way&&f.way.fire&&!f.wet&&(f.st==='lay'||f.st==='go')){P.g.position.copy(f.at);P.g.rotation.set(0,f.b.yaw+Math.PI/2,P.cast?0:-.35,'YXZ')}
      if(f.st==='bend'){const h=r.fist('Left').add(r.fist('Right')).multiplyScalar(.5),e=V(Math.sin(f.b.yaw)*.1,.03+.07*clamp(f.h/.95,0,1),Math.cos(f.b.yaw)*.1).add(f.at);tongs.visible=w>.3;tongs.position.copy(h);tongs.lookAt(e);tongs.scale.set(1,1,Math.max(.1,h.distanceTo(e)))}
      else if(f.st==='set'){const h=r.fist('Left').add(r.fist('Right')).multiplyScalar(.5),e=P.gem.getWorldPosition(V());tongs.visible=w>.3;tongs.position.copy(h);tongs.lookAt(e);tongs.scale.set(.6,.6,Math.max(.1,h.distanceTo(e)))}
      else if(!tong)tongs.visible=false;
      // casting: the cup is in the tongs until its metal has run into the mould, and the first cut of the chisel breaks the mould off
      if(P.cast){const C=P.cast,q=f.st,cup=q==='lay'||q==='heat'||q==='go'||q==='pour',u=q==='pour'?clamp(f.h/.95,0,1):0,run=q==='pour'&&f.fan>.3&&u<1&&A.useHeld(),m=P.morph||P.g;C.cup.visible=cup;C.mould.visible=q==='pour'||q==='work'&&!f.hit;C.melt.color.set('#5a3a34').lerp(HOT,q==='lay'?0:q==='heat'?clamp(f.h,0,1):1).lerp(PALE,P.over*.6);
        const tilt=.15+(f.fan||0)*1.05*(q==='pour'?1:0),wide=q==='pour'?1:0;C.cup.position.set(wide*-.07,wide*.2,0);C.cup.rotation.z=-wide*tilt;C.pool.visible=u<.97;C.pool.position.y=lerp(.066,.03,u);C.pool.scale.setScalar(1-u*.3);
        C.flow.visible=run;if(run){const e=C.cup.localToWorld(V(.058,.078,0));P.g.worldToLocal(e);C.flow.position.copy(e);C.flow.scale.set(1+Math.random()*.4,Math.max(.01,e.y-.015),1+Math.random()*.4)}
        if(P.morph){P.morph.visible=!cup||q==='pour'&&u>.03;const k=q==='pour'?.25+.75*ease(u):1;P.morph.scale.set(k,1,k)}else for(const p of P.parts)p.q.visible=p.q.visible&&(!cup||q==='pour'&&u>.5)
        if(q==='pour'){P.heat=.6;const h=r.fist('Left').add(r.fist('Right')).multiplyScalar(.5),e=C.cup.localToWorld(V(-.05,.06,0));tongs.visible=w>.3;tongs.position.copy(h);tongs.lookAt(e);tongs.scale.set(.8,.8,Math.max(.1,h.distanceTo(e)))}}
      graver.visible=!!P.cast&&w>.3&&(f.st==='work'||f.st==='ask');if(graver.visible){const h=r.fist('Right'),q=clamp((f.p||1)-1,0,1),to=P.g.localToWorld(V((f.hit%3-1)*.02,.035+.05*(1-q),gemAt(P,f.o.s).z)),d=to.clone().sub(h),l=d.length();d.normalize();graver.scale.setScalar(1.6);graver.position.copy(h).addScaledVector(d,clamp(l,.2,.3));graver.lookAt(graver.position.clone().add(d))}
      // the gem comes down onto its place, and stays until the model's own one shows
      if(P.gem){const u=f.st==='set'?clamp(f.h/.95,0,1):1,on=f.st==='set'||f.way&&f.st==='tap'&&!f.o.sew;P.gem.visible=on;if(on){P.gem.position.copy(gemAt(P,f.o.s));P.gem.position.y+=.13*(1-ease(u));P.gem.rotation.y=(1-u)*2.5;P.gem.scale.setScalar(f.st==='tap'?Math.max(.001,1-soft(.25,.75,f.tap)):1)}}
      trim(P,dt);if(f.way&&f.way.fire){const e=f.way.fire.at,on=(f.st==='lay'||f.st==='heat')?1:0;f.gl=lerp(f.gl||0,on*(.35+.5*(f.fan||0)),Math.min(1,dt*5));blaze.visible=f.gl>.02;blaze.position.copy(e).add(V(0,.05,0));blaze.scale.setScalar(.9+(f.fan||0)*.6+Math.random()*.08);blaze.material.opacity=f.gl}
      for(let i=drops.length;i--;){const d=drops[i];d.t+=dt;const u=d.t/.5;if(u<0)continue;if(!d.q.visible&&me.hands)d.a.copy(me.hands()).y+=.05;d.q.visible=true;d.q.position.lerpVectors(d.a,d.b,Math.min(1,u));d.q.position.y+=Math.sin(Math.min(1,u)*Math.PI)*.45;d.q.rotation.x+=dt*7;d.q.rotation.z+=dt*5;if(u>=1){if(A.sound)A.sound('lay',0,F.laid=(F.laid||0)+1);spark(d.b,5,.9,glowOf(d.c));scene.remove(d.q);drops.splice(i,1);if(f.st==='lay'&&!P.g.visible){P.g.visible=true;P.show=P.want=0}P.bump=.5;if(!f.o.sew)P.heat=f.way?0:Math.min(1,P.heat+.3)}}
      if(f.way){P.over=f.st==='heat'?P.over:Math.max(0,P.over-dt);if(f.st==='heat'||f.st==='lay');else if(f.o.sew)P.heat=0;else if(f.wet||f.st==='set'||f.st==='tap'||f.st==='lift'||f.st==='show')P.heat=Math.max(0,P.heat-dt*2.4);else if(P.cast&&f.st==='work')P.heat=Math.max(0,P.heat-dt*.35);else if(f.st==='work'||f.st==='bend')P.heat=Math.max(.5,P.heat-dt*.15)}else if(f.st==='work')P.heat=f.o.sew?0:Math.max(.55,P.heat-dt*.22);else if(f.st==='ask')P.heat=f.o.sew?0:lerp(P.heat,.42+Math.sin(f.t*2.2)*.07,Math.min(1,dt*2));else if(f.st!=='lay')P.heat=Math.max(0,P.heat-dt*1.4);
      shape(P,dt);let gc='#ff8a2e',gs=P.heat*.95,go=P.heat*.7;
      if(f.st==='lift'||f.st==='show'){const a=r.fist('Left'),b=r.fist('Right'),u=f.st==='show'?1:soft(.1,.75,f.t),mid=a.add(b).multiplyScalar(.5);mid.y+=.12*u;const far=f.o.s===8?.14:f.o.s===6?.28:0;if(far)mid.add(V(-Math.sin(f.b.yaw),0,-Math.cos(f.b.yaw)).multiplyScalar(far*u));if(f.o.s===6)mid.y-=.14*u;   // a weapon turns in front of the hands, clear of the face
        P.g.position.lerpVectors(f.at,mid,u);P.g.scale.multiplyScalar((1+(f.o.s<6?.7:.3)*u)*(1+(CALM?0:.16)*Math.max(0,1-Math.abs(f.t-BURST-.08)/.16)));
        lit(f,P,dt);
        // it tips up toward the camera, so its shape is easy to see
        const tip=u*(f.o.s===7||f.o.s===11||f.o.s===2?.25:f.o.s===1?.5:f.o.s<6?1.2:f.o.s===8?1.3:.95);P.g.rotation.set(tip,f.b.yaw+u*(f.o.s===6||f.o.s>8?.75:f.o.s<6?1.6:1.25)+(CALM?0:Math.PI*2*soft(BURST,BURST+1.1,f.st==='show'?9:f.t)),0,'YXZ');gc=RAR[f.r];const fl=f.st==='show'?.4:f.t<BURST?.8*soft(0,BURST,f.t):.4+.6*Math.exp(-(f.t-BURST)*3);gs=.7+fl*1.1;go=(f.r?.75:.45)*fl;
        if(f.st==='lift'&&f.t>LIFT){f.st='show';f.t=0;B.lifted()}}
      else if(f.o.sew&&(f.st==='work'||f.st==='ask'||f.st==='tap')){// the needle in the right hand and the thread back to the cloth
        const h=r.fist('Right'),to=f.at.clone().add(V(0,.05,0)),d=h.clone().sub(to),l=d.length();thread.visible=needle.visible=true;thread.position.copy(to);thread.scale.set(1,Math.max(.01,l-.03),1);thread.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());needle.position.copy(h).add(V(0,-.05,0))}
      // the shears in the right hand, their tips on the line, and the cloth rubbing over the metal
      shears.visible=f.st==='cut'&&w>.3;if(shears.visible){const u=clamp(f.h/.95,0,1),h=r.fist('Right'),to=P.g.localToWorld(V(.151,.035,.07-.24*u)),o=.2+Math.sin(f.t*20)*.17*(f.fan||0);shears.position.copy(h).add(V(0,-.02,0));shears.lookAt(to);const l=Math.max(.2,shears.position.distanceTo(to));shears.scale.set(1.6,1.6,l/.215);shears.children[0].rotation.y=o;shears.children[1].rotation.y=-o}
      const rub=f.st==='tap'&&!f.o.sew&&w>.3?f.o.s===6?stone:cloth:null;cloth.visible=stone.visible=false;if(rub){rub.visible=true;rub.position.copy(r.fist('Right')).add(V(0,-.045,0));rub.rotation.y=f.b.yaw}
      if(f.st!=='work'&&f.st!=='ask'&&f.st!=='tap')needle.visible=thread.visible=false;
      halo.visible=go>.02&&P.g.visible;halo.position.copy(P.g.position).add(V(0,.06,0));halo.material.color.set(gc);halo.material.opacity=go;halo.scale.setScalar(gs);if(f.st==='lift'||f.st==='show')behind(halo);
      if(!A.dragging()&&f.st!=='go'){const c=A.camYaw;A.camYaw=c+wrap(f.b.yaw+(f.st==='lift'||f.st==='show'?-.0+1.9:f.way&&f.way.fire&&(f.st==='heat'||f.st==='lay')?.5:f.b.fire?.75:1.12+.16*zoom)-c)*Math.min(1,dt*2.6)}
      if(f.st==='work'&&f.hit<f.need){const b=beat(),q=clamp(-b.t/LEAD,0,1),[x,y]=onScreen(f.at.clone().add(f.way&&f.o.sew?V(Math.cos(f.b.yaw)*.42,.55,-Math.sin(f.b.yaw)*.42):V(0,.62,0))),on=b.t>=-LEAD&&b.n<f.need;if(!on)ring.className='';else if(f.shut!==b.n)ring.className='on';ring.style.transform=`translate(${x}px,${y}px)`;ring.lastChild.style.transform=`scale(${(1+q*1.3).toFixed(3)})`}
      else if(f.st==='heat'||f.st==='cool'){const cool=f.st==='cool',t=f.t-DIP,[x,y]=onScreen(cool?V(f.at.x,f.b.tub.y+.75,f.at.z):f.at.clone().add(V(0,.5,0))),q=cool?clamp(-t/LEAD,0,1):clamp(1-f.h/.95,-.2,1);
        if(cool){if(t<-LEAD||t>.25)ring.className='';else if(f.shut!==9)ring.className='on'}else ring.className='on'+(f.h>=HOTOK[0]&&f.h<=HOTOK[1]?' yes':f.h>HOTOK[1]?' no':'');
        ring.style.transform=`translate(${x}px,${y}px)`;ring.lastChild.style.transform=`scale(${(1+q*1.3).toFixed(3)})`}
      else if(HELD[f.st]||f.st==='tap'){const c=!!HELD[f.st],fx=Math.cos(f.b.yaw),fz=-Math.sin(f.b.yaw),[x,y]=onScreen(f.at.clone().add(V(fx*.42,.55,fz*.42))),q=c?clamp(1-f.h/.95,-.2,1):1-Math.min(1,f.tap);if(c)ring.className='on'+(f.h>=HOTOK[0]&&f.h<=HOTOK[1]?' yes':f.h>HOTOK[1]?' no':'');else if(!f.over)ring.className='on';ring.style.transform=`translate(${x}px,${y}px)`;ring.lastChild.style.transform=`scale(${(1+q*1.3).toFixed(3)})`}
      else ring.className=''}};
}
