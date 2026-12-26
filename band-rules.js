/* The rules of Band Room Battle: no picture, no sound. Time is the time of the song in seconds; whoever calls step() takes it from the sound clock. All tunes here were written for this game.
   A song is a row of phrases. The rival plays two bars, you answer with two bars. Good answers pull the crowd to your side; the song is won when more than half of it is yours at the end. */
export const ROUNDS=4,LIVES=2,WIN=.5,OK=[.05,.1,.155],BAD=.09;
const MAJOR=[0,2,4,5,7,9,11],MINOR=[0,2,3,5,7,8,10],HARM=[0,2,3,5,7,8,11];
/* chords: for each bar of a call and its answer the root (half tones above the key) and whether it is minor.
   lines: call and answer, two bars of 16 steps each: a number is a step of the scale, - holds the note, . is a rest */
export const SONGS=[
 {n:'Locker Bop',rival:1,bpm:104,key:0,scale:MAJOR,chords:[[0,0],[9,1],[5,0],[7,0]],kick:'x.....x.x.......',snare:'....x.......x...',hat:'x.x.x.x.x.x.x.x.',bass:'x..x..x.x...x...',lines:[
  ['4...4...2...4...5...4...2.......','3...3...5...3...4...3...1.......'],['0...2...4.4.2...5...7...5.......','5...3...5.5.3...6...4...4-------'],['7...7.5.4...2...4...5...2-------','7...7.5.3...5...6...4...6-------'],
  ['4.4...4.5...4...2.2...2.4...2...','3.3...3.5...7...6.6...4.6...8...'],['7.5.4...7.5.4...5.4.2...5.......','8.7.5...7.5.3...4.5.6...4.......'],['7-------5...4...5-------4...2...','5...7...5...7...6.6.8.8.7-------']]},
 {n:'Cocoa Shuffle',rival:2,bpm:112,key:-3,scale:MINOR,chords:[[0,1],[8,0],[3,0],[10,0]],kick:'x..x....x.x.....',snare:'....x.......x..x',hat:'x.xxx.xxx.xxx.xx',bass:'x...x.x...x.x...',lines:[
  ['0..0..2.4...2...5..5..4.2.......','2..2..4.6...4...3..3..4.1.......'],['4.4...2.4.4...5.7...5...4.......','6.6...4.6.6...4.8...6...3-------'],['7.4.7.4.2...4...7.5.7.5.2-------','9.6.9.6.4...6...8.6.8.6.3-------'],
  ['0.2.4...0.2.4...5.7.9...7.......','2.4.6...2.4.6...6.8.a...8.......'],['7...6.4...2.4...5-------7-------','9...8.6...4.6...8-------6-------'],['4.4.7.4.4.4.7.4.5.5.7.5.5...7...','6.6.9.6.6.6.9.6.6.6.8.6.8...a...']]},
 {n:'Hallway Surf',rival:3,bpm:126,key:2,scale:MINOR,chords:[[0,1],[5,1],[8,0],[7,1]],kick:'x...x...x...x...',snare:'....x.......x...',hat:'..x...x...x...xx',bass:'..x...x...x...x.',lines:[
  ['0...0.2.4...4.2.3...3.5.7.......','5...5.7.9...9.7.8...6.4.6.......'],['4.4..4.2.4..4.7.5.5..5.3.5......','7.7..7.5.7..7.9.8.8..8.6.4......'],['7-------4.5.7...7-------5.3.0...','9-------7.5.7...8-------6.4.6...'],
  ['0.4.7.4.0.4.7.4.3.5.7.5.3.5.7...','5.7.9.7.5.7.9.7.4.6.8.6.b.8.6...'],['7.76..4.7.76..4.5.53..5.7.......','9.97..5.9.97..5.8.86..4.6.......'],['4...7.7.4...7.7.5.7.5.3.5-------','7...9.9.7...9.9.8.9.8.6.8-------'],['0.2.4.7.4.2.0.2.3.5.7.a.7-------','9.7.5.7.9.b.9.7.8.6.8.b.7-------']]},
 {n:'Last Bell',rival:4,bpm:138,key:-1,scale:HARM,chords:[[0,1],[8,0],[5,1],[7,0]],kick:'x..x..x.x..x..x.',snare:'....x.......x.xx',hat:'xxx.xxx.xxx.xxx.',bass:'x.xx.xx.x.xx.xx.',lines:[
  ['0.0.2.4.7...4...5.5.4.2.5.......','3.3.5.7.a...7...8.8.6.4.6.......'],['4.7.4.7.9.7.4...5.7.5.7.9.......','5.7.5.7.a.7.5...6.8.6.8.b.......'],['0..0..4.0..0..4.5..5..7.5.......','3..3..7.3..3..7.4..4..8.6-------'],['7.765...7.765...9.975...7.......','a.a97...a.a97...8.864...6.......'],
  ['4-------7.6.4.2.5-------7.5.4.2.','7-------a.9.7.5.8-------b.9.8.6.'],['0.4.2.4.7.4.2.4.0.5.2.5.7.5.2.5.','3.7.5.7.a.7.5.7.4.8.6.8.b.8.6.8.'],['7...7...9.7.4.7.9...9...7.5.7...','a...a...a.9.7.5.b...b...b.9.8.6.'],['0.2.4.5.7.7.7...9.7.5.4.5-------','3.5.7.9.a.a.a...8.9.a.b.e-------']]}];
export const POWERS={ring:{n:'Ring Light',d:'A ring closes in on every note and shows the exact moment'},backup:{n:'Backup Band',d:'A classmate plays the first 5 notes you miss in every song'},gold:{n:'Golden Notes',d:'Some notes turn to gold: big points, and the crowd goes wild'},encore:{n:'Long Solo',d:'Your solo fills up faster and lasts twice as long'},fans:{n:'Fan Club',d:'Classmates with foam fingers are on your side from the start'},easy:{n:'Sticky Keys',d:'Long notes finish by themselves, just hit the start'},juice:{n:'Juice Box',d:'One more heart'}};
// push: how far the rival pulls the crowd in a whole song, slow: seconds a note needs to fall down; tricks by phrase number
export const roundAt=n=>({n,song:SONGS[n],push:[.3,.57,.77,.93][n],miss:[.026,.034,.034,.034][n],fall:[1.75,1.6,1.45,1.3][n],slips:[.16,.1,.06,.03][n],tricks:[{},{3:'fog',5:'fog'},{2:'bad',4:'fog',6:'bad'},{1:'bad',3:'fast',5:'fog',6:'bad',7:'fast'}][n]});
const VAL=c=>c>='0'&&c<='9'?+c:c>='a'&&c<='z'?c.charCodeAt(0)-87:null;
export const pitch=(s,d)=>s.key+12*Math.floor(d/7)+s.scale[d%7];
// the keys follow the tune: high notes lie right, low notes left
function lanes(ds){const u=[...new Set(ds)].sort((a,b)=>a-b),m=u.length,of=d=>m<2?1:m===2?1+u.indexOf(d):Math.round(u.indexOf(d)*3/(m-1));let last=-1,ld=0;return ds.map(d=>{let l=of(d);if(l===last&&d!==ld)l=d>ld?Math.min(3,l+1):Math.max(0,l-1);last=l;ld=d;return l})}
export function chart(R,rnd,gold){const s=R.song,st=60/s.bpm/4,out=[];s.lines.forEach((pair,p)=>pair.forEach((line,who)=>{const t0=(16+p*64+who*32)*st,l=[];for(let i=0;i<line.length;i++){const d=VAL(line[i]);if(d===null)continue;let n=1;while(line[i+n]==='-')n++;l.push({t:t0+i*st,len:n>2?(n-.5)*st:0,d,p:pitch(s,d),who,ph:p,slip:!who&&rnd()<R.slips,hit:0,gone:false})}lanes(l.map(n=>n.d)).forEach((k,i)=>l[i].lane=k);
    if(who&&gold)l.forEach((n,i)=>{if((i+p*3)%7===4)n.gold=true});out.push(...l);
    if(who&&R.tricks[p]==='bad'){const g=[];for(let i=0;i+1<l.length;i++)if(l[i+1].t-l[i].t-l[i].len>=st*1.9&&!l[i].len)g.push(i);for(let k=0;k<4&&g.length;k++){const i=g.splice(Math.floor(rnd()*g.length),1)[0],a=l[i],b=l[i+1],f=[0,1,2,3].filter(x=>x!==a.lane&&x!==b.lane);out.push({t:(a.t+b.t)/2,len:0,lane:f[Math.floor(rnd()*f.length)],who:1,bad:true,ph:p,hit:0,gone:false})}}}));
  out.sort((a,b)=>a.t-b.t);return{notes:out,step:st,end:(16+s.lines.length*64)*st,bar:16*st}}
export function newGame(rnd=Math.random,o={}){const G={round:o.round||0,lives:o.lives||LIVES,full:LIVES,score:0,powers:new Set(o.powers||[]),phase:'intro',t:0,at:-3,events:[],offer:[],ready:0,stats:{hits:0,perfect:0,all:0,wins:0,combo:0,top:0},men:[0,1,2,3,4,5].map(i=>({id:i,x:0,y:0,z:0,vx:0,vz:0}))},has=k=>G.powers.has(k),ev=(k,d={})=>G.events.push({k,...d});G.me=G.men[0];
  let own=0,tick=0;
  function setup(){const R=G.R=roundAt(G.round),c=chart(R,rnd,has('gold'));G.notes=c.notes;G.beat=c.step*4;G.end=c.end;G.bar=c.bar;G.at=-Math.max(2.9,0);G.t=0;G.crowd=has('fans')?.66:.5;G.combo=0;G.ready=0;G.solo=0;G.save=has('backup')?5:0;G.held=[null,null,null,null];G.turn=-1;G.ph=-1;own=G.notes.filter(n=>n.who&&!n.bad).length;G.right=0;G.own=own;tick=-9;G.men.forEach(m=>{m.hit=9;m.lane=1;m.sad=0})}
  const mult=()=>(G.combo>=30?4:G.combo>=18?3:G.combo>=8?2:1);G.mult=mult;
  const pull=v=>{G.crowd=Math.max(0,Math.min(1,G.crowd+v))};
  function miss(n,why){if(G.solo>0)return;if(n&&!n.bad&&G.save>0){G.save--;n.hit=.5;ev('saved',{n});return}if(G.combo>7)ev('broke',{c:G.combo});G.combo=0;pull(-G.R.miss*(why==='tap'?.35:n&&n.bad?1.3:1));ev('miss',{n,why})}
  // somebody presses key l at the time t of the song
  G.press=(l,t=G.at)=>{if(G.phase!=='play')return;G.held[l]=G.held[l]||true;let b=null;for(const n of G.notes){if(!n.who||n.hit||n.gone||G.solo<=0&&n.lane!==l||G.solo>0&&n.bad)continue;const d=Math.abs(n.t-t);if(n.t-t>OK[2])break;if(d<=(n.bad?BAD:OK[2])&&(!b||d<b.d))b={n,d}}
    const m=G.men[0];m.hit=0;m.lane=l;if(!b){if(G.turn===1&&G.notes.some(n=>n.who&&Math.abs(n.t-t)<1))miss(null,'tap');ev('tap',{l});return}
    const n=b.n;if(n.bad){n.gone=true;miss(n,'bad');return}const q=b.d<=OK[0]?0:b.d<=OK[1]?1:2;n.hit=1;n.q=q;n.off=t-n.t;G.combo++;G.stats.top=Math.max(G.stats.top,G.combo);G.stats.hits++;if(!q)G.stats.perfect++;G.right+=[1,.8,.5][q];
    G.score+=Math.round([5,3,1][q]*mult()*(n.gold?4:1)*(G.solo>0?2:1));pull([1,.85,.55][q]*G.R.pull/own*(n.gold?2:1));if(G.solo<=0){const r=G.ready;G.ready=Math.min(1,G.ready+[1,.6,.25][q]/(has('encore')?20:30));if(r<1&&G.ready>=1)ev('ready')}
    if(n.len){n.on=true;n.key=l;G.held[l]=n}if([8,18,30].includes(G.combo))ev('combo',{c:G.combo,m:mult()});ev('hit',{n,q,l})};
  G.lift=(l,t=G.at)=>{const n=G.held[l];G.held[l]=null;if(!n||n===true||!n.on)return;if(has('easy')||t>n.t+n.len-.16)return;n.on=false;n.cut=t;ev('drop',{n})};
  G.start=()=>{setup();G.R.pull=[.95,.95,.9,.9][G.round];G.phase='intro';ev('round')};
  G.choose=k=>{if(!k||G.phase!=='pick')return;if(k==='juice'){G.lives=Math.min(4,G.lives+1);G.full=Math.max(G.full,G.lives)}else G.powers.add(k);G.round++;G.start();ev('power',{p:k})};
  G.step=(dt,I={})=>{if(G.phase==='pick'||G.phase==='over')return;G.at+=dt;G.t+=dt;for(const m of G.men)m.hit+=dt;
    if(G.phase==='done'){G.wait-=dt;if(G.wait<=0){if(G.lives<=0||G.round>=ROUNDS-1){G.phase='over';G.happy=G.lives>0;ev('over')}else{G.phase='pick';const l=Object.keys(POWERS).filter(k=>!has(k)&&(k!=='juice'||G.lives<4));G.offer=[];while(G.offer.length<3&&l.length)G.offer.push(l.splice(Math.floor(rnd()*l.length),1)[0]);ev('pick')}}return}
    const b=Math.floor(G.at/G.beat);if(b!==tick){tick=b;ev('beat',{b});if(b>=0&&b<4)ev('lead',{n:b})}if(G.at>=0&&G.phase==='intro')G.phase='play';
    if(I.act&&G.ready>=1&&G.phase==='play'){G.ready=0;G.solo=G.beat*(has('encore')?16:8);ev('solo')}if(G.solo>0){G.solo-=dt;if(G.solo<=0){G.solo=0;ev('soloend')}}
    // whose turn it is; it changes half a beat early, so nobody has to look for it
    const x=(G.at+G.beat*.6-G.bar)/(G.bar*2),turn=x<0||x>=G.R.song.lines.length*2?-1:Math.floor(x)%2,ph=Math.floor(x/2);if(turn!==G.turn){G.turn=turn;ev('turn',{turn,ph})}if(ph!==G.ph){G.ph=ph;const k=G.R.tricks[ph];G.trick=k;if(k)ev('trick',{t:k})}
    const riv=G.notes.length-own;for(const n of G.notes){if(n.t>G.at+.2)break;if(!n.who){if(!n.hit&&!n.gone&&n.t<=G.at){const m=G.men[G.R.song.rival];if(n.slip){n.gone=true;ev('oops',{n})}else{n.hit=1;m.hit=0;m.lane=n.lane;m.len=n.len;pull(-G.R.push/riv)}}}
      else{if(!n.hit&&!n.gone&&n.t<G.at-OK[2]){if(n.bad){n.gone=true;continue}if(G.solo>0){n.gone=true;continue}n.gone=true;miss(n,'late');if(n.hit)n.gone=false}
        if(n.on){if(G.at>=n.t+n.len){n.on=false;G.score+=Math.round(5*mult());ev('held',{n})}else{n.s=(n.s||0)+dt;if(n.s>.12){n.s-=.12;G.score+=mult();G.ready=G.solo>0?G.ready:Math.min(1,G.ready+.006)}G.men[0].hit=Math.min(G.men[0].hit,.1)}}}}
    if(G.at>=G.end+G.beat){const won=G.crowd>=WIN,acc=G.right/own;G.stats.all+=acc;G.score+=won?Math.round(60+acc*140):0;if(won)G.stats.wins++;else G.lives--;G.phase='done';G.wait=3.2;ev('bell',{won,acc,n:won?Math.round(60+acc*140):0})}};
  return G}
