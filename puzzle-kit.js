/* What the small puzzle games share (Locker Roll, Gumball Pop and the ones after them): the picture, the student, sound, the screen on top,
   pausing, powers, the end of a game and the talk with the arcade page. A game brings its own rules, its own models and its own drawing.
   makeKit(o): o.newGame() gives G {phase:'play'|'pick'|'over', score, events, step()}; o.draw(G,dt,t) places everything; o.happened(e) turns events into effects. */
import * as THREE from './three.module.min.js';
import {mergeGeometries} from './three-bgu.js';
import {makeStudent} from './student3d.js?v=202612260112';
import {early,programs,breath,fetchLooks,lighter,nextStep} from './arcade-fast.js?v=202612260112';
import * as P from './rumble-pose.js?v=202612260112';
export {THREE,P,mergeGeometries};

export const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t,ease=t=>{t=clamp(t);return t*t*(3-2*t)},TAU=Math.PI*2;
export const J=n=>(Math.random()-.5)*n,any=a=>a[Math.floor(Math.random()*a.length)],$=id=>document.getElementById(id),CALM=matchMedia('(prefers-reduced-motion:reduce)').matches;
export const seeded=s=>()=>((s=(s*16807)%2147483647)/2147483647);
export const FONT='Anton,Impact,"Arial Narrow",system-ui,sans-serif',PAPER=['#ff5a4d','#ffc62e','#37c9a4','#2f8bff','#8d4be0','#ffffff'];
const LOOK={skin:'#a87047',hair:'C',hairc:'#4a2f1d',eyes:'B',eyec:'#3f7a4a',brows:'B',nose:'B',mouth:'F',hat:null,eyewear:null,extra:null,top:{m:'hoodie',c:{main:'#ff7a2f',trim:'#ffffff'}},bottom:{m:'joggers',c:{main:'#2a2d38'}},shoes:{m:'sneakers',c:{main:'#ffd60a',sole:'#ffffff',lace:'#22242c'}}};

/* ---------- shapes and pictures: colored parts joined into one mesh ---------- */
const col=new THREE.Color(),M4=new THREE.Matrix4(),QT=new THREE.Quaternion(),EU=new THREE.Euler(),pv=V(),sv=V();
export function part(g,color,at=[0,0,0],turn=[0,0,0],size=[1,1,1]){g=g.index?g.toNonIndexed():g.clone();const n=g.attributes.position.count,c=new Float32Array(n*3);col.set(color);for(let i=0;i<n;i++)col.toArray(c,i*3);g.setAttribute('color',new THREE.BufferAttribute(c,3));
  g.applyMatrix4(new THREE.Matrix4().compose(V(...at),new THREE.Quaternion().setFromEuler(new THREE.Euler(...turn)),V(...size)));for(const k in g.attributes)if(!['position','normal','color'].includes(k))g.deleteAttribute(k);return g}
export const join=ps=>mergeGeometries(ps.flat(9)),ball=new THREE.SphereGeometry(1,20,14),cube=new THREE.BoxGeometry(1,1,1),rod=(a,b,h,n=20)=>new THREE.CylinderGeometry(a,b,h,n);
// a box with round corners and soft edges, w wide, h high, d deep, facing +z
export function slab(w,h,d,r=.06,b=.02){const s=new THREE.Shape(),x=w/2-b,y=h/2-b;r=Math.min(r,x,y);s.moveTo(-x+r,-y);s.lineTo(x-r,-y);s.quadraticCurveTo(x,-y,x,-y+r);s.lineTo(x,y-r);s.quadraticCurveTo(x,y,x-r,y);s.lineTo(-x+r,y);s.quadraticCurveTo(-x,y,-x,y-r);s.lineTo(-x,-y+r);s.quadraticCurveTo(-x,-y,-x+r,-y);const g=new THREE.ExtrudeGeometry(s,{depth:d-b*2,bevelThickness:b,bevelSize:b,bevelSegments:2,curveSegments:4});g.translate(0,0,-d/2+b);return g}
export const flatSlab=(w,h,d,r,b)=>slab(w,d,h,r,b).rotateX(-Math.PI/2);          // the same lying down: w wide, h high, d deep
export const canvas=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f&&f(c.getContext('2d'),w,h);return c};
export const texture=(c,rep)=>{const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;if(rep){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(...rep)}return t};
export const solid=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.6});
export const star=(r,q=.45,n=5)=>[...Array(n*2)].map((_,i)=>{const a=Math.PI/2+i*Math.PI/n,d=i%2?r*q:r;return[Math.cos(a)*d,Math.sin(a)*d]});
export const starGeo=(r,d=.1)=>new THREE.ExtrudeGeometry(new THREE.Shape(star(r,.5).map(([a,b])=>new THREE.Vector2(a,b))),{depth:d,bevelThickness:r*.14,bevelSize:r*.14,bevelSegments:3}).translate(0,0,-d/2);
// one white sign for each of ten colors, about .4 wide and flat, so that students who see colors differently can play too
export const signs=(d=.03)=>{const g=s=>new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:false,curveSegments:12}).deleteAttribute('uv'),l=q=>new THREE.Shape(q.map(([a,b])=>new THREE.Vector2(a,b))),ring=new THREE.Shape().absarc(0,0,.21,0,TAU),bars=mergeGeometries([-1,0,1].map(i=>g(l([[-.2,i*.14-.045],[.2,i*.14-.045],[.2,i*.14+.045],[-.2,i*.14+.045]])))),moon=new THREE.Shape();ring.holes.push(new THREE.Path().absarc(0,0,.11,0,TAU,true));moon.absarc(0,0,.21,.7,TAU-.7,false);moon.quadraticCurveTo(-.06,0,Math.cos(.7)*.21,Math.sin(.7)*.21);
  return[g(l(star(.23,.5))),g(ring),g(l([[-.21,-.18],[.21,-.18],[0,.22]])),g(l([[-.17,-.17],[.17,-.17],[.17,.17],[-.17,.17]])),g(l([[0,.25],[.18,0],[0,-.25],[-.18,0]])),g(l([[0,-.23],[.21,.03],[.2,.15],[.1,.2],[0,.11],[-.1,.2],[-.2,.15],[-.21,.03]])),g(new THREE.Shape().absarc(0,0,.12,0,TAU)),g(l([[-.07,-.22],[.07,-.22],[.07,-.07],[.22,-.07],[.22,.07],[.07,.07],[.07,.22],[-.07,.22],[-.07,.07],[-.22,.07],[-.22,-.07],[-.07,-.07]])),g(moon),bars]};
/* Pictures for walls and floors. x,w,h: the canvas; C: colors */
export const paintLockers=C=>(x,w,h)=>{const n=16,q=w/n;x.fillStyle=C.gap||'#1f4f77';x.fillRect(0,0,w,h);for(let i=0;i<n;i++){const X=i*q;x.fillStyle=C.a[i%C.a.length];x.fillRect(X+3,0,q-6,h);x.fillStyle='rgba(255,255,255,.17)';x.fillRect(X+3,0,q*.06,h);x.fillStyle='rgba(10,20,50,.17)';x.fillRect(X+q*.91,0,q*.07,h);for(let k=0;k<5;k++){x.fillStyle='rgba(10,20,50,.3)';x.fillRect(X+q*.27,h*(.06+k*.021),q*.46,h*.008)}x.fillStyle='#eaf3f8';x.fillRect(X+q*.78,h*.5,q*.07,h*.07);x.fillStyle='#fff';x.fillRect(X+q*.33,h*.21,q*.34,h*.035);x.fillStyle='#2b4a74';x.font=h*.028+'px '+FONT;x.textAlign='center';x.fillText(''+(101+i),X+q/2,h*.238)}};
export const paintWood=(a,b='rgba(120,70,25,.13)',c='rgba(255,230,180,.16)')=>(x,w,h)=>{const r=seeded(7);x.fillStyle=a;x.fillRect(0,0,w,h);for(let i=0;i<70;i++){x.strokeStyle=i%2?b:c;x.lineWidth=1+r()*3;const y=r()*h;x.beginPath();x.moveTo(0,y);x.bezierCurveTo(w*.3,y+r()*24-12,w*.6,y+r()*24-12,w,y);x.stroke()}};

/* ---------- sound ---------- */
let AC=null,out=null,tune=null,muted=false;try{muted=localStorage.puzzleMute==='1'}catch(e){}
function audio(){if(AC)return;try{AC=new AudioContext();out=AC.createGain();out.gain.value=muted?0:.5;out.connect(AC.destination);tune=AC.createGain();tune.gain.value=.36;tune.connect(out);const n=AC.createBuffer(1,AC.sampleRate,AC.sampleRate),d=n.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;AC.noise=n}catch(e){AC=null}}
export function tone(f,to,len,vol=.2,type='sine',at=0,into=out){if(!AC)return;const t=AC.currentTime+at,o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,to),t+len);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+len);o.connect(g).connect(into||out);o.start(t);o.stop(t+len+.02)}
export function hiss(f,to,len,vol=.2,q=1,at=0,into=out){if(!AC)return;const t=AC.currentTime+at,s=AC.createBufferSource(),b=AC.createBiquadFilter(),g=AC.createGain();s.buffer=AC.noise;b.type='bandpass';b.Q.value=q;b.frequency.setValueAtTime(f,t);b.frequency.exponentialRampToValueAtTime(to,t+len);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+len);s.connect(b).connect(g).connect(into||out);s.start(t,Math.random()*.6);s.stop(t+len+.02)}
export const notes=(l,d,len,v=.13,type='triangle')=>l.forEach((f,i)=>tone(f,f*1.005,len,v,type,i*d));
export const step5=n=>262*2**([0,2,4,7,9][((n%5)+5)%5]/12+Math.floor(n/5));          // the n-th note of a scale where every note fits
const COMMON={pick:()=>notes([523,659,784,1047],.06,.25),win:()=>notes([523,659,784,1047,1319],.07,.35),bad:()=>notes([210,165],.1,.13,.14,'square'),tick:()=>tone(1500,1450,.035,.09,'square'),click:()=>tone(640,820,.05,.09,'triangle'),over:()=>{hiss(300,1800,.3,.2,.7);[392,330,262,196].forEach((f,i)=>tone(f,f,.35,.17,'triangle',.2+i*.2))}};

export function makeKit(o){
  const HOST=(()=>{try{return parent!==window&&parent.__horde||null}catch(e){return null}})(),wants=(HOST&&HOST.look)||LOOK,QS=new URLSearchParams(location.search);
  document.body.insertAdjacentHTML('afterbegin',`<div id="view"></div><div id="fade"></div>
<div id="top"><div id="main"></div><div id="points">0</div><div id="extra"></div><div id="pows"></div><div id="where"></div></div>
<div class="tools"><button id="mute"><svg viewBox="0 0 24 24"><path d="M3 9v6h4l5 5V4L7 9z"/><path class="w" d="M15 8a5 5 0 0 1 0 8M17.5 5a9 9 0 0 1 0 14" fill="none" stroke="currentColor" stroke-width="2"/><path class="x" d="m15 9 6 6m0-6-6 6" stroke="currentColor" stroke-width="2.4"/></svg></button><button id="pausebtn" aria-label="Pause"><svg viewBox="0 0 24 24"><path d="M6 4h4v16H6zM14 4h4v16h-4z"/></svg></button></div>
<div id="acts"></div><div id="pops"></div><div id="banner" aria-live="polite"></div><div id="hint" hidden></div>
<div class="over" id="pick" hidden><h2>Pick a power</h2><p id="next"></p><div id="cards"></div></div>
<div class="over" id="paused" hidden><h2>Paused</h2><button class="btn" id="resume">Keep going</button></div>
<div class="over" id="end" hidden><h2 id="endhead"></h2><h1 id="endscore"></h1><p id="endinfo"></p><button class="btn" id="again" hidden>Play again</button></div>
<div class="over" id="start"><h1>${o.title}</h1><div class="foot"><p>${o.text}</p><div class="how k">${o.how.map(s=>`<span>${s}</span>`).join('')}</div><div class="how t">${o.howTouch.map(s=>`<span>${s}</span>`).join('')}</div><button class="btn" id="go" disabled>Loading</button><div id="load"><div id="bar"></div></div></div></div>`);
  const touch=()=>document.body.classList.contains('touch');if(matchMedia('(pointer:coarse)').matches)document.body.classList.add('touch');

  /* ---------- the picture ---------- */
  const R=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});R.toneMapping=THREE.NeutralToneMapping;R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;$('view').appendChild(R.domElement);
  const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(o.fov||30,1.6,.5,400);scene.background=new THREE.Color(o.back||'#8ccfe0');
  const hemi=new THREE.HemisphereLight('#ffffff',o.under||'#b9a7a0',o.fill??1.9),sun=new THREE.DirectionalLight('#fff3dc',o.sunny??2.3);sun.castShadow=true;scene.add(hemi,sun,sun.target);
  const lamp=(from,to,size,far=40)=>{sun.position.set(...from);sun.target.position.set(...to);Object.assign(sun.shadow.camera,{left:-size,right:size,top:size,bottom:-size,near:1,far});sun.shadow.bias=-.0006;sun.shadow.normalBias=.03;sun.shadow.camera.updateProjectionMatrix()};lamp(...(o.lamp||[[-3,8,6],[0,0,0],6]));
  const mesh=(g,m=solid,into=scene,cast=true,get=true)=>{const q=new THREE.Mesh(g,m);q.castShadow=cast;q.receiveShadow=get;into.add(q);return q};
  // many of one shape: begin(), put(...) for each, end()
  const many=(g,m,n,cast=true)=>{const q=new THREE.InstancedMesh(g,m,n);q.castShadow=cast;q.receiveShadow=cast;q.frustumCulled=false;for(let i=0;i<n;i++)q.setColorAt(i,col.set('#fff'));let k=0;q.count=0;scene.add(q);
    q.begin=()=>{k=0};q.put=(x,y,z,rx=0,ry=0,rz=0,s=1,c,sy=s,sz=s)=>{if(k>=n)return;q.setMatrixAt(k,M4.compose(pv.set(x,y,z),QT.setFromEuler(EU.set(rx,ry,rz)),sv.set(s,sy,sz)));if(c)q.setColorAt(k,c.isColor?c:col.set(c));k++};q.end=()=>{q.count=k;q.visible=k>0;q.instanceMatrix.needsUpdate=true;q.instanceColor.needsUpdate=true};return q};
  /* Puts the camera so that all points fit in the free part of the screen (px: what the top, right, bottom and left keep free), looking along dir */
  const X=V(),Y=V(),Z=V();function fit(points,dir,free={}){const w=innerWidth,h=Math.max(1,innerHeight),{top=54,right=10,bottom=10,left=10}=free;Z.set(...dir).normalize();X.crossVectors(Z,Y.set(0,1,0)).normalize();Y.crossVectors(X,Z);
    const ty=Math.tan(camera.fov*Math.PI/360),tx=ty*w/h,l=-1+2*left/w,r=1-2*right/w,b=-1+2*bottom/h,t=1-2*top/h;let a0=1e9,a1=-1e9,b0=1e9,b1=-1e9;
    for(const q of points){pv.set(...q);const a=pv.dot(X),e=pv.dot(Y),c=pv.dot(Z);a0=Math.min(a0,a-l*tx*c);a1=Math.max(a1,a-r*tx*c);b0=Math.min(b0,e-b*ty*c);b1=Math.max(b1,e-t*ty*c)}
    const c=Math.min(-(a1-a0)/((r-l)*tx),-(b1-b0)/((t-b)*ty)),cx=(a0+l*tx*c+a1+r*tx*c)/2,cy=(b0+b*ty*c+b1+t*ty*c)/2;camera.position.set(0,0,0).addScaledVector(X,cx).addScaledVector(Y,cy).addScaledVector(Z,c);camera.up.set(0,1,0);camera.lookAt(pv.copy(camera.position).add(Z));if(shake>0&&!CALM)camera.position.addScaledVector(X,J(shake*.3)).addScaledVector(Y,J(shake*.3));camera.updateMatrixWorld()}

  /* ---------- the student: stands, looks on, cheers and is sorry ---------- */
  let asked=false;   // the graphics card starts with the scene while the first student is on the way
  async function student(size=1,look=wants){fetchLooks([look]);if(!asked){asked=true;early(R,scene,camera)}const st=await makeStudent();await st.set(look,breath);st.root.scale.setScalar(size);scene.add(st.root);const A=P.newPose(),B=P.newPose();let glad=0,sorry=0;
    return{st,root:st.root,P:A,glad:0,sorry:0,cheer(s=1.4){this.glad=Math.max(this.glad,s);this.sorry=0},sad(s=1.4){this.sorry=s;this.glad=0},
      // extra(P): a pose of the game's own, mixed in before the cheer
      act(dt,t,extra,head=[0,0]){this.glad=Math.max(0,this.glad-dt);this.sorry=Math.max(0,this.sorry-dt);glad=mix(glad,this.glad>0?1:0,1-Math.exp(-dt*9));sorry=mix(sorry,this.sorry>0?1:0,1-Math.exp(-dt*7));
        const s=Math.sin(t*1.9),w=Math.sin(t*9),b=Math.abs(w);P.build(A,{hip:[Math.sin(t*.7)*.008,-.008+s*.003,0],hips:[0,head[1]*.15,0],chest:[2+s,head[1]*.4,0],head:[head[0]-s*.6,head[1],0],armL:{u:[.32,-.93,.04+s*.02],f:[.2,-.94,.24]},armR:{u:[-.32,-.93,.04+s*.02],f:[-.2,-.94,.24]},legL:{at:[.1,.068,-.01],out:10},legR:{at:[-.1,.068,-.03],out:10}});
        if(extra)extra(A,B);
        if(glad>.01)P.blend(A,P.build(B,{hip:[0,-.05+b*.07,0],hips:[0,w*4,0],chest:[-5,w*5,w*2],head:[-7,0,-w*3],armL:{u:[.86,.3,.3],f:[.5+w*.12,.85,.3]},armR:{u:[-.86,.3,.3],f:[-.5+w*.12,.85,.3]},legL:{at:[.11,.068,-.02],out:12},legR:{at:[-.11,.068,-.02],out:12}}),ease(glad));
        if(sorry>.01)P.blend(A,P.sad(B,t),ease(sorry));P.put(A,st.bones)}}}

  /* ---------- soft flashes and confetti ---------- */
  const glowT=texture(canvas(128,128,(x,w)=>{const g=x.createRadialGradient(64,64,4,64,64,64);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.45,'rgba(255,255,255,.55)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,w,w)}));
  const flashes=Array.from({length:12},()=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map:glowT,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));s.visible=false;s.renderOrder=5;scene.add(s);return{s,l:0}});
  const flash=(x,y,z,c,size,l=.35)=>{const f=flashes.reduce((a,b)=>a.l<b.l?a:b);f.l=f.t=l;f.size=size;f.s.position.set(x,y,z);f.s.material.color.set(c)};
  const bitM=many(new THREE.BoxGeometry(1,.6,.14),new THREE.MeshLambertMaterial(),200,false),bits=[];
  const burst=(x,y,z,n,c=PAPER,v=2,s=.08)=>{for(let i=0;i<n&&bits.length<200;i++)bits.push({x,y,z,vx:J(v*2),vy:(.3+Math.random())*v*1.3,vz:J(v*2),c:new THREE.Color(Array.isArray(c)?any(c):c),s:s*(.6+Math.random()*.7),l:.8+Math.random()*.5,r:Math.random()*6})};
  function fly(dt){for(const f of flashes){f.l-=dt;f.s.visible=f.l>0;if(f.l>0){const k=1-f.l/f.t;f.s.scale.setScalar(f.size*(.7+k*.8));f.s.material.opacity=(1-k)*(1-k)*.8}}
    bitM.begin();for(let i=bits.length;i--;){const b=bits[i];b.l-=dt;if(b.l<=0){bits.splice(i,1);continue}b.vy-=7*dt;b.vx*=1-dt;b.vz*=1-dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=b.vz*dt;b.r+=dt*8;bitM.put(b.x,b.y,b.z,b.r,b.r*1.3,b.r*.4,b.s*Math.min(1,b.l*4),b.c)}bitM.end()}

  /* ---------- the screen on top ---------- */
  const shown={},set=(k,v,f)=>{if(shown[k]!==v){shown[k]=v;f(v)}},text=(id,v)=>set('t'+id,v,()=>$(id).textContent=v);let best=0,bannerT=0,pops=[],shake=0;
  const onScreen=(x,y,z=0)=>{pv.set(x,y,z).project(camera);return[(pv.x+1)/2*innerWidth,(1-pv.y)/2*innerHeight]};
  const say=(a,b='',l=1.5)=>{$('banner').innerHTML=`<b>${a}</b><span>${b}</span>`;$('banner').classList.add('on');bannerT=l};
  function pop(x,y,z,s,c='#fff',size=27){const e=document.createElement('div');e.className='pop';e.textContent=s;e.style.color=c;e.style.fontSize=size+'px';$('pops').appendChild(e);pops.push({e,x,y,z,l:1,w:e.offsetWidth/2+8});if(pops.length>12)pops.shift().e.remove()}
  // main: [picture, words, is it nearly over]
  function hud(dt){bannerT-=dt;if(bannerT<=0)$('banner').classList.remove('on');text('points',G.score.toLocaleString('en-US'));const h=o.hud(G);set('main',h.main.join(),()=>{$('main').innerHTML=(h.main[0]||'')+`<span>${h.main[1]}</span>`;$('main').classList.toggle('low',!!h.main[2])});text('where',h.where||'');text('extra',h.extra||'');
    set('pows',[...(G.powers||[])].join(),()=>$('pows').innerHTML=[...(G.powers||[])].map(k=>icon(o.powers[k].i)).join(''));const q=paused||G.phase!=='play'||bannerT>0?'':h.hint||'';set('hint',q,()=>{$('hint').hidden=!q;$('hint').innerHTML=q});
    for(let i=pops.length;i--;){const p=pops[i];p.l-=dt;if(p.l<=0){p.e.remove();pops.splice(i,1);continue}const[x,y]=onScreen(p.x,p.y,p.z);p.e.style.transform=`translate(${clamp(x,p.w,Math.max(p.w,innerWidth-p.w))}px,${Math.max(62,y-(1-p.l)*44)}px) translate(-50%,-50%)`;p.e.style.opacity=clamp(p.l*4)}}
  const icon=s=>`<svg viewBox="0 0 48 48" aria-hidden="true" fill="none" stroke-linecap="round" stroke-linejoin="round">${s}</svg>`;
  let pickAt=0;function offer(){$('cards').innerHTML='';$('next').textContent=o.next?o.next(G):'';G.offer.forEach(k=>{const b=document.createElement('button'),p=o.powers[k];b.className='card';b.innerHTML=icon(p.i)+'<b></b><span></span>';b.children[1].textContent=p.n;b.lastChild.textContent=p.d;b.onclick=()=>choose(k);$('cards').append(b)});$('pick').hidden=false;$('banner').classList.remove('on');bannerT=0;pickAt=performance.now();const mine=G;setTimeout(()=>{if(G===mine&&!$('pick').hidden)$('cards').firstChild.focus()},450)}
  function choose(k){if(G.phase!=='pick'||performance.now()-pickAt<350)return;$('pick').hidden=true;G.choose(k);sound('pick');focus()}
  const last={},SOUND={...COMMON,...o.sounds},sound=(k,gap=30,...a)=>{const n=performance.now();if(n-(last[k]||0)<gap)return;last[k]=n;SOUND[k](...a)};
  function mute(on){muted=on;if(out)out.gain.value=on?0:.5;try{localStorage.puzzleMute=on?'1':'0'}catch(e){}$('mute').setAttribute('aria-pressed',on);$('mute').setAttribute('aria-label',on?'Turn sound on':'Turn sound off')}
  // a light tune, written a little ahead of time. o.music: {bpm, root, chords}
  const MU={bpm:104,root:220,chords:[[0,4,7,11],[-3,0,4,9],[5,9,12,16],[-5,2,7,11]],swing:.2,...o.music};let beatAt=0,beat=0;const hz=n=>MU.root*2**(n/12);
  function music(){if(!AC||muted||paused||G.phase!=='play')return;if(beatAt<AC.currentTime)beatAt=AC.currentTime+.05;const len=60/(MU.bpm*(o.hurry?o.hurry(G):1))/2;
    while(beatAt<AC.currentTime+.12){const i=beat%16,bar=Math.floor(beat/16)%8,c=MU.chords[[0,1,2,3,0,2,1,3][bar]],d=beatAt-AC.currentTime+(i%2?len*MU.swing:0),r=Math.sin((beat%128)*78.233+MU.root)*43758.5453,u=r-Math.floor(r);if(i%8===0||i%8===5)tone(hz(c[0]-12),hz(c[0]-12),len*2,.2,'triangle',d,tune);if(i%4===2)for(const n of c.slice(1))tone(hz(n),hz(n),len*.7,.045,'triangle',d,tune);if(i%2===0)hiss(7000,6000,.03,.04,1,d,tune);if(i%8===4)hiss(1500,800,.07,.08,.8,d,tune);
      if(u>.4){const n=c[Math.floor(u*89)%4]+12;tone(hz(n),hz(n),len*1.3,.07,'sine',d,tune)}beat++;beatAt+=len}}

  /* ---------- starting, pausing and ending ---------- */
  let G=null,title=true,paused=false,held=0;const keys=new Set(),live=()=>G&&!title&&!paused&&G.phase==='play';
  const note=(k,v)=>{try{if(v===undefined)return localStorage[o.id+k];localStorage[o.id+k]=v}catch(e){}};
  function finish(){sound('over');shake=.4;const info=o.info(G),score=G.score,better=score>best,mine=G;if(!HOST&&better)note('Best',score);if(HOST&&HOST.end)try{HOST.end(score)}catch(e){}   // saved now, so leaving early loses nothing
    setTimeout(()=>{if(G!==mine)return;$('end').hidden=false;$('endhead').textContent=o.ended?o.ended(G):'Time is up';$('endscore').textContent=score.toLocaleString('en-US')+' points';$('endinfo').textContent=better&&best?'New best! '+info:best?`${info}. Your best: ${best.toLocaleString('en-US')}`:info;$('again').hidden=!!HOST;if(!HOST)$('again').focus()},1500);
    if(HOST&&HOST.done)setTimeout(()=>{try{HOST.done(score,info)}catch(e){}},4600)}
  function begin(){title=false;audio();if(AC&&AC.state==='suspended')AC.resume();$('start').hidden=$('end').hidden=$('pick').hidden=$('paused').hidden=true;$('start').hidden=true;document.body.classList.add('live');bits.length=0;for(const p of pops)p.e.remove();pops=[];keys.clear();paused=false;shake=0;beat=0;best=HOST?HOST.best||0:+note('Best')||0;for(const k in shown)delete shown[k];G=o.newGame();left=0;if(o.begin)o.begin(G);focus();was=performance.now()}
  function pause(on){if(on&&!live())return;paused=on;keys.clear();if(o.letGo)o.letGo();$('paused').hidden=!on;if(!on)focus()}
  $('go').onclick=begin;$('again').onclick=begin;$('mute').onclick=()=>{mute(!muted);$('mute').blur()};$('pausebtn').onclick=()=>{pause(!paused);$('pausebtn').blur()};$('resume').onclick=()=>pause(false);
  // a button at the bottom of the screen
  const act=(id,label,svg,f)=>{const b=document.createElement('button');b.id=id;b.innerHTML=`<svg viewBox="0 0 24 24">${svg}</svg><span>${label}</span>`;b.onclick=()=>{b.blur();if(live())f()};$('acts').append(b);return b};

  /* ---------- controls: the game gets down, move, up (x and y in pixels) and key ---------- */
  const view=$('view');let finger=null;view.addEventListener('contextmenu',e=>e.preventDefault());
  view.addEventListener('pointerdown',e=>{e.preventDefault();focus();if(e.pointerType==='touch'&&!touch()){document.body.classList.add('touch');resize()}if(e.button>0||finger!==null||!live())return;finger=e.pointerId;if(o.down)o.down(e.clientX,e.clientY,e)});
  addEventListener('pointermove',e=>{if(!live())return;if(finger===e.pointerId||finger===null&&e.pointerType==='mouse'){if(o.move)o.move(e.clientX,e.clientY,finger!==null)}});
  const up=e=>{if(finger!==e.pointerId)return;finger=null;if(live()&&o.up&&e.type==='pointerup')o.up(e.clientX,e.clientY);else if(o.letGo)o.letGo()};addEventListener('pointerup',up);addEventListener('pointercancel',up);
  addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey)return;const c=e.code;if(!$('start').hidden){if((c==='Enter'||c==='Space')&&!$('go').disabled&&!e.repeat){e.preventDefault();$('go').click()}return}if(/^Arrow|Space/.test(c)&&$('end').hidden)e.preventDefault();
    if(!$('pick').hidden){const n='123'.indexOf(e.key);if(n>=0&&G.offer[n])choose(G.offer[n]);else if(/Arrow|Key[AD]/.test(c)){const l=[...$('cards').children],i=l.indexOf(document.activeElement);l[(i+(/Right|Down|KeyD/.test(c)?1:-1)+l.length)%l.length].focus()}else if(c==='Space'&&document.activeElement.className==='card'&&!e.repeat)document.activeElement.click();return}
    if(!e.repeat){if(c==='KeyM')return mute(!muted);if(c==='KeyP'||c==='Escape')return pause(!paused);if(paused){if(c==='Space'||c==='Enter')pause(false);return}}if(!live())return;keys.add(c);if(o.key)o.key(c,e.repeat)});
  addEventListener('keyup',e=>{keys.delete(e.code);if(o.keyUp&&live())o.keyUp(e.code)});addEventListener('blur',()=>{finger=null;pause(true)});document.addEventListener('visibilitychange',()=>{if(document.hidden)pause(true)});

  /* ---------- keeping up on slow computers: extra sharpness and shadows go first, but the picture never gets coarser than the screen's own size ---------- */
  const DPR=devicePixelRatio||1,TIER=[[Math.min(2,DPR),2048],[Math.min(1.5,DPR),1024],[Math.min(1.25,DPR),1024],[Math.min(1,DPR),512],[Math.min(1,DPR),0]];let tier=0,times=[],first=0,settled=false;
  function quality(l){tier=clamp(l,0,TIER.length-1);const[p,s]=TIER[tier],lit=sun.castShadow!==s>0;R.setPixelRatio(p);sun.castShadow=s>0;if(lit)noShade.back();if(s&&sun.shadow.mapSize.x!==s){sun.shadow.mapSize.set(s,s);sun.shadow.map&&sun.shadow.map.dispose();sun.shadow.map=null}resize();if(lit&&G)for(let i=0;i<2;i++)R.render(scene,camera)}   // without shadows everything needs other shaders, and the student is missing from the first picture made with them
  function resize(){R.setSize(innerWidth,innerHeight,false);camera.aspect=innerWidth/Math.max(1,innerHeight);camera.updateProjectionMatrix();if(o.resize)o.resize()}addEventListener('resize',resize);
  // the middle one of 80 frames counts, so a short hitch changes nothing. If less detail does not make it faster (a 30 Hz screen, a battery saver), the sharp picture comes back
  const noShade=lighter(R,scene,camera,sun);   // the picture without shadows needs programs of its own: made before they are switched off
  function pace(ms){if(settled||title||paused||ms>200)return;noShade.step();times.push(ms);if(times.length<80)return;const mid=times.sort((a,b)=>a-b)[40];times=[];if(mid<=23){first=0;return}first||=mid;if(tier<TIER.length-1){noShade.ask();const to=nextStep(TIER,tier);return to<TIER.length-1||noShade.done?quality(to):0}settled=true;if(mid>first*.85)quality(0)}

  /* ---------- running ---------- */
  let was=0,left=0,clock=0,hold=false,auto=null;
  function happened(e){if(e.k==='over')finish();else if(e.k==='pick')offer();o.happened(e)}
  function advance(dt){if(!paused){clock+=dt;shake=Math.max(0,shake-dt)}if(!title&&!paused){if(auto)auto(dt);left=Math.min(left+dt,.1);while(left>=1/60){if(G.phase!=='pick')G.step(1/60);left-=1/60}for(const e of G.events.splice(0))happened(e);music()}
    o.draw(G,paused?0:dt,clock);fly(paused?0:dt);R.render(scene,camera);if(!title)hud(dt)}
  function frame(n){requestAnimationFrame(frame);if(hold||!G)return;const ms=n-was;was=n;advance(clamp(ms/1000,0,.08));pace(ms)}
  // load(bar): makes everything; it returns what the start screen shows (a game in the middle, that nobody plays)
  async function start(load){try{mute(muted);const bar=v=>$('bar').style.width=v*100+'%';await document.fonts.load('40px Anton').catch(()=>{});bar(.1);G=await load(bar);bar(.95);quality(0);
      // everything is drawn once now, so nothing has to be prepared in the middle of a game
      for(const f of flashes)f.s.visible=true;o.draw(G,.016,0);await programs(R,scene,camera);R.render(scene,camera);bar(1);advance(.016);requestAnimationFrame(frame);$('go').disabled=false;$('go').textContent='Start';$('load').hidden=true;$('go').focus()}
    catch(e){console.error(e);$('load').hidden=true;$('go').textContent='Try again';$('go').disabled=false;$('go').onclick=()=>location.reload()}}
  const K={R,scene,camera,sun,lamp,mesh,many,fit,student,flash,burst,say,pop,sound,act,touch,keys,live,note,begin,start,onScreen,shake:v=>{shake=Math.max(shake,v)},get G(){return G},get title(){return title},get paused(){return paused},get best(){return best}};
  // for the tests in tools/puzzles: stop the clock and step it by hand
  if(QS.has('test'))window[o.win]=Object.create(K,Object.getOwnPropertyDescriptors({THREE,advance,quality,hold:v=>{hold=v},set auto(f){auto=f},get tier(){return tier}}));
  return K}
