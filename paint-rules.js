/* The rules of Paint Takeover: a floor of squares, students who leave their own paint and come back in a loop, rivals, points and powers. No drawing here, so tools/paint can play it without a screen.
   Metres and seconds, steps of 1/60 s. Whoever walks out of their own paint leaves a wet line. Back home, the line and all it goes around becomes theirs. A line that is crossed while it is wet is cut, and its student slips and loses it.
   A round lasts 65 seconds. Whoever is not among the first two then (the first in the last round) loses a heart.
   What the player does comes in as {mx,mz,act}: act is true for one step. */
export const W=64,H=44,C=.5,LIVES=2,ROUNDS=4,TIME=65,SLIP=1.15,DASH={T:.7,k:1.75,cool:6};
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),hyp=Math.hypot,PI=Math.PI,wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
export const NAMES=['You','Maya','Leo','Priya','Theo','Zoe'];
export const at=(x,z)=>{const i=Math.floor(x/C+W/2),j=Math.floor(z/C+H/2);return i<0||j<0||i>=W||j>=H?-1:j*W+i},cx=c=>(c%W+.5-W/2)*C,cz=c=>(Math.floor(c/W)+.5-H/2)*C;
// how far out a place is: 1 at the edge of the paper
export const rim=(x,z)=>(Math.abs(x/15.6)**4+Math.abs(z/10.6)**4)**.25;
const IN=new Uint8Array(W*H);let ALL=0;for(let c=0;c<W*H;c++)if(rim(cx(c),cz(c))<1){IN[c]=1;ALL++}
export {IN,ALL};
/* skill of the rivals. loop: how far out they dare to go, care: how close somebody may come to their line, hunt: how far they go to cut a line, aim: how often they try. Two rivals who only cross each other's way do no harm */
export const roundAt=n=>({n,rivals:[3,4,5,5][n]??5,v:[4.6,4.8,4.95,5.05][n]??5.1,loop:[5.2,6.4,7.4,8.2][n]??8,care:[1.5,1.8,2.1,2.4][n]??2.4,hunt:[2.6,3.6,4.6,5.6][n]??6,aim:[.22,.36,.5,.62][n]??.7,need:n<ROUNDS-1?2:1});
export const POWERS={
  skates:{n:'Roller Skates',d:'You run clearly faster than everybody else'},
  fizz:{n:'Fizzy Drink',d:'Your sprint comes back twice as fast'},
  leak:{n:'Leaky Roller',d:'Every loop you close spills over its edges'},
  coat:{n:'Raincoat',d:'Once a round, a cut line does not make you slip'},
  tub:{n:'Paint Tub',d:'You start every round with a home twice as wide'},
  slick:{n:'Sticky Paint',d:'Rivals walk slowly through your paint'},
  balloon:{n:'Paint Balloon',d:'Every sprint throws a balloon that bursts into your color'},
  juice:{n:'Juice Box',d:'One more heart'}};
export const WIN=[200,100,50,0,0,0];

export function newGame(rnd=Math.random,{round=0,powers=[],lives=LIVES}={}){
  const G={phase:'intro',t:0,wait:0,round,lives,full:LIVES,score:0,events:[],men:[],own:new Uint8Array(W*H),trail:new Uint8Array(W*H),tubs:[],balloons:[],powers:new Set(powers),offer:[],left:TIME,ready:1,danger:null,change:0,stats:{cuts:0,loops:0,best:0,wins:0,slips:0,pct:0}};
  const ev=(k,o={})=>G.events.push({k,...o}),has=k=>G.powers.has(k),J=n=>(rnd()-.5)*2*n,own=G.own,trail=G.trail;
  const pct=p=>100*p.n/ALL;G.pct=pct;G.rank=()=>[...G.men].sort((a,b)=>b.n-a.n||a.id-b.id);
  const give=(c,p)=>{const o=own[c];if(o===p.id+1||!IN[c])return 0;if(o)G.men[o-1].n--;own[c]=p.id+1;p.n++;G.change++;return 1};
  function splat(x,z,r,p){let n=0;for(let j=-Math.ceil(r/C);j<=r/C;j++)for(let i=-Math.ceil(r/C);i<=r/C;i++){const c=at(x+i*C,z+j*C);if(c>=0&&hyp(cx(c)-x,cz(c)-z)<=r){n+=give(c,p);if(trail[c]===p.id+1)trail[c]=0}}return n}
  function setup(){const R=G.R=roundAt(G.round),n=R.rivals+1;own.fill(0);trail.fill(0);G.tubs=[];G.balloons=[];G.left=TIME;G.ready=1;G.tubIn=5;G.men=[];const turn=G.round*.7;for(let i=0;i<n;i++){const a=PI/2-i/n*PI*2+(i?turn*.2:0),x=Math.cos(a)*10,z=Math.sin(a)*6.6,p={id:i,name:NAMES[i],x,z,vx:0,vz:0,h:Math.atan2(-x,-z),n:0,path:[],cell:-1,down:0,off:0,dash:0,cool:0,plan:[],mode:'',think:rnd()*.4,rest:.3+rnd(),coat:!i&&has('coat'),v:i?R.v*(.94+rnd()*.12):has('skates')?6.1:5.05,brave:i===1&&n>1?1.55:.75+rnd()*.5,push:0};G.men.push(p);splat(x,z,i||!has('tub')?1.5:2.9,p);p.cell=at(x,z)}G.me=G.men[0];G.danger=null;G.change++}
  const dry=p=>{for(const c of p.path)if(trail[c]===p.id+1)trail[c]=0;p.path=[]};
  function slip(p,by,why){if(p.down>0||p.off>0)return;if(p.coat){p.coat=false;dry(p);ev('coat',{p});return}const x=p.x,z=p.z;dry(p);p.down=SLIP;p.dash=0;p.plan=[];p.mode='';G.stats.slips+=!p.id;
    if(by&&by!==p){splat(x,z,1.9,by);if(by===G.me){G.stats.cuts++;G.score+=40}}ev('slip',{p,by,why,mine:by===G.me})}
  // the line and everything it goes around become the student's: whatever can't be reached from the edge of the paper without crossing their paint
  const seen=new Uint8Array(W*H),todo=new Int32Array(W*H);
  function claim(p){const id=p.id+1,L=p.path;let n=0,sx=0,sz=0;const was=G.men.map(q=>q.n);for(const c of L){trail[c]=0;n+=give(c,p)}if(!p.id&&has('leak'))for(const c of L)for(const d of[1,-1,W,-W,W+1,W-1,1-W,-1-W]){const e=c+d;if(e>=0&&e<W*H)n+=give(e,p)}
    p.path=[];seen.fill(0);let q=0,e=0;const go=c=>{if(!seen[c]&&own[c]!==id){seen[c]=1;todo[e++]=c}};for(let i=0;i<W;i++){go(i);go((H-1)*W+i)}for(let j=0;j<H;j++){go(j*W);go(j*W+W-1)}
    while(q<e){const c=todo[q++],x=c%W;if(x)go(c-1);if(x<W-1)go(c+1);if(c>=W)go(c-W);if(c<W*(H-1))go(c+W)}
    for(let c=0;c<W*H;c++)if(!seen[c]&&IN[c]&&own[c]!==id){n+=give(c,p);sx+=cx(c);sz+=cz(c)}
    if(n<1)return;p.gain=n;if(!p.id){G.stats.loops++;G.stats.best=Math.max(G.stats.best,100*n/ALL)}ev('claim',{p,n,pct:100*n/ALL});for(const o of G.men)if(o!==p&&!o.n&&was[o.id]&&o.off<=0)over(o,p)}
  // nothing left of a home: that student starts again somewhere empty
  function over(o,by){if(by===G.me){G.score+=100}dry(o);if(o.down<=0){o.down=SLIP;if(!o.id)G.stats.slips++}ev('covered',{p:o,by,mine:by===G.me})}
  function back(p){let best=-1,bv=-1;if(p.n){for(let k=0;k<70;k++){let c=Math.floor(rnd()*W*H);for(let i=0;i<W*H&&own[c]!==p.id+1;i++)c=(c+1)%(W*H);let v=0;for(let j=-3;j<=3;j++)for(let i=-3;i<=3;i++){const d=c+j*W+i;if(d>=0&&d<W*H&&own[d]===p.id+1)v++}if(v>bv){bv=v;best=c}}}
    else for(let k=0;k<40;k++){const x=J(12),z=J(7.5),c=at(x,z);if(rim(x,z)>.82)continue;let v=0;for(let j=-4;j<=4;j++)for(let i=-4;i<=4;i++){const d=at(x+i*C,z+j*C);if(d>=0&&!own[d]&&!trail[d])v++}for(const q of G.men)if(q!==p&&hyp(q.x-x,q.z-z)<4)v-=40;if(v>bv||best<0){bv=v;best=c}}
    p.x=cx(best);p.z=cz(best);p.vx=p.vz=0;if(!p.n)splat(p.x,p.z,1.5,p);p.cell=at(p.x,p.z);p.path=[];p.safe=1;p.h=Math.atan2(-p.x,-p.z);ev('back',{p})}
  const ahead=(p,h,d)=>{const c=at(p.x+Math.sin(h)*d,p.z+Math.cos(h)*d);return c<0?0:trail[c]===p.id+1&&p.path.length-p.path.lastIndexOf(c)>4?1:0};
  function near(p,test){let best=-1,d=1e9;for(let c=0;c<W*H;c++)if(test(c)){const e=(cx(c)-p.x)**2+(cz(c)-p.z)**2;if(e<d){d=e;best=c}}return best<0?null:{c:best,x:cx(best),z:cz(best),d:Math.sqrt(d)}}
  // how close somebody is to the line of p
  function threat(p){let d=99,who=null;for(const q of G.men)if(q!==p&&q.off<=0&&q.down<=0)for(let i=0;i<p.path.length;i+=2){const c=p.path[i],e=hyp(cx(c)-q.x,cz(c)-q.z);if(e<d){d=e;who=q}}return{d,who}}G.threat=threat;
  function brain(p,dt){const R=G.R,home=own[p.cell]===p.id+1;p.think-=dt;if(p.think<=0){p.think=.22+rnd()*.12;const late=G.left<6;
      if(home&&!p.path.length)p.rest-=.25;
      const T=p.path.length?threat(p):null;if(p.path.length&&p.mode!=='home'&&(T.d<R.care*p.brave||late||p.path.length>R.loop*p.brave*8))p.mode='home';
      // somebody else's wet line close by
      if(p.mode!=='home'&&rnd()<R.aim*.3){let b=null;for(const q of G.men){if(q===p||!q.path.length||q.id&&rnd()<.7||q.down>0||q.safe>0||!q.id&&G.t<8&&!G.round)continue;for(const c of q.path){const d=hyp(cx(c)-p.x,cz(c)-p.z);if(d<R.hunt&&(!b||d<b.d))b={d,x:cx(c),z:cz(c),q}}}if(b){p.mode='hunt';p.plan=[b];p.prey=b.q}}
      if(p.mode==='hunt'&&(!p.prey.path.length||p.prey.down>0)){p.mode='';p.plan=[]}
      if(p.mode==='home'){const h=near(p,c=>own[c]===p.id+1);p.plan=h?[h]:[{x:0,z:0}];if(home&&!p.path.length){p.mode='';p.plan=[];p.rest=rnd()*.25}}
      if(!p.plan.length&&!p.path.length&&(p.rest<=0||!home)){ // a new loop: out from the edge of the home, along it and back
        let best=null;for(let k=0;k<9;k++){const a=rnd()*PI*2,L=R.loop*p.brave*(.65+rnd()*.5),s=(rnd()<.5?-1:1)*L*(.6+rnd()*.7),dx=Math.sin(a),dz=Math.cos(a);let x=p.x,z=p.z,g=0;while(own[at(x,z)]===p.id+1&&g++<60){x+=dx*C;z+=dz*C}const l=[[x+dx*L,z+dz*L],[x+dx*L+dz*s,z+dz*L-dx*s],[x+dz*s,z-dx*s]];if(l.some(([x,z])=>rim(x,z)>.97))continue;let v=0;for(const[x,z]of l){const c=at(x,z);v+=c<0?-3:own[c]===p.id+1?-2:own[c]?1.6:1;for(const q of G.men)if(q!==p&&hyp(q.x-x,q.z-z)<2.5)v-=1.2}for(const t of G.tubs)if(hyp(t.x-l[0][0],t.z-l[0][1])<2.5)v+=2;v-=g*.05;if(!best||v>best.v)best={v,l}}
        if(best){p.plan=best.l.map(([x,z])=>({x,z}));p.mode='loop'}else if(home)p.plan=[{x:J(6),z:J(4)}]}}
    const g=p.plan[0];let want=p.h;const wet=(h,d)=>{const c=at(p.x+Math.sin(h)*d,p.z+Math.cos(h)*d),t=c<0?0:trail[c];return t&&t!==p.id+1&&p.mode!=='hunt'?1:0};if(g){if(hyp(g.x-p.x,g.z-p.z)<.45){p.plan.shift();if(!p.plan.length){if(p.path.length)p.mode='home';else if(p.mode!=='home')p.mode='';p.think=0}}else want=Math.atan2(g.x-p.x,g.z-p.z)}
    // never into the own wet line
    if(p.path.length>4&&(ahead(p,want,.6)||ahead(p,want,1.1)))for(const a of[.7,-.7,1.3,-1.3,1.9,-1.9,2.6]){if(!ahead(p,want+a,.6)&&!ahead(p,want+a,1.1)){want+=a;break}}
    // nor by accident into somebody else's: whoever cuts a line means to
    else if(p.mode!=='hunt'&&(wet(want,.5)||wet(want,1)))for(const a of[.7,-.7,1.3,-1.3,1.9,-1.9]){if(!wet(want+a,.5)&&!wet(want+a,1)&&!ahead(p,want+a,.6)){want+=a;break}}
    return want}
  function move(p,I,dt){p.safe=Math.max(0,(p.safe||0)-dt);let want,go=1;if(p.id)want=brain(p,dt);else{const l=hyp(I.mx,I.mz);if(l>.25)want=Math.atan2(I.mx,I.mz);else want=p.h}
    const sharp=p.id?6.4:9.5,d=wrap(want-p.h);p.h=wrap(p.h+clamp(d,-sharp*dt,sharp*dt));
    let v=p.v;if(!p.id&&G.t<.1)v=0;if(p.dash>0){p.dash-=dt;v*=DASH.k}if(p.id&&has('slick')&&own[p.cell]===1)v*=.62;p.push+=((p.dash>0?.6:0)-p.push)*Math.min(1,dt*10);
    const x0=p.x,z0=p.z;let x=x0+Math.sin(p.h)*v*dt,z=z0+Math.cos(p.h)*v*dt;const r=rim(x,z);if(r>.985){x*=.985/r;z*=.985/r}p.x=x;p.z=z;p.vx=(x-x0)/dt;p.vz=(z-z0)/dt;
    const c=at(x,z);if(c!==p.cell){p.cell=c;const id=p.id+1,t=trail[c];
      if(t&&t!==id){const o=G.men[t-1];if(!(o.safe>0)&&(!p.id||!o.id||p.mode==='hunt'))slip(o,p,'cut')}
      else if(t===id&&p.path.length-p.path.lastIndexOf(c)>4){slip(p,null,'self');if(p.down>0)return}
      if(own[c]===id){if(p.path.length)claim(p)}else if(p.down<=0&&trail[c]!==id){if(!p.path.length)ev('leave',{p});trail[c]=id;p.path.push(c)}}
    for(let i=G.tubs.length;i--;){const t=G.tubs[i];if(hyp(t.x-p.x,t.z-p.z)<.75){G.tubs.splice(i,1);const n=splat(t.x,t.z,1.9,p);if(!p.id)G.score+=15;ev('tub',{p,x:t.x,z:t.z,n})}}}
  function finish(){const L=G.rank(),k=L.indexOf(G.me),n=Math.round(pct(G.me)*10)+WIN[k];G.score+=n;G.stats.pct=Math.max(G.stats.pct,pct(G.me));G.place=k;G.order=L;if(!k)G.stats.wins++;const bad=k>=G.R.need;if(bad)G.lives--;for(const p of G.men){dry(p);p.vx=p.vz=0;p.dash=0}G.phase='done';G.wait=3.4;ev('bell',{place:k,n,bad})}
  G.start=()=>{setup();G.phase='intro';G.wait=2.6;G.count=4;ev('round')};
  G.choose=k=>{if(k==='juice')G.lives=Math.min(3,G.lives+1);else G.powers.add(k);ev('power',{p:k});G.round++;G.start()};
  G.step=(dt,I)=>{if(G.phase==='over'||G.phase==='pick')return;if(G.phase==='intro'){G.wait-=dt;const n=Math.ceil(G.wait);if(n<G.count){G.count=n;if(n>0&&n<4)ev('count',{n})}if(G.wait<=0){G.phase='play';G.t=0;ev('go')}return}
    if(G.phase==='done'){G.wait-=dt;if(G.wait<=0){if(G.lives<=0||G.round>=ROUNDS-1){G.phase='over';G.happy=G.lives>0;ev('over')}else{G.phase='pick';const l=Object.keys(POWERS).filter(k=>!has(k)&&(k!=='juice'||G.lives<3));G.offer=[];while(G.offer.length<3&&l.length)G.offer.push(l.splice(Math.floor(rnd()*l.length),1)[0]);ev('pick')}}return}
    G.t+=dt;const me=G.me;G.ready=Math.min(1,G.ready+dt/DASH.cool*(has('fizz')?2:1));
    if(I.act&&G.ready>=1&&me.down<=0&&me.off<=0){G.ready=0;me.dash=DASH.T;ev('dash',{p:me});if(has('balloon')){const x=me.x+Math.sin(me.h)*5.5,z=me.z+Math.cos(me.h)*5.5,r=Math.max(1,rim(x,z)/.93);G.balloons.push({x:me.x,y:1.4,z:me.z,x0:me.x,z0:me.z,x1:x/r,z1:z/r,t:0})}}
    for(let i=G.balloons.length;i--;){const b=G.balloons[i];b.t+=dt/.55;const k=Math.min(1,b.t);b.x=b.x0+(b.x1-b.x0)*k;b.z=b.z0+(b.z1-b.z0)*k;b.y=1.4*(1-k)+Math.sin(k*PI)*1.6;if(k>=1){G.balloons.splice(i,1);splat(b.x1,b.z1,1.7,me);ev('burst',{x:b.x1,z:b.z1,p:me})}}
    for(const p of G.men){if(p.off>0){p.off-=dt;if(p.off<=0){p.off=0;back(p)}continue}if(p.down>0){const k=Math.exp(-dt*3.2);p.vx*=k;p.vz*=k;p.x+=p.vx*dt;p.z+=p.vz*dt;const r=rim(p.x,p.z);if(r>.985){p.x*=.985/r;p.z*=.985/r}p.down-=dt;if(p.down<=0){p.down=0;p.vx=p.vz=0;p.off=p.id?1.4:.5;ev('gone',{p})}continue}move(p,I,dt)}
    G.tubIn-=dt;if(G.tubIn<=0&&G.tubs.length<3){G.tubIn=6+rnd()*4;for(let k=0;k<20;k++){const x=J(13),z=J(8.5);if(rim(x,z)<.9&&G.men.every(p=>hyp(p.x-x,p.z-z)>3)&&G.tubs.every(p=>hyp(p.x-x,p.z-z)>4)){G.tubs.push({x,z,t:G.t});ev('tubin',{x,z});break}}}
    const T=me.path.length>3&&me.down<=0?threat(me):null,was=G.danger;G.danger=T&&T.d<2.6&&T.who.mode==='hunt'?T.who:null;if(G.danger&&!was)ev('danger',{p:G.danger});
    G.left-=dt;
    const s=Math.ceil(G.left);if(s!==G.sec){G.sec=s;if(s<=5&&s>0)ev('count',{n:s})}if(G.left<=0)finish()};
  return G}
