/* Plays Cart Drift without a screen, to check that every part can be passed and how hard it is.
   node tools/drift/bot.mjs [games] [seed]        four kinds of player, and some who hardly play
   node tools/drift/bot.mjs parts [games]         each part again and again, easy and hard: how often the expert gets past it
   A player imagines many ways to hold and let go, and takes the one that stays on the road longest and furthest from its edges.
   Skill is how late that comes (people learn to press early, so only what is left of it), how badly the eye measures and how often the thumb slips. */
import {newGame,CART,D,S,speed} from '../../drift-rules.js';
const KIND={expert:{late:0,blur:0,oops:0},good:{late:2,blur:.3,oops:.01},middle:{late:4,blur:.5,oops:.02},beginner:{late:7,blur:.75,oops:.05}};
const DT=.05,WIDTH=48;
export function think(G,Q){const c=G.c,near=G.pieces.filter(p=>p.s>G.far-45&&p.s<G.far+30),v=speed(G.far),max=45*D+G.over;
  const on=(p,u,V)=>{const A=p.d==='u'?u:V;return A>=p.a&&A<=p.b&&Math.abs((p.d==='u'?V:u)-p.c)<=p.w/2};
  // how far inside the road, seen across it. Over a gap only the middle of the lane counts
  const depth=(u,V)=>{let d=-9;for(const p of near){const A=p.d==='u'?u:V,C=p.w/2-Math.abs((p.d==='u'?V:u)-p.c);if(A>=p.a&&A<=p.b)d=Math.max(d,p.up||p.ruler||p.lane.b>p.b+.1?C:Math.min(C,p.b-A));else if(p.up&&A>p.b&&A<p.lane.b)d=Math.max(d,C)}return d};
  let L=[{u:c.u+(Q.bu||0),V:c.v+(Q.bv||0),h:c.h,m:c.m,w:c.w,val:0,first:-1}],last=L;
  for(let n=0;n<16&&L.length;n++){const N=[];for(const q of L)for(const a of[0,1]){let{u,V,h,m,w,val}=q,ok=true;for(let i=0;i<2;i++){const wet=near.some(p=>p.wet&&on(p,u,V)),air=c.air&&n<3;
      w+=((a?1:-1)*CART.turn*(.8+v/52)*(air?.55:1)-w)*(1-Math.exp(-DT*CART.quick));h+=w*DT;if(Math.abs(h)>max){h=Math.sign(h)*max;w=0}m+=(h-m)*(1-Math.exp(-DT*(air?1.2:wet?CART.wet:CART.grip)));u+=(Math.sin(m)+Math.cos(m))*S*v*DT;V+=(Math.cos(m)-Math.sin(m))*S*v*DT;const d=depth(u,V);if(d<0){ok=false;break}val+=Math.min(d,.8)*DT}
      if(ok)N.push({u,V,h,m,w,val,first:q.first<0?a:q.first})}
    if(!N.length)break;N.sort((a,b)=>b.val-a.val);
    // keep ways that differ, not many of the same
    const seen=new Set();L=[];for(const q of N){const k=Math.round(q.u*2)+','+Math.round(q.V*2)+','+Math.round(q.h*4);if(seen.has(k))continue;seen.add(k);L.push(q);if(L.length>=WIDTH)break}last=L}
  return{hold:last[0].first===1}}
export function rand(seed){let s=seed*7919+13;return()=>((s=(s*16807)%2147483647)/2147483647)}
export function ride(kind,seed,opt={},most=400){const r=rand(seed),G=newGame(r,opt),K=KIND[kind],Q={K},line=[];let O=null,until=0,next=0,I={hold:false},f=0,peek=0;G.start();const tally={};
  while(G.phase==='run'&&G.t<most&&G.far<(opt.stop||1e9)){if(G.t>=peek){peek=G.t+.35;Q.bu=(r()+r()-1)*K.blur;Q.bv=(r()+r()-1)*K.blur}
    if(f++%3===0)I=G.mode==='ride'?think(G,Q):{hold:false};line.push(I);let J=line.length>K.late?line.shift():line[0];if(K.oops&&r()<K.oops/14){O={hold:r()<.5};until=G.t+.16}if(O&&G.t<until)J=O;G.step(1/60,J);for(const e of G.events.splice(0))tally[e.k]=(tally[e.k]||0)+1}
  return{far:Math.floor(G.far),t:G.t,score:G.points(),got:G.got,close:G.close,cards:tally.card||0,part:G.phase==='over'?G.at.part+(G.at.after?'+':''):'',fell:tally.fell||0,tally,G}}
const count=l=>JSON.stringify(Object.fromEntries(Object.entries(l.reduce((o,k)=>(o[k]=(o[k]||0)+1,o),{})).sort((a,b)=>b[1]-a[1])));
const main=typeof process!=='undefined'&&process.argv[1]?.endsWith('bot.mjs');
if(main){const[,,A,B]=process.argv;if(A==='parts'){for(const only of['plain','long','zig','bump','jump','wet','bridge'])for(const h of[0,.5,1]){let fell=0,far=0;const n=+B||12;for(let i=0;i<n;i++){const r=ride('expert',i+1,{only,hard:h,stop:500});fell+=r.fell;far+=r.far}console.log(only.padEnd(7),h,'fell',fell,'times in',far,'m')}}
else{const n=+A||40,s0=(+B||1)*1000,show=(k,R)=>{R.sort((a,b)=>a.far-b.far);const q=p=>R[Math.floor((n-1)*p)];console.log(k.padEnd(12),'metres 10/50/90%:',q(.1).far,q(.5).far,q(.9).far,'| s',Math.round(q(.5).t),'| points',q(.5).score,'| books',q(.5).got,'| close',q(.5).close,'| cards',R.reduce((a,r)=>a+r.cards,0)/n,'| ends',count(R.map(r=>r.part)))};
  for(const[k,f]of Object.entries({'never holds':()=>false,'always holds':()=>true,'taps along':t=>t%.8<.4}))show(k,Array.from({length:n},(_,i)=>{const G=newGame(rand(s0+i));G.start();while(G.phase==='run'){G.step(1/60,{hold:f(G.t)});G.events.length=0}return{far:Math.floor(G.far),t:G.t,score:G.points(),got:G.got,close:G.close,cards:0,part:G.at.part}}));
  for(const k in KIND)show(k,Array.from({length:n},(_,i)=>ride(k,s0+i)))}}
