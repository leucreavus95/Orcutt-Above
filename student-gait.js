/* ================================================================
   HOW A STUDENT'S LEGS KEEP UP WITH THE GROUND. One place for the
   3D world, the island and the classmates, so everyone moves alike.

   Three moves, each for its own speed: a stroll, a jog (how fast the
   student normally goes) and a sprint with long strides. A clip is only
   ever sped up a little; a faster student takes longer steps, not more.
   Speeds are in metres a second, for a student 1.65 tall. `at` is how fast the move carries the
   body over the ground, so a standing foot stays where it is.
   ================================================================ */
// clip: the name of its clip, where that isn't the move's own (an old copy of the body has only the one with the move's name). from: slower than this drops to the move before. to: faster than this goes on to the next
const MOVES={idle:{to:.8},walk:{at:1.016,from:.45,to:2,least:.7,most:1.55},run:{clip:'jog',at:4.2,from:1.7,to:5.8,least:.65,most:1.35},sprint:{clip:'dash',at:7,from:5.3,least:.8,most:1.15}},ORDER=Object.keys(MOVES),
  GOES=new Set(Object.entries(MOVES).flatMap(([k,m])=>m.at?[k,m.clip]:[]));
// the clip of a move, out of the ones there are
export const gaitClip=(gait,has)=>has[MOVES[gait].clip]||has[gait];
// was: the move until now. has: the clips there are (an old copy of the body has no sprint)
export function gaitOf(was,spd,has){let i=Math.max(0,ORDER.indexOf(was));
  while(spd>MOVES[ORDER[i]].to&&has[ORDER[i+1]])i++;
  while(spd<MOVES[ORDER[i]].from)i--;
  return ORDER[i]}
export function gaitRate(gait,spd){const m=MOVES[gait];return m&&m.at?Math.min(m.most,Math.max(m.least,spd/m.at)):1}
// from one move to the next in the same moment of the stride, so the legs don't start over
export function gaitTo(from,to,secs){const step=a=>GOES.has(a.getClip().name),t=from&&step(from)&&step(to)?from.time/from.getClip().duration%1:0;
  to.reset();to.time=t*to.getClip().duration;to.play();if(from)from.crossFadeTo(to,secs,false);return to}

/* Turning. o.yaw goes toward `want`, and o.tr is how fast it turns now (radians a second): the turn gets under way and comes to rest little by little, and is never
   faster than TURN on foot or RIDE in the saddle. Whoever turns right back keeps turning to the same side. without `want` a turn that is under way runs out */
export const TURN=8.5,RIDE=6;
const round=a=>Math.atan2(Math.sin(a),Math.cos(a)),held=(v,m)=>Math.max(-m,Math.min(m,v));
export function turnTo(o,want,dt,most=TURN){let to=0,d=0;o.tr=o.tr||0;if(want!=null){d=round(want-(o.yaw||0));if(Math.abs(d)>2.4&&d*o.tr<0)d-=Math.sign(d)*Math.PI*2;to=held(d*11,most)}
  o.tr+=held(to-o.tr,90*dt);let go=o.tr*dt;if(want!=null&&go*d>0&&Math.abs(go)>Math.abs(d)){go=d;o.tr=d/Math.max(dt,.001)}o.yaw=(o.yaw||0)+go}
/* A turn on the spot before an emote: start(yaw,e), then `want` goes to turnTo each frame and the feet step as in any other turn. step() gives e back once the
   student nearly looks that way, or at once when they walk off, so the arm goes up at the end of the turn */
export function makeFaceTurn(){let to=null,e=null,t=0;return{get want(){return to},start(yaw,n){to=yaw;e=n;t=0},stop(){to=e=null},
  step(o,dt,moving){if(to===null)return null;t+=dt;const d=Math.abs(round(to-(o.yaw||0)));if(moving||t>1.2||d<.005)to=null;if(!e||to!==null&&d>.12)return null;const n=e;e=null;return n}}}
export const turnedTo=(o,yaw)=>Math.abs(round(yaw-(o.yaw||0)))<.12;
/* The body leans into a turn (o.bank) and against a start or a stop (o.tip). spd: metres a second. Put them on a group whose rotation order is YXZ */
export function leanTo(o,spd,dt){if(!dt)return;const f=held((spd-(o.was??spd))/dt,40),e=Math.min(1,dt*9);o.was=spd;o.bank=(o.bank||0)+(held(-(o.tr||0)*spd*.0065,.17)-(o.bank||0))*e;o.tip=(o.tip||0)+(held(f*.0045,.11)-(o.tip||0))*e}
// how much of their speed someone has who looks away from where they want to go: they turn first, then run
export const facing=c=>c>.2?1:.3+.58*(c+1);
