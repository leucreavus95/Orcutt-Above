/* One move of a way out, as buttons for each step of 1/60 s: [side, frames held, frames of jump held, frames before going sideways], then standing still until everything is at rest */
const NONE={x:0,jump:false};
export function*frames(room,who,m){const inp=[NONE,NONE],[x,n,j,wait]=m,p=room.s.me[who];for(let f=0;f<n;f++){inp[who]={x:f>=wait?x:0,jump:f<j};yield inp}inp[who]=NONE;let q=0,mv='';for(let f=0;f<150&&q<4;f++){yield inp;const now=room.s.mv.join();q=(p.gr||p.fan&&Math.abs(p.vy)<.3)&&Math.abs(p.vx)<.01&&now===mv&&room.s.cr.every(c=>!c.vy)?q+1:0;mv=now}}
