// made-up players of different skill: node tools/dunk/bot.mjs [games]
import {newGame,hoopAt,FLAP,FALL} from '../../dunk-rules.js';
const n=+process.argv[2]||40,gauss=()=>Math.sqrt(-2*Math.log(1-Math.random()))*Math.cos(6.283*Math.random()),S=1/60;
// err: how badly they judge where the hoop is, in metres; late: how far off their presses are, in seconds
const SKILL={first:[.62,.085],beginner:[.45,.06],middle:[.29,.04],good:[.15,.02]};
// flying with presses at the given times: how far from the middle of the ring does the ball fall through it? 9: not at all
function fly(g,h,l,ex,ey){let x=g.x,y=g.y,v=g.vy,vx=g.vx,q=0,k=0;for(let i=0;i<170;i++){q+=S;if(k<l.length&&q>=l[k]){v=FLAP;k++}vx+=(g.speed()-vx)*.05;v=Math.max(-13,v-FALL*S);const o=y;y=Math.min(9.6,y+v*S);x+=vx*S;if(y<.6)return 9;const hy=hoopAt(h,g.t+q)+ey;if(o>=hy&&y<hy&&x>h.x+ex-h.w)return Math.abs(x-h.x-ex);if(x>h.x+h.w+.8)return 9}return 9}
// one made-up player: call it for every step of game g, and it says what is pressed
export function player(g,skill='middle'){const[err,late]=SKILL[skill];let ex=0,ey=0,seen=-1,slip=0,seq=null,plan=0;return()=>{const I={tap:false},h=g.next();if(!g.started&&g.t>.6)I.tap=true;if(h&&g.started){if(h.i!==seen){seen=h.i;const e=err*(h.i<6?.6:1);ex=gauss()*e;ey=gauss()*e*.5;plan=0;seq=null}
        if(g.t>=plan){plan=g.t+.15;let best=seq&&seq.filter(v=>v>g.t).map(v=>v-g.t),b=best?fly(g,h,best,ex,ey):10;for(let i=0;i<30&&b>.3;i++){const l=[];let q=Math.random()*.3;const gap=.25+Math.random()*.5;while(g.x+q*Math.max(3,g.vx)<h.x){l.push(q);q+=gap*(.8+Math.random()*.4)}if(Math.random()<.5)l.pop();const o=fly(g,h,l,ex,ey);if(o<b){b=o;best=l}}seq=best.map(v=>v+g.t)}
        if(seq&&seq.length&&g.t>=seq[0]+slip){seq.shift();slip=gauss()*late;I.tap=true}}return I}}
if(process.argv[1]?.endsWith('bot.mjs'))for(const name in SKILL){let pts=0,hoops=0,time=0,long=0,won=0,clean=0;const why={};
  for(let k=0;k<n;k++){const g=newGame(),play=player(g,name);while(g.phase!=='over'&&g.t<900){g.step(S,play());for(const q of g.events.splice(0))if(q.k==='miss')why[q.why]=(why[q.why]||0)+1}
    pts+=g.score;hoops+=g.at;time+=g.t;clean+=g.clean;long=Math.max(long,g.t);won+=!!g.won}
  console.log(name.padEnd(9),'points',Math.round(pts/n),'hoops',Math.round(hoops/n),'clean',Math.round(clean/n),'minutes',(time/n/60).toFixed(1),'longest',(long/60).toFixed(1),'won',won,'of',n,JSON.stringify(why))}
