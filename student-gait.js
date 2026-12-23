/* ================================================================
   HOW A STUDENT'S LEGS KEEP UP WITH THE GROUND. One place for the
   3D world, the island and the classmates, so everyone moves alike.

   Three moves, each for its own speed: a stroll, a jog (how fast the
   student normally goes) and a sprint with long strides. A clip is only
   ever sped up a little; a faster student takes longer steps, not more.
   Speeds are in metres a second, for a student 1.65 tall.
   ================================================================ */
// at: the speed the clip looks right at. from: slower than this drops to the move before. to: faster than this goes on to the next
const MOVES={idle:{to:.8},walk:{at:1.3,from:.45,to:2.4,least:.7,most:1.9},run:{at:4.2,from:2,to:5.8,least:.75,most:1.35},sprint:{at:7,from:5.3,least:.85,most:1.15}},ORDER=Object.keys(MOVES);
// was: the move until now. has: the clips there are (an old copy of the body has no sprint)
export function gaitOf(was,spd,has){let i=Math.max(0,ORDER.indexOf(was));
  while(spd>MOVES[ORDER[i]].to&&has[ORDER[i+1]])i++;
  while(spd<MOVES[ORDER[i]].from)i--;
  return ORDER[i]}
export function gaitRate(gait,spd){const m=MOVES[gait];return m&&m.at?Math.min(m.most,Math.max(m.least,spd/m.at)):1}
// from one move to the next in the same moment of the stride, so the legs don't start over
export function gaitTo(from,to,secs){const step=a=>MOVES[a.getClip().name]?.at,t=from&&step(from)&&step(to)?from.time/from.getClip().duration%1:0;
  to.reset();to.time=t*to.getClip().duration;to.play();if(from)from.crossFadeTo(to,secs,false);return to}
