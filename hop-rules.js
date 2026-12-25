/* The rules of Paper Hop: bounce higher and higher up the pages of a giant notebook. Nothing here draws.
   x goes across the page from -HALF to HALF, and whoever leaves on one side comes back on the other; y is up. */
export const HALF=4.6,GRAV=27,BOUNCE=14.6,FAST=8.6,HEARTS=5,PAGE=75,BELOW=5.8,TALL=1.7,PTS={star:20,blot:50};
export const PAGES=[{n:'Math Page',say:'Bounce up the page!'},{n:'Art Page',say:'Green notes break after one hop'},{n:'Science Page',say:'Ink blots: hop on them or throw'},{n:'Music Page',say:'Almost the end of the notebook'}];
export const POWERS={cap:{n:'Propeller cap',secs:3.2},balloon:{n:'Bubble',secs:14},shoes:{n:'Spring shoes',secs:9}};
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t;
export const wrap=x=>{const w=HALF*2;return((x+HALF)%w+w)%w-HALF};
export const across=(a,b)=>wrap(b-a);   // the short way from a to b
/* pads. wood: a ruler that stays. slide: goes left and right. note: a sticky note that holds once. fade: comes and goes. spring sits on some of them */
export const WIDE={wood:1.02,slide:1,note:.88,fade:.92};
export function newGame(rnd=Math.random){
  const G={phase:'ready',score:0,events:[],t:0,hearts:HEARTS,pads:[],stars:[],blots:[],items:[],balls:[],end:0,top:0,cam:0,got:0,popped:0,page:0,power:{},reload:0},ev=G.events;
  const me=G.me={x:0,y:0,vx:0,vy:0,face:1,out:0,safe:0,squash:0,air:0,on:null,flip:0},r=(a,b)=>a+(b-a)*rnd();
  let y=0,lastX=0,item=26,id=0;
  // the way up: every pad can be reached from the one before it, the rest are extras
  function make(){const h=clamp((y-55)/560),far=clamp((y-560)/600),p=Math.floor(y/PAGE),dy=y<6?1.5:r(mix(1.15,2.2,h)+far*.6,mix(1.7,3.25,h)+far*.35);y+=dy;const x=clamp(wrap(lastX+r(-1,1)*mix(3,4.4,h)),-3.5,3.5),k=rnd(),kind=y<14?'wood':k<mix(.1,.34,h)?'slide':k<mix(.1,.34,h)+(p>0?mix(.08,.26,h):0)?'note':k<mix(.1,.34,h)+(p>0?mix(.08,.26,h):0)+(p>1?.14:0)?'fade':'wood';
    const q={id:id++,k:kind,x,x0:x,y,go:kind==='slide'?r(1.4,mix(2.2,3.6,h))*(rnd()<.5?1:-1):0,span:r(1.4,2.6),ph:rnd()*6};if(kind==='slide'){q.x0=clamp(x,-3.5+q.span,3.5-q.span)}if((kind==='wood'||kind==='slide')&&y>8&&rnd()<.11)q.spring=true;G.pads.push(q);lastX=q.x0;
    if(rnd()<mix(1,.2,h)-far*.1){const e=clamp(wrap(x+r(2.6,6.4)),-3.5,3.5);if(Math.abs(e-x)>2.2)G.pads.push({id:id++,k:'wood',x:e,x0:e,y:y+r(-.5,.5),go:0,ph:0})}
    if(rnd()<.4){const n=rnd()<.3?3:1,sx=rnd()<.6?x:clamp(x+r(-3,3),-3.4,3.4);for(let i=0;i<n;i++)G.stars.push({x:sx,y:y+1.6+i*.85})}
    if(y>item){item=y+r(38,58);G.items.push({k:['cap','balloon','shoes','cap'][Math.floor(rnd()*4)],x,y:y+.95,pad:q});q.spring=false}
    if(y>PAGE*.8&&rnd()<mix(.03,.25,h)+far*.15){const bx=clamp(wrap(x+(rnd()<.5?1:-1)*r(3,4.4)),-3.3,3.3);if(Math.abs(bx-x)>2.2)G.blots.push({x:bx,x0:bx,y:y+r(.6,1.4),go:p>0?r(.5,1.8):0,span:r(.4,1.1),ph:rnd()*6,big:p>1&&rnd()<.3})}}
  const more=()=>{while(y<G.cam+34)make()};
  G.start=()=>{G.phase='play';G.pads.push({id:id++,k:'floor',x:0,x0:0,y:0,go:0,ph:0});more();me.vy=BOUNCE;ev.push({k:'page',i:0,first:true})};
  G.throw=()=>{if(G.phase!=='play'||me.out||G.reload>0||G.power.cap>0)return;G.reload=.32;G.balls.push({x:me.x,y:me.y+1.8,vx:me.vx*.25,vy:Math.max(0,me.vy)+17,t:0});ev.push({k:'throw'})};
  const has=k=>G.power[k]>0;
  function lose(why){if(me.safe>0&&why!=='fall')return;if(why!=='fall'&&has('balloon')){G.power.balloon=0;me.safe=1.2;me.vy=Math.max(me.vy,8);ev.push({k:'saved'});return}G.hearts--;me.out=why==='fall'?1.05:.95;me.why=why;for(const k in G.power)G.power[k]=0;ev.push({k:'out',why})}
  G.step=(dt,inp)=>{if(G.phase!=='play')return;G.t+=dt;G.reload=Math.max(0,G.reload-dt);const dir=inp?.x||0;
    for(const q of G.pads){if(q.k==='slide')q.x=q.x0+Math.sin(G.t*q.go/q.span+q.ph)*q.span;if(q.k==='fade')q.on=Math.sin(G.t*1.7+q.ph)>-.55;if(q.gone)q.gone+=dt}
    for(const b of G.blots){b.x=wrap(b.x0+Math.sin(G.t*b.go/b.span+b.ph)*b.span);if(b.hit)b.hit+=dt}
    for(const b of G.balls){b.t+=dt;b.x=wrap(b.x+b.vx*dt);b.vy-=9*dt;b.y+=b.vy*dt;for(const q of G.blots)if(!q.hit&&Math.abs(across(b.x,q.x))<(q.big?1:.75)&&Math.abs(b.y-q.y-.4)<.8){b.t=9;if(q.big){q.big=false;ev.push({k:'shrink',x:q.x,y:q.y})}else pop(q)}}
    G.balls=G.balls.filter(b=>b.t<1.1);
    if(me.out){me.out-=dt;me.vy-=GRAV*dt;me.y+=me.vy*dt*(me.why==='fall'?.6:1);if(me.out<=0){me.out=0;if(G.hearts<=0){G.phase='over';ev.push({k:'over'});return}
        // up again from a pad in the lower part of the picture that holds
        const l=G.pads.filter(q=>!q.gone&&q.y>G.cam-BELOW+2.4&&q.y<G.cam+1.5).sort((a,b)=>(a.k==='wood'?0:3)+Math.abs(a.y-G.cam+2)-(b.k==='wood'?0:3)-Math.abs(b.y-G.cam+2)),q=l[0];if(q){q.k=q.k==='floor'?'floor':'wood';q.x=q.x0;q.go=0;me.x=q.x;me.y=q.y}else{me.x=0;me.y=G.cam-1;G.pads.push({id:id++,k:'wood',x:0,x0:0,y:me.y,go:0,ph:0})}
        G.blots=G.blots.filter(b=>Math.abs(b.y-me.y)>5);me.vx=0;me.vy=BOUNCE;me.safe=2;ev.push({k:'back'})}return}
    me.safe=Math.max(0,me.safe-dt);me.squash=Math.max(0,me.squash-dt);me.air+=dt;me.flip=Math.max(0,me.flip-dt);
    for(const k in G.power)if(G.power[k]>0){G.power[k]-=dt;if(G.power[k]<=0){ev.push({k:'spent',p:k});if(k==='cap'){me.vy=9;me.safe=Math.max(me.safe,.8)}}}
    me.vx+=clamp(dir*FAST-me.vx,-(dir?58:34)*dt,(dir?58:34)*dt);if(dir)me.face=Math.sign(dir);me.x=wrap(me.x+me.vx*dt);
    if(has('cap'))me.vy+=clamp(19-me.vy,-60*dt,60*dt);else me.vy-=GRAV*dt;const y0=me.y;me.y+=me.vy*dt;
    if(me.vy<0)for(const q of G.pads){if(q.gone||q.k==='fade'&&!q.on)continue;if(y0>=q.y-.02&&me.y<=q.y&&Math.abs(across(q.x,me.x))<(q.k==='floor'?99:WIDE[q.k]+.38)){me.y=q.y;const big=q.spring&&Math.abs(across(q.x,me.x))<.75;me.vy=big?25:BOUNCE*(has('shoes')?1.3:1);me.squash=.12;me.air=0;if(big)me.flip=.75;if(q.k==='note')q.gone=.001;q.hit=G.t;ev.push({k:'hop',big,shoes:has('shoes'),pad:q.k,x:q.x,y:q.y});break}}
    for(const b of G.blots)if(!b.hit){const dx=Math.abs(across(b.x,me.x)),dy=me.y-b.y,w=b.big?1.1:.82;if(dx<w&&dy<(b.big?1.35:1)&&dy>-TALL+.25){if(me.vy<0&&dy>.25||has('cap')){if(b.big){b.big=false;ev.push({k:'shrink',x:b.x,y:b.y})}else pop(b);if(!has('cap')){me.vy=BOUNCE*1.12;me.air=0;me.squash=.12}}else lose('blot');break}}
    for(const s of G.stars)if(!s.got&&Math.abs(across(s.x,me.x))<.85&&Math.abs(s.y-me.y-.75)<1.15){s.got=true;G.got++;ev.push({k:'star',x:s.x,y:s.y,n:G.got})}
    for(const s of G.items){if(s.pad)s.x=s.pad.x;if(!s.got&&Math.abs(across(s.x,me.x))<.9&&Math.abs(s.y-me.y-.75)<1.2){s.got=true;G.power[s.k]=POWERS[s.k].secs;ev.push({k:'item',p:s.k});if(s.k==='cap')me.air=0}}
    if(me.y>G.top)G.top=me.y;G.cam=Math.max(G.cam+(G.top>140?.3:0)*dt+clamp((G.top-520)/400)*2.6*dt+clamp((G.top-1000)/500)*2.4*dt,me.y);more();if(me.y<G.cam-BELOW)lose('fall');
    const low=G.cam-BELOW-5;for(const k of['pads','stars','blots','items'])G[k]=G[k].filter(q=>q.y>low&&!q.got&&!(q.gone>.8)&&!(q.hit>.6&&k==='blots'));
    G.score=Math.floor(G.top*5)+G.got*PTS.star+G.popped*PTS.blot;const p=Math.floor(G.top/PAGE);if(p>G.page){G.page=p;const heal=G.hearts<HEARTS&&p<6;if(heal)G.hearts++;ev.push({k:'page',i:p,heal})}};
  function pop(b){b.hit=.001;G.popped++;ev.push({k:'pop',x:b.x,y:b.y})}
  return G}
// how long until feet that move up at vy from y come down to h
export const fallTime=(y,vy,h)=>{const d=vy*vy+2*GRAV*(y-h);return d<0?-1:(vy+Math.sqrt(d))/GRAV};
/* ---------- made-up players: they pick a pad they can reach and steer to it, more or less exactly ---------- */
export const SKILL={first:{late:.26,off:1.15,wild:.3},beginner:{late:.18,off:.8,wild:.17},middle:{late:.11,off:.5,wild:.08},good:{late:.05,off:.28,wild:.02}};
export function bot(q,rnd=Math.random){let think=0,aim=null,err=0,dir=0;return(G,dt)=>{const m=G.me;if(G.phase!=='play'||m.out)return{x:0};think-=dt;
  if(think<=0){think=q.late*(1+rnd());let best=-99,pick=null;for(const p of G.pads){if(p.gone||p.y>m.y+7)continue;const t=fallTime(m.y,m.vy,p.y);if(t<0||p.y<G.cam-BELOW+.6)continue;const d=Math.abs(across(m.x,p.x)),need=d/FAST+.12;if(need>t)continue;let s=p.y*1.2-d*.18-(p.k==='note'?.5:0)-(p.k==='fade'?1.4:0)+(p.spring?3:0);for(const b of G.blots)if(!b.hit&&Math.abs(b.y-p.y)<2&&Math.abs(across(b.x,p.x))<1.5)s-=5;if(s>best){best=s;pick=p}}
    if(rnd()<q.wild)pick=G.pads[Math.floor(rnd()*G.pads.length)];if(pick!==aim){aim=pick;err=(rnd()-.5)*2*q.off}
    if(q.wild<.2&&G.blots.some(b=>!b.hit&&b.y>m.y+1&&b.y<m.y+7&&Math.abs(across(b.x,m.x))<.7)&&rnd()<.8-q.wild*2)G.throw();
    if(aim){const d=across(m.x+m.vx*.1,aim.x+err);dir=Math.abs(d)<.3?0:Math.sign(d)}else dir=0}
  return{x:dir}}}
