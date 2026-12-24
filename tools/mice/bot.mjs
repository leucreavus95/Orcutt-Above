/* Plays Library Mice without a screen, to see how hard it is: node tools/mice/bot.mjs [games] [seed] */
import {newGame,W,D,SNACKS} from '../../mice-rules.js';
export const rand=seed=>{let s=seed*7919+13;for(let i=0;i<3;i++)s=(s*16807)%2147483647;return()=>((s=(s*16807)%2147483647)/2147483647)};
/* slow: seconds between two looks around, wary: how far away a cat is noticed, greedy: how full the arms get, idle: how much time is wasted, yarn: how often it is thrown when hunted */
export const SKILL={beginner:{slow:.55,wary:4.5,greedy:.6,idle:.3,yarn:.3,cosy:.4},middle:{slow:.3,wary:6.5,greedy:.8,idle:.12,yarn:.7,cosy:.8},good:{slow:.13,wary:8,greedy:1,idle:.02,yarn:1,cosy:1}};
const hyp=Math.hypot,wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
export function mind(G,K,rnd=Math.random){let look=0,way=[],to=null,hide=0,I={mx:0,mz:0,hide:false,toss:false,aim:null,sleep:false};const me=G.me;
  const walk=(x,z)=>{way=G.route(me.x,me.z,x,z);to=[x,z]};
  return dt=>{look-=dt;hide-=dt;I.toss=I.sleep=false;
    if(look<=0){look=K.slow*(.6+rnd()*.8);I.hide=false;to=null;const cat=G.cats.filter(c=>c.state!=='play'&&c.state!=='sneeze').map(c=>({c,d:hyp(c.x-me.x,c.z-me.z),at:Math.abs(wrap(Math.atan2(me.z-c.z,me.x-c.x)-c.face))})).sort((a,b)=>a.d-b.d)[0];
      const hunted=cat&&cat.c.target===me&&/hunt|crouch|leap|land/.test(cat.c.state),near=cat&&cat.d<(cat.at<1.1?K.wary:K.wary*.5)&&G.sees(cat.c.x,cat.c.z,me);
      if(hunted&&me.yarn&&rnd()<K.yarn){I.toss=true;I.aim=Math.atan2(cat.c.z-me.z,cat.c.x-me.x)+1.2}
      if(hunted||near){const c=cat.c;if(!hunted&&(G.cosy(me)||rnd()>K.cosy)&&!G.homeOf(me)){hide=.8;I.hide=true;I.mx=I.mz=0;return I}
        // around the next corner, then a book
        let best=null,b=-99;for(let i=0;i<26;i++){const s=G.shelter[Math.floor(rnd()*G.shelter.length)],a=rnd()*6.28,x=s.x+Math.cos(a)*(s.w+.8),z=s.z+Math.sin(a)*(s.d+.8);if(!G.free(x,z))continue;const q=-hyp(x-me.x,z-me.z)+.7*hyp(x-c.x,z-c.z)+(G.sees(c.x,c.z,{x,z})?0:5);if(q>b){b=q;best=[x,z]}}
        if(hunted&&!G.sees(c.x,c.z,me)&&G.cosy(me)){I.hide=true;hide=1.2;I.mx=I.mz=0;return I}if(best)walk(...best)}
      else if(hide>0&&cat&&cat.d<8){I.hide=true;I.mx=I.mz=0;return I}
      else if(rnd()<K.idle){I.mx=I.mz=0;return I}
      else{const jar=G.pals.find(p=>p.state==='jar'),full=G.weight(me)>=Math.max(1,Math.round(G.cap()*K.greedy))||me.load.length&&G.time<14;
        if(full){const h=G.homes().slice().sort((a,b)=>hyp(a.x-me.x,a.z-me.z)-hyp(b.x-me.x,b.z-me.z))[0];walk(h.x+Math.cos(h.a)*.9,h.z+Math.sin(h.a)*.9)}
        else if(G.got>=G.goal&&(G.time<20||K.greedy<1)){walk(0,-14.6);if(G.homeOf(me))I.sleep=true}
        else if(jar&&hyp(jar.x-me.x,jar.z-me.z)<14&&rnd()<.9){if(hyp(jar.x-me.x,jar.z-me.z)<1.75){I.mx=I.mz=0;return I}walk(jar.x,jar.z)}
        else{let b=null,bd=99;for(const s of G.snacks){const d=hyp(s.x-me.x,s.z-me.z)-SNACKS[s.k].pts*.06;if(d<bd&&G.weight(me)+SNACKS[s.k].w<=G.cap()){bd=d;b=s}}if(b)walk(b.x,b.z);else walk(0,-14.6)}}}
    if(I.hide)return I;I.mx=I.mz=0;if(to){while(way.length>1&&hyp(way[0][0]-me.x,way[0][1]-me.z)<.4)way.shift();const p=way[0]||to,dx=p[0]-me.x,dz=p[1]-me.z,d=hyp(dx,dz);if(d>.15){I.mx=dx/d;I.mz=dz/d}}return I}}
if(typeof process!=='undefined'&&process.argv[1]&&/bot\.mjs$/.test(process.argv[1])){const N=+process.argv[2]||6,S=+process.argv[3]||1;for(const k in SKILL){const o=[],t0=Date.now();for(let s=S;s<S+N;s++){const r=rand(s),G=newGame(r);G.start();const m=mind(G,SKILL[k],r);let n=0;while(G.phase!=='over'&&n++<60*1200){if(G.phase==='pick'){G.choose(G.offer[Math.floor(r()*G.offer.length)]);continue}G.step(1/60,m(1/60));G.events.length=0;if(!isFinite(G.me.x)||G.cats.some(c=>!isFinite(c.x)))throw Error('lost')}o.push(G)}
  o.sort((a,b)=>a.score-b.score);const m=o[N>>1];console.log(k.padEnd(9),'points',o.map(g=>g.points()).join(' '),'| middle: night',m.night,m.why,(m.t/60).toFixed(1)+' min',JSON.stringify(m.stats),'| why',o.map(g=>g.why+g.night).join(' '),(Date.now()-t0)+' ms')}}
