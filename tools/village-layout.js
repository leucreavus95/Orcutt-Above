/* Finds places for every village's houses and prints the LAYOUT table for realm-village.js.
   It needs the world's land and roads, so it runs inside realm3d.html: in the console,
     const m=await import('./tools/village-layout.js');console.log(m.table(m.plan(__env)))
   A house comes as close to the square as it can, with room between the roofs and a clear walkway, and 15 m or more from a camp's wall.
   plan({...__env,only:'d1',keep:VILLAGE,move:['shop','bakery']}) leaves every other house of that town where it is. */
import {HOUSES,SQUARE,WALK,APART,boxGap} from '../realm-village.js';

// [style, what it is, size, tint] of each building, the most important first: where room is short, the last ones are left out
export const TOWNS={
  g:[['house-g1','library'],['house-g3','inn'],['house-g2','bakery'],['house-g3','smithy',.95,'#c9d3e6'],['house-g1','shop',.95,'#ffd9b8'],['house-g2','healer',.95,'#d8ecc8'],['house-g3','home',.92,'#e2f0c4']],
  e:[['bld-e-library','library'],['bld-e-smithy','smithy'],['bld-e-inn','inn'],['bld-e-shop','shop'],['bld-e-bakery','bakery'],['bld-e-healer','healer'],['bld-e-home','home']],
  t:[['bld-t-library','library'],['bld-t-smithy','smithy'],['bld-t-inn','inn'],['bld-t-shop','shop'],['bld-t-bakery','bakery'],['bld-t-healer','healer'],['bld-t-home','home']],
  l:[['bld-l-library','library'],['bld-l-smithy','smithy'],['bld-l-inn','inn'],['bld-l-shop','shop'],['bld-l-bakery','bakery'],['bld-l-healer','healer'],['bld-l-home','home']],
  d:[['bld-d-library','library'],['bld-d-smithy','smithy'],['bld-d-inn','inn'],['bld-d-shop','shop'],['bld-d-bakery','bakery'],['bld-d-healer','healer'],['bld-d-home','home']],
  s:[['bld-s-library','library'],['bld-s-smithy','smithy'],['bld-s-inn','inn'],['bld-s-shop','shop'],['bld-s-bakery','bakery'],['bld-s-healer','healer'],['bld-s-home','home']],
  a:[['bld-a-library','library'],['bld-a-smithy','smithy'],['bld-a-inn','inn'],['bld-a-shop','shop'],['bld-a-bakery','bakery'],['bld-a-healer','healer'],['bld-a-home','home']]};
const edge=q=>{const c=Math.cos(q.rot),s=Math.sin(q.rot),o=[];for(let i=-4;i<=4;i++)for(const[u,v]of[[i/4,1],[i/4,-1],[1,i/4],[-1,i/4]])o.push([q.x+u*q.ox*c+v*q.oz*s,q.z-u*q.ox*s+v*q.oz*c]);return o};
export const houseGap=(a,b)=>Math.min(boxGap(a,b.x,b.z),boxGap(b,a.x,a.z),...edge(a).map(p=>boxGap(b,...p)),...edge(b).map(p=>boxGap(a,...p)));
// the least space between a walkway and a house. A walkway is a line of corners: the door, the step before it, and on to the square
const walkGap=(w,q,from=0)=>{let g=99;for(let k=from;k<w.length-1;k++)for(let i=0;i<=10;i++)g=Math.min(g,boxGap(q,w[k][0]+(w[k+1][0]-w[k][0])*i/10,w[k][1]+(w[k+1][1]-w[k][1])*i/10));return g};
// the spot on the nearest road
function onRoad(ROADS,x,z){let b=null,bd=1e9;for(const r of ROADS){const dx=r.bx-r.ax,dz=r.bz-r.az,t=Math.max(0,Math.min(1,((x-r.ax)*dx+(z-r.az)*dz)/(dx*dx+dz*dz||1))),u=r.ax+dx*t,v=r.az+dz*t,d=Math.hypot(u-x,v-z);if(d<bd){bd=d;b=[u,v]}}return b}
export function plan({only,keep,move=[],ROADS,W2,M2,sampleLand,PADS,CAMPS,roadDist,regAt}){const all=[],land=(x,z)=>sampleLand(...M2(x,z));
  for(const P of PADS){if(P.n.t!=='town'||only&&P.n.id!==only)continue;const mine=(keep||[]).filter(q=>q.n.id===P.n.id&&!move.includes(q.role)).map(q=>({...q,fx:q.walk[1][0],fz:q.walk[1][1]}));
    for(const[k,role,q=1,tint]of TOWNS[P.n.reg]||TOWNS.g){if(mine.some(m=>m.role===role))continue;
      const H=HOUSES[k],s=H.s*q,hw=H.w*s,hd=H.d*s,ox=H.out[0]*s,oz=H.out[1]*s,R=Math.hypot(ox,oz)*.9;let best=null,bs=-1e9;
      for(let d=SQUARE+WALK+oz;d<36&&3.2-d>bs;d+=.8)for(let i=0;i<64;i++){const a=i/64*Math.PI*2,x=P.x+Math.sin(a)*d,z=P.z+Math.cos(a)*d;if(land(x,z)<.7||regAt(...M2(x,z))!==P.n.reg||roadDist(x,z)<oz+1.5)continue;
        for(const t of[0,.4,-.4,.8,-.8,1.2,-1.2,1.57,-1.57]){if(3.2-d-Math.abs(t)*1.2<=bs)continue;
          const rot=a+Math.PI+t,cs=Math.cos(rot),sn=Math.sin(rot),o={q,n:P.n,cx:P.x,cz:P.z,k,role,tint,s,x,z,rot,hw,hd,ox,oz,R};o.dx=x+H.door[0]*s*cs+hd*sn;o.dz=z-H.door[0]*s*sn+hd*cs;const f=oz-hd+2;o.fx=o.dx+sn*f;o.fz=o.dz+cs*f;
          if(CAMPS.some(c=>boxGap(o,c.x,c.z)<c.r+15)||PADS.some(c=>boxGap(o,c.x,c.z)<(c===P?SQUARE+1:6.5)))continue;
          let near=9;for(const m of mine){near=Math.min(near,houseGap(o,m));if(near<APART)break}if(near<APART)continue;
          let road=9;for(const[px,pz]of edge(o)){if(land(px,pz)<.62||regAt(...M2(px,pz))!==P.n.reg){road=0;break}road=Math.min(road,roadDist(px,pz))}if(road<1.8)continue;
          // the way to the square: straight on, or to the nearest road or a neighbour's walkway
          let walk=null,wl=99;for(const[tx,tz,more]of[[P.x,P.z,0],[...onRoad(ROADS,o.fx,o.fz),25],...mine.map(m=>[m.fx,m.fz,6])]){const w=[[o.dx,o.dz],[o.fx,o.fz],[tx,tz]],L=Math.hypot(tx-o.fx,tz-o.fz)+more;
            if(L<wl&&walkGap(w,o,1)>=1&&mine.every(m=>walkGap(w,m)>=(m.fx===tx&&m.fz===tz?1:1.3))&&[.2,.5,.8].every(e=>land(o.fx+(tx-o.fx)*e,o.fz+(tz-o.fz)*e)>.6)&&!CAMPS.some(c=>[.2,.5,.8].some(e=>Math.hypot(c.x-o.fx-(tx-o.fx)*e,c.z-o.fz-(tz-o.fz)*e)<c.r+1.2))){wl=L;walk=w}}
          if(!walk||mine.some(m=>walkGap(m.walk,o)<1.4))continue;
          const sc=-d-Math.abs(t)*1.2+Math.min(near,4)*.5+Math.min(road,4)*.25;if(sc>bs){bs=sc;o.walk=walk;best=o}}}
      if(best)mine.push(best)}
    all.push(...mine)}
  return all}
const r=v=>+v.toFixed(2);
export const table=all=>{const o={};for(const q of all)(o[q.n.id]=o[q.n.id]||[]).push([q.k,q.role,q.q,q.tint||'',r(q.x-q.cx),r(q.z-q.cz),r(q.rot),q.walk.slice(1).map(p=>[r(p[0]-q.cx),r(p[1]-q.cz)])]);
  return'{\n'+Object.entries(o).map(([k,l])=>'  '+k+':['+l.map(h=>JSON.stringify(h).replace(/"/g,"'")).join(',\n    ')+']').join(',\n')+'}'};
