/* Plays Snow Day Camp without a screen, to see how hard it is: node tools/camp/bot.mjs [games] [seed] */
import {newGame,FORT,WALLS} from '../../camp-rules.js';
export const rand=seed=>{let s=seed*7919+13;for(let i=0;i<3;i++)s=(s*16807)%2147483647;return()=>((s=(s*16807)%2147483647)/2147483647)};
/* slow: seconds between two looks around, miss: how far off a throw can be, brave: how low the fire may get before going back for wood at night, lazy: how much of the day is wasted */
export const SKILL={beginner:{slow:.6,miss:.3,lazy:.42,dodge:.25,rate:.75,gifts:.5},middle:{slow:.32,miss:.15,lazy:.2,dodge:.6,rate:.92,gifts:.8},good:{slow:.14,miss:.05,lazy:.04,dodge:.95,rate:1,gifts:1}};
const hyp=Math.hypot,wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
export function mind(G,K,rnd=Math.random){let look=0,I={mx:0,mz:0,aim:null,fire:false,tap:false,work:false},idle=0,stuck=0,side=1,last=[0,0],lt=0;const me=G.me;
  const walk=(x,z,near=.2)=>{let dx=x-me.x,dz=z-me.z,d=hyp(dx,dz);if(d<near){I.mx=I.mz=0;return true}
    const a0=hyp(me.x,me.z),a1=hyp(x,z);if(G.walls.some(w=>w.hp>0)&&(a0<FORT)!==(a1<FORT)){const a=Math.atan2(me.x,me.z),g=(Math.round(a/(2*Math.PI)*WALLS-.5)+.5)/WALLS*2*Math.PI,in_=Math.abs(wrap(a-g))<.14,R=in_?(a1<FORT?FORT-1.4:FORT+1.4):FORT+(a0<FORT?-1:1);dx=Math.sin(g)*R-me.x;dz=Math.cos(g)*R-me.z;d=hyp(dx,dz)||1}
    dx/=d;dz/=d;for(const s of G.solids(me.x+dx*.9,me.z+dz*.9,1)){const sx=s.x-me.x,sz=s.z-me.z,al=sx*dx+sz*dz,q=sx*dz-sz*dx;if(al>0&&Math.abs(q)<s.r+.45&&hyp(s.x-x,s.z-z)>s.r+.4){const k=q>0?-1:1;const a=dx+dz*k*1.2,b=dz-dx*k*1.2,l=hyp(a,b);dx=a/l;dz=b/l;break}}
    I.mx=dx;I.mz=dz;return false};
  return dt=>{look-=dt;lt+=dt;I.tap=false;if(lt>.7){stuck=hyp(me.x-last[0],me.z-last[1])<.25&&(I.mx||I.mz)?.5:0;if(stuck)side=-side;last=[me.x,me.z];lt=0}if(stuck>0){stuck-=dt;const x=I.mx;I.mx=I.mz*side||side;I.mz=-x*side;I.work=false;return I}
    if(look>0)return I;look=K.slow*(.6+rnd()*.8);I.mx=I.mz=0;I.fire=I.work=false;I.aim=null;const night=G.phase==='night',d0=hyp(me.x,me.z);
    if(!night&&(idle-=K.slow)<0&&rnd()<K.lazy*.5)idle=.0;else if(!night&&rnd()<K.lazy)return I;
    // throw at what is close
    let foe=null,bd=night?12:8;for(const f of G.foes){const d=hyp(f.x-me.x,f.z-me.z),q=d-(night?Math.max(0,6-hyp(f.x,f.z)):0);if(q<bd){bd=q;foe=f}}
    const M=G.moose;if(M&&M.state==='charge'&&hyp(M.x-me.x,M.z-me.z)<8)foe={x:M.x,z:M.z,vx:M.vx,vz:M.vz,r:.8,k:'moose'};
    if(foe){const d=hyp(foe.x-me.x,foe.z-me.z),l=d/15;I.aim=Math.atan2(foe.z+foe.vz*l-me.z,foe.x+foe.vx*l-me.x)+(rnd()-.5)*2*K.miss;I.fire=rnd()<K.rate}
    // out of the way of balls and bodies
    if(rnd()<K.dodge){for(const s of G.shots)if(s.by==='foe'){const dx=me.x-s.x,dz=me.z-s.z,al=dx*s.vx+dz*s.vz;if(al>0&&hyp(dx,dz)<4.5&&Math.abs(dx*s.vz-dz*s.vx)/hyp(s.vx,s.vz)<.8){const l=hyp(s.vx,s.vz),k=dx*s.vz-dz*s.vx>0?1:-1;I.mx=s.vz/l*k;I.mz=-s.vx/l*k;return I}}
      if(foe&&hyp(foe.x-me.x,foe.z-me.z)<foe.r+1.5){const d=hyp(foe.x-me.x,foe.z-me.z);let x=(me.x-foe.x)/d,z=(me.z-foe.z)/d;if(d0>6){x-=me.x/d0*.8;z-=me.z/d0*.8}else{const y=x;x+=z*.7;z-=y*.7}const l=hyp(x,z)||1;I.mx=x/l;I.mz=z/l;return I}}
    const home=()=>walk(me.x/(d0||1)*2.3,me.z/(d0||1)*2.3,.3);
    if(d0>G.storm-.3){home();return I}
    if(me.logs&&(me.logs>=G.cap()||G.time<8||night||G.fuel<18)){home();return I}
    if(night){const L=G.light();if(d0>L-1){home();return I}
      if(G.fuel<45&&!foe){let T=null,b=99;for(const t of G.trees)if(t.up&&hyp(t.x,t.z)<L+(K.dodge>.9?1.5:0)){const d=hyp(t.x-me.x,t.z-me.z);if(d<b){b=d;T=t}}const l=G.logs.find(l=>hyp(l.x,l.z)<L);if(l){walk(l.x,l.z,.1);return I}if(T){if(walk(T.x,T.z,T.r+1)){I.work=true;I.aim=null;I.fire=false}return I}}
      if(d0>3.2)home();else{const a=Math.atan2(foe?foe.x:me.x,foe?foe.z:me.z);if(foe)walk(Math.sin(a)*2.4,Math.cos(a)*2.4,.6)}return I}
    if(G.time<7&&d0>7){home();return I}
    const near=(l,r)=>{let b=r,o=null;for(const q of l){const d=hyp(q.x-me.x,q.z-me.z);if(d<b&&hyp(q.x,q.z)<G.storm-.5){b=d;o=q}}return o};
    if(me.logs<G.cap()){const l=near(G.logs,9);if(l){walk(l.x,l.z,.1);return I}}
    const f=G.friends.find(f=>f.state==='lost'&&hyp(f.x,f.z)<G.storm-1);if(f&&G.fuel>30&&G.time>16){if(walk(f.x,f.z,1.3)){I.work=true;I.fire=false}return I}
    const g=rnd()<K.gifts&&G.fuel>35?near(G.gifts,G.time>20?12:5):null;if(g){walk(g.x,g.z,.1);return I}
    let T=null,b=99;for(const t of G.trees)if(t.up&&t.t>1&&hyp(t.x,t.z)<G.storm-1.6){const d=hyp(t.x-me.x,t.z-me.z)+hyp(t.x,t.z)*.35;if(d<b){b=d;T=t}}
    if(T&&walk(T.x,T.z,T.r+1.05)){I.work=true;I.fire=false}return I}}
export function game(K,seed,max=60*60*30){const r=rand(seed),G=newGame(r);G.start();const M=mind(G,K,r),S={t:0,fuel:[],hit:{},cold:0};let n=0;while(G.phase!=='over'&&n++<max){if(G.phase==='pick'){S.fuel.push(Math.round(G.fuel)+'f'+G.level+'h'+G.hp);G.choose(G.offer[Math.floor(r()*G.offer.length)]);continue}G.step(1/60,M(1/60));S.t+=1/60;for(const e of G.events.splice(0)){if(e.k==='ouch')S.hit[e.why]=(S.hit[e.why]||0)+e.n;if(e.k==='hiss')S.cold+=e.v}for(const o of[me(G),...G.foes])if(!isFinite(o.x+o.z))throw Error('lost '+o.k)}S.G=G;S.score=G.points();return S}
const me=G=>G.me,mid=l=>[...l].sort((a,b)=>a-b)[l.length>>1];
if(typeof process!=='undefined'&&process.argv[1]&&process.argv[1].endsWith('bot.mjs')){const N=+process.argv[2]||12,s0=+process.argv[3]||1;for(const k in SKILL){const L=[];for(let i=0;i<N;i++)L.push(game(SKILL[k],s0+i));const why={};for(const s of L)why[s.G.why]=(why[s.G.why]||0)+1;const hit={};for(const s of L)for(const h in s.hit)hit[h]=(hit[h]||0)+s.hit[h];
  console.log(k.padEnd(9),'points',mid(L.map(s=>s.score)),'nights',mid(L.map(s=>s.G.stats.nights)),L.map(s=>s.G.stats.nights).join(','),'minutes',(mid(L.map(s=>s.t))/60).toFixed(1),'logs',mid(L.map(s=>s.G.stats.logs)),'friends',mid(L.map(s=>s.G.stats.friends)),'gifts',mid(L.map(s=>s.G.stats.gifts)),JSON.stringify(why),JSON.stringify(hit));console.log('   ',L.slice(0,3).map(s=>s.fuel.join(' ')).join(' | '))}}
