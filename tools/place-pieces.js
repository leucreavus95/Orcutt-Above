/* Finds free places for the village pieces, the landmarks, the docks and the boats, and prints the tables for realm-pieces.js.
   It needs the world as it stands (houses, trees, benches, chests), so it runs inside realm3d.html after every village was visited:
     const m=await import('./tools/place-pieces.js');console.log(m.table(__env,__rl3))
   The landmarks and docks are kept where they are once they have a place. Clear MARKS and DOCKS there to look again, and run it twice:
   trees make room for a landmark, and the villages are filled after that.
   Nothing may stand on a road or a walkway, in front of a door or a sign, or against a tree, a rock or a chest. */
import {boxGap,HOUSES} from '../realm-village.js';
import {SIZE,MARKS,DOCKS} from '../realm-pieces.js';
const seg=(px,py,ax,ay,bx,by)=>{const dx=bx-ax,dy=by-ay,l=dx*dx+dy*dy||1,t=Math.max(0,Math.min(1,((px-ax)*dx+(py-ay)*dy)/l));return Math.hypot(px-ax-dx*t,py-ay-dy*t)};
const r2=v=>+v.toFixed(2);
export function plan(E,W){const{PADS,CAMPS,roadDist,sampleLand,M2,W2,regAt,ROADS}=E,V=W.VILLAGE,land=(x,z)=>sampleLand(...M2(x,z)),used=[];
  const G=W.gather,busy=[...(G.benches||[]),...(G.stands||[]),...(G.ferries||[]),...(G.fires||[])];
  const chest=(x,z)=>Math.min(...W.hidden.map(h=>Math.hypot(h.x-x,h.z-z)));
  const ST=W.data().story||{},folk=[...(ST.folk||[]),...(ST.spots||[]).map(s=>[s.x,s.y])].map(q=>W.spotAt(...q)),people=(x,z)=>Math.min(99,...folk.map(([a,b])=>Math.hypot(a-x,b-z)));
  // how much room there is round a spot, less than 0 if something is in the way
  const free=(x,z,R,o={})=>{let g=9;const need=(d,n)=>{g=Math.min(g,d-n)};
    if(land(x,z)<.72)return -9;need(roadDist(x,z),R+(o.road||1.5));if(g<0)return g;
    for(const P of PADS)need(Math.hypot(P.x-x,P.z-z),P.n.t==='town'?R+(o.square||5.4):R+7);if(g<0)return g;
    for(const c of CAMPS)need(Math.hypot(c.x-x,c.z-z),c.r+R+1);
    for(const q of V){if(Math.hypot(q.x-x,q.z-z)>40)continue;need(boxGap(q,x,z),R+(q===o.by?.05:.9));for(let i=1;i<q.walk.length;i++)need(seg(x,z,...q.walk[i-1],...q.walk[i]),R+1.35);
      if(q.post){const c=Math.cos(q.rot),s=Math.sin(q.rot),[a,b]=q.post;need(Math.hypot(q.x+a*c+b*s-x,q.z-a*s+b*c-z),R+1.2)}}
    if(!o.clear)need(W.footGap(x,z),R+.4);if(!o.clear){const q=W.pushOut(x,z,R+(o.by?.1:.5));if(!q||Math.hypot(q[0]-x,q[1]-z)>.01)return -9}need(chest(x,z),R+1.6);need(people(x,z),R+2.4);for(const b of busy)need(Math.hypot(b.x-x,b.z-z),R+2.6);for(const[a,b,r]of used)need(Math.hypot(a-x,b-z),R+r+(o.gap||.9));return g};
  // the trees and rocks a landmark takes the place of get a new spot in the same land (inVillage in realm3d.html)
  const inWay=(x,z,R)=>W.FOOT.filter(([a,b,r])=>Math.hypot(a-x,b-z)<R+r+.4).length;
  const out={dress:{},marks:{},docks:[]};
  // 1. the landmarks: beside a road, facing it
  for(const[k,S]of Object.entries(SIZE)){if(!k.startsWith('lm-'))continue;const reg=k.slice(3);if(MARKS[reg]){out.marks[reg]=MARKS[reg];continue}let b=null,bs=-1e9;
    for(const r of ROADS){const dx=r.bx-r.ax,dz=r.bz-r.az,L=Math.hypot(dx,dz);for(let t=6;t<L-6;t+=1.5)for(const sd of[-1,1])for(let d=S.R+2.2;d<S.R+16;d+=1){const x=r.ax+dx*t/L-dz/L*d*sd,z=r.az+dz*t/L+dx/L*d*sd;if(regAt(...M2(x,z))!==reg)continue;
      const g=free(x,z,S.R,{road:1.6,clear:1});if(g<0)continue;let edge=1;for(let a=0;a<6.28;a+=.785)edge=Math.min(edge,land(x+Math.sin(a)*S.R,z+Math.cos(a)*S.R));if(edge<.66)continue;
      const town=Math.min(...PADS.filter(P=>P.n.reg===reg&&P.n.t==='town').map(P=>Math.hypot(P.x-x,P.z-z)));const s=Math.min(g,1.5)*2-inWay(x,z,S.R)*.8-(d-S.R)*.25-Math.abs(town-45)*.05;if(s>bs){bs=s;b=[r2(x),r2(z),r2(Math.atan2(dz*sd/L*1,-dx*sd/L*1))];}}}
    if(b){out.marks[reg]=b;used.push([b[0],b[1],S.R])}else out.marks[reg]=null}
  // 2. the villages
  const town=id=>V.filter(q=>q.n.id===id);
  for(const P of PADS){if(P.n.t!=='town')continue;const L=out.dress[P.n.id]=[],H=town(P.n.id),put=(k,x,z,rot)=>{L.push([k,r2(x-P.x),r2(z-P.z),r2(rot)]);used.push([x,z,SIZE[k].R])};
    // the well: as near the square as there is room
    let w=null,ws=-1e9;for(let d=7;d<20;d+=.5)for(let i=0;i<48;i++){const a=i/48*6.283,x=P.x+Math.sin(a)*d,z=P.z+Math.cos(a)*d,g=free(x,z,SIZE['pc-well'].R,{road:1.7,square:6});if(g<0)continue;const s=Math.min(g,1)*2-d;if(s>ws){ws=s;w=[x,z,a+Math.PI]}}
    if(w)put('pc-well',...w);
    // beside a house: along its walls, with the back to them
    const beside=(k,q,sides,want)=>{const S=SIZE[k],c=Math.cos(q.rot),s=Math.sin(q.rot);let b=null,bs=-1e9;
      for(const sd of sides)for(let u=-1;u<=1.01;u+=.125)for(const off of[.1,.4,.8,1.3]){const[nx,nz]={f:[0,1],b:[0,-1],l:[-1,0],r:[1,0]}[sd],D=S.R+off,lx=nx?nx*(q.ox+D):u*q.ox,lz=nz?nz*(q.oz+D):u*q.oz,x=q.x+lx*c+lz*s,z=q.z-lx*s+lz*c,g=free(x,z,S.R,{by:q});if(g<0)continue;
        const v=-off*2-sides.indexOf(sd)*1.5+(want||0)*-Math.abs(u);if(v>bs){bs=v;b=[x,z,q.rot+Math.atan2(nx,nz)]}}
      if(b)put(k,...b);return!!b};
    const by=(...roles)=>roles.map(r=>H.find(q=>q.role===r)).filter(Boolean);
    const some=(k,n,qs,sides,want)=>{for(const q of qs)if(n&&beside(k,q,sides,want))n--};
    some('pc-flowerbed',3,by('healer','bakery','inn','home','library','shop'),['f']);
    some('pc-barrels',2,by('inn','shop','smithy','bakery'),['f','l','r']);
    some('pc-cart',1,by('shop','smithy','inn','bakery'),['r','l','f']);
    some('pc-woodpile',2,by('smithy','home','bakery','inn'),['l','r','b']);
    // a row of fence at the side of a garden
    for(const q of by('home','healer','bakery')){const S=SIZE['pc-fence'];let done=false;const c=Math.cos(q.rot),s=Math.sin(q.rot);
      for(const sd of[1,-1]){for(const off of[1.6,2.2,2.8]){const row=[-1,0,1].map(i=>{const lx=sd*(q.ox+off),lz=q.oz*.3+i*S.w;return[q.x+lx*c+lz*s,q.z-lx*s+lz*c]});if(row.every(p=>free(p[0],p[1],S.w/2,{by:q})>=0)){row.forEach(p=>L.push(['pc-fence',r2(p[0]-P.x),r2(p[1]-P.z),r2(q.rot+Math.PI/2)]));row.forEach(p=>used.push([p[0],p[1],S.w/2]));done=true;break}}if(done)break}if(done)break}}
  // 3. docks, straight out from the shore, near a village
  for(const reg of DOCKS.length?[]:['t','g','l']){let b=null,bs=-1e9;const T=PADS.filter(P=>P.n.reg===reg&&P.n.t==='town');
    for(const P of T)for(let i=0;i<160;i++){const a=i/160*6.283;for(let d=14;d<75;d+=.5){const x=P.x+Math.sin(a)*d,z=P.z+Math.cos(a)*d;if(land(x,z)>=.6)continue;
        if(regAt(...M2(x,z))!==reg&&regAt(...M2(x,z)))break;let ga=a,best=9;for(let k=0;k<32;k++){const e=k/32*6.283,v=land(x+Math.sin(e)*4,z+Math.cos(e)*4);if(v<best){best=v;ga=e}}
        const dx=Math.sin(ga),dz=Math.cos(ga),ok=land(x+dx*7,z+dz*7)<.2&&land(x+dx*5+dz*3,z+dz*5-dx*3)<.4&&land(x+dx*5-dz*3,z+dz*5+dx*3)<.4&&land(x-dx*3,z-dz*3)>.7;
        const back=[x-dx*4,z-dz*4],g=Math.min(W.footGap(x,z)-1.8,W.footGap(...back)-1,chest(x,z)-4,people(x,z)-8,roadDist(x,z)-4,...CAMPS.map(c=>Math.hypot(c.x-x,c.z-z)-c.r-5),...PADS.map(p=>Math.hypot(p.x-x,p.z-z)-9),...V.map(q=>Math.hypot(q.x-x,q.z-z)<40?boxGap(q,x,z)-3:9));
        if(ok&&g>0){const s=-d-Math.max(0,roadDist(x,z)-14);if(s>bs){bs=s;b=[r2(x),r2(z),r2(ga)]}}break}}
    if(b){out.docks.push(b);used.push([b[0],b[1],4])}}
  if(DOCKS.length)out.docks=DOCKS;return out}
export const table=(E,W)=>{const o=plan(E,W),j=v=>JSON.stringify(v).replace(/"/g,"'");return 'export const DRESS={\n'+Object.entries(o.dress).map(([k,l])=>'  '+k+':'+j(l)).join(',\n')+'};\nexport const MARKS='+j(o.marks)+';\nexport const DOCKS='+j(o.docks)+';'};
