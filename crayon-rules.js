/* The rules of Crayon Factory: crayons drop on a belt, machines make them worth more, the money buys the next machine. Raise the giant rainbow crayon before the bell. No picture in here.
   Belt: along the back wall to the right (s 0..14.6), then forward (to 20.2). A crayon: s where on the belt, v what it pays, k how far it is made (0 wax, 1 painted, 2 sharp, 3 glitter, 4 boxed), gold. */
export const TIME=188,X0=-8,BZ=-2.7,X1=6.6,L1=X1-X0,L=L1+5.8,GAP=.52,AREA=[-9,5.55,-1.55,5];
export const ITEMS=[
 {k:'d2',n:'Second dropper',kind:'drop',x:-5.2,cost:35,v:4},
 {k:'paint',n:'Paint machine',kind:'arch',x:.8,cost:90,up:2,to:1},
 {k:'d3',n:'Third dropper',kind:'drop',x:-3.4,cost:240,v:9},
 {k:'motor',n:'Fast belt',kind:'motor',cost:420},
 {k:'sharp',n:'Sharpener',kind:'arch',x:3.5,cost:700,up:2,to:2},
 {k:'help',n:'Repair helper',kind:'help',cost:900},
 {k:'glitter',n:'Glitter machine',kind:'arch',z:-.3,cost:1700,up:2,to:3},
 {k:'d4',n:'Giant dropper',kind:'drop',x:-1.6,cost:2800,v:22},
 {k:'box',n:'Boxing machine',kind:'arch',z:1.7,cost:4500,up:2,to:4},
 {k:'big',n:'Giant rainbow crayon',kind:'big',cost:15000}];
export const PADS={d2:[-5.2,-.7],paint:[.8,-.7],d3:[-3.4,-.7],motor:[-7.6,1.3],sharp:[3.3,-.7],help:[1.7,1.6],glitter:[4.6,.35],d4:[-1.6,-.7],box:[4.3,1.7],big:[-.4,3.7]},CASH=[4.3,3.9],HATCH=[-3.6,2.9],D1={k:'d1',n:'First dropper',kind:'drop',x:-7,v:2};
export const SPEED=5.6,DROP=1.35,HIT=.32,FIX=3;
export const pos=s=>s<L1?[X0+s,BZ,0]:[X1,BZ+s-L1,1];
const cl=(v,a,b)=>v<a?a:v>b?b:v;
export const spot=m=>m.x!==undefined?[m.x,-1.3]:[5.3,m.z],along=m=>m.x!==undefined?m.x-X0:L1+m.z-BZ;
export function newGame(rnd=Math.random){
  const G={phase:'play',t:0,left:TIME,score:0,money:0,pile:0,earned:0,sold:0,events:[],items:[],own:{},mach:[],x:-6.2,z:.6,vx:0,vz:0,yaw:Math.PI,hit:0,push:0,jamIn:17,help:null,won:false,near:null,big:0},say=(k,o={})=>G.events.push({k,...o});
  const add=m=>{G.mach.push({...m,t:.4+rnd()*.5,jam:0,use:0,age:0});G.mach.sort((a,b)=>along(a)-along(b))};add(D1);
  G.open=()=>{const a=ITEMS.filter(i=>!G.own[i.k]&&i.k!=='big').slice(0,2),b=ITEMS[ITEMS.length-1];if(!G.own.big&&a.length<2)a.push(b);return a};G.built=()=>Object.keys(G.own).length;
  const drop=(m,by)=>{const s=along(m);if(G.items.some(i=>Math.abs(i.s-s)<GAP*.86))return false;const gold=rnd()<.035;G.items.push({s,v:m.v*(gold?8:1),k:0,gold,c:Math.floor(rnd()*7),h:1,m:m.k});G.items.sort((a,b)=>b.s-a.s);m.use=1;say('drop',{by,x:m.x,gold});return true};
  G.step=(dt,mx=0,mz=0,act=false,face=null)=>{if(G.phase==='over')return;G.t+=dt;
    if(G.phase==='done'){G.vx=G.vz=0;G.big=Math.min(1,G.big+dt*.45);if((G.wait-=dt)<=0){G.phase='over';say('over')}}else{const was=G.left;G.left-=dt;if(was>20&&G.left<=20)say('hurry');
      const m=Math.hypot(mx,mz);if(m>1){mx/=m;mz/=m}const ox=G.x,oz=G.z;G.x=cl(G.x+mx*SPEED*dt,AREA[0],AREA[1]);G.z=cl(G.z+mz*SPEED*dt,AREA[2],AREA[3]);{const dx=G.x-HATCH[0],dz=G.z-HATCH[1],d=Math.hypot(dx,dz);if(d<1.45&&d>1e-4){G.x=HATCH[0]+dx/d*1.45;G.z=HATCH[1]+dz/d*1.45}}G.vx=(G.x-ox)/dt;G.vz=(G.z-oz)/dt;
      G.near=null;let nd=1.35;for(const q of G.mach){const[a,b]=spot(q),d=Math.hypot(a-G.x,b-G.z)-(q.jam?.4:0);if(d<nd){nd=d;G.near=q}}
      let f=m>.15?Math.atan2(mx,mz):act&&G.near?(G.near.x!==undefined?Math.atan2(G.near.x-G.x,BZ-G.z):Math.atan2(X1-G.x,G.near.z-G.z)):face;if(f!==null&&f!==undefined){const d=Math.atan2(Math.sin(f-G.yaw),Math.cos(f-G.yaw));G.yaw+=cl(d,-12*dt,12*dt)}
      G.hit=Math.max(0,G.hit-dt);if(act&&G.hit<=0&&G.near){const q=G.near;G.hit=HIT;q.use=1;if(q.jam){q.jam--;say(q.jam?'bonk':'fixed',{x:spot(q)[0],z:spot(q)[1]});if(!q.jam)G.score+=40}else if(q.kind==='drop'){if(!drop(q,'me'))say('bonk0')}else{G.push=.5;say('push')}}
      // the money at the end of the belt, and the buttons on the floor
      if(G.pile>0&&Math.hypot(G.x-CASH[0],G.z-CASH[1])<1.25){G.money+=G.pile;say('cash',{n:G.pile});G.pile=0}
      for(const i of G.open()){const p=PADS[i.k];if(Math.hypot(G.x-p[0],G.z-p[1])<.72&&G.money>=i.cost){G.money-=i.cost;G.own[i.k]=1;G.score+=i.cost;say('built',{i});if(i.kind==='drop'||i.kind==='arch')add(i);if(i.kind==='help')G.help={x:i.k?1.7:0,z:1.6,vx:0,vz:0,yaw:0,t:0};if(i.kind==='big'){G.won=true;G.phase='done';G.wait=5;const b=Math.ceil(G.left)*50;G.score+=b+2000;say('won',{b:b+2000})}break}}
      if((G.jamIn-=dt)<=0){G.jamIn=Math.max(6.5,13-G.built()*.7)*(.8+rnd()*.4);const l=G.mach.filter(q=>!q.jam);if(l.length>1){const q=l[Math.floor(rnd()*l.length)];q.jam=FIX;say('jam',{x:spot(q)[0],z:spot(q)[1],n:q.n})}}
      if(G.help){const h=G.help,q=G.mach.filter(q=>q.jam&&q!==G.near)[0]||null,[a,b]=q?spot(q):[1.7,1.0],dx=a-h.x,dz=b+(q&&q.x!==undefined?.25:0)-h.z,d=Math.hypot(dx,dz);h.vx=h.vz=0;h.fix=false;if(d>.25){h.vx=dx/d*2.9;h.vz=dz/d*2.9;h.x+=h.vx*dt;h.z+=h.vz*dt}else if(q){h.fix=true;h.at=q;if((h.t+=dt)>.8){h.t=0;q.jam--;say(q.jam?'bonk':'fixed',{x:a,z:b})}}}
      if(G.left<=0&&G.phase==='play'){G.left=0;G.phase='over';say('over')}}
    // the belt runs whatever you do
    G.push=Math.max(0,G.push-dt);const V=(G.own.motor?3.5:2.1)*(G.push>0?1.7:1);G.V=V;for(const q of G.mach){q.age+=dt;q.use=Math.max(0,q.use-dt*3.5);if(q.kind==='drop'&&!q.jam&&(q.t-=dt)<=0){if(drop(q,'self'))q.t=DROP*(q.k==='d1'?1:1.1);else q.t=.12}}
    let ahead=1e9,moved=false;for(const i of G.items){let to=Math.min(i.s+V*dt,ahead-GAP);for(const q of G.mach)if(q.kind==='arch'){const a=along(q);if(q.jam&&i.s<a-.55&&to>a-.56)to=a-.56;if(i.s<a&&to>=a&&i.k<q.to){i.v*=q.up;i.k=q.to;q.use=1;say('make',{k:q.k,x:pos(a)[0],z:pos(a)[1]})}}if(to>i.s){if(to-i.s>V*dt*.4)moved=true;i.s=to}i.h=Math.max(0,i.h-dt*3.2);ahead=i.s}G.run=moved;
    while(G.items.length&&G.items[0].s>=L){const i=G.items.shift();G.pile+=i.v;G.earned+=i.v;G.sold++;G.score+=Math.ceil(i.v/4);say('sold',{v:i.v,gold:i.gold})}};
  return G}

/* ---------- a player for the tests ---------- */
export const SKILL={beginner:{think:1.2,crank:.25,lazy:.6,fix:.5},middle:{think:.5,crank:.7,lazy:.3,fix:.85},good:{think:.15,crank:1,lazy:0,fix:1}};
export function player(k,rnd=Math.random){let wait=0,to=null,job='',t=0;return(G,dt)=>{if(G.phase!=='play')return[0,0,false];if((wait-=dt)>0)return[0,0,false];
  if(!to||(t-=dt)<=0){const o=job,can=G.open().find(i=>G.money>=i.cost),next=G.open()[0],jam=G.mach.find(q=>q.jam&&!(G.help&&rnd()<.6));t=.6;
    if(can){job='buy';to=PADS[can.k]}else if(G.money+G.pile>=next.cost&&G.pile>0){job='cash';to=CASH}else if(jam&&(job==='fix'||rnd()<k.fix)){job='fix';to=spot(jam)}else if(rnd()<k.lazy&&job!=='crank'){job='rest';to=[G.x,G.z];t=1.2}else{job='crank';const d=[...G.mach].reverse().filter(q=>q.kind==='drop').sort((a,b)=>b.v-a.v)[0];to=spot(d)}
    if(o!==job)wait=k.think*(.4+rnd())}
  const dx=to[0]-G.x,dz=to[1]-G.z,d=Math.hypot(dx,dz),act=(job==='fix'||job==='crank'&&rnd()<k.crank)&&d<.6;if(d<.3){if(job==='buy'||job==='cash')t=0;return[0,0,act]}
  let ux=dx/d,uz=dz/d;const hx=G.x-HATCH[0],hz=G.z-HATCH[1],e=Math.hypot(hx,hz);if(e<1.75&&ux*-hx+uz*-hz>0){const q=hx*uz-hz*ux>0?1:-1;ux=-hz/e*q;uz=hx/e*q}return[ux,uz,act]}}
export function play(k,rnd=Math.random){const G=newGame(rnd),b=player(k,rnd),log=[];while(G.phase!=='over'&&G.t<500){G.step(1/60,...b(G,1/60));for(const e of G.events)if(e.k==='built')log.push(e.i.k+' '+Math.round(G.t));G.events.length=0}log.push('$'+Math.round(G.money+G.pile));return{won:G.won,t:G.t,score:G.score,log}}
