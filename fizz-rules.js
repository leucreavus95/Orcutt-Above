/* The rules of Fizz Jet: hold to rise on two shaken soda bottles, let go to sink, and fly through the school without touching sparks, dodgeballs and beams. Nothing here draws.
   s is how far along the hall something is, y is up from the floor. ROOM is the height of the hall, TOP the highest place for the feet. */
export const ROOM=8,TALL=1.55,TOP=ROOM-TALL-.15,UP=33,DOWN=27,FASTEST=10.5,HEARTS=4,PLACE=380,PTS={star:10,smash:25},CHARGE=1.15,SHINE=1.25,WARN=1.05;
export const PLACES=[{n:'Science Wing',say:'Hold to fly, let go to sink'},{n:'The Gym',say:'Dodgeballs come from the right'},{n:'Cafeteria',say:'Red beams light up after a moment'},{n:'Swimming Hall',say:'Faster and faster!'}];
export const POWERS={bubble:{n:'Bubble',secs:15},magnet:{n:'Star magnet',secs:10},chair:{n:'Rocket chair',secs:6}};
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t;
export const speedAt=s=>Math.min(19.5,7.8+s*.0046);
// the ends of a spark bar right now
export const endsOf=(o,t)=>{const a=o.a+o.spin*t,x=Math.cos(a)*o.len/2,y=Math.sin(a)*o.len/2;return[o.s-x,o.y-y,o.s+x,o.y+y]};
// how far a point is from a line
const reach=(px,py,[x1,y1,x2,y2])=>{const dx=x2-x1,dy=y2-y1,k=clamp(((px-x1)*dx+(py-y1)*dy)/(dx*dx+dy*dy||1));return Math.hypot(px-x1-dx*k,py-y1-dy*k)};
export const touches=(o,t,s,y)=>{const e=endsOf(o,t);for(const h of[.35,.8,1.25])if(reach(s,y+h,e)<.42)return true;return false};
const HEARTY=['.xx.xx.','xxxxxxx','xxxxxxx','.xxxxx.','..xxx..','...x...'],ARROW=['...x...','....x..','xxxxxx.','xxxxxxx','xxxxxx.','....x..','...x...'],SMILE=['.xxxxx.','x.....x','x.x.x.x','x.....x','x.xxx.x','x.....x','.xxxxx.'];

export function newGame(rnd=Math.random){
  const G={phase:'ready',score:0,events:[],t:0,s:0,v:8.4,hearts:HEARTS,zaps:[],stars:[],balls:[],beams:null,items:[],got:0,smashed:0,place:0,power:{}},ev=G.events,r=(a,b)=>a+(b-a)*rnd(),pick=l=>l[Math.floor(rnd()*l.length)];
  const me=G.me={y:0,vy:0,down:true,hold:false,out:0,safe:0,air:0};let end=22,item=110,last='';const later=[];
  const line=(s,y0,n,f)=>{for(let i=0;i<n;i++)G.stars.push({s:s+i*.95,y:clamp(y0+f(i),.6,ROOM-.7)})},shape=(m,s,y)=>m.forEach((l,j)=>[...l].forEach((c,i)=>{if(c==='x')G.stars.push({s:s+i*.8,y:y+(m.length-1-j)*.72})}));
  function make(){const hard=clamp(end/2400),calm=1-clamp((end-60)/750),v=speedAt(end),place=Math.floor(end/PLACE);let k=rnd();
    if(end>item){item=end+r(190,300);G.items.push({k:pick(['bubble','magnet','chair','bubble']),s:end+3,y:r(1.5,5.5)});end+=9}
    if(end>PLACE*.9&&k<.13+hard*.08&&last!=='ball'){last='ball';later.push({s:end-14,k:'ball',n:1+Math.floor(rnd()*(1.4+hard*3))});line(end,r(1.5,5),7,i=>Math.sin(i*.8)*.8);end+=v*1.5}
    else if(place>1&&k<.3+hard*.05&&last!=='beam'){last='beam';later.push({s:end-6,k:'beam',n:1+Math.floor(rnd()*(1.3+hard*1.7))});end+=v*(CHARGE+SHINE+.5)}
    else if(k<.42&&last!=='star'){last='star';shape(pick([HEARTY,ARROW,SMILE]),end+1,r(.8,2.6));end+=9}
    else{last='zap';const n=1+(rnd()<.35+hard*.4-calm*.35)+(rnd()<hard*.5);for(let i=0;i<n;i++){const len=r(1.9,mix(3-calm*.7,4.3,hard)),a=pick([PI/2,PI/2,0,PI/4,-PI/4]),h=Math.abs(Math.sin(a))*len/2,spin=end>PLACE&&rnd()<.1+hard*.22?r(1,1.9)*(rnd()<.5?1:-1):0,L=spin?len/2:h,low=rnd();const y=low<.33?L+.35:low<.66?ROOM-L-.35:r(L+.35,ROOM-L-.35);
        // whatever stands here, a gap of a good student's height stays above or below it
        const Y=ROOM/2-Math.abs(y-ROOM/2)+L>0&&Math.max(y-L,ROOM-y-L)<2.7?(y<ROOM/2?L+.35:ROOM-L-.35):y,A=Math.abs(Math.cos(a))*len/2;end+=A;G.zaps.push({s:end,y:Y,len:spin?Math.min(len,3.4):len,a,spin,id:rnd()});if(rnd()<.6){const over=Y<ROOM/2;line(end-2.4,over?Math.min(ROOM-1,Y+L+1.5):Math.max(.8,Y-L-1.5),6,i=>(over?1:-1)*.7*Math.sin(i/5*PI))}
        end+=A+v*mix(.82,.52,hard)}}
    end+=v*mix(.85+calm*.75,.38,hard)}
  const more=()=>{while(end<G.s+64)make()};
  G.start=()=>{G.phase='play';line(12,.9,6,()=>0);more();ev.push({k:'place',i:0,first:true})};
  const has=k=>G.power[k]>0;
  function hit(why,o){if(me.safe>0||has('chair'))return false;if(has('bubble')){G.power.bubble=0;me.safe=1.3;ev.push({k:'saved'});return true}G.hearts--;me.out=1.15;me.why=why;for(const k in G.power)G.power[k]=0;G.beams=null;G.balls=[];ev.push({k:'out',why});return true}
  G.step=(dt,inp)=>{if(G.phase!=='play')return;G.t+=dt;const hold=!!(inp&&inp.hold);
    if(me.out){me.out-=dt;count();me.vy-=DOWN*dt;me.y=Math.max(0,me.y+me.vy*dt);G.v=Math.max(0,G.v-dt*16);G.s+=G.v*dt;more();if(me.y<=0)me.vy=Math.abs(me.vy)>4?-me.vy*.35:0;if(me.out<=0){me.out=0;if(G.hearts<=0){G.phase='over';ev.push({k:'over'});return}G.zaps=G.zaps.filter(o=>o.s>G.s+13||o.s<G.s-3);later.length=0;me.safe=2.2;me.vy=0;G.v=speedAt(G.s)*.6;ev.push({k:'back'})}return}
    if(hold&&!me.hold)ev.push({k:'fizz'});me.hold=hold;me.safe=Math.max(0,me.safe-dt);G.v+=(speedAt(G.s)*(has('chair')?1.55:1)-G.v)*(1-Math.exp(-dt*1.6));G.s+=G.v*dt;more();
    for(const k in G.power)if(G.power[k]>0){G.power[k]-=dt;if(G.power[k]<=0){ev.push({k:'spent',p:k});if(k==='chair')me.safe=1.2}}
    me.vy=clamp(me.vy+(hold?UP:-DOWN)*dt,-FASTEST,FASTEST*.92);me.y+=me.vy*dt;if(me.y<=0){if(!me.down)ev.push({k:'land',hard:me.vy<-6});me.y=0;me.vy=0;me.down=true;me.air=0}else{me.down=false;me.air+=dt}if(me.y>=TOP){me.y=TOP;me.vy=Math.min(0,me.vy)}
    while(later.length&&later[0].s<G.s){const o=later.shift();if(o.k==='ball')for(let i=0;i<o.n;i++)G.balls.push({wait:WARN+i*.55,y:clamp(me.y+.8,.6,ROOM-.6),aim:i===0||rnd()<.5,x:26,id:rnd()});else{const n=o.n,free=Math.floor(rnd()*4),l=[0,1,2,3].filter(i=>i!==free).sort(()=>rnd()-.5).slice(0,Math.min(3,n));G.beams={t:-CHARGE,l:l.map(i=>1+i*2)};ev.push({k:'charge'})}}
    // dodgeballs: first a sign at the edge that follows you, then the ball
    for(const b of G.balls){if(b.wait>0){b.wait-=dt;if(b.aim&&b.wait>.32)b.y+=clamp(me.y+.8-b.y,-6*dt,6*dt);if(b.wait<=0)ev.push({k:'ball',y:b.y});else if(!b.told&&b.wait<WARN){b.told=true;ev.push({k:'warn'})}}else{b.x-=(9+G.v*.35)*dt;if(!b.gone&&Math.abs(b.x)<.75&&Math.abs(b.y-me.y-.8)<1.1){if(has('chair')){b.gone=true;smash(G.s,b.y)}else if(hit('ball'))b.gone=true;if(me.out)return}}}
    G.balls=G.balls.filter(b=>b.x>-9&&!b.gone);
    if(G.beams){const b=G.beams,was=b.t;b.t+=dt;if(was<0&&b.t>=0)ev.push({k:'beam'});if(b.t>0&&b.t<SHINE&&b.l.some(y=>y>me.y-.12&&y<me.y+TALL+.02))hit('beam');if(me.out)return;if(G.beams&&b.t>SHINE+.2)G.beams=null}
    for(const o of G.zaps)if(!o.off&&Math.abs(o.s-G.s)<3.5&&touches(o,G.t,G.s,me.y)){if(has('chair')){o.off=true;smash(o.s,o.y)}else if(hit('zap')){o.off=me.out===0;if(me.out)return}}
    for(const q of G.stars){if(q.s>G.s+9)continue;const d=q.s-G.s,h=q.y-me.y-.8;if(has('magnet')&&d<7.5&&d>-2||q.pull){q.pull=true;const f=Math.min(1,dt*12);q.s+=(G.s+.3-q.s)*f+G.v*dt*.6;q.y+=(me.y+.8-q.y)*f}if(Math.abs(d)<.75&&Math.abs(h)<1.1){q.got=true;G.got++;ev.push({k:'star',s:q.s,y:q.y,n:G.got})}}
    for(const q of G.items)if(Math.abs(q.s-G.s)<1&&Math.abs(q.y-me.y-.8)<1.5){q.got=true;G.power[q.k]=POWERS[q.k].secs;ev.push({k:'item',p:q.k})}
    G.zaps=G.zaps.filter(o=>o.s>G.s-12&&!o.off);G.stars=G.stars.filter(q=>!q.got&&q.s>G.s-9);G.items=G.items.filter(q=>!q.got&&q.s>G.s-9);
    count();const p=Math.floor(G.s/PLACE);if(p>G.place){G.place=p;const heal=G.hearts<HEARTS&&p<7;if(heal)G.hearts++;ev.push({k:'place',i:p,heal})}};
  function count(){G.score=Math.floor(G.s)+G.got*PTS.star+G.smashed*PTS.smash}
  function smash(s,y){G.smashed++;ev.push({k:'smash',s,y})}
  return G}
const PI=Math.PI;
/* ---------- made-up players: they look ahead, choose a height and press more or less in time ---------- */
export const SKILL={first:{see:.6,late:.2,off:1.1},beginner:{see:.75,late:.14,off:.75},middle:{see:1,late:.085,off:.42},good:{see:1.3,late:.035,off:.18}};
export function bot(q,rnd=Math.random){let think=0,goal=2,hold=false;return(G,dt)=>{const m=G.me;if(G.phase!=='play'||m.out)return{hold:false};think-=dt;if(think<=0){think=q.late*(1+rnd());let best=1e9;for(let y=0;y<=TOP;y+=.4){let c=Math.abs(y-m.y)*.12+Math.abs(y-2.8)*.03;
      for(const o of G.zaps){const t=(o.s-G.s)/G.v;if(t<-.25||t>q.see)continue;const e=endsOf(o,G.t+t),w=Math.abs(e[0]-e[2])/2;for(const u of[-1,-.5,0,.5,1])if(touches(o,G.t+t+u*w/G.v,o.s+u*w,y)||touches(o,G.t+t+u*w/G.v,o.s+u*w,y+.3)||touches(o,G.t+t,o.s+u*w,y-.3)){c+=9/(Math.max(0,t)+.35);break}
        if(t<.5&&(y>o.y)!==(m.y+.8>o.y))c+=2/(t+.3)}
      for(const b of G.balls)if(b.wait<.4&&b.x>-1&&Math.abs(b.y-y-.8)<1.35)c+=7;if(G.beams&&G.beams.t<SHINE&&G.beams.l.some(h=>h>y-.35&&h<y+TALL+.3))c+=G.beams.t>-CHARGE+q.late*3?14:0;
      for(const s of G.stars)if(s.s>G.s&&s.s<G.s+G.v*.6&&Math.abs(s.y-y-.8)<.8)c-=.08;if(c<best){best=c;goal=y}}goal+=(rnd()-.5)*q.off;hold=m.y+m.vy*.2<goal}
  return{hold}}}
