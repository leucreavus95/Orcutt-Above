/* The rules of Recess Rider: the course, the bike and what counts as a trick or a crash. No drawing here, so tools/rider/bot.mjs can play it without a screen.
   Lengths are metres, x runs along the course and y is up. The bike is one stiff body on two sprung wheels; the ground is a chain of short lines.
   To add an obstacle: write a function in PARTS that draws its lines with the pen (seg, curve, pit) and give it a weight in MENU. */
export const BIKE={half:.68,rest:.38,travel:.26,wheel:.33,head:[.04,1.02,.25],seat:[-.22,.42,.2],belly:[0,-.2,.17],top:17,turboTop:22,gas:13,helmets:3};
export const ZONES=[{k:'play',n:'Playground'},{k:'sport',n:'Sports Day',tip:'Watch the swinging balls'},{k:'snow',n:'Snow Day',tip:'Some bridges fall. Keep moving'},{k:'fair',n:'School Fair',tip:'Everything at once'}],ZONE=430;
export const STAR=25,FLIP=[0,100,250,450,700,1000];
const G0=16.5,I0=.36,TAU=Math.PI*2,SUB=4;
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t;
const eio=t=>(1-Math.cos(Math.PI*t))/2,qin=t=>t*t,qout=t=>1-(1-t)*(1-t),lin=t=>t,hump=t=>(1-Math.cos(TAU*t))/2;

/* ---------- the course ---------- */
// one stretch of the course. lines: what the wheels touch. land: the natural ground under ramps and beside the track, for the picture
function pen(C,k){const p={k,x0:C.x,y0:C.y,lines:[],land:[[C.x,C.y]],props:[],pits:[],stars:[],zone:C.zone,id:C.n++};let own=true;
  const P={p,get x(){return C.x},get y(){return C.y},
    seg(dx,dy,kind=''){const s={x1:C.x,y1:C.y,x2:C.x+dx,y2:C.y+dy,k:kind};p.lines.push(s);C.x+=dx;C.y+=dy;if(own&&!kind)p.land.push([C.x,C.y]);return s},
    flat(L,kind){return P.seg(L,0,kind)},
    curve(L,dy,f,kind,n=10){const x0=C.x,y0=C.y;let was=0;for(let i=1;i<=n;i++){const v=dy*f(i/n);P.seg(L/n,v-was,kind);was=v}C.x=x0+L;C.y=y0+dy*f(1);return P},
    // the natural ground is here, whatever is built on it
    ground(y=C.y){p.land.push([C.x,y])},
    pit(w,drop,base,kind='pencils'){p.land.push([C.x,base]);const g={x:C.x,w,y:base,y2:C.y-drop,k:kind};p.pits.push(g);p.lines.push({x1:C.x,y1:Math.max(C.y,base)-.05,x2:C.x,y2:C.y-6,k:'wall'},{x1:C.x+w,y1:C.y-drop-.05,x2:C.x+w,y2:C.y-drop-6,k:'wall'});C.x+=w;C.y-=drop;p.land.push([C.x,C.y]);return g},
    prop(q){p.props.push(q);return q},star(x,y){p.stars.push({x,y,id:C.n++})},
    // stars along the flight from here to there
    arc(x0,y0,x1,y1,h,n){for(let i=0;i<n;i++){const t=(i+.5)/n;P.star(mix(x0,x1,t),mix(y0,y1,t)+h*4*t*(1-t))}},
    built(f){own=false;f();own=true;p.land.push([C.x,C.y])}};return P}
// a ruler ramp up to a jump: its foot is on the ground, its end hangs over whatever comes next. Returns the ground's height
const kicker=(P,L,h)=>{const y=P.y;P.built(()=>P.curve(L,h,qin,'ramp',9));P.p.land.pop();P.p.land.push([P.x,y]);P.prop({k:'ramp',x:P.x-L,w:L,y,h});return y};
const landing=(P,L,h,base)=>{const x=P.x,y=P.y;P.p.land.pop();P.p.land.push([x,y-h]);P.built(()=>P.curve(L,-h,eio,'ramp',12));P.prop({k:'ramp',x,w:L,y:y-h,h,down:true})};
const PARTS={
  hill(P,D,r){P.curve(9+r()*4,clamp((r()*2-1)*3.2-P.y*.25,-3.4,3.4),eio,'',12);P.flat(3)},
  waves(P,D,r){const n=3+Math.floor(r()*3),h=.55+.5*D;for(let i=0;i<n;i++)P.curve(4.6,h,hump,'',14);P.flat(4)},
  jump(P,D,r){P.flat(12);const x=P.x,w=5+1.8*D+r()*.9,h=1.9+.3*D,y=kicker(P,7,h);P.arc(P.x,P.y+1,P.x+w,P.y+.6,1.3,4);P.pit(w,.3,y);landing(P,7,h-.3);P.flat(6)},
  bus(P,D,r){P.flat(10);const h=2,y=kicker(P,8,h),n=1+(D>.35?1:0),w=7.4*n+1;P.p.land.push([P.x,y]);P.arc(P.x+1,P.y+1.2,P.x+w,P.y+.8,1.7,5);const x=P.x;P.seg(.6,-.3,'gap').off=true;
    for(let i=0;i<n;i++){P.prop({k:'bus',x:P.x,w:7.2,y,h:1.7+.0});P.seg(7.2,0,'bus');if(i<n-1){P.seg(.2,0,'bus')}}
    P.seg(.4,0,'gap').off=true;P.p.land.push([P.x,y]);landing(P,7,h-.3);P.flat(5)},
  books(P,D,r){P.flat(4);const n=4+Math.round(D*2);P.built(()=>{const y=P.y;for(let i=0;i<n;i++){P.seg(.5,.27,'book');P.seg(1.5,0,'book');P.prop({k:'books',x:P.x-1.9,w:1.9,y,h:P.y-y,n:i})}P.p.land.pop();P.p.land.push([P.x,y]);
    const w=1.4+1*D;P.seg(2.4,0,'book');P.prop({k:'books',x:P.x-2.4,w:2.4,y,h:P.y-y,n});P.p.pits.push({x:P.x,w,y:P.y,y2:P.y,k:'none'});P.star(P.x+w/2,P.y+1.5);P.p.land.push([P.x+.01,y]);const h=P.y-y;P.seg(w,0,'gap').off=true;P.prop({k:'crates',x:P.x,w:2,y,h:h-.35});P.seg(0,-.35,'gap').off=true;P.seg(2,0,'crate');P.curve(6.5,-(h-.35),eio,'ramp',10);P.prop({k:'ramp',x:P.x-6.5,w:6.5,y,h:h-.35,down:true,soft:true});P.p.land.push([P.x-8.5,y])});P.p.land.sort((a,b)=>a[0]-b[0]);P.flat(4)},
  tramp(P,D,r){P.flat(10);const y=P.y;P.prop({k:'tramp',x:P.x,w:3.4,y});P.seg(3.4,0,'tramp');P.ground();P.arc(P.x-1,P.y+3,P.x+10,P.y+1.6,2.4,5);if(D>.12&&r()<.7){const w=4+1.6*D;P.flat(2);P.pit(w,-.8*D,y);P.flat(13)}else{P.flat(4);P.curve(6,-1.4,eio);P.flat(8)}},
  drop(P,D,r){P.flat(7);const h=2.6+2.6*D;P.curve(1.6,.25,qin,'',4);const x=P.x,y=P.y;P.seg(.05,-h);P.arc(x+1,y+1.2,x+9,y-h+1.8,.8,4);P.flat(2.5);P.curve(9,-1.6,eio,'',10);P.flat(6)},
  // two pits with a short island between them: too fast is as bad as too slow
  island(P,D,r){P.flat(9);const h=1.3,y=kicker(P,5.5,h);const w=4.6+1.4*D;P.arc(P.x,P.y+.8,P.x+w,P.y+.5,.7,3);P.pit(w,.5,y);const L=9.5-2*D;P.p.land.pop();P.p.land.push([P.x,P.y]);P.flat(L-4);const y2=kicker(P,4,.8);P.arc(P.x,P.y+.8,P.x+w,P.y+.5,.7,3);P.pit(w,1,y2);P.flat(8)},
  // a hanging sign after a bump. Flying over the bump at full speed means bumping your head
  sign(P,D,r){P.flat(7);P.curve(6,1.1,hump,'',14);const x=P.x+1.6;P.prop({k:'sign',x,y:P.y,h:2.65-.1*D,w:3.4});P.star(x-.6,P.y+1);P.star(x+.7,P.y+1);P.star(x+2,P.y+1);P.flat(9)},
  seesaw(P,D,r){P.flat(6);const L=3.4,a=.3,h=Math.sin(a)*L,y=P.y;P.p.land.push([P.x+2*L,y]);const s=P.seg(2*L*Math.cos(a),0,'saw');s.saw={x:s.x1+L*Math.cos(a),y:y+h,L,a,rest:a,w:0,touch:0};tilt(s);P.prop({k:'saw',s:s.saw,y});P.star(s.saw.x+1,y+2.6);P.star(s.saw.x+2.6,y+2.6);if(D>.3){P.pit(3.2,.6,y);P.flat(8)}else P.flat(8)},
  ball(P,D,r){P.flat(10);const n=D>.45?2:1;for(let i=0;i<n;i++){P.prop({k:'ball',x:P.x+2,y:P.y+5.4,len:4.3,a:1.25,sp:2+.5*D+r()*.3,ph:r()*TAU,r:.55,base:P.y});P.star(P.x+2,P.y+1.1);P.flat(13)}},
  loop(P,D,r){P.flat(5);const x=P.x;P.seg(3.4,0,'boost');P.prop({k:'boost',x,w:3.4,y:P.y});P.flat(7);const R=3.5,L={x:P.x,y:P.y+R,R,half:0},n=30;P.prop({k:'loop',L});
    for(let i=0;i<n;i++){const a=i/n*TAU-Math.PI/2,b=(i+1)/n*TAU-Math.PI/2;P.p.lines.push({x1:L.x+Math.cos(a)*R,y1:L.y+Math.sin(a)*R,x2:L.x+Math.cos(b)*R,y2:L.y+Math.sin(b)*R,k:'loop',loop:L,side:i<n/4?0:i<n*.75?2:1})}
    for(const a of[0,.25,.5,.75,1])P.star(L.x+Math.cos(a*Math.PI)*(R-1),L.y+Math.sin(a*Math.PI)*(R-1));P.flat(12)},
  bridge(P,D,r){P.flat(6);const y=P.y,n=5+Math.round(4*D),w=2,g=P.pit(n*w,0,y,'pencils');const x=g.x;for(let i=0;i<n;i++){const s={x1:x+i*w,y1:y,x2:x+(i+1)*w,y2:y,k:'plank',fall:0};P.p.lines.push(s);P.prop({k:'plank',s});if(i%2)P.star(x+i*w,y+1)}P.flat(7)},
  lift(P,D,r){P.flat(8);const y=P.y,up=2.6+1.4*D,w=6;P.p.pits.push({x:P.x,w:w+.4,y,y2:y+up,k:'dark'});P.p.land.push([P.x,y]);const s={x1:P.x+.15,y1:y,x2:P.x+w+.25,y2:y,k:'lift',lift:{y,up,sp:1.25+.35*D,ph:r()*TAU,v:0}};P.p.lines.push(s);P.prop({k:'lift',s,up});P.star(P.x+w/2,y+up+1.2);C0(P,w+.4,up);P.p.land.push([P.x,P.y]);P.flat(8)},
  boxes(P,D,r){P.flat(8);const n=1+Math.floor(r()*2.4);for(let i=0;i<n;i++){P.prop({k:'boxes',x:P.x+1,y:P.y,done:false,id:P.p.id*10+i});P.flat(5)}P.flat(3)}};
const C0=(P,dx,dy)=>{P.seg(dx,0,'gap').off=true;P.seg(0,dy,'wall')};
//             play sport snow fair
const MENU={hill:[3,2,3,1],waves:[2,2,1,1],jump:[4,3,3,3],bus:[3,2,1,2],books:[2,2,1,2],tramp:[3,2,2,3],drop:[2,1,3,1],island:[1,2,2,3],sign:[1,2,1,2],seesaw:[1,3,1,2],ball:[0,4,1,3],loop:[1,2,1,4],bridge:[0,0,4,2],lift:[0,1,3,2],boxes:[2,1,1,1]};
function tilt(s){const w=s.saw,c=Math.cos(w.a)*w.L,n=Math.sin(w.a)*w.L;s.x1=w.x-c;s.y1=w.y-n;s.x2=w.x+c;s.y2=w.y+n}

export function newGame(rnd=Math.random,opt={}){
  const C={x:-14,y:0,zone:0,n:1},pieces=[],checks=[];let nextCheck=0,last=[],D=0;
  const G={phase:'wait',t:0,time:26,hp:BIKE.helmets,score:0,stars:0,flips:0,turbo:.35,combo:1,comboT:0,best:0,far:0,zone:0,pieces,checks,cp:null,check:0,events:[],teach:opt.teach?1:0,
    b:null,down:0,rag:null,mode:'ride'};
  const ev=(k,o={})=>G.events.push({k,...o});
  const add=(k,d)=>{const P=pen(C,k);PARTS[k](P,d,rnd);pieces.push(P.p);return P.p};
  const special=(k,f)=>{const P=pen(C,k);f(P);pieces.push(P.p);return P.p};
  function gate(){const zone=Math.floor((C.x+60)/ZONE),fresh=zone!==C.zone;C.zone=zone;special('check',P=>{P.flat(4);const c={x:P.x,y:P.y,zone,fresh,n:checks.length};checks.push(c);P.prop({k:'arch',c});P.flat(8)});nextCheck=C.x+88+14*D}
  function grow(){D=opt.hard??clamp((C.x-60)/2300);if(C.x>=nextCheck)return gate();const z=C.zone%ZONES.length,late=C.zone>=ZONES.length;let sum=0;const w={};for(const k in MENU){w[k]=last.includes(k)?0:MENU[k][z]+(late&&MENU[k][3]?1:0);sum+=w[k]}
    if(opt.only){add(opt.only,D);return}   // for the tests: one obstacle again and again
    let r=rnd()*sum,k='hill';for(const q in w){r-=w[q];if(r<=0){k=q;break}}
    if(C.y>9||C.y<-9)special('back',P=>{P.curve(16,C.y>0?-6:6,eio,'',14)});
    add(k,D);last.push(k);if(last.length>3)last.shift()}
  // the first round begins with a short course that explains the bike
  special('start',P=>{P.p.lines.push({x1:-14,y1:0,x2:-14,y2:5,k:'wall'});P.flat(14);P.prop({k:'startsign',x:-3,y:0})});
  if(G.teach){checks.push({x:0,y:0,zone:0,n:0,lesson:true});special('t1',P=>P.flat(26));special('t2',P=>{const y=kicker(P,4.5,1.1);P.p.land.push([P.x,y]);P.seg(0,-1.1,'gap').off=true;P.flat(22);P.p.marks={air:P.x-30}});
    for(let i=0;i<2;i++)special('t3',P=>{P.flat(9);const y=P.y;P.prop({k:'tramp',x:P.x,w:3.4,y});P.seg(3.4,0,'tramp');P.ground();P.flat(26)});
    special('t4',P=>{P.flat(18)});special('t5',P=>{P.flat(6);P.prop({k:'ball',x:P.x+3,y:P.y+5.4,len:4.3,a:1.25,sp:1.7,ph:0,r:.55,base:P.y});P.flat(14)});G.teachEnd=C.x;gate();checks[1].opens=true}
  else{checks.push({x:0,y:0,zone:0,n:0});special('go',P=>P.flat(12));nextCheck=95}
  /* ---- the bike ---- */
  const fresh=(x,y)=>({x,y:y+BIKE.rest+BIKE.wheel-.08,a:0,vx:0,vy:0,w:0,lean:0,comp:[.08,.08],on:[false,false],spin:[0,0],ground:0,air:0,turn:0,n:[0,1],gas:0,brake:0,turbo:false,ice:false,wheelie:0,inLoop:null,loopT:0});
  const place=c=>{G.b=fresh(c.x+.2,c.y);G.down=0;G.rag=null;G.mode='ride';G.settle=0;pend=null;for(const p of pieces)for(const q of p.props){if(q.k==='loop')q.L.half=0;if(q.k==='saw'){q.s.a=q.s.rest;q.s.w=0}if(q.k==='plank'){q.s.fall=0;q.s.off=false}}for(const p of pieces)for(const s of p.lines)if(s.saw)tilt(s)};
  let pend=null;
  while(C.x<120)grow();G.cp=checks[0];place(G.cp);
  let near=[],nearAt=-1e9;
  const gather=x=>{near=[];for(const p of pieces){if(p.x0>x+12||C.x<x-12)continue;for(const s of p.lines)if(Math.max(s.x1,s.x2)>x-6&&Math.min(s.x1,s.x2)<x+6)near.push(s)}nearAt=x};
  const active=s=>!s.off&&!(s.loop&&s.side!==2&&s.side!==s.loop.half);
  // the deepest a circle is in the ground: which line, how deep, which way out
  const H={d:0,nx:0,ny:1,s:null,px:0,py:0};
  function hit(x,y,r){H.d=0;H.s=null;for(const s of near){if(!active(s))continue;const lx=s.x1<s.x2?s.x1:s.x2,hx=s.x1<s.x2?s.x2:s.x1;if(x+r<lx||x-r>hx)continue;const dx=s.x2-s.x1,dy=s.y2-s.y1,l=dx*dx+dy*dy;let t=l?((x-s.x1)*dx+(y-s.y1)*dy)/l:0;t=t<0?0:t>1?1:t;const px=s.x1+dx*t,py=s.y1+dy*t,ex=x-px,ey=y-py,e=Math.hypot(ex,ey);if(e<r&&r-e>H.d&&e>1e-7){H.d=r-e;H.nx=ex/e;H.ny=ey/e;H.s=s;H.px=px;H.py=py}}return H.s}
  // how fast the line itself moves there
  const lineV=(s,x)=>s.saw?[-s.saw.w*(H.py-s.saw.y),s.saw.w*(x-s.saw.x)]:s.lift?[0,s.lift.v]:[0,0];
  const push=(b,px,py,fx,fy)=>{b.vx+=fx;b.vy+=fy;b.w+=((px-b.x)*fy-(py-b.y)*fx)/I0};
  // a hard stop: no more movement into the ground at this point
  function stop(b,px,py,nx,ny,lv,bounce=0,rub=0,soft=1){const rx=px-b.x,ry=py-b.y,vx=b.vx-b.w*ry-lv[0],vy=b.vy+b.w*rx-lv[1],vn=vx*nx+vy*ny;if(vn>=0)return 0;const k=rx*ny-ry*nx,j=-vn*(1+bounce)/(1+k*k/I0);const w0=b.w;push(b,px,py,nx*j,ny*j);b.w=w0+(b.w-w0)*soft;if(rub){const tx=ny,ty=-nx,vt=vx*tx+vy*ty,f=-clamp(vt,-j*rub,j*rub);push(b,px,py,tx*f,ty*f)}return-vn}
  function crash(why){if(G.mode!=='ride')return;const b=G.b;G.mode='down';G.down=1.25;pend=null;G.combo=1;G.comboT=0;b.wheelie=0;if(!G.teach)G.hp--;ev('crash',{why,x:b.x,y:b.y})}
  function sub(dt,I){const b=G.b;G.t+=dt;movers(dt);if(Math.abs(b.x-nearAt)>2)gather(b.x);
    const live=G.mode==='ride',gas=live&&I.gas?1:0,brake=live&&I.brake?1:0,lean=live?clamp(I.lean||0,-1,1):0;b.lean+=(lean-b.lean)*Math.min(1,dt*11);b.gas=gas;b.brake=brake;
    const turbo=live&&I.turbo&&G.turbo>0;b.turbo=turbo;if(turbo)G.turbo=Math.max(0,G.turbo-dt*.34);
    let c=Math.cos(b.a),s=Math.sin(b.a);const was=b.on[0]||b.on[1];let any=false,loop=null,both=0;b.ice=false;
    let gx=0,gy=-G0;if(b.inLoop){gy*=.42}
    b.vx+=gx*dt;b.vy+=gy*dt;
    for(let i=0;i<2;i++){const e=i?1:-1,ax=b.x+c*e*BIKE.half,ay=b.y+s*e*BIKE.half,ux=-s,uy=c;let q=0,n=null,line=null,px=0,py=0,hard=0;
      for(let k=0;k<4;k++){const d=BIKE.rest-q,cx=ax-ux*d,cy=ay-uy*d;if(!hit(cx,cy,BIKE.wheel))break;n=[H.nx,H.ny];line=H.s;px=H.px;py=H.py;const up=n[0]*ux+n[1]*uy;if(up<.25){hard=H.d;break}q+=H.d/up;if(q>BIKE.travel){hard=(q-BIKE.travel)*up;q=BIKE.travel;break}}
      b.on[i]=!!line;b.comp[i]=q;if(!line){b.spin[i]+=(gas&&!i?30:b.vx)*dt/BIKE.wheel*.6;continue}
      any=true;both++;H.px=px;H.py=py;const lv=lineV(line,px),up=Math.max(.45,n[0]*ux+n[1]*uy);
      if(line.k==='tramp'&&b.vy<3){const v=Math.min(16.5,Math.max(13.6,-b.vy*.9+4));b.vy=v;b.w*=.25;ev('tramp',{x:px,y:py});b.on[0]=b.on[1]=false;any=false;break}
      const rx=px-b.x,ry=py-b.y;let vx=b.vx-b.w*ry-lv[0],vy=b.vy+b.w*rx-lv[1];const vn=vx*n[0]+vy*n[1];
      const N=Math.max(0,(150*q-11*vn)/up);
      push(b,px,py,n[0]*N*dt,n[1]*N*dt);if(hard){b.x+=n[0]*hard;b.y+=n[1]*hard;const v=stop(b,px,py,n[0],n[1],lv,0,0,.45);if(v>5)ev('thud',{v,x:px,y:py})}
      const tx=n[1],ty=-n[0],vt=vx*tx+vy*ty;b.spin[i]+=vt*dt/BIKE.wheel;let f=0;const ice=line.k===''&&G.icy(px);if(ice)b.ice=true;const grip=(ice?.62:1.25)*Math.max(N,G0*.35);
      if(i===0&&gas){f+=BIKE.gas*Math.max(0,1-vt/BIKE.top)*1.12}
      if(brake){f+=vt>.6?-Math.min(vt/dt*.5,11):i===0&&vt>-4?-7:0}
      f=clamp(f,-grip,grip)-vt*.05;if(line.k==='boost'&&vt<20){f+=34;if(G.t-(line.t||-9)>1){line.t=G.t;ev('boost',{x:px,y:py})}}
      // the push acts a little above the tire's contact, so that gas alone only lightens the front wheel
      b.vx+=tx*f*dt;b.vy+=ty*f*dt;b.w+=((px-b.x)*ty*f-(py-b.y)*.62*tx*f)*dt/I0;
      b.n=n;b.last=line.k;if(line.saw){line.saw.w-=(px-line.saw.x)*N*dt/15;line.saw.touch=G.t}if(line.loop)loop=line.loop;
      if(line.k==='plank'&&!line.fall){line.fall=G.t;ev('crack',{x:px,y:py})}}
    c=Math.cos(b.a);s=Math.sin(b.a);
    if(turbo){const v=b.vx*c+b.vy*s;if(v<BIKE.turboTop){b.vx+=c*15*dt;b.vy+=s*15*dt}}
    // leaning turns the bike in the air, and lifts a wheel on the ground
    b.w-=lean*(any?(both===2?25:17):21)*dt;if(!any){if(!lean)b.w-=b.w*1.2*dt;b.w=clamp(b.w,-7.4,7.4)}else{b.w-=b.w*(both===2?3.2:1.6)*dt;
      // on the front wheel only, the bike helps itself back down
      if(!b.on[0]&&!b.inLoop){const e=Math.atan2(-b.n[0],b.n[1])-b.a,q=Math.atan2(Math.sin(e),Math.cos(e));if(Math.abs(q)<1.3)b.w+=clamp(q*26,-16,16)*(lean>0?.4:1)*dt}b.w=clamp(b.w,-9,9)}
    if(loop){b.inLoop=loop;b.loopT=.12}else if((b.loopT-=dt)<=0)b.inLoop=null;
    b.x+=b.vx*dt;b.y+=b.vy*dt;b.a+=b.w*dt;
    for(const p of pieces)if(p.x0<b.x+8&&p.x0>b.x-40)for(const q of p.props)if(q.k==='loop'){const L=q.L,dx=b.x-L.x,dy=b.y-L.y;if(!L.half&&dy>0&&dx<0&&dx*dx+dy*dy<L.R*L.R)L.half=1;else if(L.half&&(dx>L.R||Math.abs(dx)>L.R+1.4))L.half=0}
    // body against the ground
    c=Math.cos(b.a);s=Math.sin(b.a);const at=([x,y])=>[b.x+c*x-s*y,b.y+s*x+c*y];
    const[mx,my]=at(BIKE.belly);if(hit(mx,my,BIKE.belly[2])){const n=[H.nx,H.ny],d=H.d,px=H.px,py=H.py,lv=lineV(H.s,px);b.x+=n[0]*d;b.y+=n[1]*d;stop(b,px,py,n[0],n[1],lv,0,.25)}
    if(live){for(const w of[BIKE.head,BIKE.seat]){const[x,y]=at(w);if(hit(x,y,w[2])&&(w===BIKE.head||Math.cos(b.a)<.35)){crash('head');break}}danger(b,at)}
    else{for(const w of[BIKE.head,BIKE.seat]){const[x,y]=at(w);if(hit(x,y,w[2])){const n=[H.nx,H.ny],d=H.d,px=H.px,py=H.py,lv=lineV(H.s,px);b.x+=n[0]*d;b.y+=n[1]*d;stop(b,px,py,n[0],n[1],lv,.2,.4)}}}
    // tricks
    if(any){b.ground+=dt;if(!was&&b.air>.12){const n=Math.floor((Math.abs(b.turn)+.75)/TAU);ev('land',{v:b.air,x:b.x,y:b.y-.6});if(live&&(n>0||b.air>.55))pend={n,back:b.turn>0,t:.2,air:b.air,two:0}}
      if(b.on[0]&&b.on[1])b.air=0,b.turn=0;else if(b.ground>.1)b.air=0,b.turn=0;
      if(pend&&live){pend.t-=dt;if(b.on[0]&&b.on[1])pend.two+=dt;if(pend.t<=0){const p=pend;pend=null;trick(p)}}}
    else{if(was&&live&&b.last==='ramp'&&b.vy>1.5&&!b.inLoop)b.w+=(2+1.2*clamp((b.x-60)/2300))*Math.min(1,b.vx/11);b.ground=0;b.air+=dt;b.turn+=b.w*dt;if(pend&&b.air>.25)pend=null}
    if(live&&b.on[0]&&!b.on[1]&&Math.abs(b.vx)>3&&!b.inLoop){b.wheelie+=dt}else if(b.wheelie){if(b.on[1]||!live||!any&&b.air>.3){const w=b.wheelie;b.wheelie=0;if(w>.8&&live)gain('Wheelie',Math.round(w*4)*10,.08+w*.06)}}}
  function gain(n,p,fuel,flips=0){if(G.teach)p=0;const c=G.combo;G.score+=p*c;G.turbo=Math.min(1,G.turbo+fuel);if(flips&&!G.teach){G.flips+=flips;G.time+=flips}ev('trick',{n,p:p*c,c,flips});G.combo=Math.min(5,G.combo+1);G.comboT=4.2;G.most=Math.max(G.most||1,c)}
  function trick(p){const clean=p.two>.12;if(p.n){const n=p.n,w=['','','Double ','Triple ','Quadruple '][n]??n+'x ';gain(w+(p.back?'backflip':'frontflip'),FLIP[Math.min(5,n)]+Math.max(0,n-5)*300,.3*n,n)}else if(p.air>1.25)gain('Big air',40,.12);if(clean&&p.air>.7)ev('clean',{});G.did=(G.did||0)+p.n}
  function danger(b,at){const spots=[at(BIKE.head).concat(BIKE.head[2]),at(BIKE.seat).concat(.25),[b.x,b.y-.2,.35]];
    for(const p of pieces){if(p.x0>b.x+20||p.x0<b.x-60)continue;for(const g of p.pits)if(b.x>g.x-.3&&b.x<g.x+g.w+.3&&b.y<Math.min(g.y,g.y2)-1.5)return crash('pit');
      for(const q of p.props){if(q.k==='ball'){const[X,Y]=ballAt(q,G.t);for(const[x,y,r]of spots)if((x-X)**2+(y-Y)**2<(r+q.r-.08)**2)return crash('ball')}
        else if(q.k==='sign'){const lo=q.y+q.h,[x,y,r]=spots[0];if(x+r>q.x&&x-r<q.x+q.w&&y+r>lo&&y-r<lo+.8)return crash('sign')}
        else if(q.k==='boxes'&&!q.done&&Math.abs(b.x-q.x)<.95&&b.y<q.y+2.1){q.done=true;b.vx*=.9;ev('boxes',{x:q.x,y:q.y,v:b.vx});G.score+=G.teach?0:10}}}
    if(b.y<floor(b.x)-7)crash('pit')}
  const floor=x=>{for(const p of pieces){const l=p.land;if(l[l.length-1][0]<x||l[0][0]>x)continue;for(let i=1;i<l.length;i++)if(l[i][0]>=x)return Math.min(l[i][1],l[i-1][1])}return 0};
  function movers(dt){const x=G.b.x;for(const p of pieces){if(p.x0>x+50||p.x0<x-50)continue;for(const s of p.lines){
      if(s.saw){const w=s.saw;if(G.t-w.touch>.25)w.w+=(clamp((w.rest-w.a)*2.5,-.7,.7)-w.w)*Math.min(1,dt*3);w.w=clamp(w.w*(1-dt*.8),-2.6,2.6);w.a+=w.w*dt;if(w.a>w.rest){w.a=w.rest;w.w=Math.min(0,w.w)}if(w.a<-w.rest){if(w.w<-.6&&G.t-w.touch<.2)ev('clack',{x:w.x+w.L,y:w.y-1});w.a=-w.rest;w.w=Math.max(0,w.w)}tilt(s)}
      else if(s.lift){const l=s.lift,q=G.t*l.sp+l.ph,k=clamp(.5-.72*Math.cos(q)),y=l.y+l.up*k;l.v=(y-s.y1)/dt;if(Math.abs(l.v)>20)l.v=0;s.y1=s.y2=y}
      else if(s.fall&&!s.off&&G.t-s.fall>.42)s.off=true}}}
  G.icy=x=>{const p=pieces.find(q=>q.x0<=x&&x<(q.x1??1e9));return!!p&&p.k!=='check'&&ZONES[p.zone%ZONES.length].k==='snow'};
  G.ballAt=q=>ballAt(q,G.t);
  G.floor=floor;
  G.start=()=>{G.phase='run';ev('zone',{zone:0})};
  G.step=(dt,I)=>{if(G.phase!=='run')return;for(let i=0;i<SUB;i++)sub(dt/SUB,I);const b=G.b;
    if(G.mode==='ride'){
      if(!G.teach){const f=Math.max(0,Math.floor(b.x-(G.teachEnd||0)));if(f>G.far){G.score+=f-G.far;G.far=f}G.time-=dt;if(G.comboT>0&&(b.ground>.3)&&(G.comboT-=dt)<=0)G.combo=1}
      for(const p of pieces){if(p.x0>b.x+3||p.x0<b.x-50)continue;for(const q of p.stars)if(!q.got&&(q.x-b.x)**2+(q.y-b.y-.3)**2<1.35){q.got=true;G.stars++;if(!G.teach)G.score+=STAR;G.turbo=Math.min(1,G.turbo+.05);ev('star',{q})}
        for(const q of p.props)if(q.k==='helmet'&&!q.got&&(q.x-b.x)**2+(q.y-b.y-.3)**2<1.6){q.got=true;G.hp=Math.min(5,G.hp+1);ev('helmet',{q})}}
      // in the lesson every part is its own checkpoint
      if(G.teach&&b.on[0]&&b.on[1])for(const p of pieces)if(/^t\d/.test(p.k)&&b.x>p.x0+1&&p.x0+1>G.cp.x)G.cp={x:p.x0+1,y:p.y0};
      const c=checks[G.check+1];if(c&&b.x>c.x){G.check++;G.cp=c;const first=!!c.opens;if(first){G.teach=0;G.time=26;G.score=0;G.combo=1}else if(!G.teach)G.time=Math.min(45,G.time+mix(11,7.2,clamp(c.x/2300)));ev('check',{c,first});if(c.fresh&&!first){G.zone=c.zone;ev('zone',{zone:c.zone})}}
      if(G.time<=0&&!G.teach){G.time=0;over('time')}
      // stuck on its back or in a hole
      G.settle=Math.hypot(b.vx,b.vy)<.8&&!(b.on[0]&&b.on[1])?(G.settle||0)+dt:0;if(G.settle>1.2)crash('head')}
    else if((G.down-=dt)<=0){if(G.hp<=0)over('helmets');else{place(G.cp);ev('back',{})}}
    while(C.x<b.x+75)grow();while(pieces.length>4&&pieces[2].x0<Math.min(b.x,G.cp.x)-45)ev('drop',{p:pieces.shift()});ends()};
  const ends=()=>{for(let i=0;i<pieces.length-1;i++)pieces[i].x1??=pieces[i+1].x0};
  function over(why){if(G.phase!=='run')return;G.phase='over';G.why=why;ev('over',{why})}
  // now and then a spare helmet hangs high above a jump
  const plain=grow;let spare=520;
  grow=function(){plain();const p=pieces[pieces.length-1];if(C.x>spare&&(p.k==='tramp'||p.k==='bus')){const t=p.props.find(q=>q.k==='tramp'||q.k==='bus');p.props.push({k:'helmet',x:t.x+5,y:t.y+6.6});spare=C.x+700}};
  ends();return G}
export function ballAt(q,t){const a=q.a*Math.sin(t*q.sp+q.ph);return[q.x+Math.sin(a)*q.len,q.y-Math.cos(a)*q.len,a]}
export{PARTS};
