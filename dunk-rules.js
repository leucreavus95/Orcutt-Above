/* The rules of Dunk Flight, without any picture: the student rides a basketball with wings to the right. Every press flaps the wings once. Each hoop must be passed from above, like a dunk.
   x goes right and y goes up, in metres; the ball is a circle, and the two ends of a rim are points it bounces off. */
export const PLACES=[{n:'The gym'},{n:'The school yard'},{n:'Over the roofs'},{n:'In the clouds'},{n:'The big stadium'}],PER=16,LAST=PLACES.length*PER,BALL=.5,FALL=23,FLAP=8.3,TOP=9.6;
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t;
// where a hoop is now: hoops of the later places float up and down
export const hoopAt=(h,t)=>h.y+(h.go?Math.sin(t*h.go.v+h.go.p)*h.go.r:0);
export function newGame(rnd=Math.random,{teach=false}={}){
  const g={phase:'run',score:0,hearts:5,place:0,at:0,x:0,y:4.4,vx:2.9,vy:0,t:0,T:0,row:0,longest:0,dunks:0,clean:0,balls:0,safe:0,started:false,far:0,wait:0,hoops:[],stars:[],events:[],teach},say=(k,o={})=>g.events.push({k,...o});
  let x=9,y=3.6;for(let i=0;i<LAST;i++){const k=i/(LAST-1),place=Math.floor(i/PER),last=(i+1)%PER===0;if(i)x+=mix(6.9,8.2,k)+rnd()*1.7;y=clamp(y+(rnd()<.5?-1:1)*(.5+rnd()*mix(.7,2.4,k)),2.7,6.6);const w=last?1.85:mix(2,.88,k<.4?k*.3:.2+(k-.4)*1.334)+Math.max(0,.55-i*.03)*(.95+rnd()*.12);
    g.hoops.push({i,x,y,w,tilt:!last&&place>0&&rnd()<.35?(rnd()<.5?-1:1)*(.18+rnd()*.24):0,go:!last&&place>1&&rnd()<.4?{r:.5+rnd()*.5,v:1.3+rnd()*.7,p:rnd()*6}:null,place,last});
    if(i&&rnd()<.6)g.stars.push({x:x-mix(3.2,3.9,rnd()),y:clamp(y+rnd()*2.4-.4,1.6,8.2)})}
  g.speed=()=>(g.at<PER*2?mix(2.9,3.8,g.at/PER/2):mix(3.9,7.5,(g.at-PER*2)/(LAST-PER*2)))*(g.teach&&g.at<2?.85:1);g.next=()=>g.hoops[g.at];g.hot=()=>g.row>=3;
  function hurt(why){g.hearts--;g.row=0;g.safe=1.1;for(const o of[0,1,2,3]){const h=g.hoops[g.at+o];if(h&&g.place<3&&!h.last){h.wide=Math.min(2.5,h.w+[1.1,.9,.7,.5][o]);h.go=null;h.tilt*=.3}}say('miss',{why});if(g.hearts<=0){g.phase='over';g.T=0;say('over')}}
  function past(h,ok){g.at=h.i+1;if(ok){g.dunks++;const clean=!h.touched;g.row=clean?g.row+1:0;g.longest=Math.max(g.longest,g.row);if(clean)g.clean++;const n=(clean?15+5*Math.min(6,g.row):10)*(h.last?2:1);g.score+=n;const heal=g.dunks%(g.place<2?4:12)===0&&g.hearts<5;if(heal)g.hearts++;say('dunk',{heal,clean,n,row:g.row,i:h.i,last:h.last})}
    if(h.last){const m=h.i/PER|0;if(m<PLACES.length-1){g.place=m+1;g.score+=100;const heart=m<1&&g.hearts<5&&g.hearts>0;if(heart)g.hearts++;if(g.hearts>0)say('place',{m:m+1,heart})}else if(g.hearts>0){g.phase='over';g.won=true;g.T=0;g.score+=500+100*g.hearts;say('won');say('over')}}}
  g.step=(dt,I)=>{g.t+=dt;g.T+=dt;if(g.phase==='over')return;g.safe=Math.max(0,g.safe-dt);if(I.tap){g.started=true;g.vy=FLAP;say('flap')}
    // before the first press the ball hovers
    if(!g.started){if(g.t>6){g.started=true;g.vy=FLAP;say('flap')}g.y=4.4+Math.sin(g.t*3)*.18;return}
    const y0=g.y,x0=g.x;g.vx+=(g.speed()-g.vx)*(1-Math.exp(-dt*3.2));g.vy=Math.max(-13,g.vy-FALL*dt);g.x+=g.vx*dt;g.y+=g.vy*dt;if(g.y>TOP){g.y=TOP;g.vy=Math.min(0,g.vy)}
    const h=g.next();for(let i=g.at;i<g.at+4&&i<LAST;i++){const q=g.hoops[i];if(q.wide&&q.w<q.wide)q.w=Math.min(q.wide,q.w+dt*1.5)}if(h){const hy=hoopAt(h,g.t),c=Math.cos(h.tilt),s=Math.sin(h.tilt);
      for(const e of[-1,1]){const px=h.x+e*h.w*c,py=hy+e*h.w*s,dx=g.x-px,dy=g.y-py,d=Math.hypot(dx,dy);if(d<BALL&&d>1e-4){const nx=dx/d,ny=dy/d,v=g.vx*nx+g.vy*ny;g.x=px+nx*BALL;g.y=py+ny*BALL;if(v<0){g.vx-=1.5*v*nx;g.vy-=1.5*v*ny;g.vx=clamp(g.vx,-2.5,9);if(!h.touched||v<-3)say('rim',{x:px,y:py,v:-v});h.touched=true}}}
      // through the ring: from above it to below it
      const up=(X,Y)=>(Y-hy)*c-(X-h.x)*s,along=(g.x-h.x)*c+(g.y-hy)*s;if(up(x0,y0)>=0&&up(g.x,g.y)<0&&Math.abs(along)<h.w)past(h,true);else if(g.x>h.x+h.w+.75||(g.wait=g.x>g.far+.01?0:g.wait+dt)>3.5){g.wait=0;if(g.x<h.x+h.w)g.x=h.x+h.w+.8;past(h,false);if(h.touched&&h.place<4||h.i<PER+8){g.row=0;say('almost',{free:!h.touched})}else hurt('hoop')}}
    g.far=Math.max(g.far,g.x);if(g.phase==='over')return;
    for(const q of g.stars)if(!q.got&&Math.abs(q.x-g.x)<.75&&Math.abs(q.y-g.y-.3)<1){q.got=true;g.balls++;g.score+=5;say('star',{x:q.x,y:q.y,n:g.balls})}
    if(g.y<BALL){g.y=BALL;g.vy=9.4;g.row=0;say('bounce')}};
  return g}
