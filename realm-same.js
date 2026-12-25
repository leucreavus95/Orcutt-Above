/* ================================================================
   THE SAME ON EVERY SCREEN. Villagers, workers and travelers are moved by each student's
   own page, and nobody sends their places around. So that two students see them in the same
   spot, whatever they do is worked out from the time (the server's, B.live.clock) and from
   dice that fall alike everywhere. Never Math.random() for where somebody goes.
     dice('g0',2,17)   a number from 0 to 1, always the same for the same words
   ================================================================ */
/* Nobody who walks stops for a student or looks at them (Albert, Dec 23, 2026: "I want them to carry on as normal and ignore me"), but they don't walk
   through one either. How far to step aside from (x,z), walking the way rot, for the students S ([x,z]): a bow to one side, wide enough next to the student.
   w.side: the side they have chosen, kept until they are past. room(x,z,r): is there space */
const WIDE=.95,AHEAD=2.4,BESIDE=.8,BOWS=[[WIDE,.3],[.76,.22]];   // where it is narrow they squeeze past
export function around(w,x,z,rot,S,room){const fx=Math.sin(rot),fz=Math.cos(rot);let ox=0,oz=0,met=false;
  for(const s of S){const dx=x-s[0],dz=z-s[1],a=dx*fx+dz*fz,l=dx*fz-dz*fx;if(Math.abs(a)>AHEAD||Math.abs(l)>WIDE+.4)continue;met=true;
    if(!w.side)w.side=l>=0?1:-1;let W=0;for(const[b,r]of BOWS){const free=e=>room(s[0]+fz*e*b,s[1]-fx*e*b,r);if(free(w.side))W=b;else if(free(-w.side)){w.side=-w.side;W=b}if(W)break}if(!W)continue;
    const k=Math.min(1,(AHEAD-Math.abs(a))/(AHEAD-BESIDE)),e=w.side*W-l;if(e*w.side<=0)continue;ox+=fz*e*k;oz-=fx*e*k}
  if(!met)w.side=0;return[ox,oz]}
/* The step itself, from where w is to (x,z): never through a student, whatever the bow above asks for (at a bend in the way, or beside a rock, it can change sides).
   Whoever would come closer than KEEP walks along the edge of that circle instead, always the same way round, until the way on is free. With no room on either side they
   wait there (w.shut), and so does their timetable. The answer: the new place, and whether a student was in the way */
const KEEP=.76,FAST=2.6,JUMP=6;   // metres; metres a second at the most; from this far off they are simply put there
export function pass(w,x,z,S,room,dt){let dx=x-w.x,dz=z-w.z,l=Math.hypot(dx,dz);if(l>=JUMP||l<.001){w.way=w.turns=0;w.shut=false;return[x,z,false]}
  const most=FAST*dt,k=Math.min(1,most/l);dx*=k;dz*=k;let nx=w.x+dx,nz=w.z+dz,met=false;const thin=room(w.x,w.z,.2)?.2:.1;w.shut=false;
  for(const s of S){const ax=w.x-s[0],az=w.z-s[1],d=Math.hypot(ax,az),t=Math.max(0,Math.min(1,-(ax*dx+az*dz)/(dx*dx+dz*dz)));
    if(d>KEEP+most+.01||Math.hypot(ax+dx*t,az+dz*t)>=Math.min(KEEP,d)-.001)continue;   // far off, past them, or on the way out
    met=true;const from=Math.atan2(ax,az),to=Math.atan2(x-s[0],z-s[1]),way=Math.atan2(Math.sin(to-from),Math.cos(to-from)),r=Math.max(d-most,Math.min(KEEP,d+most)),turn=Math.min(1.2,Math.max(Math.hypot(dx,dz),most*.6)/KEEP);
    if(!w.way)w.way=Math.abs(way)>2.6&&w.side?-w.side:way<0?-1:1;   // straight at the student: the side of the bow
    let free=false;for(let i=0;i<2&&!free&&w.turns<3;i++){const a=from+w.way*turn;nx=s[0]+Math.sin(a)*r;nz=s[1]+Math.cos(a)*r;free=room(nx,nz,thin)&&!S.some(q=>q!==s&&Math.hypot(q[0]-nx,q[1]-nz)<Math.min(KEEP,Math.hypot(q[0]-w.x,q[1]-w.z)));if(!free){w.way=-w.way;w.turns++}}
    if(!free){nx=w.x;nz=w.z;w.shut=true}break}
  if(!met)w.way=w.turns=0;return[nx,nz,met]}
// the same for somebody who comes to a halt where a student stands: right beside them
export function beside(x,z,S){let ox=0,oz=0;for(const s of S){const dx=x-s[0],dz=z-s[1],d=Math.hypot(dx,dz);if(d>=WIDE)continue;const a=d<.02?1:Math.atan2(dx,dz);ox+=Math.sin(a)*(WIDE-d);oz+=Math.cos(a)*(WIDE-d)}return[ox,oz]}
/* Turning toward the angle to: gently in and out, and never faster than a person turns round (w.spin: radians a second). keen: how directly */
const SPIN=4;
export function turnTo(w,to,keen,dt){const d=Math.atan2(Math.sin(to-w.rot),Math.cos(to-w.rot)),want=Math.max(-SPIN,Math.min(SPIN,d*keen));w.spin=(w.spin||0)+(want-(w.spin||0))*Math.min(1,dt*14);w.rot+=w.spin*dt}
export function dice(...a){let h=2166136261;const s=a.join('|');for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);
  h=Math.imul(h^h>>>15,2246822507);h=Math.imul(h^h>>>13,3266489909);return((h^h>>>16)>>>0)/4294967296}
