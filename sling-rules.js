/* The rules of Recess Slingshot: the forts, the balls, what breaks and how a game is counted. The falling and stacking is tumble-rules.js, the picture sling3d.js.
   One unit is about half a metre. The slingshot stands at x=0, forts begin at x=8. */
import {world,box,orb} from './tumble-rules.js?v=202612261153';
export const SX=0,SY=2.1,FAST=17.5,FORTS=12,HEARTS=2;
// what forts are made of: weight, how much of a hit it takes, friction, points
export const STUFF={card:{dense:.55,hp:5,f:.6,p:10},wood:{dense:.75,hp:11,f:.5,p:20},book:{dense:1.3,hp:20,f:.6,p:20},glass:{dense:.7,hp:1.6,f:.4,p:15}};
/* The balls. dodge: just a ball. trio: a click in the air makes three. plane: a click makes it dash straight on. heavy: a basketball full of sand. splash: bursts and pushes everything away */
export const BALLS={dodge:{r:.4,mass:2.6,e:.35},trio:{r:.36,mass:2.4,e:.4},plane:{r:.32,mass:1.7,e:.05,float:.62},heavy:{r:.52,mass:6,e:.12},splash:{r:.42,mass:2,e:.1}};
export const POWERS=['line','big','more','heart','boom'];
/* ---------- the forts ---------- */
const B={// all sizes in units; y is the bottom of the piece
  put(L,x,y,w,h,m){L.push({x,y:y+h/2,w,h,m});return y+h},imp(L,x,y,r=.42){L.push({x,y:y+r,r});return y+r*2},stone(L,x,w,h){L.push({x,y:h/2,w,h,m:'stone'});return h},
  // two posts and a beam; gives back the height of its roof
  gate(L,x,y,w,h,m,n=m){B.put(L,x-w/2+.16,y,.32,h,m);B.put(L,x+w/2-.16,y,.32,h,m);return B.put(L,x,y+h,w+.3,.3,n)}};
const FORT=[
  (L,r)=>{let y=B.put(L,9.6,0,1,1,'card');y=B.put(L,9.6,y,1,1,'card');B.imp(L,9.6,y);B.put(L,11.6,0,1,1,'card');B.imp(L,11.6,1);if(r()<.5)B.imp(L,13.2,0);else B.imp(L,8.2,0)},
  (L,r)=>{const y=B.gate(L,10,0,2.4,1.9,'card','wood');B.imp(L,10,0);B.imp(L,10,y);B.put(L,12.3,0,1,1,'card');B.put(L,12.3,1,1,1,'card');B.imp(L,13.6,0)},
  (L,r)=>{for(let i=0;i<3;i++)for(let k=0;k<3-i;k++)B.put(L,9+k*1.12+i*.56,i,1,1,i===1?'glass':'card');B.imp(L,10.12,3);B.imp(L,12.6,0);const h=B.stone(L,14.2,1.4,1.6);B.imp(L,14.2,h)},
  (L,r)=>{let y=B.gate(L,10.4,0,2.6,1.7,'wood');B.imp(L,10.4,0);y=B.gate(L,10.4,y,2,1.6,'card');B.imp(L,10.4,2);B.put(L,10.4,y,.9,.9,'card');B.imp(L,12.9,0)},
  (L,r)=>{const h=B.stone(L,12.6,2.6,2.2);let y=B.put(L,11.8,h,.32,1.7,'glass');B.put(L,13.4,h,.32,1.7,'glass');B.put(L,12.6,y,2.2,.3,'wood');B.imp(L,12.6,h);B.imp(L,12.6,y+.3);y=0;for(let i=0;i<5;i++)y=B.put(L,9.4+(i%2)*.1,y,1.5,.42,'book');B.imp(L,9.45,y);},
  (L,r)=>{for(let i=0;i<5;i++)B.put(L,8.6+i*1.15,0,.32,2.4,i%2?'wood':'card');for(let i=0;i<4;i++)if(i!==1)B.imp(L,9.17+i*1.15,0,.38);B.put(L,9.2,2.4,1.5,.28,'wood');B.put(L,12.6,2.4,1.5,.28,'wood');B.imp(L,14.6,0)},
  (L,r)=>{const h=B.stone(L,9.2,1.2,1.8);B.stone(L,13.6,1.2,1.8);B.put(L,11.4,h,5.2,.3,'wood');B.put(L,10,h+.3,.9,.9,'card');B.imp(L,11.3,h+.3);B.put(L,12.6,h+.3,.9,.9,'card');B.imp(L,12.6,h+1.2);B.imp(L,11.4,0)},
  (L,r)=>{for(const x of[9.6,13]){let y=B.gate(L,x,0,2,1.8,x<11?'book':'wood','wood');B.imp(L,x,0);y=B.put(L,x,y,1,1,'card');B.imp(L,x,y)}B.put(L,11.3,0,.9,.9,'glass');B.put(L,11.3,.9,.9,.9,'glass')},
  (L,r)=>{let y=0;for(let i=0;i<4;i++){const w=3-i*.5;const top=B.gate(L,11,y,w,1.25,i%2?'glass':'wood',i%2?'wood':'glass');if(i<3)B.imp(L,11,y,.4);y=top}B.imp(L,11,y,.4)},
  (L,r)=>{let y=0;for(let i=0;i<7;i++)y=B.put(L,9,y,1.2,.45,'book');B.put(L,9,y,1,1,'card');y=0;for(let i=0;i<7;i++)y=B.put(L,13.4,y,1.2,.45,'book');B.put(L,13.4,y,1,1,'card');B.put(L,11.2,y,3.6,.3,'wood');B.imp(L,11.2,y+.3);B.imp(L,10.5,0);B.imp(L,12,0);L.splice(L.findIndex(q=>q.w===1&&q.x===9),1);L.splice(L.findIndex(q=>q.w===1&&q.x===13.4),1)},
  (L,r)=>{const h=B.stone(L,11.6,5,1);let y=B.gate(L,10.4,h,2,1.6,'glass','book');B.imp(L,10.4,h);B.imp(L,10.4,y);y=B.gate(L,12.9,h,2,1.6,'wood');B.imp(L,12.9,h);y=B.gate(L,11.65,y,3,1.4,'wood','book');B.imp(L,11.65,h+1.9,.42);B.put(L,8.6,0,.9,.9,'card');B.put(L,8.6,.9,.9,.9,'card')},
  (L,r)=>{let y=B.gate(L,11.4,0,3.6,2.5,'book','wood');B.imp(L,11.4,0,1);B.put(L,10.4,y,.9,.9,'card');B.put(L,12.4,y,.9,.9,'card');B.imp(L,11.4,y);y=B.put(L,11.4,y+.9,3.2,.3,'wood');B.imp(L,11.4,y);B.put(L,8.7,0,.32,2.2,'wood');B.put(L,14.4,0,.32,2.2,'wood');B.imp(L,15.3,0)}];
// which balls a fort gives
const BAG=[['dodge','dodge','dodge'],['dodge','dodge','trio'],['trio','dodge','dodge'],['plane','dodge','plane'],['plane','trio','dodge'],['dodge','heavy','trio'],['heavy','plane','dodge'],['splash','dodge','plane'],['heavy','splash','trio'],['splash','heavy','plane'],['trio','splash','heavy'],['heavy','splash','splash']];
export function newGame({rnd=Math.random}={}){
  const G={phase:'play',score:0,t:0,n:0,hearts:HEARTS,powers:new Set(),events:[],W:null,ball:null,flying:[],bag:[],mode:'aim',wait:0,shots:0,broke:0,perfect:0,combo:0,
    get imps(){return G.W.bodies.filter(b=>b.imp)},
    build(retry){const L=[];FORT[G.n](L,rnd);G.W=world();G.W.add(box(4,-2,80,4,{fixed:1,m:0,ground:1,f:.7}));for(const p of L)G.W.add(p.r?orb(p.x,p.y,p.r,{imp:1,mass:p.r*p.r*4.2,hp:p.r>.8?13:2.2,full:p.r>.8?13:2.2,f:.7,e:.1}):p.m==='stone'?box(p.x,p.y,p.w,p.h,{fixed:1,stone:1,f:.7}):box(p.x,p.y,p.w,p.h,{...STUFF[p.m],stuff:p.m,full:STUFF[p.m].hp}));
      G.bag=[...BAG[G.n]];if(G.powers.has('more'))G.bag.push(['dodge','trio','plane'][G.n%3]);G.flying=[];G.used=0;G.mode='aim';G.wait=0;G.awake=false;G.next();G.events.push({k:'fort',retry})},
    next(){G.kind=G.bag.shift()||null;G.last=!G.bag.length;G.tapped=false},
    // how the ball leaves: a is the angle (up is plus), p the pull from 0 to 1
    speed:p=>FAST*Math.sqrt(Math.max(.04,p)),
    shoot(a,p){if(G.phase!=='play'||G.mode!=='aim'||!G.kind||p<.12)return false;const k=BALLS[G.kind],big=G.powers.has('big')?1.28:1,v=G.speed(p),b=G.W.add(orb(SX,SY,k.r*big,{mass:k.mass*big**2,e:k.e,float:k.float,ball:G.kind,f:.5,boom:G.kind==='splash'||G.last&&G.powers.has('boom')}));b.vx=Math.cos(a)*v;b.vy=Math.sin(a)*v;b.w=-3;G.flying=[b];G.mode='fly';G.wait=0;G.calm=0;G.shots++;G.used++;G.combo=0;G.awake=true;G.events.push({k:'shoot',p});return true},
    // a click while it flies
    tap(){if(G.phase!=='play'||G.mode!=='fly'||G.tapped)return false;const b=G.flying[0];if(!b||b.touched||b.gone)return false;if(b.boom){G.tapped=true;G.burst(b);return true}
      if(b.ball==='trio'){G.tapped=true;const v=Math.hypot(b.vx,b.vy),a=Math.atan2(b.vy,b.vx);b.r*=.72;b.reach=b.r;b.pass=1;for(const d of[-.17,.17]){const c=G.W.add(orb(b.x,b.y,b.r,{mass:b.m*.7,e:b.e,ball:'trio',f:.5,pass:1}));c.vx=Math.cos(a+d)*v;c.vy=Math.sin(a+d)*v;c.w=-3;G.flying.push(c)}G.events.push({k:'split',b});return true}
      if(b.ball==='plane'){G.tapped=true;const v=Math.hypot(b.vx,b.vy);b.vx*=24/v;b.vy*=24/v;b.float=.1;b.sharp=1;G.events.push({k:'dash',b});return true}return false},
    burst(b){if(b.gone)return;b.gone=1;G.events.push({k:'burst',x:b.x,y:b.y});for(const o of G.W.bodies){if(!o.im||o===b)continue;const dx=o.x-b.x,dy=o.y-b.y+.25,d=Math.hypot(dx,dy),R=3;if(d>R+o.reach)continue;const q=Math.max(.15,1-Math.max(0,d-o.reach*.5)/R);const push=11*q;o.vx+=dx/(d||1)*push*Math.min(1,1.1/Math.sqrt(o.m));o.vy+=(dy/(d||1)+.35)*push*Math.min(1,1.1/Math.sqrt(o.m));o.w-=dx*q*2;o.hp-=q*(o.imp?5:9)}},
    crack(o){o.gone=1;if(o.imp){const p=o.full>5?500:100;G.combo++;const q=p*Math.min(4,G.combo);G.score+=q;G.broke++;G.events.push({k:'imp',x:o.x,y:o.y,r:o.r,p:q,n:G.combo})}else{G.score+=o.p;G.events.push({k:'break',x:o.x,y:o.y,o})}},
    choose(k){if(k==='heart')G.hearts=Math.min(5,G.hearts+1);else G.powers.add(k);G.phase='play';G.build()},
    step(dt=1/60){if(G.phase!=='play')return;G.t+=dt;const W=G.W;
      if(G.awake){W.step(dt);for(const b of W.bodies){if(b.k==='orb'&&b.hit&&b.im)b.w*=.96;if(b.ball){if(b.hit&&!b.touched){b.touched=1;b.pass=0;b.float=1;G.events.push({k:'knock',v:b.hit,x:b.x,y:b.y,ball:1});if(b.boom)G.burst(b)}}
          else if(b.hp!==undefined){const by=b.by,sharp=by&&by.sharp?1.9:1,h=b.hit*sharp-(b.imp?1.5:1.3);if(h>0){b.hp-=h;if(h>1.2)G.events.push({k:'knock',v:h,x:b.x,y:b.y,o:b})}if(b.hp<=0&&!b.gone)G.crack(b)}
          if(b.im&&(b.y<-3||b.x>26||b.x<-14)&&!b.gone){if(b.imp)G.crack(b);b.gone=1}}
        W.bodies=W.bodies.filter(b=>!b.gone);G.flying=G.flying.filter(b=>!b.gone)}
      if(G.mode==='fly'){G.wait+=dt;const s=W.stir();G.calm=s<.35?G.calm+dt:0;const left=G.imps.length;if(!left&&G.wait>.5&&!G.won){G.won=G.wait}
        if(G.won&&G.wait>G.won+.9){G.done();return}
        if(!G.won&&(G.calm>.35||G.wait>6.5)){for(const b of G.flying)G.events.push({k:'poof',x:b.x,y:b.y,r:b.r});W.bodies=W.bodies.filter(b=>!b.ball);G.flying=[];if(!G.bag.length){G.lose();return}G.next();G.mode='aim';G.events.push({k:'ready'})}}
      else if(G.mode==='won'||G.mode==='lost'){G.wait-=dt;if(G.wait<=0){if(G.mode==='lost'){if(G.hearts<=0){G.phase='over';G.events.push({k:'over'});return}G.build(true);return}G.n++;
          if(G.n>=FORTS){G.bonus=G.hearts*300;G.score+=G.bonus;G.phase='over';G.events.push({k:'over'});return}
          if(G.n%3===0){const l=POWERS.filter(k=>k==='heart'||!G.powers.has(k));G.offer=[];while(G.offer.length<3&&l.length)G.offer.push(l.splice(Math.floor(rnd()*l.length),1)[0]);if(G.offer.length===3){G.phase='pick';G.events.push({k:'pick'});return}}G.build()}}},
    done(){G.won=0;const one=G.used===1,left=G.bag.length,p=left*100+(one?150:0);if(one)G.perfect++;G.score+=p;G.mode='won';G.wait=1.5;G.events.push({k:'won',one,left,p})},
    lose(){G.hearts--;G.mode='lost';G.wait=1.4;G.events.push({k:'lost'})}};
  G.build();return G}
