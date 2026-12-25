/* The look, the sound and the controls of Lights Out. What happens in the rooms is decided in lights-rules.js; this draws it.
   One tile is 1, x goes right, y goes up, and the students walk at z 0. The room is a school with its front taken off: walls and floors reach from BACK to FRONT.
   A room is joined into a few big shapes when it opens. Everything is made in code. */
import * as THREE from './three.module.min.js';
import {mergeGeometries} from './three-bgu.js';
import {makeStudent} from './student3d.js?v=202612252256';
import {early,programs,breath,fetchLooks,lighter,nextStep} from './arcade-fast.js?v=202612252256';
import * as K from './rumble-pose.js?v=202612252256';
import {newGame,W,H,ME,CRATE,HEARTS} from './lights-rules.js?v=202612252256';

const QS=new URLSearchParams(location.search),HOST=(()=>{try{return parent!==window&&parent.__horde||null}catch(e){return null}})();
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t,ease=t=>{t=clamp(t);return t*t*(3-2*t)},PI=Math.PI,TAU=PI*2,wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
const $=id=>document.getElementById(id),CALM=matchMedia('(prefers-reduced-motion:reduce)').matches,J=n=>(Math.random()-.5)*n;
const noise=n=>{const s=Math.sin(n*127.1+311.7)*43758.5453;return s-Math.floor(s)};          // the same number for the same place, every time
const BACK=-1.25,FRONT=.85,GOLD='#ffc62e',BLUE='#45b8ff';
// a student with no saved look (the demo), and the friends who come along in rain boots
const LOOK={skin:'#a87047',hair:'C',hairc:'#4a2f1d',eyes:'B',eyec:'#3f7a4a',brows:'B',nose:'B',mouth:'F',hat:null,eyewear:null,extra:null,top:{m:'hoodie',c:{main:'#ff7a2f',trim:'#ffffff'}},bottom:{m:'joggers',c:{main:'#2a2d38'}},shoes:{m:'sneakers',c:{main:'#ffd60a',sole:'#ffffff',lace:'#22242c'}}};
const FRIEND={...LOOK,skin:'#e3b08a',hair:'H',hairc:'#7a3b1c',eyec:'#4a7fb8',brows:'C',top:{m:'puffer',c:{main:'#2f8be8',trim:'#ffffff'}},bottom:{m:'leggings',c:{main:'#27304f'}},shoes:{m:'rainboots',c:{main:'#45b8ff',sole:'#ffffff'}}};

/* ---------- the picture ---------- */
const R=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});R.toneMapping=THREE.NeutralToneMapping;R.toneMappingExposure=1.05;R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;$('view').appendChild(R.domElement);
const scene=new THREE.Scene();scene.background=new THREE.Color('#0b0f24');
const camera=new THREE.PerspectiveCamera(26,1.6,5,90);
const hemi=new THREE.HemisphereLight('#a9bcff','#39406e',1),sun=new THREE.DirectionalLight('#b9c9ff',1);sun.castShadow=true;sun.position.set(W/2-6,H/2+9,17);sun.target.position.set(W/2,H/2,0);Object.assign(sun.shadow.camera,{left:-17,right:17,top:12,bottom:-12,near:2,far:40});sun.shadow.bias=-.0006;sun.shadow.normalBias=.05;scene.add(hemi,sun,sun.target);
const lamps=[new THREE.PointLight('#ffc874',26,10.5,1.5),new THREE.PointLight('#a9dcff',15,9.5,1.5)];scene.add(...lamps);
const canvas=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);return c};
const texture=c=>{const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t};
await Promise.race([document.fonts.load('40px Anton').catch(()=>{}),new Promise(r=>setTimeout(r,2500))]);
const FONT='Anton,Impact,"Arial Narrow",system-ui,sans-serif';

/* ---------- shapes: colored parts joined into one mesh ---------- */
const col=new THREE.Color();
function part(g,color,at=[0,0,0],turn=[0,0,0],size=[1,1,1]){g=g.index?g.toNonIndexed():g.clone();const n=g.attributes.position.count,c=new Float32Array(n*3);col.set(color);for(let i=0;i<n;i++)col.toArray(c,i*3);g.setAttribute('color',new THREE.BufferAttribute(c,3));
  g.applyMatrix4(new THREE.Matrix4().compose(V(...at),new THREE.Quaternion().setFromEuler(new THREE.Euler(...turn)),V(...size)));for(const k in g.attributes)if(!['position','normal','color'].includes(k))g.deleteAttribute(k);return g}
const join=ps=>mergeGeometries(ps.flat(5)),ball=new THREE.SphereGeometry(1,16,12),cube=new THREE.BoxGeometry(1,1,1),rod=(a,b,h,n=12)=>new THREE.CylinderGeometry(a,b,h,n),ring=(r,t,n=28,a=TAU)=>new THREE.TorusGeometry(r,t,8,n,a);
const box=(c,x,y,z,w,h,d,ry=0,rz=0)=>part(cube,c,[x,y,z],[0,ry,rz],[w,h,d]);
function bar(c,a,b,r=.03,n=8){const A=V(...a),B=V(...b),d=B.clone().sub(A),L=Math.max(d.length(),1e-3),g=part(rod(r,r,L,n),c);g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0,1,0),d.lengthSq()?d.normalize():V(0,1,0)));g.translate(...A.add(B).multiplyScalar(.5).toArray());return g}
function slab(w,h,d,r=.08,b=.03){const s=new THREE.Shape(),x=w/2-b,y=h/2-b;r=Math.min(r,x,y);s.moveTo(-x+r,-y);s.lineTo(x-r,-y);s.quadraticCurveTo(x,-y,x,-y+r);s.lineTo(x,y-r);s.quadraticCurveTo(x,y,x-r,y);s.lineTo(-x+r,y);s.quadraticCurveTo(-x,y,-x,y-r);s.lineTo(-x,-y+r);s.quadraticCurveTo(-x,-y,-x+r,-y);const g=new THREE.ExtrudeGeometry(s,{depth:d-b*2,bevelThickness:b,bevelSize:b,bevelSegments:2,curveSegments:4});g.translate(0,0,-d/2+b);return g}
const move=(ps,x,y,z=0,s=1)=>ps.flat(5).map(g=>{if(s!==1)g.scale(s,s,s);return g.translate(x,y,z)});
const paint=(o={})=>new THREE.MeshStandardMaterial({vertexColors:true,roughness:.7,...o}),solid=paint(),shiny=paint({roughness:.35}),glow=new THREE.MeshBasicMaterial({vertexColors:true,toneMapped:false});
const mesh=(ps,m=solid,cast=true)=>{const o=new THREE.Mesh(Array.isArray(ps)?join(ps):ps,m);o.castShadow=cast;o.receiveShadow=true;return o};

/* ---------- how each part of the school looks ---------- */
const LOOKS={hall:{wall:'#8fa9d8',low:'#5674b4',front:'#46538c',floor:'#d9c69a',line:'#fff0c4',props:['locker','locker','board','window','locker','plant']},
  art:{wall:'#e8b9a4',low:'#c97f77',front:'#744a74',floor:'#e6d3b5',line:'#fff3d6',props:['easel','paints','window','pictures','easel','paints']},
  gym:{wall:'#e0b878',low:'#b8743c',front:'#7a4a3c',floor:'#e2a562',line:'#fff0c4',props:['bars','hoop','banner','balls','bars','window']},
  food:{wall:'#f0d79c',low:'#c9605a',front:'#48608c',floor:'#dfe3e8',line:'#fff6d8',props:['counter','menu','table','window','trays','table']},
  lab:{wall:'#9fd3cc',low:'#4f9a98',front:'#33667a',floor:'#cfdce0',line:'#f2ffff',props:['flasks','board','sink','window','flasks','plant']},
  library:{wall:'#c9a98a',low:'#8a5a3c',front:'#64404f',floor:'#b9824e',line:'#ffe6b8',props:['books','books','window','books','globe','books']},
  boiler:{wall:'#8d93a8',low:'#626980',front:'#444b6b',floor:'#a9afbd',line:'#e8ecf5',props:['pipes','tank','gauge','pipes','boxes','tank']},
  theater:{wall:'#a8627c',low:'#743a58',front:'#623868',floor:'#b98150',line:'#ffe3b0',props:['curtain','masks','costumes','curtain','window','masks']}};
const WHO={1:'#ff5a6a',2:'#5be08a',3:'#c98bff',4:'#ff9d3c',p:'#ff74cf',q:'#6ff0d8'};
// every plate and switch has its own sign as well as its own color
const sign=(k,r,z=.03)=>{const s=new THREE.Shape(),star=(n,a,b=a,t=PI/2)=>{for(let i=0;i<n;i++){const q=i/n*TAU+t,e=i%2?b:a;s[i?'lineTo':'moveTo'](Math.cos(q)*e*r,Math.sin(q)*e*r)}};({1:()=>star(3,1.15),2:()=>star(4,1.05,1.05,PI/4),3:()=>star(10,1.15,.5),4:()=>s.absarc(0,0,r*.88,0,TAU),p:()=>star(8,1.15,.42),q:()=>star(6,1)})[k]();return new THREE.ExtrudeGeometry(s,{depth:z,bevelEnabled:false,curveSegments:16})};

/* ---------- the walls ---------- */
class Mesher{constructor(){this.p=[];this.n=[];this.u=[];this.c=[];this.i=[]}
  quad(a,b,c,d,n,color,uv=[[0,0],[1,0],[1,1],[0,1]]){const o=this.p.length/3;[a,b,c,d].forEach((p,k)=>{this.p.push(...p);this.n.push(...n);this.u.push(...uv[k]);this.c.push(color.r,color.g,color.b)});this.i.push(o,o+1,o+2,o,o+2,o+3)}
  geo(){const g=new THREE.BufferGeometry();for(const[k,a,n]of[['position',this.p,3],['normal',this.n,3],['uv',this.u,2],['color',this.c,3]])g.setAttribute(k,new THREE.BufferAttribute(new Float32Array(a),n));g.setIndex(this.i);return g}}
const speck=(x,w,h,n,l,s=4)=>{for(let i=0;i<n;i++){x.fillStyle=l[i%l.length];x.fillRect(Math.random()*w,Math.random()*h,1+Math.random()*s,1+Math.random()*s)}};
const rep=t=>{t.wrapS=t.wrapT=THREE.RepeatWrapping;return t};
// bricks for the cut front, boards for the floors. Both nearly white, so the color of the room shows
const brickT=rep(texture(canvas(256,256,(x,w,h)=>{x.fillStyle='#b9b9b9';x.fillRect(0,0,w,h);for(let r=0;r<8;r++)for(let i=-1;i<5;i++){x.fillStyle=['#fff','#efefef','#f7f7f7','#e4e4e4'][(r*3+i*5+8)%4];x.fillRect(i*64+(r%2?32:0)+2,r*32+2,60,28)}speck(x,w,h,200,['rgba(0,0,0,.05)','rgba(255,255,255,.3)'],4)})));
const boardT=rep(texture(canvas(256,256,(x,w,h)=>{for(let i=0;i<4;i++){x.fillStyle=['#fff','#ececec','#f8f8f8','#e2e2e2'][i];x.fillRect(0,i*64,w,64);x.fillStyle='rgba(60,30,10,.3)';x.fillRect(0,i*64,w,2);x.fillRect((i*89)%w,i*64,2,64);x.strokeStyle='rgba(90,50,20,.1)';x.lineWidth=2;for(let k=0;k<4;k++){x.beginPath();x.moveTo(0,i*64+10+k*14);x.bezierCurveTo(90,i*64+6+k*14,170,i*64+16+k*14,256,i*64+10+k*14);x.stroke()}}})));
const frontM=new THREE.MeshStandardMaterial({map:brickT,vertexColors:true,roughness:.9}),floorM=new THREE.MeshStandardMaterial({map:boardT,vertexColors:true,roughness:.55}),wallC=canvas(1664,960,()=>{}),wallT=texture(wallC),wallM=new THREE.MeshStandardMaterial({map:wallT,roughness:.95});
const solidAt=(R_,x,y)=>x<0||x>=W||y<0||y>=H?1:R_.solid[y*W+x],poolAt=(R_,x,y)=>x<0||x>=W||y<0||y>=H?0:R_.pool[y*W+x];
const DEEP=.36,CUT=.62,CUTZ=-.8;   // how deep a pool is. The lower front edge of every floor is cut away (so high, back to there), or it would hide the heads of students jumping below it
function paintWall(Q,L){const x=wallC.getContext('2d'),u=64,w=wallC.width,h=wallC.height,low=new THREE.Color(L.low),st=c=>'#'+c.getHexString();x.fillStyle=L.wall;x.fillRect(0,0,w,h);
  for(let i=0;i<W*2;i++){x.fillStyle=i%2?'rgba(255,255,255,.055)':'rgba(0,0,0,.03)';x.fillRect(i*32,0,32,h)}
  for(let cy=1;cy<H;cy++)for(let cx=1;cx<W-1;cx++)if(!solidAt(Q,cx,cy)&&solidAt(Q,cx,cy-1)){const X=cx*u,Y=h-cy*u;x.fillStyle=st(low);x.fillRect(X,Y-70,u,70);x.fillStyle='rgba(255,255,255,.35)';x.fillRect(X,Y-76,u,6);x.fillStyle='rgba(0,0,0,.16)';x.fillRect(X,Y-70,u,3);x.fillStyle='rgba(0,0,0,.28)';x.fillRect(X,Y-9,u,9);x.fillStyle='rgba(0,0,0,.1)';x.fillRect(X+(cx%2?0:u-2),Y-66,2,56)}
  // soft shade under every floor and beside every wall, so the room looks deep
  for(let cy=1;cy<H;cy++)for(let cx=1;cx<W-1;cx++)if(!solidAt(Q,cx,cy)){const X=cx*u,Y=h-(cy+1)*u;if(solidAt(Q,cx,cy+1)){const g=x.createLinearGradient(0,Y,0,Y+52);g.addColorStop(0,'rgba(10,8,40,.5)');g.addColorStop(1,'rgba(10,8,40,0)');x.fillStyle=g;x.fillRect(X,Y,u,52)}for(const s of[-1,1])if(solidAt(Q,cx+s,cy)){const a=s<0?X:X+u,g=x.createLinearGradient(a,0,a-s*36,0);g.addColorStop(0,'rgba(10,8,40,.4)');g.addColorStop(1,'rgba(10,8,40,0)');x.fillStyle=g;x.fillRect(s<0?X:X+u-36,Y,36,u)}}
  speck(x,w,h,900,['rgba(0,0,0,.03)','rgba(255,255,255,.05)'],5);wallT.needsUpdate=true}
function walls(Q,L){const f=new Mesher(),t=new Mesher(),fc=new THREE.Color(L.front),dk=fc.clone().multiplyScalar(.75),tc=new THREE.Color(L.floor),B=BACK,F=FRONT,trim=[],s=.25;
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){if(!solidAt(Q,x,y))continue;const pool=poolAt(Q,x,y),T=y+1-(pool?DEEP:0),uv=[[x*s,y*s],[(x+1)*s,y*s],[(x+1)*s,(T)*s],[x*s,T*s]];
    const cut=y&&!solidAt(Q,x,y-1),Y=cut?y+CUT:y,side=(X,d,z0,z1,l0,l1,t,c)=>{const a=d<0?[z0,l0]:[z1,l1],b=d<0?[z1,l1]:[z0,l0];f.quad([X,a[1],a[0]],[X,b[1],b[0]],[X,t,b[0]],[X,t,a[0]],[d,0,0],c,[[a[0]*s,a[1]*s],[b[0]*s,b[1]*s],[b[0]*s,t*s],[a[0]*s,t*s]])};
    uv[0][1]=uv[1][1]=Y*s;f.quad([x,Y,F],[x+1,Y,F],[x+1,T,F],[x,T,F],[0,0,1],fc,uv);
    if(!solidAt(Q,x,y+1)&&y<H-1){t.quad([x,T,F],[x+1,T,F],[x+1,T,B],[x,T,B],[0,1,0],pool?dk:tc,[[x*s,0],[(x+1)*s,0],[(x+1)*s,.525],[x*s,.525]]);
      if(!pool){let n=0;if(x&&solidAt(Q,x-1,y)&&!solidAt(Q,x-1,y+1)&&!poolAt(Q,x-1,y))n=1;if(!n){let e=x+1;while(e<W&&solidAt(Q,e,y)&&!solidAt(Q,e,y+1)&&!poolAt(Q,e,y))e++;trim.push(box(L.line,(x+e)/2,T-.055,F+.012,e-x,.11,.05))}}}
    if(cut){const l=Math.hypot(CUT,F-CUTZ);f.quad([x,y,B],[x+1,y,B],[x+1,y,CUTZ],[x,y,CUTZ],[0,-1,0],dk,uv);f.quad([x,y,CUTZ],[x+1,y,CUTZ],[x+1,Y,F],[x,Y,F],[0,(CUTZ-F)/l,CUT/l],dk,uv)}
    for(const d of[-1,1]){const nx=x+d,X=d<0?x:x+1,open=!solidAt(Q,nx,y);if(open){if(cut){side(X,d,B,CUTZ,y,y,T,fc);side(X,d,CUTZ,F,y,Y,T,fc)}else side(X,d,B,F,y,y,T,fc);continue}
      if(!cut&&nx>=0&&nx<W&&y&&!solidAt(Q,nx,y-1))side(X,d,CUTZ,F,y,y,y+CUT,fc);if(poolAt(Q,nx,y)&&!pool)side(X,d,B,F,y+1-DEEP,y+1-DEEP,T,dk)}}
  const o=[new THREE.Mesh(f.geo(),frontM),new THREE.Mesh(t.geo(),floorM),mesh([...trim,box(L.front,W/2,H+.05,(B+F)/2-.02,W,.1,F-B)])],back=new THREE.Mesh(new THREE.PlaneGeometry(W,H),wallM);back.position.set(W/2,H/2,B);back.receiveShadow=true;for(const m of o)m.castShadow=m.receiveShadow=true;return[...o,back]}

/* ---------- what stands against the back wall. Every piece: width, height, and its parts from the floor up ---------- */
const P5=['#e8505b','#f7b733','#3fae7a','#4a90e2','#a86be0'],pick=(l,n)=>l[Math.floor(noise(n)*l.length)%l.length];
const shelfOf=(w,h,n,c,fill)=>{const o=[box(c,0,h/2,-.3,w,h,.06)];for(const s of[-1,1])o.push(box(c,s*(w/2-.04),h/2,0,.08,h,.6));for(let i=0;i<=n;i++){const y=.05+i*(h-.1)/n;o.push(box(c,0,y,0,w,.08,.6));if(i<n)o.push(fill(y+.04,(h-.1)/n-.08,i))}return o};
const PROPS={
  locker:n=>({w:2.1,h:2.05,g:[0,1,2].map(i=>{const x=(i-1)*.7,c=pick(['#d9534f','#3f7fd0','#e0a030'],n);return[part(slab(.66,2,.5,.03,.02),c,[x,1.02,0]),...[0,1,2].map(k=>box('#22305a',x,1.62+k*.09,.255,.34,.035,.01)),box('#f1f4ff',x+.2,1.05,.27,.05,.2,.04),box('#f1f4ff',x,1.42,.255,.2,.1,.01)]})}),
  board:n=>({w:2.3,h:1.9,g:[part(slab(2.2,1.3,.1,.05,.02),'#9a6a3c',[0,1.35,-.4]),box('#d9b27c',0,1.35,-.345,2.04,1.14,.01),...[0,1,2,3,4].map(i=>[box(pick(['#fff','#ffe9a8','#bfe6ff','#ffc9d4'],n+i),-.78+i*.4+(noise(n+i)-.5)*.1,1.35+(noise(n+i*3)-.5)*.5,-.335,.32,.42,.012,0,(noise(n+i*7)-.5)*.3),part(ball,'#e8505b',[-.78+i*.4,1.35+(noise(n+i*3)-.5)*.5+.17,-.32],[0,0,0],[.03,.03,.03])])]}),
  window:n=>({w:1.9,h:2.1,moon:1,g:[part(slab(1.8,1.5,.1,.06,.02),'#eef2ff',[0,1.3,-.42])],lit:[box('#6f8ff0',0,1.3,-.365,1.56,1.26,.01),part(ball,'#fff3c4',[.35,1.62,-.355],[0,0,0],[.18,.18,.01]),...[0,1,2,3,4,5].map(i=>part(ball,'#ffffff',[-.65+noise(n+i)*1.3,.85+noise(n+i*5)*.95,-.357],[0,0,0],[.018,.018,.004]))],g2:[box('#eef2ff',0,1.3,-.35,.07,1.28,.05),box('#eef2ff',0,1.3,-.35,1.6,.07,.05),box('#dfe6fb',0,.52,-.3,1.95,.09,.3)]}),
  plant:n=>({w:1,h:1.7,g:[part(rod(.3,.22,.5,14),'#d9764a',[0,.25,0]),part(rod(.33,.33,.1,14),'#e88a5c',[0,.48,0]),...[0,1,2,3,4,5,6].map(i=>{const a=i/7*TAU;return part(ball,i%2?'#3f9a5a':'#57b86c',[Math.cos(a)*.24,.95+noise(n+i)*.4,Math.sin(a)*.16],[Math.sin(a)*.5,0,-Math.cos(a)*.6],[.11,.42,.05])})]}),
  easel:n=>({w:1.4,h:2,g:[bar('#a8703f',[-.42,0,.1],[-.08,2,-.1],.035),bar('#a8703f',[.42,0,.1],[.08,2,-.1],.035),bar('#8a5a30',[0,0,-.4],[0,1.7,-.12],.035),box('#a8703f',0,.72,.09,1.1,.06,.12),part(slab(1.05,.95,.05,.02,.01),'#fffdf4',[0,1.24,.03],[-.1,0,0]),...[0,1,2,3,4].map(i=>part(ball,P5[(i+Math.floor(n))%5],[-.32+noise(n+i)*.64,.98+noise(n+i*3)*.52,.075-(noise(n+i*3)*.52-.26)*.1],[-.1,0,0],[.09+noise(i+n)*.09,.08+noise(i*2+n)*.07,.012]))]}),
  paints:n=>({w:1.9,h:1.5,g:shelfOf(1.8,1.45,2,'#8f6a52',(y,h,k)=>[0,1,2,3].map(i=>[part(rod(.13,.12,.36,14),'#f1f4ff',[-.63+i*.42,y+.18,.05]),part(rod(.135,.135,.14,14),P5[(i+k*2+Math.floor(n))%5],[-.63+i*.42,y+.2,.05]),part(rod(.11,.11,.03,14),P5[(i+k*2+Math.floor(n))%5],[-.63+i*.42,y+.36,.05])]))}),
  pictures:n=>({w:2.2,h:2.1,g:[0,1].map(i=>{const x=i?.58:-.55,y=1.5-i*.12;return[part(slab(.95,i?.8:1,.07,.02,.015),['#f7b733','#4a90e2'][i],[x,y,-.42]),box('#fffdf4',x,y,-.38,.78,i?.63:.83,.01),part(ball,P5[(i+2)%5],[x-.1,y+.1,-.372],[0,0,0],[.18,.18,.01]),part(ball,P5[(i*2+4)%5],[x+.13,y-.12,-.368],[0,0,0],[.22,.13,.01])]})}),
  bars:()=>({w:1.9,h:2.3,g:[...[-.85,0,.85].map(x=>box('#8a5632',x,1.15,-.35,.1,2.3,.14)),...Array.from({length:8},(_,i)=>bar('#f0d2a0',[-.88,.25+i*.27,-.25],[.88,.25+i*.27,-.25],.035))]}),
  hoop:()=>({w:1.8,h:2.5,g:[part(slab(1.5,1.0,.08,.06,.02),'#ffffff',[0,1.9,-.4]),box('#e8505b',0,1.72,-.35,.6,.05,.01),box('#e8505b',0,2.08,-.35,.6,.05,.01),box('#e8505b',-.28,1.9,-.35,.05,.4,.01),box('#e8505b',.28,1.9,-.35,.05,.4,.01),part(ring(.26,.03,22),'#ff6a2f',[0,1.55,-.05],[PI/2,0,0]),...Array.from({length:8},(_,i)=>{const a=i/8*TAU;return bar('#f4f6fa',[Math.cos(a)*.25,1.53,-.05+Math.sin(a)*.25],[Math.cos(a+.35)*.15,1.15,-.05+Math.sin(a+.35)*.15],.012,4)})]}),
  banner:n=>({w:1.4,h:2.4,g:[bar('#d9b24a',[-.6,2.3,-.4],[.6,2.3,-.4],.04),part(new THREE.ExtrudeGeometry(new THREE.Shape([[-.5,0],[.5,0],[.5,-1.35],[0,-1.05],[-.5,-1.35]].map(p=>new THREE.Vector2(...p))),{depth:.03,bevelEnabled:false}),pick(['#e8505b','#3f7fd0','#2f9a6a'],n),[0,2.28,-.42]),part(sign('3',.27),'#ffe08a',[0,1.75,-.385])]}),
  balls:n=>({w:1.8,h:1.1,g:[...[-1,1].map(s=>box('#5d6785',s*.82,.5,0,.07,1,.5)),...[.12,.62].map((y,k)=>[bar('#8f9ab8',[-.8,y,.16],[.8,y,.16],.03),bar('#8f9ab8',[-.8,y,-.16],[.8,y,-.16],.03),...[0,1,2,3].map(i=>part(ball,['#f07a22','#ffffff','#e8505b','#f7d23a'][(i+k+Math.floor(n))%4],[-.58+i*.39,y+.2,0],[0,0,0],[.19,.19,.19]))])]}),
  counter:()=>({w:2.7,h:1.8,g:[box('#e9eef5',0,.45,0,2.6,.9,.6),...[-.86,0,.86].map(x=>box('#c9605a',x,.45,.31,.76,.66,.02)),box('#8f9ab8',0,.93,.02,2.7,.08,.7),...['#e2703a','#58b85a','#f0c24a','#a8562e'].map((c,i)=>{const x=-.96+i*.64;return[part(slab(.56,.42,.1,.05,.02).rotateX(-PI/2),'#c5cedb',[x,1.0,.02]),...[0,1,2,3,4,5].map(k=>part(ball,c,[x-.16+(k%3)*.16,1.05+noise(i*7+k)*.03,-.08+Math.floor(k/3)*.18],[0,0,0],[.11,.07,.1]))]}),...[-1,1].map(s=>bar('#8f9ab8',[s*1.26,.95,-.22],[s*1.26,1.72,-.22],.03)),box('#e9eef5',0,1.72,-.1,2.7,.07,.5),...[-.86,0,.86].map(x=>[bar('#5d6785',[x,1.7,-.05],[x,1.56,-.05],.015),part(rod(.05,.14,.12,14),'#f7b733',[x,1.52,-.05])])]}),
  table:n=>({w:2.5,h:1.2,g:[part(slab(2.1,.6,.07,.1,.02).rotateX(-PI/2),'#4a90c8',[0,.86,-.02]),bar('#8f9ab8',[-.7,0,0],[-.7,.84,0],.05),bar('#8f9ab8',[.7,0,0],[.7,.84,0],.05),box('#5d6785',-.7,.03,0,.1,.06,.6),box('#5d6785',.7,.03,0,.1,.06,.6),...[-.62,0,.62].map(x=>[part(rod(.17,.17,.06,16),pick(P5,n+x*3),[x,.5,.3]),bar('#8f9ab8',[x,.02,.3],[x,.48,.3],.03),part(rod(.13,.15,.04,14),'#5d6785',[x,.02,.3])]),part(slab(.62,.4,.04,.05,.01).rotateX(-PI/2),'#e8505b',[-.45,.92,0]),part(ball,'#58b85a',[-.6,1.0,.02],[0,0,0],[.09,.09,.09]),bar('#6a4326',[-.6,1.08,.02],[-.58,1.14,.02],.012,5),box('#ffffff',-.3,1.05,.0,.14,.22,.14),box('#4a90e2',-.3,1.04,.072,.14,.09,.005),part(slab(.62,.4,.04,.05,.01).rotateX(-PI/2),'#f7b733',[.45,.92,0]),part(rod(.13,.09,.1,16),'#ffffff',[.35,.99,0]),part(ball,'#e2703a',[.35,1.03,0],[0,0,0],[.11,.04,.11]),box('#d9a55c',.6,.98,0,.2,.07,.16),box('#58b85a',.6,1.02,0,.22,.02,.18),box('#d9a55c',.6,1.06,0,.2,.05,.16)]}),
  menu:()=>({w:2.1,h:2.2,g:[part(slab(2,1.3,.1,.05,.02),'#8a5632',[0,1.55,-.4]),box('#2c5148',0,1.55,-.345,1.84,1.14,.01),...[0,1,2].map(i=>{const y=1.92-i*.36;return[[part(ball,'#e8505b',[-.66,y,-.33],[0,0,0],[.11,.11,.02]),box('#6fce72',-.62,y+.12,-.33,.09,.04,.01,0,.5)],[box('#f0c24a',-.66,y,-.33,.26,.07,.01),box('#a8562e',-.66,y-.05,-.33,.24,.04,.01),box('#f0c24a',-.66,y-.1,-.33,.26,.05,.01)],[box('#ffffff',-.66,y-.03,-.33,.15,.22,.01),box('#7cc4ff',-.66,y-.05,-.322,.15,.08,.005)]][i].concat([box('#e8f4ea',-.02+i*.04,y+.02,-.338,.7+i*.08,.045,.004),box('#a9c9b8',-.1,y-.08,-.338,.5,.03,.004),part(rod(.07,.07,.01,14),'#ffe08a',[.7,y,-.335],[PI/2,0,0])])})]}),
  trays:n=>({w:1.5,h:1.7,g:[...[-1,1].map(s=>[bar('#8f9ab8',[s*.6,0,.2],[s*.6,1.65,.2],.03),bar('#8f9ab8',[s*.6,0,-.25],[s*.6,1.65,-.25],.03),part(ball,'#3a415c',[s*.6,.05,.2],[0,0,0],[.06,.06,.06])]),...[.2,.72,1.24].map((y,k)=>[box('#c5cedb',0,y,0,1.26,.05,.5),...Array.from({length:k===1?4:6},(_,i)=>part(slab(.98,.42,.045,.05,.01).rotateX(-PI/2),P5[(i+k*2+Math.floor(n))%5],[0,y+.055+i*.055,.02]))])]}),
  flasks:n=>({w:2,h:1.75,g:shelfOf(1.9,1.7,2,'#7d8fa8',(y,h,k)=>[0,1,2,3,4].map(i=>{const x=-.72+i*.36,c=P5[(i*2+k+Math.floor(n))%5];return(i+k)%2?[part(ball,c,[x,y+.14,.05],[0,0,0],[.13,.13,.13]),part(rod(.04,.05,.24),'#e6f5ff',[x,y+.32,.05]),part(rod(.055,.055,.03),'#e6f5ff',[x,y+.44,.05])]:[part(rod(.08,.08,.34,12),c,[x,y+.17,.05]),part(rod(.09,.09,.05,12),'#e6f5ff',[x,y+.36,.05])]}))}),
  sink:()=>({w:2,h:1.7,g:[box('#f1f6fa',0,.45,0,1.9,.9,.6),box('#5d7a88',0,.93,.02,2,.09,.66),...[-1,1].map(s=>[box('#c9d6de',s*.47,.45,.31,.84,.74,.02),box('#5d7a88',s*.14,.6,.33,.04,.2,.03)]),bar('#dfe8f0',[.3,.95,-.15],[.3,1.35,-.15],.035),bar('#dfe8f0',[.3,1.35,-.15],[.3,1.35,.1],.035),bar('#dfe8f0',[.3,1.35,.1],[.3,1.22,.1],.035),part(rod(.05,.2,.32,14),'#7be0c0',[-.45,1.14,0]),part(rod(.05,.05,.18,10),'#e6f5ff',[-.45,1.38,0])]}),
  books:n=>({w:2.1,h:2.3,g:shelfOf(2,2.25,4,'#7a4a2c',(y,h,k)=>{const o=[];let x=-.9,i=0;while(x<.84){const w=.07+noise(n*3+k*17+i)*.07,t=h*(.62+noise(n+k*5+i*3)*.3);if(noise(n+k*11+i*7)>.1)o.push(box(['#d9473f','#2f78c8','#f0b429','#3fae6b','#8b4bb8','#e2703a','#f4ead2'][Math.floor(noise(n+i*5+k*3)*7)],x+w/2,y+t/2,.06,w*.92,t,.36));x+=w;i++}return o})}),
  globe:()=>({w:1.1,h:1.6,g:[part(rod(.3,.38,.1,18),'#7a4a2c',[0,.05,0]),part(rod(.05,.05,.6),'#d9b24a',[0,.35,0]),part(ring(.44,.03,26,PI*1.2),'#d9b24a',[0,1.05,0],[0,0,-.9]),part(ball,'#3fa4ea',[0,1.05,0],[0,0,0],[.38,.38,.38]),...[[.2,.18,.24,.17],[-.2,.12,.24,.15],[.05,-.16,.32,.13]].map(([x,y,z,r])=>part(ball,'#58bf55',[x,1.05+y,z],[0,0,0],[r,r*.8,r*.6]))]}),
  pipes:n=>({w:2,h:2.6,g:[...[-.6,0,.55].map((x,i)=>[bar(['#c9764a','#8f9ab8','#5fae8a'][i],[x,0,-.25],[x,2.6,-.25],.13-i*.02,14),part(rod(.18-i*.02,.18-i*.02,.12,14),'#5d6785',[x,.6+i*.6,-.25]),part(ball,['#c9764a','#8f9ab8','#5fae8a'][i],[x,2.6,-.25],[0,0,0],[.135-i*.02,.135-i*.02,.135-i*.02]),part(rod(.13-i*.02,.13-i*.02,.18,14),['#c9764a','#8f9ab8','#5fae8a'][i],[x,2.6,-.34],[PI/2,0,0]),part(rod(.21-i*.02,.21-i*.02,.05,16),'#5d6785',[x,2.6,-.4],[PI/2,0,0])]),bar('#c9764a',[-.6,1.7,-.25],[.55,1.7,-.25],.08,12),part(ring(.2,.04,20),'#e8505b',[0,1.2,.02]),bar('#e8505b',[-.18,1.2,.02],[.18,1.2,.02],.025),bar('#e8505b',[0,1.02,.02],[0,1.38,.02],.025)]}),
  tank:()=>({w:1.5,h:2,g:[part(rod(.58,.58,1.3,24),'#c9764a',[0,1.05,-.05],[0,0,0],[1,1,.6]),part(ball,'#c9764a',[0,1.7,-.05],[0,0,0],[.58,.3,.35]),...[.55,1.05,1.55].map(y=>part(ring(.585,.03,30),'#8f5230',[0,y,-.05],[PI/2,0,0],[1,.6,1])),...[-1,1].map(s=>box('#5d6785',s*.35,.2,-.05,.1,.4,.1)),part(rod(.17,.17,.06,18),'#ffffff',[0,1.25,.32],[PI/2,0,0]),bar('#e8505b',[0,1.25,.36],[.08,1.36,.36],.015)]}),
  gauge:()=>({w:1.6,h:1.9,g:[part(slab(1.4,1.3,.25,.05,.03),'#4d5674',[0,1.2,-.35]),...[-.36,.36].map((x,i)=>[part(rod(.23,.23,.05,20),'#ffffff',[x,1.45,-.21],[PI/2,0,0]),bar('#e8505b',[x,1.45,-.17],[x+.1-i*.2,1.58,-.17],.015)]),...[0,1,2,3].map(i=>[box('#262c42',-.42+i*.28,.92,-.21,.13,.3,.03),box(P5[i],-.42+i*.28,.92+(i%2?.08:-.08),-.17,.1,.1,.06)])]}),
  boxes:n=>({w:1.6,h:1.4,g:[[-.35,.35,0,.7],[.42,.3,.05,.6],[-.25,1.0,0,.6]].map(([x,y,z,s])=>[box('#c99a62',x,y,z,s,s*(y>.9?.9:1),.55),box('#e8d0a0',x,y,z+.28,.1,s*.98,.01)])}),
  curtain:()=>({w:2.6,h:3,g:[bar('#d9b24a',[-1.3,2.85,-.2],[1.3,2.85,-.2],.05),...Array.from({length:12},(_,i)=>{const s=i<6?-1:1,k=i%6,x=s*(1.2-k*.17);return part(rod(.1,.13,2.75,10),k%2?'#d8344a':'#b82440',[x,1.45,-.25])}),...[-1,1].map(s=>box('#f0c24a',s*.78,1.1,-.1,1.05,.09,.06))]}),
  masks:()=>({w:1.7,h:2.1,g:[['#ffe08a',-.36,1.6,1],['#9fd3ff',.36,1.35,-1]].map(([c,x,y,s])=>[part(ball,c,[x,y,-.4],[0,0,0],[.34,.42,.1]),...[-1,1].map(e=>part(ball,'#38203c',[x+e*.13,y+.1,-.31],[0,0,0],[.06,.05,.02])),part(ring(.14,.03,14,PI),'#38203c',[x,y-.12*s-.04,-.31],[0,0,s>0?PI:0])])}),
  costumes:n=>({w:1.9,h:1.8,g:[...[-1,1].map(s=>[bar('#8f9ab8',[s*.85,0,0],[s*.85,1.7,0],.035),bar('#8f9ab8',[s*.85,.03,-.25],[s*.85,.03,.25],.035)]),bar('#8f9ab8',[-.85,1.68,0],[.85,1.68,0],.035),...[0,1,2,3].map(i=>[part(rod(.12,.26,.95,12),P5[(i+Math.floor(n))%5],[-.6+i*.4,1.02,0],[0,0,0],[1,1,.6]),bar('#e8ecf5',[-.6+i*.4,1.5,0],[-.6+i*.4,1.7,0],.015)])]})};
const HANGS=new Set(['board','window','pictures','hoop','banner','masks','gauge','menu']);   // these hang on the wall, so they may be over a pool
function furnish(Q,L){const g=[],lit=[],beams=[],busy=[...Q.door.map(d=>[d.x,d.y,1.2]),...Q.switches.map(d=>[d.x,d.y,.6])];let n=Q.def.id.length*7+Q.def.n.charCodeAt(4),k=0;
  for(let y=1;y<H;y++){let x=1;while(x<W-1){let e=x;while(e<W-1&&!solidAt(Q,e,y)&&solidAt(Q,e,y-1)&&!Q.fans.some(f=>e+.5>f.x&&e+.5<f.x+f.w&&y>=f.y-.1&&y<f.y+f.h))e++;if(e-x<2){x=Math.max(e,x+1);continue}
      let at=x+.35;while(at<e-1){n+=1.37;const kind=L.props[k%L.props.length],q=PROPS[kind](n),end=at+q.w;if(end>e-.15){at+=.6;k++;if(at+1>e)break;continue}
        const pit=!HANGS.has(kind)&&Array.from({length:Math.ceil(end)-Math.floor(at)},(_,i)=>poolAt(Q,Math.floor(at)+i,y-1)).some(Boolean);let ok=!pit&&!busy.some(([bx,by,r])=>Math.abs(by-y)<1.5&&bx+r>at&&bx-r<end);for(let c=Math.floor(at);c<end&&ok;c++)for(let h=0;h<q.h+(kind==='pipes'?-.1:.5);h++)if(solidAt(Q,c,y+h))ok=false;
        if(!ok){at+=pit?.2:.5;if(pit||noise(n)<.3)k++;continue}
        const cx=at+q.w/2,z=BACK+.42;g.push(move(q.g,cx,y,z));if(q.g2)g.push(move(q.g2,cx,y,z));if(q.lit)lit.push(move(q.lit,cx,y,z));if(q.moon)beams.push([cx,y]);at=end+.5+noise(n+3)*1.1;k++}
      x=e+1}}
  return{g,lit,beams}}

/* ---------- pools: water, slime and living shadows ---------- */
const POOLC={w:['#1c7fe0','#8fe6ff'],s:['#2fa51e','#d8ff5a'],d:['#1a0b33','#a05bff']};
const poolM={};for(const k in POOLC)poolM[k]=new THREE.ShaderMaterial({transparent:true,uniforms:{t:{value:0},sink:{value:0},a:{value:new THREE.Color(POOLC[k][0])},b:{value:new THREE.Color(POOLC[k][1])},kind:{value:'wsd'.indexOf(k)}},
  vertexShader:`uniform float t,kind,sink;attribute float up;varying vec3 p;varying float u;void main(){p=(modelMatrix*vec4(position,1.)).xyz;u=up;vec3 q=position;float s=kind>1.5?.07:kind>.5?.03:.045;q.y+=up*(s*(1.-sink)*(sin(p.x*3.1+t*2.2)+.6*sin(p.x*5.7-t*3.+p.z*2.))-sink*${(DEEP-.12).toFixed(3)});gl_Position=projectionMatrix*modelViewMatrix*vec4(q,1.);}`,
  fragmentShader:`uniform float t,kind,sink;uniform vec3 a,b;varying vec3 p;varying float u;
  float h(vec2 v){return fract(sin(dot(v,vec2(12.9,78.2)))*43758.5);}
  float n(vec2 v){vec2 i=floor(v),f=fract(v);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
  void main(){bool top=p.z<${(FRONT-.005).toFixed(3)};vec2 v=top?p.xz*vec2(1.6,2.2):p.xy*vec2(1.6,3.);float k=n(v+vec2(t*.35,t*.2))*.6+n(v*2.3-vec2(t*.5,0.))*.4;
  float line=kind>1.5?smoothstep(.42,.5,k)*smoothstep(.62,.5,k)*.55:kind>.5?smoothstep(.62,.7,k)*.75:smoothstep(.44,.5,k)*smoothstep(.56,.5,k)*.8;
  vec3 c=mix(a,b,line+(top?.12:.0)+u*u*(top?0.:.75)*smoothstep(.8,1.,u));gl_FragColor=vec4(c,(kind>1.5?.97:.9)*(1.-sink));
  #include <colorspace_fragment>
  }`});
function poolGeo(p){const n=p.w*6,P=[],U=[],I=[],y=p.y-.1,b=p.y-DEEP;for(let i=0;i<=n;i++){const x=p.x+i/n*p.w;P.push(x,b,FRONT,x,y,FRONT,x,y,FRONT-.01,x,y,BACK+.02);U.push(0,1,1,1);if(i){const o=(i-1)*4;I.push(o,o+4,o+5,o,o+5,o+1,o+2,o+6,o+7,o+2,o+7,o+3)}}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('up',new THREE.Float32BufferAttribute(U,1));g.setIndex(I);return g}

/* ---------- copies of one shape ---------- */
const M4=new THREE.Matrix4(),QT=new THREE.Quaternion(),EU=new THREE.Euler(),P3=V(),S3=V(),all=[];
function many(geo,mat,n,shadow=false){const m=new THREE.InstancedMesh(geo,mat,n);m.frustumCulled=false;m.castShadow=shadow;m.receiveShadow=shadow;m.count=0;m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);for(let i=0;i<n;i++)m.setColorAt(i,col.set('#fff'));scene.add(m);
  const o={m,n:0,put(x,y,z,rx=0,ry=0,rz=0,sx=1,sy=sx,sz=sx,c){if(this.n>=n)return;m.setMatrixAt(this.n,M4.compose(P3.set(x,y,z),QT.setFromEuler(EU.set(rx,ry,rz,'YXZ')),S3.set(sx,sy,sz)));if(c)m.setColorAt(this.n,c);this.n++},
    done(){m.count=this.n;m.visible=this.n>0;if(this.n){m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true}this.n=0}};all.push(o);return o}
const glowT=texture(canvas(128,128,x=>{const g=x.createRadialGradient(64,64,4,64,64,64);g.addColorStop(0,'rgba(255,255,255,.9)');g.addColorStop(.4,'rgba(255,255,255,.35)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,128,128)}));
const halo=many(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:glowT,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:.5}),40),goldC=new THREE.Color(GOLD),blueC=new THREE.Color(BLUE),whiteC=new THREE.Color('#fff');
const bulbTop=(()=>{const p=[];for(let i=0;i<=16;i++){const a=i/16,t=a*PI*.8;p.push(new THREE.Vector2(a>=1?.085:Math.sin(t)*.2,.2+Math.cos(t)*.2-(a>.75?(a-.75)*.3:0)))}return new THREE.LatheGeometry(p.reverse(),18)})();
const bulbG=many(bulbTop,new THREE.MeshBasicMaterial({toneMapped:false}),16),bulbB=many(join([part(rod(.085,.085,.05),'#cfd6e8',[0,-.03,0]),part(rod(.09,.09,.03),'#8f9ab8',[0,-.065,0]),part(rod(.085,.07,.06),'#cfd6e8',[0,-.11,0]),part(rod(.05,.03,.05),'#3a415c',[0,-.16,0])]),shiny,16);
const eyeG=many(join([part(ball,'#ffffff',[0,0,0],[0,0,0],[.075,.1,.03]),part(ball,'#1a0b33',[0,0,.03],[0,0,0],[.035,.05,.012])]),new THREE.MeshBasicMaterial({vertexColors:true}),60),armG=(()=>{const c=[];for(let i=0;i<=8;i++){const k=i/8;c.push(V(Math.sin(k*2.6)*.16,k*.62,0))}const g=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(c),14,.07,8),P=g.attributes.position;for(let i=0;i<P.count;i++){const k=clamp(P.getY(i)/.62),q=1-k*.75,cx=Math.sin(k*2.6)*.16;P.setX(i,cx+(P.getX(i)-cx)*q);P.setZ(i,P.getZ(i)*q)}return many(g,new THREE.MeshBasicMaterial({color:'#2a1450'}),60)})();
const drops=many(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({side:THREE.DoubleSide,toneMapped:false}),150),windM=many(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({color:'#dff2ff',transparent:true,opacity:.28,depthWrite:false}),70),orbs=many(new THREE.SphereGeometry(1,10,8),new THREE.MeshBasicMaterial({toneMapped:false,transparent:true,opacity:.6}),90);

/* ---------- one room ---------- */
let view=null;const worldG=new THREE.Group();scene.add(worldG);
const capG=new THREE.PlaneGeometry(1,1);
function doorOf(i,d){const c=i?BLUE:GOLD,g=new THREE.Group(),dark=i?'#1d5f96':'#a8720a';g.position.set(d.x,d.y,BACK+.12);g.add(mesh([box(c,-.62,.95,0,.14,1.9,.3),box(c,.62,.95,0,.14,1.9,.3),box(c,0,1.92,0,1.38,.16,.3),part(slab(1.0,.56,.14,.08,.03),dark,[0,2.34,.06])]));
  const icon=i?[part(slab(.13,.3,.04,.04,.01),'#eaf7ff',[-.05,.05,0]),part(slab(.28,.13,.04,.05,.01),'#eaf7ff',[.03,-.1,0])]:[part(slab(.22,.24,.04,.04,.01),'#fff3c4',[0,-.03,0]),part(ring(.09,.018,16,PI),'#fff3c4',[0,.1,0]),part(slab(.26,.05,.05,.02,.01),'#fff3c4',[0,-.16,0])];const s=mesh(icon,glow,false);s.position.set(0,2.35,.15);g.add(s);
  const hole=mesh([box(i?'#bfe8ff':'#ffeaa8',0,.92,-.06,1.1,1.84,.02)],glow,false);g.add(hole);const leaf=new THREE.Group();leaf.position.set(-.55,0,.06);leaf.add(mesh([part(slab(1.08,1.82,.07,.02,.015),dark,[.55,.92,0]),part(slab(.7,.55,.03,.03,.01),c,[.55,1.36,.035]),part(slab(.7,.55,.03,.03,.01),c,[.55,.55,.035]),part(ball,'#fff',[.98,.92,.08],[0,0,0],[.06,.06,.06])]));g.add(leaf);worldG.add(g);return{g,leaf,hole,open:0}}
const pencil=(c,l,z)=>[part(rod(.14,.14,l-.55,6).rotateZ(PI/2),c,[-.1,0,z]),part(rod(0,.14,.32,6).rotateZ(-PI/2),'#f2cf9b',[l/2-.215,0,z]),part(rod(0,.05,.12,6).rotateZ(-PI/2),'#2a2d38',[l/2-.11,0,z]),part(rod(.145,.145,.1,12).rotateZ(PI/2),'#cfd6e0',[-l/2+.23,0,z]),part(rod(.14,.14,.16,12).rotateZ(PI/2),'#ff7f9d',[-l/2+.1,0,z])];
const MOVER={gate:(m,ids)=>{const c=WHO[ids[0]],o=[part(slab(m.w,m.h-.06,1.5,.06,.03),'#59638a',[0,m.h/2,-.2])];for(let i=0;i<Math.floor(m.h/.5);i++)o.push(box(i%2?c:'#f4f6ff',0,.28+i*.5,.555,m.w*.9,.24,.03),box(i%2?c:'#f4f6ff',0,.28+i*.5,-.2,m.w+.02,.24,1.3));return o},
  lift:(m,ids)=>[part(slab(m.w,m.h,1.7,.05,.03),'#3f4a78',[0,m.h/2,-.18]),box(WHO[ids[0]],0,m.h/2,.68,m.w-.1,m.h*.5,.03),box('#f4f6ff',0,m.h+.005,-.18,m.w-.2,.03,1.5),...[0,1,2,3,4].map(i=>box('#8f9ab8',(i-2)*(m.w-.6)/4,m.h+.022,-.18,.08,.02,1.4))],
  bridge:m=>['#ff6a5a','#ffc62e','#4fb8ff','#62d27e'].map((c,i)=>pencil(c,m.w,-.75+i*.4)).concat([-1,1].map(s=>box('#8a5632',s*(m.w/2-.8),0,-.15,.16,.12,1.55))).map(l=>move([l],0,m.h/2+.01))};
function build(G){const Q=G.room.R,L=LOOKS[Q.def.look];if(view)for(const o of[...worldG.children]){worldG.remove(o);o.traverse(q=>{if(q.geometry&&q.geometry!==capG)q.geometry.dispose();if(q.userData.own)q.material.dispose()})}
  const v=view={Q,L,st:[],lit:0};paintWall(Q,L);const shell=walls(Q,L);v.front=shell[0];worldG.add(...shell);const f=furnish(Q,L);if(f.g.length)worldG.add(mesh(f.g));if(f.lit.length)worldG.add(mesh(f.lit,glow,false));
  // moonlight through the windows
  v.beamM=new THREE.MeshBasicMaterial({color:'#8fa9ff',transparent:true,opacity:.1,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide});for(const[x,y]of f.beams){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([x-.75,y+1.95,BACK+.1,x+.75,y+1.95,BACK+.1,x+2.1,y+.03,.6,x+.2,y+.03,.6],3));g.setIndex([0,2,1,0,3,2]);const m=new THREE.Mesh(g,v.beamM);m.userData.own=1;m.renderOrder=3;worldG.add(m)}
  // ceiling lamps, dark until the power is back
  const la=[],lt=[];for(let y=2;y<H;y++)for(let x=2;x<W-3;x++)if((x+y*2)%7===0&&solidAt(Q,x,y)&&solidAt(Q,x+1,y)&&!solidAt(Q,x,y-1)&&!solidAt(Q,x+1,y-1)&&!solidAt(Q,x,y-2)&&!poolAt(Q,x,y)){la.push(box('#cfd6e8',x+1,y-.07,-1.02,1.7,.1,.34));lt.push(box('#ffffff',x+1,y-.14,-1.02,1.55,.07,.24))}
  v.tubeM=new THREE.MeshBasicMaterial({color:'#39415f'});if(la.length){worldG.add(mesh(la));const m=mesh(lt,v.tubeM,false);m.userData.own=1;worldG.add(m)}
  for(const p of Q.pools){const m=new THREE.Mesh(poolGeo(p),poolM[p.k]);m.renderOrder=2;worldG.add(m)}
  v.doors=Q.door.map((d,i)=>doorOf(i,d));
  // plates and switches
  v.plates=Q.plates.map(p=>{const g=new THREE.Group(),c=WHO[p.id];g.position.set(p.x,p.y,0);g.add(mesh([part(slab(1.3,.05,1.15,.02,.01),'#39415f',[0,.02,0])]));const top=new THREE.Group();top.add(mesh([part(slab(1.05,.12,.9,.05,.025),c,[0,.1,0]),part(sign(p.id,.22,.02).rotateX(-PI/2),'#ffffff',[0,.155,0])],paint({roughness:.4,emissive:c,emissiveIntensity:.35})));top.children[0].userData.own=1;g.add(top);worldG.add(g);return{g,top,k:0}});
  v.switches=Q.switches.map(p=>{const g=new THREE.Group(),c=WHO[p.id];g.position.set(p.x,p.y+.95,BACK+.09);g.add(mesh([part(slab(.66,.9,.14,.08,.03),'#e8ecfa',[0,0,0]),part(slab(.3,.5,.08,.05,.02),'#59638a',[0,-.1,.06])]));const s=mesh([part(sign(p.id,.13),c,[0,.3,.07])],glow,false);g.add(s);const h=mesh([part(slab(.18,.3,.16,.05,.03),c,[0,0,.08])],paint({emissive:c,emissiveIntensity:.5}));h.userData.own=1;h.position.set(0,-.1,.08);g.add(h);worldG.add(g);return{g,h,k:0}});
  // what they work, with the same sign on it, and a cable from one to the other
  v.cables=[];const cable=(id,x1,y1)=>{for(const[l,z]of[[Q.plates,0],[Q.switches,.95]])for(const p of l)if(p.id===id){const c=WHO[id],Z=BACK+.07,x0=p.x+(z?0:.0),y0=p.y+z,m=new THREE.Mesh(join([bar('#ffffff',[x0,y0,Z],[x0,y1,Z],.045,6),bar('#ffffff',[x0,y1,Z],[x1,y1,Z],.045,6),part(ball,'#ffffff',[x0,y1,Z],[0,0,0],[.045,.045,.045]),part(slab(.2,.2,.1,.03,.01),'#ffffff',[x1,y1,Z])]),new THREE.MeshBasicMaterial({color:c,toneMapped:false}));m.userData.own=1;worldG.add(m);v.cables.push({m,id,c:new THREE.Color(c)})}};
  v.movers=Q.movers.map((m,i)=>{const ids=[...m.on],g=new THREE.Group();g.add(mesh(MOVER[m.k](m,ids)));if(m.k==='gate'&&solidAt(Q,Math.floor(m.x),Math.round(m.y+m.h)))worldG.add(mesh([box('#3f4a78',m.x+m.w/2,m.y+m.h+.24,-.2,m.w+.1,.48,1.5)]));if(m.k!=='bridge')ids.forEach((id,n)=>{const s=mesh([part(sign(id,.17),'#ffffff',[0,0,0])],glow,false),b=mesh([part(slab(.5,.5,.05,.1,.015),WHO[id],[0,0,-.03])]);const x=(n-(ids.length-1)/2)*.62;for(const q of[s,b]){if(m.k==='gate'){q.userData.y=m.h/2+(n-(ids.length-1)/2)*.62;q.position.set(0,q.userData.y,.62)}else q.position.set(x,m.h/2-.0,.74);g.add(q)}});g.position.z=m.k==='gate'?.1:0;worldG.add(g);
    if(m.k==='lift'){const t=Math.max(m.y,m.y+m.dy)+m.h+2.6;let c=Math.floor(t);const cx=m.x+m.w/2;while(c<H-1&&!solidAt(Q,Math.floor(cx),c))c++;worldG.add(mesh([-1,1].map(s=>box('#59638a',cx+s*(m.w/2-.12),(Math.min(m.y,m.y+m.dy)+m.h+c)/2,BACK+.16,.1,c-Math.min(m.y,m.y+m.dy)-m.h,.12))))}
    for(const id of ids)cable(id,m.x+m.w/2,m.k==='gate'?m.y+m.h-.25:m.k==='bridge'?m.y+1.4:Math.max(m.y,m.y+m.dy)+m.h+1.3);return{g,m}});
  v.fans=Q.fans.map(f=>{const g=new THREE.Group(),cx=f.x+f.w/2;g.position.set(cx,f.y,-.15);const blades=new THREE.Group();if(solidAt(Q,Math.floor(cx),Math.round(f.y)-1)&&Number.isInteger(f.y)){g.add(mesh([part(slab(f.w-.1,.1,1.5,.04,.02),'#59638a',[0,.03,0]),...[-1,0,1].map(i=>part(ring(.42,.035,24),'#cfd6e8',[i*(f.w/3-.06),.09,0],[PI/2,0,0])),...[-1,0,1].map(i=>part(rod(.4,.4,.02,24),'#141a33',[i*(f.w/3-.06),.085,0]))]));v.blades??=[];for(const i of[-1,0,1]){const b=mesh([0,1,2].map(k=>part(slab(.34,.12,.02,.05,.005).rotateX(-PI/2+.3).translate(.2,0,0),'#9fdcff',[0,0,0],[0,k*TAU/3,0])),solid,false);b.position.set(cx+i*(f.w/3-.06),f.y+.11,-.15);worldG.add(b);v.blades.push({b,f})}}
    worldG.add(g);for(const id of f.on||[])cable(id,cx,f.y+(Number.isInteger(f.y)?1.2:.8));return{f,k:0}});
  v.crates=Q.crates.map((c,i)=>{const g=mesh([part(slab(CRATE,CRATE,CRATE*1.1,.04,.03),'#cf9a5e',[0,CRATE/2,0]),box('#f0dcae',0,CRATE/2,CRATE*.55+.005,.16,CRATE*.98,.012),box('#f0dcae',0,CRATE+.002,0,.16,.012,CRATE*1.08),box('#8a5a30',-.28,.3,CRATE*.55+.006,.22,.22,.012),box('#8a5a30',.3,.68,CRATE*.55+.006,.2,.05,.012),box('#8a5a30',.3,.58,CRATE*.55+.006,.2,.05,.012)]);worldG.add(g);return g});
  v.eyes=[];for(const p of Q.pools)if(p.k==='d')for(let i=0;i<p.w;i++)v.eyes.push({x:p.x+.5+i+(noise(i+p.x)-.5)*.3,y:p.y,s:noise(i*7+p.x),z:-.1-noise(i*3+p.x)*.7});
  v.bubbles=Q.pools.filter(p=>p.k!=='d');v.bulb=Q.bulbs.map((_,i)=>({t:i*.9,gone:0}));for(const m of me)Object.assign(m,{pop:0,wave:0,clear:0,x:null}),m.arms.new=true;R.shadowMap.needsUpdate=true}

/* ---------- the two students ---------- */
const SIZE=1.5,me=[];
const lantern=(()=>{const g=new THREE.Group(),m=mesh([part(rod(.075,.085,.035,14),'#59638a',[0,-.27,0]),part(rod(.085,.06,.05,14),'#59638a',[0,-.075,0]),part(ring(.055,.01,16,PI),'#cfd6e8',[0,-.05,0]),...[0,1,2,3].map(i=>bar('#cfd6e8',[Math.cos(i*PI/2+.7)*.075,-.27,Math.sin(i*PI/2+.7)*.075],[Math.cos(i*PI/2+.7)*.075,-.08,Math.sin(i*PI/2+.7)*.075],.008,5))],shiny),l=mesh([part(rod(.055,.06,.16,14),'#fff0b0',[0,-.175,0])],glow,false);g.add(m,l);g.scale.setScalar(1.6);scene.add(g);return g})();
const tagG=new THREE.ConeGeometry(.16,.22,4).rotateX(PI),tags=[GOLD,BLUE].map(c=>{const m=new THREE.Mesh(tagG,new THREE.MeshBasicMaterial({color:c,toneMapped:false}));scene.add(m);return m});
async function student(l,i){const st=await makeStudent();await st.set(l,breath);const at=new THREE.Group();st.root.scale.setScalar(SIZE);at.add(st.root);scene.add(at);me[i]={i,st,at,P:K.newPose(),A:K.newPose(),B:K.newPose(),yaw:i?.6:.4,ph:i*.4,v:0,air:0,land:0,push:0,wave:0,pop:0,float:0,idle:0,dip:0,arc:0,arms:Object.assign(Object.fromEntries(ARMS.map(b=>[b,new THREE.Quaternion()])),{new:true}),wade:0,clear:0,sw:0}}
const PUSH={hip:[0,-.03,.02],hips:[10,0,0],chest:[24,0,0],head:[-6,0,0],armL:{u:[.3,-.3,.9],f:[.02,.15,1]},armR:{u:[-.3,-.3,.9],f:[-.02,.15,1]},legL:{at:[.1,.068,.0]},legR:{at:[-.1,.068,.0]}};
const HOLDL={hip:[0,0,0],armL:{u:[.5,-.8,.2],f:[.2,-.7,.6]},armR:{u:[-.34,-.55,.76],f:[-.05,.2,1]},legL:{at:[.1,.068,-.03]},legR:{at:[-.1,.068,-.03]}};
const floaty=t=>({hip:[0,0,0],hips:[4,0,Math.sin(t*3)*5],chest:[-4,Math.sin(t*2.3)*8,0],head:[-10,0,0],armL:{u:[1,.25+Math.sin(t*6)*.22,.15],f:[.9,.3+Math.sin(t*6-.8)*.35,.2]},armR:{u:[-1,.25-Math.sin(t*6)*.22,.15],f:[-.9,.3-Math.sin(t*6-.8)*.35,.2]},legL:{at:[.12,.1+Math.sin(t*4)*.03,-.08],pitch:35},legR:{at:[-.12,.13-Math.sin(t*4)*.03,.02],pitch:25}});
const hand=V(),ARMS=['Left','Right'].flatMap(s=>['Arm','ForeArm','Hand'].map(b=>s+b));
function drawStudent(G,p,k,dt,t){const i=p.i,go=(q,v,r)=>p[q]+=(v-p[q])*(1-Math.exp(-dt*r)),S=G.room.s.me[i],x=k.x,y=k.y,won=G.done>0;
  const gone=S.out>0;p.pop=gone?Math.max(0,p.pop-dt*5):Math.min(1,p.pop+dt*4);const pop=gone?p.pop:1+Math.sin(p.pop*PI)*.18*(p.pop<1?1:0)-(1-p.pop);p.at.visible=pop>.02;p.at.scale.setScalar(Math.max(.01,pop));
  // the speed over the ground, from where it was drawn last, so the feet always fit
  const moved=p.x===null||gone?0:(x-p.x)/Math.max(dt,1e-3);p.x=x;const vx=clamp(Math.abs(S.vx)<.05&&!S.push?0:moved,-7,7)/SIZE;p.v+=(Math.abs(vx)-p.v)*(1-Math.exp(-dt*22));p.idle=p.v<.1&&S.gr?p.idle+dt:0;
  const want=won?0:p.idle>1.2?S.face*.55:S.face*1.32;p.yaw+=wrap(want-p.yaw)*(1-Math.exp(-dt*(p.idle>1.2?5:16)));p.at.position.set(x,y-(S.wet?.07:0),i?-.3:.28);p.at.rotation.y=p.yaw;
  if(S.gr)p.ph=(p.ph+K.gait(Math.max(p.v,.05)).f*dt*ease(p.v/.12))%1;const P=K.run(p.P,{v:p.v,ph:p.ph,t:t+i*2,turn:0,push:0});
  go('push',S.push?1:0,14);if(p.push>.01)K.blendPart(P,K.build(p.A,PUSH),p.push,false);
  const fly=!S.gr&&!gone;go('float',S.fan&&fly?1:0,9);go('air',fly?1:0,fly?20:14);if(fly)p.arc=clamp(.5-S.vy/(2*ME.jump));if(p.air>.01){K.jump(p.A,p.arc,clamp(p.v/3)*.75);if(p.float>.01)K.blend(p.A,K.build(p.B,floaty(t+i)),p.float);K.blend(P,p.A,p.air)}
  p.land=Math.max(0,p.land-dt*5);go('dip',S.gr?Math.sin(p.land*PI*.5)*clamp(1-p.v*.25):0,12);if(p.dip>.005)K.blend(P,K.land(p.A),p.dip*.75);   // eased, or the hands hop on the first moment on the floor
  go('clear',won?1:0,8);if(p.clear>.01)K.blend(P,K.cheer(p.A,t+i*.2,i?1:0),p.clear);
  // the lantern is held out in front
  if(!i){const h=1-p.clear;if(h>.01){K.build(p.A,HOLDL);for(const b of['RightArm','RightForeArm','RightHand'])P.q[b].slerp(p.A.q[b],h*(1-p.push*.9)*(1-p.float*.6))}}
  // the arms follow softly and never faster than a real arm: between two poses far apart they could flip over in one moment
  const soft=p.arms;if(soft.new||gone||dt<=0){for(const b of ARMS)soft[b].copy(P.q[b]);soft.new=gone}else for(const b of ARMS){const q=soft[b],a=q.angleTo(P.q[b]);if(a>1e-4)q.slerp(P.q[b],Math.min(1-Math.exp(-dt*32),dt*15/a));P.q[b].copy(q)}
  K.put(P,p.st.bones);p.at.updateMatrixWorld(true);
  if(!i){p.st.bones.RightHand.getWorldPosition(hand);const sw=clamp(-(S.vx||0)*.05,-.3,.3);p.sw+=(sw-p.sw)*(1-Math.exp(-dt*7));lantern.visible=p.at.visible;lantern.position.copy(hand).add(P3.set(0,-.015,0));lantern.rotation.z=p.sw+Math.sin(t*2.2)*.03;lantern.scale.setScalar(1.6*Math.max(.01,pop))}
  const lp=lamps[i],e=(gone?p.pop:1)*(1-.65*view.lit);lp.position.set(x+S.face*(i?.2:.5),y+(i?1.7:1.5),2.1);lp.intensity=(i?17:30)*e*(1+Math.sin(t*9+i)*.02);
  const tag=tags[i],act=!solo||who===i;tag.visible=!gone&&!won&&!title&&(solo?act:true);tag.position.set(x,y+1.95+Math.sin(t*4)*.05,i?-.3:.28);tag.rotation.y=t*2;tag.scale.setScalar(solo?1.35:1)
  // splashes while wading
  if(S.wet&&p.v>.6&&S.gr&&Math.random()<dt*22)drop(x+J(.4),y+.02,.25+J(.3),i?'#9fe6ff':'#b98bff',1.6,.07,.45)}

/* ---------- small things that fly ---------- */
const bits=[],drop=(x,y,z,c,v=3,s=.1,l=.7)=>{if(bits.length<150)bits.push({x,y,z,vx:J(v*1.4),vy:.4*v+Math.random()*v,vz:J(v*.4),c:typeof c==='string'?new THREE.Color(c):c,s:s*(.6+Math.random()*.8),l,r:Math.random()*6,w:J(14)})};
const smoke=[];const puffs=(x,y,c,n,v,s)=>{for(let i=0;i<n&&smoke.length<90;i++)smoke.push({x:x+J(.5),y:y+Math.random()*.7,z:.3+J(.4),vx:J(v),vy:Math.random()*v*.8,c:new THREE.Color(c),s:s*(.5+Math.random()),l:.6,t:.6})};
const CONF=['#ff5d6c','#36c0ff','#ffd23a','#7cf06a','#ffffff'];

/* ---------- sound: everything is made here, no files ---------- */
let AC=null,out=null,tune=null,wind=null,muted=false;try{muted=localStorage.lightsMute==='1'}catch(e){}
function audio(){if(AC)return;try{AC=new AudioContext();out=AC.createGain();out.gain.value=muted?0:.5;out.connect(AC.destination);tune=AC.createGain();tune.gain.value=.42;tune.connect(out);const n=AC.createBuffer(1,AC.sampleRate,AC.sampleRate),d=n.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;AC.noise=n;
  const s=AC.createBufferSource(),b=AC.createBiquadFilter(),g=AC.createGain();s.buffer=n;s.loop=true;b.type='bandpass';b.frequency.value=420;b.Q.value=.8;g.gain.value=0;s.connect(b).connect(g).connect(out);s.start();wind=g}catch(e){AC=null}}
function tone(f,to,len,vol=.2,type='sine',at=0,into=out){if(!AC)return;const t=AC.currentTime+at,o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,to),t+len);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+len);o.connect(g).connect(into);o.start(t);o.stop(t+len+.02)}
function hiss(f,to,len,vol=.2,q=1,at=0,into=out){if(!AC)return;const t=AC.currentTime+at,s=AC.createBufferSource(),b=AC.createBiquadFilter(),g=AC.createGain();s.buffer=AC.noise;b.type='bandpass';b.Q.value=q;b.frequency.setValueAtTime(f,t);b.frequency.exponentialRampToValueAtTime(to,t+len);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+len);s.connect(b).connect(g).connect(into);s.start(t,Math.random()*.6);s.stop(t+len+.02)}
const SOUND={jump0:()=>tone(300,560,.14,.09,'triangle'),jump1:()=>tone(230,430,.14,.1,'triangle'),land:()=>{tone(110,60,.08,.16);hiss(420,200,.06,.1)},bulb0:()=>[784,1175].forEach((f,i)=>tone(f,f*1.01,.18,.11,'triangle',i*.06)),bulb1:()=>[659,988].forEach((f,i)=>tone(f,f*1.01,.18,.12,'triangle',i*.06)),plate:()=>{tone(190,120,.09,.2);tone(520,520,.05,.05,'square',.05)},off:()=>{tone(140,190,.08,.13)},switch:()=>{hiss(2600,1800,.03,.25,3);tone(440,880,.2,.11,'triangle',.05)},
  move:()=>{hiss(260,420,.5,.13,2);tone(90,120,.45,.08,'sawtooth')},thud:()=>{tone(100,45,.16,.3);hiss(300,140,.12,.2)},step:()=>hiss(900,500,.04,.05,1),wade:()=>hiss(700,1400,.13,.07,1.4),push:()=>hiss(240,190,.12,.08,1.5),wet:()=>{hiss(900,250,.4,.3,.8);tone(420,120,.35,.12,'triangle')},dark:()=>{tone(260,60,.6,.2,'sawtooth');tone(247,57,.6,.14,'sawtooth')},slime:()=>{hiss(300,1200,.35,.2,4);tone(160,420,.3,.14,'sine')},
  back:()=>tone(330,660,.22,.1,'triangle'),door:()=>{hiss(500,300,.18,.1,2);tone(587,587,.22,.09,'triangle',.06)},swap:()=>{tone(620,820,.07,.08,'triangle')},low:()=>[0,.2,.4].forEach(a=>tone(880,880,.09,.09,'square',a)),empty:()=>tone(400,60,.9,.2,'triangle'),heart:()=>[523,659,784].forEach((f,i)=>tone(f,f,.22,.12,'triangle',i*.08)),
  lights:()=>{for(const a of[0,.13,.34]){hiss(3200,2500,.03,.3,4,a);tone(120,118,.12,.07,'sawtooth',a)}[523,659,784,1047].forEach((f,i)=>tone(f,f,.4,.13,'triangle',.42+i*.09))},best:()=>[659,784,988,1319].forEach((f,i)=>tone(f,f,.24,.13,'triangle',i*.09)),over:()=>[392,330,262,196].forEach((f,i)=>tone(f,f*.97,.35,.18,'triangle',i*.2))};
const last={},sound=(k,gap=60)=>{const n=performance.now();if(n-(last[k]||0)<gap)return;last[k]=n;SOUND[k]()};
function mute(on){muted=on;if(out)out.gain.value=on?0:.5;try{localStorage.lightsMute=on?'1':'0'}catch(e){}$('mute').setAttribute('aria-pressed',on);$('mute').setAttribute('aria-label',on?'Turn sound on':'Turn sound off')}
// a sneaking tune: plucked bass, soft clicks, a few high notes. Quicker when the battery is low
let beatAt=0,beat=0;const hz=n=>220*2**(n/12),BASS=[0,0,7,0,3,0,7,5, -2,-2,5,-2,1,3,5,7],HIGH=[12,15,19,15,24,19,22,19, 10,13,17,13,22,17,20,17];
function music(G){if(!AC||muted||paused||G.phase!=='run'||G.done)return;if(beatAt<AC.currentTime)beatAt=AC.currentTime+.05;const len=60/(!G.lesson&&G.left<20?132:104)/2,key=(G.rooms*5)%12-5;
  while(beatAt<AC.currentTime+.12){const d=beatAt-AC.currentTime,i=beat%16;if(i%2===0||noise(beat%64)>.7)tone(hz(key+BASS[i]-12),hz(key+BASS[i]-12)*.995,.24,.2,'triangle',d,tune);if(i%4===2)hiss(4200,3600,.03,.07,2,d,tune);if(i%8===4)hiss(1500,900,.05,.08,1.5,d,tune);if(beat%64>15&&noise(beat%64+9)>.52)tone(hz(key+HIGH[i]),hz(key+HIGH[i]),.3,.05,'sine',d,tune);beat++;beatAt+=len}}

/* ---------- what the rules say happened ---------- */
let banner=0,best=0,beaten=false,shake=0,flick=0,solo=false,who=0,nagged=false;
const at=(G,i)=>G.room.s.me[i],POOLN={1:'dark',2:'wet',3:'slime'},POOLP={1:'#8a4dff',2:'#5fc4ff',3:'#9cf04a'},WHY={1:'Only the lantern can cross shadows',2:'Only the rain boots can cross water',3:'Nobody can cross slime'};
function happened(e,G){switch(e.k){
  case'room':build(G);who=solo?0:who;nagged=false;fadeIn=1;say(e.def.n,e.def.tip||'');shown.where=null;break;
  case'again':build(G);fadeIn=.6;break;
  case'jump':sound('jump'+e.i);break;case'land':me[e.i].land=clamp(e.v/12);sound('land');for(let i=0;i<4;i++)puffs(at(G,e.i).x,at(G,e.i).y-.3,'#cfd6e8',1,1.2,.09);break;
  case'bulb':{const b=G.room.R.bulbs[e.b],c=e.i?BLUE:GOLD;sound('bulb'+e.i);for(let i=0;i<12;i++)drop(b.x,b.y,.2,i%3?c:'#ffffff',3.4,.12,.7);break}
  case'plate':sound(G.room.s.pl[e.b]?'plate':'off');break;case'switch':sound('switch');{const q=G.room.R.switches[e.b];for(let i=0;i<10;i++)drop(q.x,q.y+1,-.6,WHO[e.id],3,.1,.6)}break;
  case'move':sound('move',160);break;case'thud':sound('thud');shake=.15;break;case'door':sound('door');break;
  case'out':sound(POOLN[e.by]);shake=.28;puffs(e.x,e.y,POOLP[e.by],14,3,.22);for(let i=0;i<14;i++)drop(e.x,e.y+.3,.2,POOLP[e.by],4,.13,.8);if(G.phase==='run'){say(WHY[e.by],G.lesson?'':G.hearts===1?'One heart left':'');}break;
  case'back':sound('back');puffs(at(G,e.i).x,at(G,e.i).y,'#ffffff',8,1.8,.13);break;
  case'low':sound('low');say('Battery low','');break;case'empty':sound('empty');flick=1;if(G.phase==='run')say('Battery empty','You lose a heart. Here is a fresh battery');break;
  case'cleared':sound('lights');say(e.lesson?'You\'ve got it!':'Lights on!',e.lesson?'Now the real rooms begin':`+${e.p}${e.clean?' · no mistakes':''}${e.heart?' · all bulbs, one heart back':''}`,2.4);if(e.heart)setTimeout(()=>sound('heart'),700);if(e.lesson)try{localStorage.lightsTaught='1'}catch(x){}for(const i of[0,1])for(let k=0;k<26;k++)drop(at(G,i).x+J(1),at(G,i).y+1.2,.3,CONF[k%5],6,.14,1.6);break;
  case'escaped':say('You escaped the school!',`+${e.p}. Now again, with a smaller battery`,3);sound('best');break;
  case'over':sound('over');finish(G);break}}

/* ---------- the screen on top ---------- */
const HEART='<svg viewBox="0 0 24 24"><path d="M12 21C5 15 2 11.500 2 7.800 2 4.800 4.300 3 6.800 3 9 3 11 4.300 12 6.200 13 4.300 15 3 17.200 3 19.700 3 22 4.800 22 7.800 22 11.500 19 15 12 21z"/></svg>';
function say(a,b,secs){$('banner').innerHTML='<b></b><span></span>';$('banner').firstChild.textContent=a;$('banner').lastChild.textContent=b;$('banner').classList.add('on');banner=secs||(b&&b.length>8?2.6:1.5)}
const shown={},set=(k,v,f)=>{if(shown[k]!==v){shown[k]=v;f(v)}},touchy=()=>document.body.classList.contains('touch');
// the lobby explains one thing at a time, and waits until it is done
function hintOf(G){const T=touchy(),k=s=>`<kbd>${s}</kbd>`;if(!G.lesson){if(!nagged&&G.stay>70&&!G.done){return T?'Stuck? Open the pause menu to start this room over':`Stuck? Press ${k('R')} to start this room over`}return''}if(G.done)return'';const[a,b]=G.room.s.me,pressed=k=>G.room.s.pl[G.room.R.plates.findIndex(p=>p.id===k)];
  if(a.x<6&&b.x<6&&Math.max(a.x,b.x)<5)return T?(solo?'Walk with the arrows. SWITCH changes who you play':'Yellow buttons move the lantern, blue buttons move the boots'):solo?`Walk with ${k('A')} ${k('D')} and jump with ${k('W')}. Press ${k('Q')} to switch between the two`:`Lantern: ${k('A')} ${k('D')} to walk, ${k('W')} to jump. Boots: ${k('←')} ${k('→')} and ${k('↑')}`;
  if(a.x<14.4||b.x<14.4){if(b.x>=14.4||a.x>=14.4)return`Now bring ${a.x<14.4?'the lantern':'the boots'} across too`;return'The lantern can cross living shadows. The rain boots can cross water'}
  if(a.x<18.7)return pressed('1')?'The red gate is open. Walk the lantern through':'Stand on the red plate with the boots. It opens the red gate for the lantern';
  if(b.x<20.7)return pressed('2')?'The green gate is open. Walk the boots through':'Now the lantern stands on the green plate, for the boots';
  return'Each student goes to the door in their own color'}
function hud(G,dt){set('points',G.lesson?'Practice':G.score,v=>$('points').textContent=v.toLocaleString('en-US'));set('hearts',G.hearts,v=>{$('hearts').innerHTML=Array.from({length:HEARTS},(_,i)=>i<v?HEART:HEART.replace('<svg','<svg class="no"')).join('');$('hearts').setAttribute('aria-label',v+' hearts left')});
  set('charge',G.full?Math.ceil(G.left/G.full*100):100,v=>$('charge').style.width=v+'%');set('low',!!G.full&&G.left<20,v=>$('battery').classList.toggle('low',v));if(shown.where!==G.def){shown.where=G.def;$('where').textContent=G.lesson?'':`Room ${G.rooms+1+(G.done?-1:0)} · ${G.def.n}`}
  set('hint',banner>0&&!G.lesson?'':hintOf(G),v=>{$('hint').hidden=!v;$('hint').innerHTML=v});set('who',solo?who:2,v=>{document.body.classList.toggle('boots',v===1)});
  if(best&&!beaten&&!G.lesson&&G.score>best){beaten=true;sound('best');if(banner<=0)say('New best','')}if(banner>0&&(banner-=dt)<=0)$('banner').classList.remove('on')}
function finish(G){const n=G.score,info=`${G.rooms} room${G.rooms===1?'':'s'}, ${G.bulbs} bulb${G.bulbs===1?'':'s'}, reached the ${G.def.n.toLowerCase().replace(/^the /,'')}`,better=n>best,mine=G,line=better&&best?'New best! '+info:best?`${info}. Your best: ${best.toLocaleString('en-US')}`:info;if(!HOST&&better)try{localStorage.lightsBest=n}catch(e){}
  setTimeout(()=>{if(G!==mine||title)return;$('banner').classList.remove('on');$('hint').hidden=true;$('end').hidden=false;$('endscore').textContent=n.toLocaleString('en-US')+(n===1?' point':' points');$('endinfo').textContent=line;$('again').hidden=!!HOST;if(!HOST)$('again').focus()},900);
  if(HOST&&HOST.end)try{HOST.end(n)}catch(e){}   // saved now, so leaving early loses nothing
  if(HOST&&HOST.done)setTimeout(()=>{try{HOST.done(n,info)}catch(e){}},2700)}

/* ---------- controls ---------- */
const keys=new Set(),pads=new Map(),INPUT=[{x:0,jump:false},{x:0,jump:false}];let paused=false,G=null;
const MINE=['KeyA','KeyD','KeyW','KeyS','ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Space'];
addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey)return;const c=e.code;
  if(!$('start').hidden){if(c==='Enter'&&!$('go').disabled&&document.activeElement===document.body){e.preventDefault();$('go').click()}return}if(!$('end').hidden){if((c==='Enter'||c==='Space')&&!$('again').hidden){e.preventDefault();$('again').click()}return}
  const mine=MINE.includes(c);if(mine)e.preventDefault();if(e.repeat)return;if(c==='KeyM')return mute(!muted);if(c==='KeyP'||c==='Escape')return pause(!paused);if(paused){if(c==='KeyR')redo();return}if(c==='KeyR')return redo();if(solo&&(c==='KeyQ'||c==='KeyE'||c.startsWith('Shift')))return swap();if(mine)keys.add(c)});
addEventListener('keyup',e=>keys.delete(e.code));
const letGo=()=>{keys.clear();pads.clear();document.querySelectorAll('.pad .on').forEach(b=>b.classList.remove('on'))};
addEventListener('blur',()=>{letGo();if(G&&G.phase==='run'&&!title)pause(true)});document.addEventListener('visibilitychange',()=>{if(document.hidden&&G&&G.phase==='run'&&!title)pause(true)});
$('view').addEventListener('contextmenu',e=>e.preventDefault());$('view').addEventListener('pointerdown',e=>{e.preventDefault();focus();if(e.pointerType==='touch'&&!touchy()){document.body.classList.add('touch');resize()}});
// thumbs may slide from one button to the next
const press=e=>{const b=document.elementFromPoint(e.clientX,e.clientY),k=b&&b.dataset?b.dataset.k:null,was=pads.get(e.pointerId);if(k===was)return;pads.set(e.pointerId,k);document.querySelectorAll('.pad [data-k]').forEach(q=>q.classList.toggle('on',[...pads.values()].includes(q.dataset.k)))};
for(const id of['padL','padR']){$(id).addEventListener('pointerdown',e=>{e.preventDefault();if(e.target.id==='swap'){swap();return}if(e.target.releasePointerCapture)try{e.target.releasePointerCapture(e.pointerId)}catch(x){}press(e)});$(id).addEventListener('contextmenu',e=>e.preventDefault())}
addEventListener('pointermove',e=>{if(pads.has(e.pointerId))press(e)});const up=e=>{if(pads.delete(e.pointerId))document.querySelectorAll('.pad [data-k]').forEach(q=>q.classList.toggle('on',[...pads.values()].includes(q.dataset.k)))};addEventListener('pointerup',up);addEventListener('pointercancel',up);
function swap(){if(!solo||paused||!G||G.phase!=='run')return;who=1-who;keys.clear();sound('swap')}
function redo(){if(!G||G.phase!=='run'||G.done||title)return;pause(false);nagged=true;G.again();for(const e of G.events.splice(0))happened(e,G)}
$('go').onclick=()=>begin(false);$('solo').onclick=()=>begin(true);$('again').onclick=()=>{$('end').hidden=true;begin(solo)};$('mute').onclick=()=>{mute(!muted);$('mute').blur()};$('pausebtn').onclick=()=>{pause(!paused);$('pausebtn').blur()};$('resume').onclick=()=>pause(false);$('redo').onclick=redo;
function pause(on){if(on&&(!G||G.phase!=='run'||title))return;paused=on;$('paused').hidden=!on;if(!on){letGo();focus()}}
let input=()=>{const h=new Set(pads.values()),A=[keys.has('KeyA'),keys.has('KeyD'),keys.has('KeyW')],B=[keys.has('ArrowLeft'),keys.has('ArrowRight'),keys.has('ArrowUp')],T=i=>[h.has(i+'l'),h.has(i+'r'),h.has(i+'u')];
  if(solo){const l=A[0]||B[0]||h.has('0l'),r=A[1]||B[1]||h.has('0r'),j=A[2]||B[2]||keys.has('Space')||h.has('1u');INPUT[who]={x:(r?1:0)-(l?1:0),jump:j};INPUT[1-who]={x:0,jump:false}}
  else for(const[i,q]of[[0,A],[1,B]]){const t=T(i);INPUT[i]={x:(q[1]||t[1]?1:0)-(q[0]||t[0]?1:0),jump:q[2]||t[2]||!i&&keys.has('Space')}}return INPUT};

/* ---------- drawing one moment ---------- */
let title=true,fadeIn=0,camX=W/2,stepT=0;const place=[{x:0,y:0},{x:0,y:0}],nightH=1.35,nightS=1.0,day=new THREE.Color('#fff4dc'),moon=new THREE.Color('#b9c9ff'),skyN=new THREE.Color('#a9bcff'),skyD=new THREE.Color('#ffffff'),gN=new THREE.Color('#39406e'),gD=new THREE.Color('#b7a48c');
function draw(G,dt,t,L){const Q=view.Q,s=G.room.s;for(const p of me)drawStudent(G,p,L.me[p.i],dt,t);
  // the light comes back with a flicker
  const on=G.done>0?(G.lesson?2.2:3)-G.done:-1,want=on<0?0:on<.05?.8:on<.13?.1:on<.2?.9:on<.34?.15:1;view.lit+=(want-view.lit)*(on<0?1-Math.exp(-dt*6):.75);flick=Math.max(0,flick-dt*1.2);const l=view.lit,dim=1-flick*.7*(CALM?1:.5+.5*Math.sin(t*40));
  hemi.intensity=mix(nightH,2.1,l)*dim;hemi.color.lerpColors(skyN,skyD,l);hemi.groundColor.lerpColors(gN,gD,l);sun.intensity=mix(nightS,2.3,l)*dim;sun.color.lerpColors(moon,day,l);view.tubeM.color.setRGB(mix(.05,2.2,l),mix(.06,2.1,l),mix(.13,1.9,l));view.beamM.opacity=.1*(1-l);
  for(const k in poolM)poolM[k].uniforms.t.value=t;const gone=on<0?0:ease((on-.3)/.7);poolM.d.uniforms.sink.value=gone;   // the living shadows cannot stand the light
  view.movers.forEach((v,i)=>{const m=v.m,k=L.mv[i];v.g.position.x=m.x+m.dx*k+m.w/2;v.g.position.y=m.y+m.dy*k+(m.k==='lift'?.02:0);if(m.k==='gate'){const f=1-k*m.dy/m.h;v.g.children[0].scale.y=f;for(const q of v.g.children.slice(1)){q.visible=f>.5;q.position.y=q.userData.y*f}}});
  view.plates.forEach((p,i)=>{p.k+=((s.pl[i]?1:0)-p.k)*(1-Math.exp(-dt*18));p.top.position.y=-.075*p.k;p.top.children[0].material.emissiveIntensity=.35+p.k*.9});
  view.switches.forEach((p,i)=>{p.k+=((s.sw[i]?1:0)-p.k)*(1-Math.exp(-dt*14));p.h.rotation.x=mix(-.5,.5,p.k);p.h.position.y=-.1+p.k*.12;p.h.material.emissiveIntensity=.4+p.k});
  const ids=G.room.on();for(const c of view.cables)c.m.material.color.copy(c.c).multiplyScalar(ids.includes(c.id)?1.15:.3);
  view.crates.forEach((g,i)=>g.position.set(L.cr[i].x,L.cr[i].y,0));
  view.doors.forEach((d,i)=>{const a=s.me[i].at||G.done?1:0;d.open+=(a-d.open)*(1-Math.exp(-dt*9));d.leaf.rotation.y=-d.open*1.9;halo.put(d.g.position.x,d.g.position.y+1.1,BACK+.6,0,0,0,3.2+d.open,3.6+d.open,1,col.copy(i?blueC:goldC).multiplyScalar(.35+d.open*.4))});
  Q.bulbs.forEach((b,i)=>{if(s.got[i])return;const y=b.y+Math.sin(t*2.4+i*1.3)*.07,c=b.who?blueC:goldC;bulbG.put(b.x,y,.1,0,t*1.2+i,0,1.15,1.15,1.15,c);bulbB.put(b.x,y+.02,.1,0,t*1.2+i,0,1.15);halo.put(b.x,y+.15,.12,0,0,0,1.5+Math.sin(t*5+i)*.1,undefined,1,c)});
  halo.put(lantern.position.x,lantern.position.y-.28,.5,0,0,0,lantern.visible?2.4:.001,undefined,1,goldC);
  // the shadows look at whoever comes near, and shrink from the lantern
  for(const e of view.eyes){const d=Math.hypot(L.me[0].x-e.x,(L.me[0].y-e.y)*2),away=s.me[0].out?1:clamp((d-.5)/1.3),bl=Math.sin(t*1.7+e.s*20)>.96?.08:1,h=away*(1-gone)*(.8+.2*Math.sin(t*2+e.s*9)),look=clamp((L.me[1].x-e.x)*.1,-.05,.05);if(h>.03){armG.put(e.x-.28,e.y-.16,e.z,0,e.s*6,Math.sin(t*2.6+e.s*8)*.25,1.2,h*1.35,1.2);armG.put(e.x+.3,e.y-.16,e.z+.45,0,e.s*3+2,Math.sin(t*2.1+e.s*5)*.3,.95,h*.95,.95);const y=e.y-.02+h*.12;for(const q of[-.13,.13])eyeG.put(e.x+q+look,y,.45+e.z*.3,0,look*4,0,h*1.25,h*bl*1.25,h)}}
  for(const p of view.bubbles)for(let i=0;i<p.w*(p.k==='s'?3:1);i++){const life=t*(.5+noise(i+p.x)*.4)+noise(i*3+p.x),k=life%1,x=p.x+.15+noise(i*5+p.x+Math.floor(life)*1.7)*(p.w-.3);orbs.put(x,p.y-.13+(p.k==='s'?.05*k:0),.75-noise(i*9)*1.5,0,0,0,(p.k==='s'?.1:.045)*Math.sin(k*PI),undefined,undefined,col.set(p.k==='s'?'#c8ff6a':'#c9f2ff'))}
  let blow=0;for(const q of view.fans){const f=q.f,o=G.room.works(f)?1:0;q.k+=(o-q.k)*(1-Math.exp(-dt*5));blow=Math.max(blow,q.k);if(q.k>.05)for(let i=0;i<16;i++){const k=(t*(1+noise(i)*.5)+noise(i*3))%1,x=f.x+.25+noise(i*7)*(f.w-.5);windM.put(x,f.y+k*f.h,-.8+noise(i*5)*1.4,0,0,0,.035,.5+noise(i)*.6*q.k,1)}}for(const b of view.blades||[]){const q=view.fans.find(x=>x.f===b.f);b.b.rotation.y+=dt*q.k*22}
  if(wind)wind.gain.value+=((title||paused?0:blow*.07)-wind.gain.value)*.1;
  for(let i=bits.length;i--;){const p=bits[i];p.l-=dt;if(p.l<=0){bits.splice(i,1);continue}p.vy-=11*dt;p.vx*=1-dt*1.5;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;p.r+=p.w*dt;const f=Math.min(1,p.l*4)*p.s;drops.put(p.x,p.y,p.z,p.r,p.r*1.3,p.r*.7,f,f,f,p.c)}
  for(let i=smoke.length;i--;){const p=smoke[i];p.l-=dt;if(p.l<=0){smoke.splice(i,1);continue}p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=1-dt*3;orbs.put(p.x,p.y,p.z,0,0,0,p.s*Math.sin(clamp(p.l/p.t)*PI*.9+.2),undefined,undefined,p.c)}
  for(const a of all)a.done();
  shake=Math.max(0,shake-dt);const sh=CALM?0:shake*.5;fit(L,dt);camera.position.x+=J(sh);camera.position.y+=J(sh);
  fadeIn=Math.max(0,fadeIn-dt*2.6);const f=Math.max(fadeIn,G.done>0&&G.done<.35?1-G.done/.35:0);set('fade',f.toFixed(2),v=>$('fade').style.opacity=v);R.render(scene,camera)}
/* the whole room is on the screen, under the bar at the top and clear of the touch buttons. A tall screen shows a part of it and follows */
const box4={t:50,b:0,s:0,w:W-.3};
function fit(L,dt){const w=innerWidth,h=innerHeight,T=Math.tan(camera.fov*PI/360),iw=w-box4.s*2,ih=h-box4.t-box4.b,tile=Math.min(iw/box4.w,ih/(H-.25)),D=h/tile/2/T;let x=W/2;
  if(box4.w<W-2){const half=box4.w/2;x=clamp(L.me[who].x,half-.25,W-half+.25);camX+=(x-camX)*(1-Math.exp(-dt*6));x=camX}
  const up=.3;camera.position.set(x,H/2+Math.sin(up)*D,Math.cos(up)*D);camera.lookAt(x,H/2-.05,0);camera.near=D-12;camera.far=D+14;camera.setViewOffset(w,h,0,-(box4.t-box4.b)/2,w,h)}

/* ---------- keeping up on slow computers: extra sharpness and shadows go first, but the picture never gets coarser than the screen's own size ---------- */
const DPR=devicePixelRatio||1,TIER=[[Math.min(2,DPR),2048],[Math.min(1.5,DPR),1024],[Math.min(1.25,DPR),1024],[Math.min(1,DPR),1024],[Math.min(1,DPR),0]];let tier=0,times=[],first=0,settled=false;
function quality(l){tier=clamp(l,0,TIER.length-1);const[p,s]=TIER[tier],lit=sun.castShadow!==s>0;R.setPixelRatio(p);sun.castShadow=s>0;if(lit)noShade.back();if(s&&sun.shadow.mapSize.x!==s){sun.shadow.mapSize.set(s,s);sun.shadow.map&&sun.shadow.map.dispose();sun.shadow.map=null}resize();if(lit&&G)for(let i=0;i<2;i++)R.render(scene,camera)}   // without shadows everything needs other shaders, and the student is missing from the first picture made with them
function resize(){const w=innerWidth,h=Math.max(1,innerHeight),t=touchy();R.setSize(w,h,false);camera.aspect=w/h;box4.t=h<430?42:50;box4.s=t&&w/h>=1.7?130:0;box4.b=t&&w/h<1.7?(solo?96:150):0;box4.w=solo&&(w-box4.s*2)/(h-box4.t-box4.b)<1.05?15:W-.3}   // one player on a tall screen: closer, and it follows
addEventListener('resize',resize);
// the middle one of 80 frames counts, so a short hitch changes nothing. If less detail does not make it faster (a 30 Hz screen, a battery saver), the sharp picture comes back
const noShade=lighter(R,scene,camera,sun);
function pace(ms){if(settled||title||paused||ms>200)return;noShade.step();times.push(ms);if(times.length<80)return;const mid=times.sort((a,b)=>a-b)[40];times=[];first||=mid;if(mid<=23){settled=tier>0;return}if(tier<TIER.length-1){noShade.ask();const to=nextStep(TIER,tier);return to<TIER.length-1||noShade.done?quality(to):0}settled=true;if(mid>first*.85)quality(0)}

/* ---------- playing ---------- */
let was=0,left=0,clock=0,hold=false,before=null;
// the rules move in steps of 1/60 s and the screen may not, so everything is drawn between its last two places
const snap=G=>{const s=G.room.s;return{room:G.room,me:s.me.map(p=>({x:p.x,y:p.y})),mv:s.mv.slice(),cr:s.cr.map(c=>({x:c.x,y:c.y}))}};
function between(a,b,k){if(!a||a.room!==b.room)return b;const p=(q,r)=>Math.hypot(q.x-r.x,q.y-r.y)>1?r:{x:mix(q.x,r.x,k),y:mix(q.y,r.y,k)};return{me:b.me.map((r,i)=>p(a.me[i],r)),mv:b.mv.map((r,i)=>mix(a.mv[i],r,k)),cr:b.cr.map((r,i)=>p(a.cr[i],r))}}
function feet(G,dt){stepT-=dt;if(stepT>0)return;for(const p of G.room.s.me)if(p.gr&&Math.abs(p.vx)>2&&!p.out){stepT=.17;sound(p.push?'push':p.wet?'wade':'step',90);return}}
function advance(dt){clock+=paused?0:dt;if(!title&&!paused){const I=input();left=Math.min(left+dt,.1);while(left>=1/60-1e-6){before=snap(G);G.step(1/60,I);left-=1/60;for(const e of G.events.splice(0))happened(e,G)}music(G);feet(G,dt)}
  const now=snap(G);draw(G,paused?0:dt,clock,title||hold||paused?now:between(before,now,clamp(left*60)));if(!title)hud(G,dt)}
function frame(n){requestAnimationFrame(frame);if(hold||!G||me.length<2)return;const ms=n-was;was=n;advance(Math.min(.05,ms/1000));pace(ms)}
function wipe(){bits.length=smoke.length=0;left=0;before=null;flick=0;shake=0}
function begin(alone){solo=alone;who=0;document.body.classList.toggle('solo',solo);let known=false;try{best=HOST?HOST.best||0:+localStorage.lightsBest||0;known=best>0||localStorage.lightsTaught==='1'}catch(e){best=0}title=false;audio();if(AC&&AC.state==='suspended')AC.resume();$('start').hidden=true;document.body.classList.add('live');wipe();G=newGame(Math.random,{teach:!known});beaten=false;beat=0;$('banner').classList.remove('on');banner=0;
  for(const k in shown)delete shown[k];G.start();for(const e of G.events.splice(0))happened(e,G);letGo();paused=false;$('paused').hidden=true;resize();focus();was=performance.now()}
(async()=>{try{mute(muted);fetchLooks([HOST&&HOST.look||LOOK,FRIEND]);early(R,scene,camera);if(matchMedia('(pointer:coarse)').matches)document.body.classList.add('touch');const bar_=v=>$('bar').style.width=v*100+'%';bar_(.2);const mine=HOST&&HOST.look||LOOK;await Promise.all([student(mine,0),student(FRIEND,1)]);bar_(.8);G=newGame(()=>.4,{only:'lockers',flip:false});G.start();G.events.length=0;const s=G.room.s;s.me[0].x=12.4;s.me[0].y=5;s.me[0].face=-1;s.me[1].x=17.4;s.me[1].y=5;s.me[1].face=-1;build(G);quality(0);
    // everything is drawn once now, so nothing has to be prepared in the middle of a room
    for(const a of all){a.put(0,-300,0,0,0,0,.01);a.done()}for(const k in poolM){const q=new THREE.Mesh(poolGeo({x:0,y:-300,w:1}),poolM[k]);scene.add(q);await programs(R,scene,camera);scene.remove(q)}bar_(1);draw(G,.016,0,snap(G));requestAnimationFrame(frame);$('go').disabled=false;$('go').innerHTML='Two players<small></small>';$('go').querySelector('small').textContent=touchy()?'Share this screen':'Share this keyboard';$('solo').hidden=false;$('load').hidden=true;$('go').focus()}
  catch(e){console.error(e);$('load').hidden=true;$('go').textContent='Try again';$('go').disabled=false;$('go').onclick=()=>location.reload()}})();
// for the tests in tools/lights: stop the clock and step it by hand
if(QS.has('test'))window.LIGHTS={get G(){return G},set G(g){wipe();G=g;for(const e of G.events.splice(0))happened(e,G)},THREE,begin,advance,INPUT,quality:l=>{settled=true;quality(l)},R,scene,camera,newGame,SIZE,me:()=>me,get view(){return view},get who(){return who},hold:v=>{hold=v},set auto(f){input=f},get tier(){return tier},pace};
