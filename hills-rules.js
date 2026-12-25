/* The rules of Tiny Hills, without any picture: a round chick slides over five hilly islands with the student on its back. Holding makes it heavy, letting go makes it light. The night comes from behind.
   x goes right and y goes up, in metres. The hills are kept as one height every STEP metres; there is water between the islands. */
export const PLACES=[{n:'Meadow Island'},{n:'Beach Island'},{n:'Candy Island'},{n:'Snow Island'},{n:'Starlight Island'}],LONG=300,STEP=.2,R=.42,SEA=-1.2,LIGHT=9.5,HEAVY=30,CLOUDS=10.5;
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t,PI=Math.PI;
export function newGame(rnd=Math.random,{teach=false}={}){
  const g={phase:'run',score:0,hearts:3,place:0,x:1.5,y:0,vx:3,vy:0,t:0,T:0,hold:false,air:0,on:true,row:0,longest:0,slides:0,clouds:0,carry:false,coins:0,high:false,top:0,started:false,night:-26,sleep:0,wet:0,isles:[],gems:[],H:[],events:[],teach},say=(k,o={})=>g.events.push({k,...o});
  let x=0;for(let n=0;n<5;n++){const k=n/4,x0=x,pts=[[x,mix(4,5,k)]];let y=pts[0][1],up=false;while(x<x0+LONG||up){const w=mix(7.4,8.6,k)+(rnd()-.5)*mix(1.4,4.6,k);x+=w;y=up?mix(3.2,3.8,k)+rnd()*mix(.7,1.9,k):rnd()*mix(.5,1.1,k);pts.push([x,y]);
      // coins lie in the valleys and up the next side
      if(!up&&rnd()<.6)g.gems.push(...[-1.6,-.5,.6,1.7,2.8].map(d=>({x:x+d,y:0,low:true})));up=!up}
    const x1=x+4.7;pts.push([x+8.4,4.6]);let j=0;for(let i=Math.ceil(x0/STEP);i*STEP<=x1;i++){const q=i*STEP;while(q>pts[j+1][0])j++;const[a,b]=pts[j],[c,d]=pts[j+1],e=(1-Math.cos((q-a)/(c-a)*PI))/2;g.H[i]=mix(b,d,e)}
    g.isles.push({x0,x1,n});x=Math.ceil((x1+mix(9,14,k))/STEP)*STEP}
  g.end=g.isles[4].x1;
  g.ground=x=>{const i=Math.floor(x/STEP),a=g.H[i],b=g.H[i+1];return a===undefined||b===undefined?null:a+(b-a)*(x/STEP-i)};g.slope=x=>{const a=g.H[Math.round(x/STEP)-1],b=g.H[Math.round(x/STEP)+1];return a===undefined||b===undefined?0:(b-a)/STEP/2};
  for(const q of g.gems)q.y=(g.ground(q.x)??2)+.75;for(let i=1;i<g.end/34;i++)if(rnd()<.7){const cx=i*34+rnd()*10,h=6.6+rnd()*2.4;for(let j=0;j<4;j++)g.gems.push({x:cx+j*1.2,y:h+Math.sin(j/3*PI)*.7})}g.gems.sort((a,b)=>a.x-b.x);
  g.y=g.ground(g.x)+R;g.hot=()=>g.row>=3;g.chase=()=>mix(5.6,16.4,clamp(g.x/g.end)**.9)*(g.teach&&g.place<1?.85:1);
  const add=n=>{g.score+=n*(g.hot()?2:1);return n*(g.hot()?2:1)};
  g.step=(dt,I)=>{g.t+=dt;g.T+=dt;if(g.phase==='over')return;g.hold=!!I.hold;if(g.hold)g.started=true;g.wet=Math.max(0,g.wet-dt);g.sleep=Math.max(0,g.sleep-dt);
    for(let k=0;k<2;k++){const h=dt/2;g.vy-=(g.hold&&!g.carry?HEAVY:LIGHT)*h;const drag=g.carry?1:1-(g.on?.035:.02)*h;g.vx*=drag;g.vy*=drag;g.x+=g.vx*h;g.y+=g.vy*h;const y=g.ground(g.x),was=g.on;
      if(y!==null&&g.y<=y+R){g.carry=false;const s=g.slope(g.x),n=Math.hypot(1,s),v=(g.vx+g.vy*s)/n,hit=(g.vx*s-g.vy)/n,sp=Math.hypot(g.vx,g.vy);g.y=y+R;
        if(!was&&g.air>.28&&!g.wet){const ok=s<-.12&&hit<sp*.36&&sp>6;if(ok){g.row++;g.slides++;g.longest=Math.max(g.longest,g.row);const p=add(10+5*Math.min(6,g.row-1));say('slide',{n:p,row:g.row})}else{const lost=g.row>=3;g.row=0;say('land',{hard:hit>5,lost})}}
        let w=Math.max(v,0);if(w<3.4)w+=(3.4-w)*Math.min(1,h*5);w=Math.min(w,25);g.vx=w/n;g.vy=w*s/n;g.on=true;g.air=0}
      // over the water: a chick that is too low is carried onto the next shore
      else{g.air+=h;if(g.air>.06)g.on=false;const n=y===null&&!g.carry&&g.isles.find(q=>q.x0>g.x);if(n){const wet=g.y<SEA+R,to=g.ground(n.x0+.5)+R+.45;if(wet||g.x>n.x0-3&&g.y<to+.4&&g.vy<4){const dy=Math.max(.2,to-g.y),T=(1+Math.sqrt(1+19*dy))/9.5;if(wet){g.y=SEA+R;g.row=0;g.wet=.5}g.carry=true;g.vx=Math.max(.5,n.x0-.1-g.x)/T;g.vy=(to-g.y)/T+LIGHT/2*T;say(wet?'splash':'gust')}}
        }
      if(y!==null&&g.y<y-1.5)g.y=y+R}
    if(!g.on&&g.y>CLOUDS&&!g.high){g.high=true;g.clouds++;say('cloud',{n:add(20)})}if(g.on)g.high=false;g.top=Math.max(g.top,g.y);
    for(const q of g.gems){if(q.x>g.x+1.5)break;if(!q.got&&q.x>g.x-1.5&&Math.hypot(q.x-g.x,q.y-g.y-.25)<1.05){q.got=true;g.coins++;add(2);say('coin',{x:q.x,y:q.y,n:g.coins})}}
    const isle=g.isles.findIndex(q=>g.x<q.x1+4),n=isle<0?4:isle;if(n>g.place&&g.x>g.isles[n].x0){g.place=n;g.score+=100;const heart=g.hearts<3&&n<4;if(heart)g.hearts++;say('isle',{m:n,heart})}
    if(g.x>=g.end){g.phase='over';g.won=true;g.T=0;g.score+=500+100*g.hearts;say('won');say('over');return}
    // the night never falls back further than it can be seen coming
    if(g.started||g.t>4)g.night=Math.max(g.night+g.chase()*dt,g.x-41);if(g.night>g.x-1){g.hearts--;g.row=0;g.sleep=1.2;g.night=g.x-26;say('night');if(g.hearts<=0){g.phase='over';g.T=0;say('over')}}};
  return g}
