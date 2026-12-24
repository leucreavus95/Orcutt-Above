/* The rules of Candle Spin, without any picture: a cake turns, and a press throws a candle up into its edge. Two candles must never touch.
   Angles are in radians; g.turn is how far the cake has turned; a candle always lands at the bottom of the cake, so its own place on the cake is -PI/2 - g.turn. */
export const PARTIES=[{n:'The class party'},{n:'The garden party'},{n:'The pool party'},{n:'The disco party'},{n:'The rooftop party'}],PER=4,LAST=PARTIES.length*PER,GAP=.2,FLY=.13,AGAIN=.2;
const TAU=Math.PI*2,mix=(a,b,t)=>a+(b-a)*t,clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
export const apart=(a,b)=>{const d=((a-b)%TAU+TAU)%TAU;return Math.min(d,TAU-d)};
// how fast the cake turns, t seconds after it came in
export function speed(c,t){const s=c.dir*c.w,u=t*c.beat;switch(c.k){
  case'wave':return s*(.35+1.25*(.5+.5*Math.sin(u)));
  case'swap':return s*1.1*Math.max(-1,Math.min(1,Math.sin(u)*2.4));
  case'stop':return s*(Math.sin(u)>-.25?1.25:.04)*(Math.sin(u)>-.25?clamp((Math.sin(u)+.25)*5):1);
  case'wild':return s*(.25+.9*Math.sin(u)+.6*Math.sin(u*2.3+1));
  default:return s}}
export function newGame(rnd=Math.random,{teach=false}={}){
  const g={phase:'run',mode:'in',score:0,hearts:4,n:0,party:0,T:0,t:0,turn:0,w:0,left:0,streak:0,longest:0,stuck:0,berries:0,events:[],teach,fly:[],candles:[],want:0,wait:0,note:0},say=(k,o={})=>g.events.push({k,...o}),r=(a,b)=>a+(b-a)*rnd();
  function cake(){const i=g.n,k=clamp(i/(LAST-1)),boss=i%PER===PER-1,kinds=i<2?['even']:i<5?['even','wave']:i<9?['wave','swap','stop']:['wave','swap','stop','wild'];
    const c=g.cake={i,boss,k:boss?['swap','stop','swap','wild','wild'][i/PER|0]:kinds[Math.floor(rnd()*kinds.length)],w:(i<2?.8:1)*mix(1.15,2.45,k)*r(.92,1.08),dir:rnd()<.5?1:-1,beat:mix(1.1,1.7,k)*r(.9,1.1)};
    g.candles=[];const pre=i===0?0:Math.min(6,Math.round(mix(1,5,k)+(boss?1:0))),off=r(0,TAU);for(let j=0;j<pre;j++)g.candles.push({a:off+j/pre*TAU+r(-.18,.18),old:true});
    g.need=g.left=Math.min(11,(boss?7:5)+Math.round(k*4));g.fruit=[];const fr=boss?3:rnd()<.7?1+(rnd()<.4?1:0):0;for(let j=0;j<fr;j++)for(let q=0;q<30;q++){const a=r(0,TAU);if(g.candles.every(c=>apart(c.a,a)>.42)&&g.fruit.every(f=>apart(f.a,a)>.5)){g.fruit.push({a});break}}
    g.mode='in';g.T=0;g.idle=0;g.C=0;g.fly=[];say('cake',{i,boss})}
  cake();
  g.step=(dt,I)=>{g.t+=dt;if(g.phase==='over')return;g.T+=dt;g.wait-=dt;if(I.tap)g.want=.12;else g.want-=dt;
    if(g.mode!=='clear'){g.C+=dt;g.w=speed(g.cake,g.C);g.turn+=g.w*dt}
    if(g.mode==='in'){if(g.T>.55)g.mode='play';else return}
    if(g.mode==='clear'){if(g.T>1.5){g.n++;if(g.n>=LAST){g.phase='over';g.won=true;g.score+=500+100*g.hearts;say('won');say('over');return}
        const p=Math.floor(g.n/PER);if(p>g.party){g.party=p;g.score+=100;const heart=g.hearts<4;if(heart)g.hearts++;say('party',{m:p,heart})}cake()}return}
    if(g.want>0&&g.wait<=0&&g.left>g.fly.length){g.want=0;g.wait=AGAIN;g.fly.push({t:0});say('throw')}
    g.idle=g.fly.length?0:g.idle+dt;if(g.idle>5&&g.idle-dt<=5)say('hurry');if(g.idle>8){g.idle=0;g.hearts--;g.streak=0;g.wait=.55;say('burnt');if(g.hearts<=0){g.phase='over';say('over')}return}
    for(const f of[...g.fly]){f.t+=dt;if(f.t<FLY)continue;g.fly.splice(g.fly.indexOf(f),1);const a=((-Math.PI/2-g.turn)%TAU+TAU)%TAU,near=g.candles.reduce((m,c)=>Math.min(m,apart(c.a,a)),9);
      if(near<GAP){g.hearts--;g.streak=0;g.fly=[];g.wait=.55;say('clash');if(g.hearts<=0){g.phase='over';say('over')}return}
      g.candles.push({a});g.left--;g.stuck++;g.streak++;g.longest=Math.max(g.longest,g.streak);const close=near<GAP+.11,p=10+Math.min(10,Math.floor(g.streak/5)*2)+(close?10:0);g.score+=p;say('stick',{p,close,note:g.note++,a});
      const fr=g.fruit.find(q=>!q.got&&apart(q.a,a)<.2);if(fr){fr.got=true;g.berries++;g.score+=25;say('berry')}
      if(g.left<=0){const p=g.cake.boss?100:40;g.score+=p;g.mode='clear';g.T=0;say('clear',{p,boss:g.cake.boss})}}};
  return g}
