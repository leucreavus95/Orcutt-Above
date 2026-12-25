/* The rules of Skyline Roll: a ball with the student in it rolls down a road of platforms high above the city, faster and faster. Steer around the crates and stay on the road. Nothing here draws.
   s: meters along the road; x: to the side, + is right; y: height above the slope of the road. A platform q goes from q.s to q.e, is q.w wide around q.x, lies at height q.h and may lean by q.lean (height for each meter to the right). */
export const RAD=.8,G0=24,HEARTS=4,PLACE=520,TURN=34,SIDE=10.5;
export const PLACES=[{n:'Sunset Roofs',say:'Steer and stay on the road'},{n:'Neon Night',say:'Crates that slide!'},{n:'Cloud Road',say:'Mind the leaning platforms'},{n:'Star Track',say:'Hold on tight!'}];
export const POWERS={slow:{n:'Slow time',secs:6},magnet:{n:'Star magnet',secs:10},shell:{n:'Rainbow shell'}};
export const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t;
export const topAt=(q,x)=>q.h+(x-q.x)*q.lean,crateX=(o,t)=>o.x+(o.go?Math.sin(t*o.go+o.id*9)*o.far:0);
export function newGame(rnd=Math.random){const r=(a,b)=>a+(b-a)*rnd(),int=(a,b)=>Math.floor(r(a,b+1));
  const G={phase:'ready',score:0,events:[],t:0,s:0,v:0,road:[],crates:[],stars:[],items:[],got:0,extra:0,hearts:HEARTS,place:0,power:{}},ev=G.events,me=G.me={x:0,y:RAD,vx:0,vy:0,air:false,out:0,safe:0,squash:0,on:null};
  G.speed=s=>13+Math.min(1,s/2900)*15;let end=-14,x=0,h=0,n=0,gift=6;
  function more(){const s=end,hard=clamp((s-170)/2500),p=Math.floor(Math.max(0,s)/PLACE)%4,v=G.speed(s),first=n<2;let gap=0,drop=0,w=mix(8.4,4.7,hard)*r(.92,1.08),len=first?46:r(20,30)*v/14.5,jump=false;const last=G.road[G.road.length-1];
    if(n>2){const c=rnd();if(last&&last.jump){gap=v*r(.62,.74);drop=r(.2,1)}else if(c<mix(.35,.8,hard)){gap=v*r(.12,.26);drop=r(.9,1.5)}}
    const reach=n<2?0:mix(2,4.6,hard)*(gap?1:.8);let nx=clamp(x+r(-1,1)*reach,-9,9);if(!gap&&last)nx=clamp(nx,x-(last.w+w)/2+2.6,x+(last.w+w)/2-2.6);if(n>4&&rnd()<mix(.1,.3,hard))jump=true;
    const lean=n>5&&!jump&&rnd()<mix(.06,.2,hard)+(p===2?.25:0)?(rnd()<.5?1:-1)*r(.1,.2):0;h-=drop;const q={s:s+gap,e:s+gap+len,x:nx,w,h,lean,jump,id:rnd(),n:n++};G.road.push(q);
    // crates: always at least one side with room for the ball
    if(!first&&n>3){const rows=len>24&&hard>.12?rnd()<.35+hard*.5?2:1:rnd()<mix(.58,.85,hard)?1:0;for(let i=0;i<rows;i++){const cs=q.s+(rows>1?[.4,.88][i]:.66)*len,size=r(1.3,1.7),free=w-size-RAD*2-.7,go=p>0&&rnd()<.18+hard*.25&&w>5.2;let cx=nx+(rnd()<.5?-1:1)*(w/2-size/2-.15)*r(.25,1);if(jump&&i===rows-1)continue;
        if(go)G.crates.push({s:cs,x:nx,go:r(1.1,1.7),far:w/2-size/2-.2,size,id:rnd(),h});else{// the free side must be wide enough
          const left=cx-size/2-(nx-w/2),right=nx+w/2-(cx+size/2);const two=hard>.25&&w-size*2>RAD*2+1.3&&rnd()<hard*.6;if(two||Math.max(left,right)<RAD*2+1)cx=nx+(cx>nx?1:-1)*(w/2-size/2);G.crates.push({s:cs,x:cx,go:0,far:0,size,id:rnd(),h});if(two)G.crates.push({s:cs,x:nx-Math.sign(cx-nx)*(w/2-size/2),go:0,far:0,size,id:rnd(),h})}}}
    // a line of stars on the free side
    const near=G.crates.filter(c=>c.s>q.s&&c.s<q.e&&!c.go),line=near.length?clamp(nx+(near[0].x>nx?-1:1)*w*.27,nx-w/2+1,nx+w/2-1):nx+r(-.25,.25)*w;if(!first||s>0)for(let i=0;i<4;i++){const ss=q.s+len*(.3+i*.12);if(ss>8&&!near.some(c=>Math.abs(c.s-ss)<1.6&&Math.abs(c.x-line)<1.8))G.stars.push({s:ss,x:line,y:h+(line-nx)*lean+.85})}
    if(jump)for(let i=0;i<3;i++)G.stars.push({s:q.e+v*(.16+i*.16),x:nx,y:h+[2.3,3.1,3][i]});
    if(--gift<=0&&!first){gift=int(6,9);G.items.push({k:['slow','magnet','shell'][int(0,2)],s:q.s+len*.16,x:nx+r(-.25,.25)*w,y:h+1})}
    end=q.e;x=nx}
  const fill=()=>{while(end<G.s+150)more()};fill();G.at=s=>G.road.find(q=>s>=q.s&&s<q.e);
  G.start=()=>{G.phase='play';G.v=9;ev.push({k:'place',i:0,first:true})};
  const pay=(p,k,o={})=>{G.extra+=p;ev.push({k,p,...o})},count=()=>{G.score=Math.floor(Math.max(0,G.s)/2)+G.extra};
  function hurt(why,o){if(G.power.shell){G.power.shell=0;ev.push({k:'saved',why});if(why==='crate'){o.gone=true;me.safe=.8}else return'lift';return}G.hearts--;me.out=1;me.why=why;ev.push({k:'crash',why,o})}
  function back(){// onto the platform you were on, or the next one when that is nearly over
    let q=me.on&&G.road.includes(me.on)?me.on:G.road.find(q=>q.e>G.s+4);if(G.s>q.e-9)q=G.road.find(o=>o.n===q.n+1)||q;G.s=clamp(G.s,q.s+1.5,Math.max(q.s+1.5,q.e-12));Object.assign(me,{x:q.x,y:q.h+RAD+1.2,vx:0,vy:0,air:true,on:q,safe:2});G.v=Math.max(9,G.v*.72);G.crates=G.crates.filter(o=>o.s<G.s||o.s>G.s+13)}
  G.step=(dt0,inp)=>{if(G.phase!=='play')return;G.t+=dt0;const dt=dt0*(G.power.slow>0?.62:1);me.safe=Math.max(0,me.safe-dt0);me.squash=Math.max(0,me.squash-dt0);for(const k of['slow','magnet'])if(G.power[k]>0){G.power[k]=Math.max(0,G.power[k]-dt0);if(!G.power[k])ev.push({k:'spent',p:k})}
    if(me.out>0){me.out-=dt0;if(me.why==='fall'){me.vy-=G0*dt0;me.y+=me.vy*dt0;G.s+=G.v*dt0*.5}if(me.out<=0){me.out=0;if(G.hearts<=0){G.phase='over';count();ev.push({k:'over'});return}back();ev.push({k:'back'})}return}
    const want=G.speed(G.s)+Math.max(0,G.t-150)*.09;G.v+=(want-G.v)*Math.min(1,dt*.7);const u=clamp(inp&&inp.x||0,-1,1),q0=G.at(G.s);
    me.vx+=(u*SIDE-me.vx)*(1-Math.exp(-dt*(me.air?2.6:u?5:3.2)));if(!me.air&&q0)me.vx-=q0.lean*G0*dt*.8;me.x+=me.vx*dt;G.s+=G.v*dt;
    const q=G.at(G.s),on=q&&Math.abs(me.x-q.x)<q.w/2+.25,top=on?topAt(q,me.x)+RAD:-1e9;
    if(!me.air){if(on&&top>me.y-.45&&top<me.y+.6){me.y=top;me.on=q}else{const p=q0;me.air=true;me.vy=p&&p.jump&&Math.abs(me.x-p.x)<p.w/2+.25&&G.s>=p.e?8.6:0;if(me.vy)pay(10,'jump')}}
    if(me.air){me.vy-=G0*dt;const was=me.y;me.y+=me.vy*dt;if(on&&me.vy<=0&&me.y<=top&&(was>=top-.75)){me.y=top;if(me.vy<-3){me.squash=.18;ev.push({k:'land',v:-me.vy})}me.air=false;me.vy=0;me.on=q}
      const near=G.road.find(o=>o.e>G.s),low=near?near.h:0;if(me.y<low-3.2){if(hurt('fall')==='lift'){const o=G.road.find(o=>o.e>G.s+6);me.x=o.x;me.vx=0;G.s=Math.max(G.s,o.s+1);me.y=o.h+RAD+2.4;me.vy=0;me.safe=1.2}if(me.out)return}}
    for(const o of G.crates){const d=o.s-G.s;if(!o.gone&&d<o.size/2+RAD*.75&&d>-o.size/2-RAD*.4){const l=Math.abs(crateX(o,G.t)-me.x),low=me.y-RAD<o.h+o.size-.2;if(l<o.size/2+RAD*.72&&low){if(!me.safe){hurt('crate',o);if(me.out)return}}else if(!o.close&&d<0&&l<o.size/2+RAD+.7&&low){o.close=true;pay(5,'close',{x:crateX(o,G.t)})}}}
    const reach=G.power.magnet>0?5.5:1.25;G.stars=G.stars.filter(q=>{const d=q.s-G.s;if(d<-3)return false;const l=Math.hypot(d,q.x-me.x,(q.y-me.y)*.8);if(l<1.25){G.got++;pay(5,'star',{x:q.x,y:q.y,n:G.got});return false}if(l<reach){const e=1-Math.exp(-dt*11);q.s+=(G.s+.6-q.s)*e;q.x+=(me.x-q.x)*e;q.y+=(me.y-q.y)*e}return true});
    G.items=G.items.filter(q=>{if(Math.hypot(q.s-G.s,q.x-me.x,(q.y-me.y)*.6)<1.5){G.power[q.k]=POWERS[q.k].secs||1;ev.push({k:'item',p:q.k,x:q.x,y:q.y});return false}return q.s>G.s-4});
    G.road=G.road.filter(q=>q.e>G.s-14);G.crates=G.crates.filter(q=>q.s>G.s-6);fill();const p=Math.floor(Math.max(0,G.s)/PLACE);if(p>G.place){G.place=p;const heal=G.hearts<HEARTS&&G.t<200;if(heal)G.hearts++;ev.push({k:'place',i:p,heal})}count()};
  return G}
/* Made-up players for the tests: how often they look again, how far ahead they look, and by how much they miss */
export const SKILL={first:{slow:.32,far:.85,off:1.25},beginner:{slow:.25,far:.95,off:.95},middle:{slow:.17,far:1.05,off:.66},good:{slow:.1,far:1.05,off:.42}};
export function bot(k,rnd=Math.random){let wait=0,goal=0;return(G,dt)=>{const m=G.me;wait-=dt;if(wait<=0){wait=k.slow*(.6+rnd()*.8);const s=G.s+G.v*k.far*.55,q=G.road.find(q=>q.e>s)||G.road[G.road.length-1],l=[],seen=G.crates.map(o=>({d:o.s-G.s,o})).filter(({d,o})=>d>-o.size/2-.7&&d<G.v*k.far);
    for(let i=-9;i<=9;i++){const x=q.x+i/9*(q.w/2-RAD*.7);let bad=Math.abs(x-m.x)*.12+Math.abs(i)*.03;for(const{d,o}of seen){const near=Math.max(0,d)/G.v,c=crateX(o,G.t+near),g=Math.abs(c-x)-o.size/2-RAD;if(g<.4)bad+=(.7-g)*4/(.3+near);if(near<.5&&(c-m.x)*(c-x)<0)bad+=6}l.push([bad,x])}
    l.sort((a,b)=>a[0]-b[0]);goal=l[0][1]+(rnd()+rnd()+rnd()-1.5)*k.off*1.25}
  const d=goal-(m.x+m.vx*.2);return{x:Math.abs(d)<.18?0:Math.sign(d)}}}
