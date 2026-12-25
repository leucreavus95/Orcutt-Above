/* The rules of Bottle Flip, without any picture: a water bottle hops from table to shelf to speaker through the school. The first press jumps, a second press in the air flips the bottle and carries it further.
   So the moment of the flip decides where the bottle lands. x goes right, y goes up, in metres; a spot is something the bottle can stand on: x is its middle, w its width, h its height. */
export const ROOMS=[{n:'The cafeteria'},{n:'The classroom'},{n:'The library'},{n:'The gym'},{n:'The stage'}],PER=15,LAST=ROOMS.length*PER,PULL=26,UP=10,FLIP=9.6,GO=4.3,TURN=.6,FOOT=.11,PERFECT=.17,DRY=13,TALL=.86;
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t;
export const placeOf=(s,t)=>s.x+(s.go?Math.sin(t*s.go.v+s.go.p)*s.go.r:0);
// how far a jump goes from height a to height b with the flip t seconds after the start; 0: there is no flip
export function reach(a,b,t){const up=(v,y)=>{const q=v*v-2*PULL*(b-y);return q<0?-1:(v+Math.sqrt(q))/PULL};if(!t){const q=up(UP,a);return q<0?-1:q*GO}const y=a+UP*t-PULL*t*t/2,q=up(FLIP,y);return q<0?-1:(t+q)*GO}
export function newGame(rnd=Math.random,{teach=false}={}){
  const g={phase:'run',mode:'stand',score:0,hearts:5,room:0,at:0,x:0,y:1.35,off:0,vy:0,flipT:-1,turns:1,T:0,t:0,water:1,row:0,longest:0,caps:0,hops:0,misses:0,spots:[],items:[],events:[],teach},say=(k,o={})=>g.events.push({k,...o}),pick=l=>l[Math.floor(rnd()*l.length)];
  // every next spot stands where a jump with a good flip lands
  g.spots.push({i:0,x:0,w:2.6,h:1.35,k:0,room:0});
  for(let i=1;i<=LAST;i++){const o=g.spots[i-1],k=i/LAST,room=Math.min(ROOMS.length-1,Math.floor((i-1)/PER)),end=i%PER===0;let s=null;
    for(let n=0;n<60&&!s;n++){const h=end?1.5:clamp(o.h+(rnd()-.5)*mix(1.2,2.6,k),.8,3.3),w=end?2.4:mix(1.75,.62,Math.min(1,k*1.15))*(.9+rnd()*.25),close=!end&&i>PER&&i>3&&rnd()<.14&&Math.abs(h-o.h)<.5,t=close?0:mix(.16,.62,rnd()),d=reach(o.h,h,t),go=!end&&!close&&room>=2&&rnd()<.4?{r:.4+rnd()*.4,v:1.6+rnd()*.8,p:rnd()*6}:null;
      if(d<0||t&&d-w/2-o.w/2<.7+(go?go.r:0)||!t&&d-w/2-o.w/2<.45)continue;
      // the bottle must get over the near edge, also with a flip a bit too early
      let ok=true;for(const e of[-.07,0,.05]){let x=0,y=o.h,v=UP,q=0,f=false;while(x<d-w/2-(go?go.r:0)){q+=1/120;if(t&&!f&&q>=t+e){f=true;v=FLIP}v-=PULL/120;y+=v/120;x+=GO/120;if(y<h&&x>d-w/2-.3-(go?go.r:0)){ok=false;break}if(y<-1)break}}if(!ok)continue;
      s={i,x:o.x+d,w,h,k:Math.floor(rnd()*3),room,go,best:t,end};
      if(t&&rnd()<.7){const y=q=>q<t?o.h+UP*q-PULL*q*q/2:o.h+UP*t-PULL*t*t/2+FLIP*(q-t)-PULL*(q-t)**2/2;for(const q of[t+.12,t+.36,t+.6])g.items.push({x:o.x+GO*q,y:y(q)+TALL/2,i})}}
    if(!s){const d=reach(o.h,1.4,.4);s={i,x:o.x+d,w:1.5,h:1.4,k:0,room,go:null,best:.4,end}}g.spots.push(s)}
  g.spot=()=>g.spots[g.at];g.next=()=>g.spots[g.at+1];
  // how far the bottle is turned, in turns
  g.angle=()=>g.flipT<0?0:g.turns*clamp(g.flipT/TURN);
  function miss(why){g.hearts--;g.misses++;g.row=0;g.mode='miss';g.why=why;g.T=0;say('miss',{why});if(g.hearts<=0){g.phase='over';say('over')}}
  function land(s){const c=placeOf(s,g.t),off=g.x-c;g.y=s.h;g.vy=0;g.mode='stand';g.T=0;g.off=off;g.hops++;const steps=s.i-g.at,perfect=Math.abs(off)<PERFECT;if(s.i===g.at){g.flipT=-1;say('land',{same:true});return}g.at=s.i;
    if(perfect){g.row++;g.longest=Math.max(g.longest,g.row);g.water=1}else{g.row=0;g.water=Math.min(1,g.water+.35)}
    const n=perfect?20+10*Math.min(5,g.row-1):10;g.score+=n*g.turns;say('land',{perfect,n:n*g.turns,row:g.row,flip:g.flipT>=0,steps});g.flipT=-1;
    if(s.end){const k=s.i/PER;if(k<ROOMS.length){g.room=k;const heart=k<3&&g.hearts<5;if(heart)g.hearts++;g.score+=100;say('room',{m:k,heart})}else{g.phase='over';g.won=true;g.score+=500+100*g.hearts;say('won');say('over')}}}
  g.step=(dt,I)=>{g.t+=dt;g.T+=dt;if(g.phase==='over')return;
    if(g.mode==='miss'){if(g.T>1.75){const s=g.spot();g.mode='stand';g.T=0;g.off=0;g.x=placeOf(s,g.t);g.y=s.h;g.vy=0;g.flipT=-1;g.water=1;say('back')}return}
    if(g.mode==='stand'){const s=g.spot();g.x=placeOf(s,g.t)+g.off;if(!g.teach||g.at>0)g.water-=dt/DRY;if(g.water<=0){g.water=0;return miss('dry')}
      if(I.tap&&g.T>.06){g.mode='air';g.T=0;g.vy=UP;g.flipT=-1;g.turns=g.row>=3?2:1;say('jump')}return}
    if(I.tap&&g.flipT<0){g.flipT=0;g.vy=FLIP;say('flip',{turns:g.turns})}
    const y0=g.y;g.vy-=PULL*dt;g.y+=g.vy*dt;g.x+=GO*dt;if(g.flipT>=0)g.flipT+=dt;
    for(const q of g.items)if(!q.got&&Math.abs(q.x-g.x)<.5&&Math.abs(q.y-g.y-TALL/2)<.62){q.got=true;g.caps++;g.score+=5;say('cap',{x:q.x,y:q.y,n:g.caps})}
    for(let i=Math.max(0,g.at);i<Math.min(g.spots.length,g.at+4);i++){const s=g.spots[i],c=placeOf(s,g.t),d=Math.abs(g.x-c);if(d>s.w/2+FOOT)continue;
      if(g.vy<=0&&y0>=s.h-.02&&g.y<=s.h){if(d>s.w/2+FOOT*.4)return miss('edge');if(g.flipT>=0&&g.flipT<TURN*(1-.1/g.turns))return miss('tip');return land(s)}
      if(y0<s.h-.02&&g.y<s.h&&g.y+.1>-9&&i!==g.at)return miss('side')}
    if(g.y<.1)return miss('floor')};
  return g}
