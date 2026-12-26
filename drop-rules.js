/* The rules of Floor Drop: floors of six-sided tiles over a swimming pool. A tile that was stepped on shakes and falls. Whoever falls through the last floor lands in the water; the last one up there wins. No drawing here, so tools/drop can play it without a screen.
   Metres and seconds, steps of 1/60 s. What the player does comes in as {mx,mz,act}: act (jump) is true for one step. */
export const S=.86,GAP=4.6,LOW=2.4,G_=17,JUMP=6.3,LIVES=3,ROUNDS=5,WET=.35;
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),hyp=Math.hypot,PI=Math.PI,R3=Math.sqrt(3);
export const tx=(q,r)=>S*R3*(q+r/2),tz=(q,r)=>S*1.5*r,DIR=[[1,0],[0,1],[-1,1],[-1,0],[0,-1],[1,-1]];
export const hexAt=(x,z)=>{const r=z/(S*1.5),q=x/(S*R3)-r/2,s=-q-r;let a=Math.round(q),b=Math.round(r),c=Math.round(s);const da=Math.abs(a-q),db=Math.abs(b-r),dc=Math.abs(c-s);if(da>db&&da>dc)a=-b-c;else if(db>dc)b=-a-c;return[a,b]};
/* the floors of a round. shape: which tiles are missing from the start; wait: seconds a tile holds after the first step; need: the places that keep a heart */
export const PLACES=[{n:'Three Floors',d:'Every tile you touch falls. Stay up longer than the others',shape:['full','full','full'],wait:.62,rivals:3,need:2,calm:.76},
  {n:'Donut Floors',d:'Mind the holes in the middle. From now on, only first place keeps your heart',shape:['ring','full','ring'],wait:.56,rivals:4,need:1,calm:.72},
  {n:'Trampolines',d:'Striped tiles throw you high into the air',shape:['full','petals','full'],wait:.52,rivals:4,need:1,calm:.7,spring:.1},
  {n:'Islands',d:'Jump from island to island',shape:['islands','full','islands'],wait:.5,rivals:5,need:1,calm:.7,spring:.05},
  {n:'The Last Floors',d:'Tiles fall faster now',shape:['petals','ring','full'],wait:.42,rivals:5,need:1,calm:.7,spring:.05}];
const has_={full:()=>true,ring:(q,r,d)=>d>1,petals:(q,r,d)=>d<2||!(q===0||r===0||q+r===0)||d<3,islands:(q,r,d)=>{const m=((q-r)%5+5)%5;return m!==0||d<2}};
export const POWERS={
  feather:{n:'Feather Shoes',d:'Tiles hold much longer under your feet'},
  twice:{n:'Double Jump',d:'Jump once more while you are in the air'},
  brolly:{n:'Umbrella',d:'Falling, you sail down slowly and can choose where to land'},
  duck:{n:'Rescue Duck',d:'Once a round, a duck in the pool throws you back up'},
  stomp:{n:'Stomp Boots',d:'Land from a jump and the tiles around you shake loose'},
  globe:{n:'Snow Globe',d:'Every 10 seconds the floor freezes and nothing falls'},
  spring:{n:'Spring Soles',d:'You jump clearly higher and farther'},
  juice:{n:'Juice Box',d:'One more heart'}};
export const WIN=[150,80,40,20,10,0];

export function newGame(rnd=Math.random,{round=0,powers=[],lives=LIVES}={}){
  const G={phase:'intro',t:0,wait:0,round,lives,full:LIVES,score:0,events:[],men:[],floors:[],powers:new Set(powers),offer:[],ice:0,iceIn:9,stats:{wins:0,falls:0,tiles:0,time:0,jumps:0}};
  const ev=(k,o={})=>G.events.push({k,...o}),has=k=>G.powers.has(k),J=n=>(rnd()-.5)*2*n,alive=()=>G.men.filter(p=>!p.out);G.alive=alive;G.y=i=>LOW+(G.floors.length-1-i)*GAP;
  const tile=(i,x,z)=>{const f=G.floors[i];if(!f)return null;const[q,r]=hexAt(x,z);return f.map.get(q*100+r)||null},ok=t=>t&&!t.gone;G.tile=tile;
  function setup(){const R=G.R=PLACES[G.round%PLACES.length],N=6;G.floors=R.shape.map((s,i)=>{const list=[],map=new Map();for(let q=-N;q<=N;q++)for(let r=-N;r<=N;r++){const d=Math.max(Math.abs(q),Math.abs(r),Math.abs(q+r));if(d>N||!has_[s](q,r,d))continue;const t={q,r,x:tx(q,r),z:tz(q,r),f:i,hot:0,gone:false,fall:0,spring:R.spring&&d>1&&d<N&&rnd()<R.spring,id:list.length};list.push(t);map.set(q*100+r,t)}return{list,map,left:list.length}});
    G.men=[];const n=R.rivals+1;for(let i=0;i<n;i++){const a=PI/2-i/n*PI*2,[q,r]=hexAt(Math.cos(a)*5,Math.sin(a)*5);let t=G.floors[0].map.get(q*100+r)||G.floors[0].list.reduce((b,c)=>hyp(c.x-Math.cos(a)*5,c.z-Math.sin(a)*5)<hyp(b.x-Math.cos(a)*5,b.z-Math.sin(a)*5)?c:b);G.men.push({id:i,x:t.x,z:t.z,y:G.y(0),vx:0,vz:0,vy:0,floor:0,on:true,late:0,out:false,place:0,mx:0,mz:0,jump:false,think:rnd()*.2,twice:false,duck:!i&&has('duck'),skill:i?R.calm+J(.14):0,goal:null})}G.me=G.men[0];G.ice=0;G.iceIn=6;G.t=0}
  const around=t=>DIR.map(([a,b])=>G.floors[t.f].map.get((t.q+a)*100+t.r+b)).filter(ok);
  function touch(t,p,k=1){if(t.hot||t.gone||G.ice>0||G.phase==='done')return;t.hot=G.R.wait*k*(!p.id&&has('feather')?1.7:1);t.by=p;if(!p.id){G.stats.tiles++;G.score++}ev('touch',{t,p})}
  /* a rival looks where most tiles are left, close ones count more. The higher their skill, the longer they stay on a tile before they go on */
  function brain(p,dt){p.jump=false;p.think-=dt;if(!p.on){const g=p.goal;if(!g||g.f<p.floor||g.gone||p.think<=0){p.think=.25;let b=null;const f=Math.min(G.floors.length-1,p.vy>0?p.floor:p.floor);for(const t of G.floors[f]?G.floors[f].list:[]){if(!ok(t)||t.hot)continue;const d=hyp(t.x-p.x,t.z-p.z);if(d<3.4){const v=around(t).length-d*1.1+rnd()*2;if(!b||v>b.v)b={v,t}}}p.goal=b&&b.t}aim(p,1);return}
    const here=tile(p.floor,p.x,p.z);if(p.think>0&&p.goal&&ok(p.goal)&&(!p.goal.hot||p.goal===here)){const at=hyp(p.goal.x-p.x,p.goal.z-p.z)<.3;if(at){p.mx=p.mz=0;if(here&&here.hot&&here.hot<.3-p.skill*.18)p.think=0}else aim(p,p.hurry||.85);return}
    p.think=.5+rnd()*.5;p.hurry=.7+rnd()*.3;let b=null;const f=G.floors[p.floor];for(const t of f.list){if(!ok(t)||t.hot||t===here)continue;const d=hyp(t.x-p.x,t.z-p.z);if(d>4)continue;const near=d<S*1.9;if(!near&&d>3.2)continue;let v=0;for(const n of around(t)){v+=n.hot?.2:1;for(const m of around(n))v+=m.hot?0:.12*p.skill}v-=near?0:3.2;v+=J(3.2*(1-p.skill)+.4);for(const q of G.men)if(q!==p&&!q.out&&q.floor===p.floor&&hyp(q.x-t.x,q.z-t.z)<1.4)v-=1.4;const back=(t.x*p.x+t.z*p.z)/(hyp(t.x,t.z)*hyp(p.x,p.z)||1);if(!b||v>b.v)b={v,t,near}}
    if(b){p.goal=b.t;aim(p,1);if(!b.near){p.jump=rnd()<.55+p.skill*.45;p.hurry=1}}else{p.goal=null;p.mx=p.mz=0}}
  const aim=(p,k)=>{if(!p.goal){p.mx=p.mz=0;return}const x=p.goal.x-p.x,z=p.goal.z-p.z,d=hyp(x,z)||1,s=Math.min(1,d/.35)*k;p.mx=x/d*s;p.mz=z/d*s};
  function out(p){p.out=true;p.on=false;p.place=alive().length+1;p.down=1;ev('out',{p,place:p.place});if(!p.id){G.stats.falls++}else if(!G.me.out)G.score+=20}
  function move(p,I,dt){if(p.out){p.vx*=.96;p.vz*=.96;return}if(p.id)brain(p,dt);else{p.mx=I.mx;p.mz=I.mz;p.jump=I.act}
    const v=p.id?4.5:5,acc=p.on?13:p.sail?7:5,e=1-Math.exp(-dt*acc);p.vx+=(p.mx*v*(p.on?1:1.05)-p.vx)*e;p.vz+=(p.mz*v*(p.on?1:1.05)-p.vz)*e;p.x+=p.vx*dt;p.z+=p.vz*dt;p.late-=dt;
    const mine=!p.id,hop=k=>{p.vy=JUMP*k*(mine&&has('spring')?1.28:1);p.on=false;p.late=0;p.hopped=true;if(mine)G.stats.jumps++;ev('jump',{p,k})};
    if(p.on){const t=tile(p.floor,p.x,p.z);if(ok(t)){p.late=.09;p.y=G.y(p.floor);if(t.spring&&!t.hot){touch(t,p);hop(1.75);ev('spring',{p,t})}else{touch(t,p);if(p.jump)hop(1)}}else if(p.late>0){if(p.jump)hop(1)}else{p.on=false;p.vy=0;p.hopped=false;ev('drop',{p})}}
    else if(p.jump&&mine){if(p.late>0)hop(1);else if(has('twice')&&!p.twice&&p.vy<4.5){p.twice=true;hop(.95);ev('twice',{p})}else p.soon=.12}
    if(!p.on){const y0=p.y;p.sail=mine&&has('brolly')&&p.vy<-1.5&&!p.hopped||p.sail&&p.vy<0;p.vy-=G_*dt;if(p.sail)p.vy=Math.max(p.vy,-2.6);p.vy=Math.max(p.vy,-13);p.y+=p.vy*dt;if(p.soon>0)p.soon-=dt;
      // through a hole: the floor below is the next one that can hold them
      while(p.floor<G.floors.length&&p.y<G.y(p.floor)-.5){p.floor++;p.hopped=false;ev('through',{p,f:p.floor})}
      if(p.floor<G.floors.length&&p.vy<=0){const Y=G.y(p.floor),t=tile(p.floor,p.x,p.z);if(y0>=Y-.02&&p.y<=Y&&ok(t)){const hard=p.vy;p.y=Y;p.vy=0;p.on=true;p.twice=false;p.sail=false;ev('land',{p,hard,t});if(!t.spring)touch(t,p);if(mine&&has('stomp')&&p.hopped)for(const n of around(t))if(!n.hot){touch(n,p,.75);ev('stomp',{t:n,p})}p.hopped=false;if(p.soon>0&&!t.spring){hop(1)}p.soon=0}}
      if(p.y<WET){if(p.duck){p.duck=false;const f=Math.max(0,G.floors.length-1);p.floor=f;p.vy=Math.sqrt(2*G_*(G.y(f)+1.6-p.y));p.hopped=true;p.twice=false;p.up=true;ev('duck',{p});let b=null;for(const t of G.floors[f].list)if(ok(t)&&!t.hot){const v=around(t).length*2-hyp(t.x-p.x,t.z-p.z);if(!b||v>b.v)b={v,t}}if(b){p.x=b.t.x;p.z=b.t.z;p.vx=p.vz=0}}else{p.y=WET;out(p)}}}}
  function finish(){const me=G.me;if(!me.out)me.place=1;const k=me.place-1,bad=me.place>G.R.need,n=WIN[k];G.score+=n;if(!k)G.stats.wins++;if(bad)G.lives--;for(const p of G.men)if(!p.out){p.vx=p.vz=0;if(p.on){const t=tile(p.floor,p.x,p.z);if(ok(t))t.hot=0;else p.on=false}}G.phase='done';G.wait=3;ev('bell',{place:k,n,bad})}
  G.start=()=>{setup();G.phase='intro';G.wait=3.2;G.count=4;ev('round')};
  G.choose=k=>{if(k==='juice')G.lives=Math.min(4,G.lives+1);else G.powers.add(k);ev('power',{p:k});G.round++;G.start()};
  G.step=(dt,I)=>{if(G.phase==='over'||G.phase==='pick')return;if(G.phase==='intro'){G.wait-=dt;const n=Math.ceil(G.wait);if(n<G.count){G.count=n;if(n>0&&n<4)ev('count',{n})}if(G.wait<=0){G.phase='play';G.t=0;ev('go')}return}
    G.t+=dt;if(G.ice>0)G.ice=Math.max(0,G.ice-dt);else for(const f of G.floors)for(const t of f.list){if(t.hot>0&&!t.gone&&G.phase!=='done'){t.hot-=dt;if(t.hot<=0){t.gone=true;f.left--;ev('fall',{t})}}}
    for(const f of G.floors)for(const t of f.list)if(t.gone&&t.fall<2)t.fall+=dt;
    for(const p of G.men)if(!(G.phase==='done'&&p.on))move(p,I,dt);
    // students push each other a little, nobody stands inside somebody else
    for(let a=0;a<G.men.length;a++)for(let b=a+1;b<G.men.length;b++){const A=G.men[a],B=G.men[b];if(A.out||B.out||Math.abs(A.y-B.y)>1.3)continue;const x=B.x-A.x,z=B.z-A.z,d=hyp(x,z);if(d<.72&&d>.001){const k=(.72-d)/2*.35;A.x-=x/d*k;A.z-=z/d*k;B.x+=x/d*k;B.z+=z/d*k}}
    if(G.phase==='done'){G.wait-=dt;if(G.wait<=0){if(G.lives<=0||G.round>=ROUNDS-1){G.phase='over';G.happy=G.lives>0;ev('over')}else{G.phase='pick';const l=Object.keys(POWERS).filter(k=>!has(k)&&(k!=='juice'||G.lives<4));G.offer=[];while(G.offer.length<3&&l.length)G.offer.push(l.splice(Math.floor(rnd()*l.length),1)[0]);ev('pick')}}return}
    if(has('globe')){G.iceIn-=dt;if(G.iceIn<=0){G.iceIn=10;G.ice=3;ev('ice')}}
    const me=G.me;if(!me.out){G.stats.time+=dt;const s=Math.floor(G.t);if(s!==G.sec){G.sec=s;if(s)G.score+=2}}
    if(me.out){me.gone=(me.gone||0)+dt;if(me.gone>1.5)finish()}else if(alive().length<2)finish()};
  return G}
