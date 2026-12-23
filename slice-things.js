/* Everything in Slice Day that can be cut. Each thing is a few simple shapes; halves() cuts them down the middle and paints what is inside, so a cut melon is red with seeds.
   A color that starts with T is the color the thing is dyed with (T.8 is the same a little darker); the material in dye() mixes it in. */
import * as THREE from './three.module.min.js';
import {mergeGeometries} from './three-bgu.js';
const PI=Math.PI,V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),tmp=new THREE.Color();
export const paintOf=c=>{if(c[0]==='T'){const s=c.length>1?+c.slice(1):1;return[2+s,2+s,2+s]}tmp.set(c);return[tmp.r,tmp.g,tmp.b]};
// vertex colors above 2 take the dye of their copy
export function dye(o={}){const m=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.55,...o});m.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <color_vertex>','#include <color_vertex>\n#ifdef USE_INSTANCING_COLOR\nvColor.rgb=color.r>1.5?(color.rgb-2.)*instanceColor.rgb:color.rgb;\n#endif')};m.customProgramCacheKey=()=>'dye';return m}
const rod=(a,b,h,n=20)=>new THREE.CylinderGeometry(a,b,h,n),orb=(n=26)=>new THREE.SphereGeometry(1,n,18);
function slab(w,h,d,r=.08,b=.035){const s=new THREE.Shape(),x=w/2-b,y=h/2-b;r=Math.min(r,x,y);s.moveTo(-x+r,-y);s.lineTo(x-r,-y);s.quadraticCurveTo(x,-y,x,-y+r);s.lineTo(x,y-r);s.quadraticCurveTo(x,y,x-r,y);s.lineTo(-x+r,y);s.quadraticCurveTo(-x,y,-x,y-r);s.lineTo(-x,-y+r);s.quadraticCurveTo(-x,-y,-x+r,-y);const g=new THREE.ExtrudeGeometry(s,{depth:d-b*2,bevelThickness:b,bevelSize:b,bevelSegments:2,curveSegments:4});return g.translate(0,0,-d/2+b)}
const starShape=(R,r)=>{const s=new THREE.Shape();for(let i=0;i<10;i++){const a=i/10*PI*2+PI/2,q=i%2?r:R;s[i?'lineTo':'moveTo'](Math.cos(a)*q,Math.sin(a)*q)}return s};
/* one shape: g geometry, c color (or a function of the place), at, size, in: the layers seen when cut [high, deep, color], seeds: dots on the cut */
const P=(g,c,o={})=>({g,c,...o});
const stripes=v=>{const a=Math.atan2(v.z,v.x),w=Math.sin(a*9+Math.sin(v.y*7)*.6);return w>.25?'#1f7a3a':w>-.1?'#3da34d':'#6cc45a'};
const fruit=(r,c,inside,o={})=>P(orb(),c,{size:r,in:inside,...o}),leaf=(x,y,z=0)=>P(orb(10),'#4fae4a',{at:[x,y,z],size:[.17,.05,.09]}),stem=(y)=>P(rod(.03,.04,.16,8),'#7a5230',{at:[.0,y,0]});
export const THINGS={
  pencil:()=>[P(rod(.18,.18,1.18,6),'T',{at:[0,-.03,0],in:[[1,1,'T.85'],[1,.76,'#f0cb98'],[1,.26,'#33363f']]}),P(rod(.045,.18,.36,6),'#f2cf9b',{at:[0,.74,0],in:[[1,1,'#f0cb98'],[.96,.28,'#33363f']]}),P(rod(0,.047,.1,6),'#33363f',{at:[0,.9,0]}),P(rod(.185,.185,.16,14),'#cfd6e0',{at:[0,-.7,0]}),P(rod(.17,.17,.19,14),'#ff8fab',{at:[0,-.86,0]})],
  crayon:()=>[P(rod(.23,.23,.98),'T',{at:[0,-.18,0],in:[[1,1,'T.9'],[1,.9,'T1.15']]}),P(rod(.235,.235,.1),'#2b2d38',{at:[0,.13,0]}),P(rod(.235,.235,.1),'#2b2d38',{at:[0,-.5,0]}),P(rod(.09,.17,.34),'T1.1',{at:[0,.48,0]})],
  marker:()=>[P(rod(.22,.23,1),'#f7f8fb',{at:[0,-.3,0],in:[[1,1,'#dfe4ee'],[.94,.72,'T1.1']]}),P(rod(.232,.232,.3),'T',{at:[0,-.3,0]}),P(rod(.2,.235,.6),'T',{at:[0,.5,0],in:[[1,1,'T.8'],[.86,.7,'#f7f8fb'],[.6,.3,'T']]})],
  roll:()=>[P(rod(.31,.31,1.7,26),v=>Math.floor((v.y+.85)/.34)%2?'#ffffff':'T',{fine:10,in:[[1,1,'#ffffff'],[1,.84,'T.95'],[1,.68,'#ffffff'],[1,.52,'T.95'],[1,.36,'#ffffff'],[1,.2,'#9c7a58']]})],
  glue:()=>[P(rod(.29,.3,.86),'#ffffff',{at:[0,-.22,0],in:[[1,1,'#e8ecf4'],[.94,.8,'#fbf6e0']]}),P(rod(.303,.303,.42),'T',{at:[0,-.24,0]}),P(rod(.26,.3,.42),'T1.1',{at:[0,.42,0],in:[[1,1,'T.85'],[.8,.8,'#fbf6e0']]})],
  carrot:()=>[P(rod(.24,.1,1.16),'#ff8a24',{at:[0,-.22,0],in:[[1,1,'#ff9b3a'],[.97,.42,'#ffc163']]}),P(orb(18),'#ff8a24',{at:[0,.36,0],size:[.24,.1,.24]}),...[[0,.63,0,.2],[-.12,.58,.05,.16],[.12,.58,.05,.16],[-.05,.57,-.11,.15],[.06,.56,.12,.13]].map(([x,y,z,h],i)=>P(orb(10),i%2?'#5fc054':'#4fae4a',{at:[x,y,z],size:[.075,h,.07]}))],
  milk:()=>[P(slab(.78,.92,.66,.03,.025),'#ffffff',{at:[0,-.19,0],in:[[1,1,'#e3e9f4'],[.93,.92,'#fffdf4']]}),P(slab(.785,.4,.665,.03,.025),'T',{at:[0,-.36,0]}),P(new THREE.ExtrudeGeometry(new THREE.Shape([[-.33,0],[.33,0],[0,.29]].map(q=>new THREE.Vector2(...q))),{depth:.76,bevelEnabled:false}).translate(0,0,-.38).rotateY(PI/2),'T.95',{at:[0,.26,0]}),P(slab(.76,.14,.06,.02,.015),'#ffffff',{at:[0,.57,0]})],
  eraser:()=>[P(slab(1.15,.58,.72,.12,.05),'#ffffff',{in:[[1,1,'#f3eef0'],[.9,.92,'#ffffff']]}),P(slab(.7,.6,.74,.08,.03),'T',{at:[.22,0,0]})],
  clay:()=>[P(slab(.95,.8,.8,.16,.08),'T',{in:[[1,1,'T.85'],[.9,.9,'T1.12']]})],
  sticky:()=>[-1,0,1].map(i=>P(slab(.95-(i===0?.02:0),.2,.92,.02,.012),i===0?'T1.12':i>0?'T':'T.88',{at:[i*.015,i*.206,0]})),
  sponge:()=>[P(slab(1.25,.44,.8,.1,.05),'#ffd84a',{at:[0,-.09,0],in:[[1,1,'#f5c93a'],[.92,.94,'#ffe27a']],seeds:[16,.035,'#d9a820']}),P(slab(1.25,.18,.8,.05,.03),'#3f9d63',{at:[0,.22,0]})],
  apple:()=>[fruit([.47,.42,.47],'T',[[1,1,'T.9'],[.93,.93,'#fff6d8'],[.4,.34,'#f3e3ae']],{at:[0,-.04,0],seeds:[2,.045,'#5a3420',.22]}),stem(.41),leaf(.15,.44)],
  orange:()=>[fruit([.47,.44,.47],'#ff9420',[[1,1,'#ff9420'],[.93,.93,'#fff0d2'],[.85,.85,'#ffab3d']],{at:[0,-.02,0],spokes:'#ffe3b0'}),leaf(.08,.43)],
  kiwi:()=>[fruit([.4,.37,.38],'#8a6238',[[1,1,'#8a6238'],[.94,.94,'#8fd04a'],[.36,.36,'#f4f7d0']],{seeds:[14,.024,'#23301a',.52]})],
  cheese:()=>[P(slab(1.15,.62,.8,.04,.03),'#ffcf3f',{in:[[1,1,'#f5b92a'],[.95,.95,'#ffe07a']],seeds:[5,.075,'#eab42c']}),...[[-.3,.1,.4],[.25,-.1,.4],[.02,.16,.41],[-.1,-.16,.4]].map(([x,y,z],i)=>P(orb(12),'#e9ae24',{at:[x,y,z-.01],size:[.09+i%2*.03,.09+i%2*.03,.02]}))],
  bread:()=>[P(slab(1.2,.62,.8,.24,.09),'#c98645',{at:[0,-.03,0],in:[[1,1,'#c98645'],[.88,.9,'#fff0cf']],seeds:[9,.026,'#ecd3a0']}),...[-.33,0,.33].map(x=>P(orb(12),'#f0c98a',{at:[x,.27,0],size:[.07,.06,.3]}))],
  melon:()=>[fruit([.875,.75,.8],stripes,[[1,1,'#2f8f45'],[.94,.94,'#eef6cf'],[.87,.87,'#ff5562'],[.5,.5,'#ff6f78']],{seeds:[15,.04,'#2a1c1c',.62]})],
  ream:()=>[P(slab(1.7,1.2,1.1,.02,.015),v=>Math.floor((v.y+.6)/.05)%2?'#d9e0ee':'#ffffff',{fine:24,in:[[1,1,'#f4f7fd']],lines:'#d3dbea'}),P(slab(.5,1.22,1.12,.02,.015),'T',{at:[-.32,0,0]})],
  lantern:()=>[P(orb(16),v=>Math.floor((Math.atan2(v.z,v.x)+PI)/PI*8)%2?'T1.12':'T',{size:[.5,.42,.5],in:[[1,1,'T.8'],[.93,.93,'#fff3c4']]}),P(rod(.17,.17,.1),'#ffd23a',{at:[0,.45,0]}),P(rod(.17,.17,.1),'#ffd23a',{at:[0,-.43,0]})],
  star:()=>[P(new THREE.ExtrudeGeometry(starShape(.47,.22),{depth:.14,bevelThickness:.08,bevelSize:.04,bevelSegments:2}).translate(0,0,-.07),'T',{in:[[1,1,'T.85'],[.84,.7,'#fff8e2']]})],
  gift:()=>[P(slab(1.05,.86,1,.05,.04),'T',{at:[0,-.14,0],in:[[1,1,'T.8'],[.92,.92,'#fff3c4']]}),P(slab(1.15,.22,1.1,.05,.03),'T1.1',{at:[0,.26,0]}),P(slab(.2,1.02,1.12,.01,.01),'#ffd23a',{at:[0,-.08,0]}),...[-1,1].map(s=>P(orb(14),'#ffd23a',{at:[s*.17,.46,0],size:[.18,.11,.1]}))]};
const add=(g,colors)=>{g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));for(const k in g.attributes)if(!['position','normal','color'].includes(k))g.deleteAttribute(k);return g};
function placed(p){let g=p.g.index?p.g.toNonIndexed():p.g.clone();const n=()=>g.attributes.position.count;
  if(p.fine){// more rows, so a pattern can change on the way up
    g.computeBoundingBox();const b=g.boundingBox,l=[];for(let i=0;i<p.fine;i++){const a=b.min.y+(b.max.y-b.min.y)*i/p.fine,e=b.min.y+(b.max.y-b.min.y)*(i+1)/p.fine;l.push(clip(clip(g,[0,1,0],a-(i?0:1),1).g,[0,1,0],e+(i===p.fine-1?1:0),-1).g)}g=mergeGeometries(l)}
  const c=new Float32Array(n()*3),pos=g.attributes.position;for(let i=0;i<n();i+=3){const v=V((pos.getX(i)+pos.getX(i+1)+pos.getX(i+2))/3,(pos.getY(i)+pos.getY(i+1)+pos.getY(i+2))/3,(pos.getZ(i)+pos.getZ(i+1)+pos.getZ(i+2))/3),q=paintOf(typeof p.c==='function'?p.c(v):p.c);for(let k=0;k<3;k++)c.set(q,(i+k)*3)}
  add(g,c);const s=p.size?(p.size.length?p.size:[p.size,p.size,p.size]):[1,1,1];g.applyMatrix4(new THREE.Matrix4().compose(V(...(p.at||[0,0,0])),new THREE.Quaternion(),V(...s)));g.computeBoundingBox();return g}
// what lies on one side of a plane, and the points where the plane goes through
function clip(g,n,d,side){const at=g.attributes,names=Object.keys(at).filter(k=>['position','normal','color'].includes(k)),out={},pts=[];for(const k of names)out[k]=[];const pos=at.position,D=i=>(pos.getX(i)*n[0]+pos.getY(i)*n[1]+pos.getZ(i)*n[2]-d)*side,get=i=>names.map(k=>[at[k].getX(i),at[k].getY(i),at[k].getZ(i)]),mix=(a,b,t)=>a.map((q,j)=>q.map((v,k)=>v+(b[j][k]-v)*t));
  for(let i=0;i<pos.count;i+=3){const v=[i,i+1,i+2].map(j=>({d:D(j),v:get(j)})),poly=[];for(let j=0;j<3;j++){const a=v[j],b=v[(j+1)%3];if(a.d>=0)poly.push(a.v);if(a.d>=0!==b.d>=0){const m=mix(a.v,b.v,a.d/(a.d-b.d));poly.push(m);pts.push(m[0])}}for(let j=2;j<poly.length;j++)for(const q of[poly[0],poly[j-1],poly[j]])names.forEach((k,m)=>out[k].push(...q[m]))}
  const r=new THREE.BufferGeometry();for(const k of names)r.setAttribute(k,new THREE.Float32BufferAttribute(out[k],3));return{g:r,pts}}
let sd=5;const rnd=()=>((sd=(sd*16807)%2147483647)/2147483647);
/* the inside: layers of color, each a little further out than the one before, then seeds, spokes or lines */
function inside(p,pts,side,x){if(pts.length<3)return[];const cy=pts.reduce((a,q)=>a+q[1],0)/pts.length,cz=pts.reduce((a,q)=>a+q[2],0)/pts.length,ang=q=>Math.atan2(q[2]-cz,q[1]-cy),l=[...pts].sort((a,b)=>ang(a)-ang(b)).filter((q,i,a)=>!i||Math.hypot(q[1]-a[i-1][1],q[2]-a[i-1][2])>1e-4),pos=[],col=[];
  const tri=(a,b,c,color)=>{pos.push(...(side>0?[a,c,b]:[a,b,c]).flatMap(q=>[x*side,q[0],q[1]]));for(let i=0;i<3;i++)col.push(...paintOf(color))},H=Math.max(...l.map(q=>Math.abs(q[1]-cy))),W=Math.max(...l.map(q=>Math.abs(q[2]-cz)));
  for(const[sy,sz,c]of p.in||[[1,1,typeof p.c==='string'?p.c:'#ffffff']]){for(let i=0;i<l.length;i++){const a=l[i],b=l[(i+1)%l.length],m=q=>[cy+(q[1]-cy)*sy,cz+(q[2]-cz)*sz];tri([cy,cz],m(a),m(b),c)}x-=.003}
  if(p.spokes)for(let i=0;i<9;i++){const a=i/9*PI*2,s=Math.sin(a),c=Math.cos(a),w=.016;tri([cy,cz],[cy+c*H*.84+s*w,cz+s*W*.84-c*w],[cy+c*H*.84-s*w,cz+s*W*.84+c*w],p.spokes)}
  if(p.lines)for(let i=0;i<14;i++){const y=cy-H+(i+.7)/14.4*H*2;tri([y,cz-W],[y+.02,cz+W],[y,cz+W],p.lines);tri([y,cz-W],[y+.02,cz-W],[y+.02,cz+W],p.lines)}
  if(p.seeds){const[n,r,c,at]=p.seeds;for(let i=0;i<n;i++){const a=i/n*PI*2+(at?0:rnd()*2),q=at?at*(i%2&&n>8?.78:1):.15+rnd()*.65,y=cy+Math.cos(a)*H*q,z=cz+Math.sin(a)*W*q;for(let k=0;k<8;k++){const u=k/8*PI*2,v=(k+1)/8*PI*2;tri([y,z],[y+Math.cos(u)*r*1.4,z+Math.sin(u)*r],[y+Math.cos(v)*r*1.4,z+Math.sin(v)*r],c)}}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(pos.map((_,i)=>i%3?0:-side),3));return[add(g,col)]}
/* the whole thing, and its left and right half. A corner that lies exactly on the cut is noticed from one side only, so the outline is made of what both sides saw.
   The first shape is the body: its inside lies outermost, and the insides of labels, lids and ribbons lie under it, each a little deeper, so no two colors share a place */
export function shapes(k){const ps=THINGS[k]().map(p=>{const g=placed(p),l=clip(g,[1,0,0],0,-1),r=clip(g,[1,0,0],0,1);return{p,g,l:l.g,r:r.g,pts:[...l.pts,...r.pts]}});let x=0;for(const o of[...ps].reverse()){o.x=x;if(o.pts.length>2)x-=.003*((o.p.in||[0]).length+1)}
  const half=side=>mergeGeometries(ps.flatMap(o=>{const h=side<0?o.l:o.r;return h.attributes.position.count?[h,...inside(o.p,o.pts,side,o.x)]:[]}));return{all:mergeGeometries(ps.map(o=>o.g)),left:half(-1),right:half(1)}}
