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
// the same for somebody who comes to a halt where a student stands: right beside them
export function beside(x,z,S){let ox=0,oz=0;for(const s of S){const dx=x-s[0],dz=z-s[1],d=Math.hypot(dx,dz);if(d>=WIDE)continue;const a=d<.02?1:Math.atan2(dx,dz);ox+=Math.sin(a)*(WIDE-d);oz+=Math.cos(a)*(WIDE-d)}return[ox,oz]}
export function dice(...a){let h=2166136261;const s=a.join('|');for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);
  h=Math.imul(h^h>>>15,2246822507);h=Math.imul(h^h>>>13,3266489909);return((h^h>>>16)>>>0)/4294967296}
