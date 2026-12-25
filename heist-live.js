/* Class Pet Heist with classmates, seen from one player's screen. The match itself runs elsewhere (runMatch in heist-rules.js, on the match server or on the challenger's computer).
   Your own steps show at once: this moves your student by the same rules, and when word comes back it starts again from what the server says and repeats the steps the server has not seen yet.
   Everyone else is drawn a moment late, between two messages, so they move smoothly. No picture in here, so the tests can use it. */
import {newMatch,SLOTS} from './heist-rules.js?v=202612250521';
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a)),STEP=1/60,LATE=.13;

export function liveMatch(ch,slot,now=()=>performance.now()){
  const G=newMatch(),r=SLOTS.indexOf(slot),me=G.kids[r],L={G,r,me,ready:false,off:{x:0,z:0},fixes:0},past=[],shots=[];
  let step=0,seq=0,sent='',dashes=0,since=99,sentAt=0,last=null,offset=null,seen=0,play=null,was=0;const starts=new Map([[0,0]]);let I={mx:0,mz:0};
  // the screen has loaded: the match may begin
  L.hello=()=>{seq=1;starts.set(1,step+1);send()};
  const send=()=>{sent=[seq,I.mx,I.mz,dashes].join();sentAt=now();ch.input(sent)};
  // one step of your own student. Directions are rounded, so that both sides use exactly the same
  L.step=wish=>{step++;since++;let mx=wish.mx,mz=wish.mz;const l=Math.hypot(mx,mz);if(l>1){mx/=l;mz/=l}if(l>.05){const a=Math.round(Math.atan2(mz,mx)*32/Math.PI)*Math.PI/32,q=Math.round(Math.min(1,l)*4)/4;mx=Math.round(Math.cos(a)*q*1000)/1000;mz=Math.round(Math.sin(a)*q*1000)/1000}else mx=mz=0;
    const run=G.phase==='run',dash=!!wish.dash&&run&&me.dashWait<=0&&!me.fly&&me.down<=0&&!!(mx||mz),stopped=!mx&&!mz||!I.mx&&!I.mz;
    if(seq&&(dash||(mx!==I.mx||mz!==I.mz)&&(stopped||since>2))){I={mx,mz};if(dash)dashes++;seq++;since=0;starts.set(seq,step);starts.delete(seq-200);send()}else if(seq&&now()-sentAt>1000)send();
    const use={...I,dash};if(run)G.move(me,use,STEP);past.push({n:step,use});if(past.length>150)past.shift()};
  L.take=text=>{const o=JSON.parse(text);if(last!==null&&o.t<last.t-.5&&last.p!==0)return;const x=me.x+L.off.x,z=me.z+L.off.z,first=!L.ready,had=G.load(o);last=o;L.ready=true;
    const at=now()/1000,d=at-o.t;offset=offset===null||Math.abs(d-offset)>1?d:offset+(d-offset)*.06;shots.push({t:o.t,k:G.kids.map(k=>[k.x,k.z,k.y,k.face,k.vx,k.vz,k.goose.x,k.goose.z])});if(shots.length>14)shots.shift();
    // repeat the steps the server had not seen
    const[n,age]=had[r],from=(starts.get(n)??-1e9)+age;if(G.phase==='run'&&from>step-140)for(const p of past)if(p.n>=from)G.move(me,p.use,STEP,true);
    L.off.x=x-me.x;L.off.z=z-me.z;const e=Math.hypot(L.off.x,L.off.z);if(e>.05)L.fixes++;L.err=e;if(first||e>2.2)L.off.x=L.off.z=0;
    return(G.heard||[]).filter(e=>e.n>seen&&(seen=e.n,true))};
  // places everyone where they are at this moment. The others' clock runs evenly and is only sped up or slowed down a little: jumping to the exact time made them stutter
  L.show=dt=>{const q=Math.exp(-dt*11);L.off.x*=q;L.off.z*=q;if(!shots.length)return;const T=now()/1000,want=T-offset-LATE,d=play===null?0:T-was;was=T;play=play===null||Math.abs(want-play)>.3?want:play+d*(1+Math.max(-.12,Math.min(.12,(want-play-d)*2)));const t=play;let i=shots.length-1;while(i>0&&shots[i-1].t>t)i--;const b=shots[i],a=shots[Math.max(0,i-1)],u=b.t>a.t?Math.max(0,Math.min(1.5,(t-a.t)/(b.t-a.t))):1;
    G.kids.forEach((k,j)=>{const A=a.k[j],B=b.k[j],far=Math.hypot(A[0]-B[0],A[1]-B[1])>3,m=n=>far?B[n]:A[n]+(B[n]-A[n])*u;k.goose.x=m(6);k.goose.z=m(7);if(k===me)return;k.x=m(0);k.z=m(1);k.y=Math.max(0,m(2));k.face=A[3]+wrap(B[3]-A[3])*Math.min(1,u);k.vx=B[4];k.vz=B[5]})};
  return L}
