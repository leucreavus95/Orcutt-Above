/* The rules of Midnight Snack Bar, without any picture: who comes to the window, what they want, what gives a copycat away, and what it pays.
   A copycat is made of ink and pretends to be a student. Every copycat has exactly one sign that gives it away; real students never have one, though some look odd.
   snack3d.js draws this. The test players in tools/snack play it without a picture. */
export const HEARTS=3,WALK=4.6,LEAVE={served:2.7,sent:2.9,wrong:3.4,caught:2.4,attack:2.4},GRILL=3,SHIFT=300,FILL=1.5,LINE=[.72,.94],DARK=9;
export const ITEMS={popcorn:{n:'Popcorn',from:1},cookie:{n:'Cookie',from:1},juice:{n:'Juice',from:1},hotdog:{n:'Hot dog',from:1},cocoa:{n:'Cocoa',from:2},pretzel:{n:'Pretzel',from:3}};
/* SHIFT: seconds until the sun comes up and the game is over, so it fits in a five minute break. Pausing and picking a power don't count */
/* from: the first round (G.night) it can happen. where: how you can find out. h: how hard it is to notice, 0 easy to 1 hard (for the test players).
   t: what the game says afterwards */
export const SIGNS={
  nomouth:{from:1,where:'look',h:.12,t:'It had no mouth'},
  buttons:{from:1,where:'look',h:.15,t:'It had buttons for eyes'},
  tiny:{from:1,where:'look',h:.2,t:'Its head was far too small'},
  grey:{from:1,where:'look',h:.2,t:'It had no color at all'},
  float:{from:1,where:'walk',h:.2,t:'It floated over the path'},
  backward:{from:1,where:'walk',h:.1,t:'It walked up backwards'},
  talk:{from:1,where:'talk',h:.25,t:'No student would say that'},
  flicker:{from:2,where:'look',h:.3,t:'It kept flickering'},
  hairpic:{from:2,where:'pass',h:.4,t:'Its hair was not like on the pass'},
  shirtpic:{from:2,where:'pass',h:.4,t:'Its shirt was not like on the pass'},
  name:{from:2,where:'pass',h:.45,t:'It said another name than the pass'},
  grade:{from:2,where:'pass',h:.5,t:'There is no such grade'},
  you:{from:2,where:'look',h:.05,t:'That was you! There is only one you'},
  zipper:{from:3,where:'mirror',h:.4,t:'It had a zipper down its back'},
  nomirror:{from:3,where:'mirror',h:.35,t:'The mirror did not show it'},
  noshadow:{from:3,where:'walk',h:.5,t:'It had no shadow'},
  old:{from:4,where:'pass',h:.55,t:'Its pass had run out long ago'},
  school:{from:4,where:'pass',h:.7,t:'That pass was from another school'}};
export const TIPS={1:'Look at every customer. Something odd? Shut the window.',2:'From now on, check the hall pass.',3:'From now on, look in the mirror too.',4:'The copycats are learning. Read every line of the pass.'};
export const POWERS={
  heart:{n:'Band-Aid',d:'One heart back'},
  charm:{n:'Lucky eraser',d:'The first mistake every round costs no heart'},
  bell:{n:'Truth bell',d:'Once a round, ring it to find out who is real'},
  grill:{n:'Hot grill',d:'Hot dogs are ready twice as fast'},
  cocoa:{n:'Smart cup',d:'Cocoa stops at the line by itself'},
  bench:{n:'Comfy bench',d:'Everybody waits longer'},
  tips:{n:'Tip jar',d:'A quarter more points for every snack'},
  notes:{n:'Notebook',d:'Tells you what to check on every customer'}};
const SKIN=['#f3c9a5','#e2ad82','#c98d5f','#a87047','#85512f','#5f3a24'],HAIRC=['#2a1c14','#4a2f1d','#8a5a2e','#d9a441','#1c1a22','#b0452a'],PAINT=['#ff5a4d','#2f7fd6','#2aa39c','#ffc62e','#8b5bd0','#ff8fb0','#f4f1ea','#4fae5a'];
const HAIR=['A','B','D','F','G','H','J','M'],HAIR2={A:'F',B:'G',D:'J',F:'A',G:'M',H:'B',J:'D',M:'H'},EYES='ABCFIJ',BROWS='AFHIL',MOUTH='FGHL';
const NAMES=['Maya','Leo','Ava','Noah','Zoe','Eli','Mia','Omar','Ruby','Max','Lily','Finn','Nora','Theo','Ivy','Sam','Rosa','Ben','Tara','Luis','Emma','Jay','Kira','Hugo'];
export const TEACHERS=['Room 4','Room 7','Room 12','Library','Science lab','Gym'];
// what they say. $ is the order, @ the name
const HELLO=['Hi, I’m @. $, please!','I’m @. Studying makes me hungry. $!','@ here. Can I get $?','Hey! It’s @. I’d love $.','I’m @, and I need a break. $, please.','My name’s @. $, and hurry, my book misses me.','@ again! $, like always.','I’m @. Is it still open? $, please.','Brr, it’s cold. I’m @. $, please.','I’m @. $! I have a test tomorrow.'];
const ODD=['Hello, fellow child. I am @. $.','I am @. I have a normal amount of teeth. $.','I am @. $. I eat with my face, like you.','I am @. Sun is loud tonight. $.','@ is what I am called by humans. $.','I am @. $. Then your homework.','I am @. I was born this Tuesday. $.','I am @. $. My bones are very real.','I am @. I love going to school at the store. $.','I am @. $. Please ignore the dripping.'];
// real students who only look odd
const COSTUME=[{hat:'wizard',c:'#5b3fa8',l:'I’m @. The hat is for drama club! $, please.'},{hat:'bunny',c:'#ffffff',l:'I’m @. Don’t ask about the ears. $, please.'},{hat:'cat',c:'#2a2d38',l:'I’m @. They’re just cat ears! $, please.'},{hat:'tophat',c:'#22242c',l:'I’m @, from magic club. $, please!'},{hat:'santa',c:'#d6322b',l:'I’m @. Is it too late for the hat? $, please.'}];
const A={popcorn:'popcorn',cookie:'a cookie',juice:'a juice',hotdog:'a hot dog',cocoa:'a cocoa',pretzel:'a pretzel'};
export const listing=o=>{const l=o.map(k=>A[k]);return l.length<2?l[0]:l.slice(0,-1).join(', ')+' and '+l[l.length-1]};
const up=s=>s[0].toUpperCase()+s.slice(1),clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));

export function newGame(rnd=Math.random,opt={}){
  const pick=l=>l[Math.floor(rnd()*l.length)],mixed=l=>{l=[...l];for(let i=l.length;i-->1;){const j=Math.floor(rnd()*(i+1));[l[i],l[j]]=[l[j],l[i]]}return l};
  const G={phase:'start',night:opt.night||1,hp:opt.hp||HEARTS,score:0,streak:0,best:0,t:0,events:[],perks:{},offer:[],served:0,caught:0,found:{},line:[],now:null,tray:[],grill:Array(GRILL).fill(null),cup:null,dark:null,charm:false,bell:false,wait:0,left:0,mistakes:[]};
  const say=(k,o={})=>G.events.push({k,...o});let lastName='',lastSigns=[],id=0,you=false;
  G.menu=()=>Object.keys(ITEMS).filter(k=>ITEMS[k].from<=G.night);
  G.size=n=>Math.min(6,3+n);
  G.patience=n=>Math.max(4,33-n*4)*(G.perks.bench?1.3:1);
  G.grillTime=()=>G.perks.grill?2.5:5;
  G.known=()=>Object.keys(SIGNS).filter(k=>SIGNS[k].from<=G.night);
  const person=()=>{const c=pick(PAINT);return{skin:pick(SKIN),hair:pick(HAIR),hairc:pick(HAIRC),eyes:pick(EYES),eyec:pick(['#5a3a22','#3f7a4a','#3a6ea8']),brows:pick(BROWS),nose:pick('ABCDEFGH'),mouth:pick(MOUTH),hat:null,eyewear:rnd()<.2?{m:'round',c:{}}:null,extra:null,top:{m:pick(['tee','hoodie','polo','varsity','jersey','sweater']),c:{main:c,trim:c==='#f4f1ea'?'#ff5a4d':'#ffffff'}},bottom:{m:pick(['jeans','joggers','shorts','cargos']),c:{main:pick(['#2f4f80','#2a2d38','#5c6b70','#7a5a3a'])}},shoes:{m:'sneakers',c:{main:pick(PAINT),sole:'#ffffff',lace:'#22242c'}}}};
  function customer(sign){let name;do name=pick(NAMES);while(name===lastName);lastName=name;const menu=G.menu(),max=Math.min(4,1+Math.ceil(G.night/2)),n=Math.max(1,max-(rnd()<.45?1:0)),order=mixed(menu).slice(0,n);
    // whatever is new tonight is ordered often
    const fresh=menu.filter(k=>ITEMS[k].from===G.night&&G.night>1);if(fresh.length&&!order.includes(fresh[0])&&rnd()<.5)order[0]=fresh[0];
    const c={id:++id,name,sign,order,look:person(),t:0,state:'walk',real:!sign,costume:false,verdict:null,waited:0};let line=pick(HELLO);
    if(!sign&&rnd()<.16||sign&&SIGNS[sign].where!=='look'&&rnd()<.1){const k=pick(COSTUME);c.look.hat={m:k.hat,c:{main:k.c}};c.costume=true;line=k.l}
    if(sign==='talk')line=pick(ODD);
    const pass={look:{...c.look},name,grade:6+Math.floor(rnd()*7),room:pick(TEACHERS),until:'Tonight',school:'Orcutt Above'};
    if(sign==='hairpic'){const h=c.look.hair,hc=c.look.hairc;pass.look={...c.look,hair:HAIR2[h],hairc:hc==='#d9a441'||hc==='#b0452a'?'#1c1a22':'#d9a441',hat:null};c.look.hat=null}
    if(sign==='shirtpic'){const m=c.look.top.c.main,far={'#ff5a4d':'#2f7fd6','#2f7fd6':'#ffc62e','#2aa39c':'#ff5a4d','#ffc62e':'#8b5bd0','#8b5bd0':'#4fae5a','#ff8fb0':'#2aa39c','#f4f1ea':'#8b5bd0','#4fae5a':'#ff8fb0'};pass.look={...c.look,top:{m:c.look.top.m,c:{main:far[m],trim:'#ffffff'}}}}
    if(sign==='name'){do pass.name=pick(NAMES);while(pass.name===name)}
    if(sign==='grade')pass.grade=pick([0,13,17,42,100]);
    if(sign==='old')pass.until=pick(['May 1987','Last year','Yesterday','June 1802']);
    if(sign==='school')pass.school=pick(['Orcutt Below','Orcutt Alone','Orcutt Abode','Orcutt Above?']);
    if(sign==='nomouth'||sign==='buttons')c.look.eyewear=null;
    pass.look={...pass.look,hat:null};   // nobody wears a hat on the pass
    if(sign==='you')c.name='You',pass.name=name;
    c.pass=pass;c.line=up(line.replace('@',name).replace('$',up(listing(order)))).replace(/([a-z,]) (Popcorn|A [a-z])/g,(m,a,b)=>a+' '+b.toLowerCase());c.patience=c.full=G.patience(G.night);
    // the notebook names one thing to check; on a real student it is any of them, so it never says who is real
    c.check=sign?SIGNS[sign].where:pick(['look','walk','talk',...(G.night>1?['pass']:[]),...(G.night>2?['mirror']:[])]);return c}
  function fill(){const n=G.size(G.night),odd=Math.max(2,Math.round(n*(.4+rnd()*.12))),pool=G.known().filter(k=>k!=='you'),fresh=pool.filter(k=>G.night>4?SIGNS[k].h>=.4:SIGNS[k].from===G.night)   /* from night 5 on mostly the ones that are hard to see */,old=mixed(pool.filter(k=>!fresh.includes(k)&&!lastSigns.includes(k))),l=mixed(fresh).slice(0,G.night===1?odd:Math.ceil(odd*.6));
    while(l.length<odd)l.push(old.pop()||pick(pool));if(G.night>=2&&(!you||rnd()<.2)){l[l.length-1]='you';you=true}lastSigns=[...l];
    let k;for(let i=0;i<60;i++){k=mixed([...l,...Array(n-odd).fill(null)]);
      // the first one ever is always real, and never more than three of a kind in a row
      if((G.night>1||!k[0])&&!k.some((s,i)=>i>2&&!!s===!!k[i-1]&&!!s===!!k[i-2]&&!!s===!!k[i-3]))break}
    if(G.night===1&&k[0]){const j=k.indexOf(null);[k[0],k[j]]=[k[j],k[0]]}
    G.line=k.map(customer);G.left=n;G.dark=null;G.darkAt=G.night>1?1+Math.floor(rnd()*(n-1)):-1}
  G.start=()=>{fill();G.phase='open';G.charm=!!G.perks.charm;G.bell=!!G.perks.bell;G.wait=1.8;G.now=null;clear();G.grill.fill(null);say('night',{n:G.night,tip:TIPS[G.night]||''})};
  const clear=()=>{G.tray=[];G.cup=null};
  G.next=()=>G.line[0]||null;
  const here=()=>G.now&&G.now.state==='here';
  function hurt(why,c){G.streak=0;G.mistakes.push(why);if(G.charm){G.charm=false;say('charm',{why});return}G.hp--;say('hurt',{why});if(G.hp<=0){G.phase='over';say('over')}}
  function pay(n,c,what){const k=Math.round(n*(1+Math.min(10,G.streak)*.05)/5)*5;G.score+=k;say('points',{n:k,c,what})}
  const leave=(c,state)=>{c.state=state;c.t=0;clear()};
  /* putting something on the tray. Only what was ordered goes on it */
  function put(k,q=1){if(!here())return say('no',{why:'nobody',i:k}),false;const c=G.now;if(!c.order.includes(k)||G.tray.some(t=>t.k===k)){say('no',{why:'order',i:k});return false}G.tray.push({k,q});say('put',{i:k,q});if(G.ready())say('ready');return true}
  G.ready=()=>here()&&G.now.order.every(k=>G.tray.some(t=>t.k===k));
  // a tap on something at the counter
  G.take=k=>{if(G.phase!=='open'||G.dark||!G.menu().includes(k))return;
    if(k==='hotdog'){const i=G.grill.findIndex(g=>g&&g.t>=1),need=here()&&G.now.order.includes(k)&&!G.tray.some(t=>t.k===k);if(i>=0&&need){const g=G.grill[i];if(put(k,g.t>2.6?.5:1))G.grill[i]=null;return}const e=G.grill.indexOf(null);if(e>=0){G.grill[e]={t:0};say('grill',{at:e})}else say('no',{why:need?'wait':'full',i:k});return}
    if(k==='cocoa')return;
    put(k)};
  // cocoa: hold to pour, let go at the line
  G.pour=on=>{if(!on){const c=G.cup;if(!c||!c.on)return;c.on=false;if(c.f<LINE[0]){say('cup',{r:'more'});return}G.cup=null;const q=c.f<=LINE[1]?1:.5;put('cocoa',q);say('cup',{r:q===1?'good':'spilt'});return}
    if(G.phase!=='open'||G.dark||!G.menu().includes('cocoa'))return;if(!here()||!G.now.order.includes('cocoa')||G.tray.some(t=>t.k==='cocoa')){say('no',{why:here()?'order':'nobody',i:'cocoa'});return}G.cup??={f:0,on:true};G.cup.on=true;say('pour')};
  G.serve=()=>{if(G.phase!=='open'||!here()||G.dark)return false;const c=G.now;if(!G.ready()){say('no',{why:'tray'});return false}
    if(!c.real){leave(c,'attack');c.verdict='fooled';say('attack',{c});hurt(SIGNS[c.sign].t,c);G.found[c.sign]??=0;return true}
    const q=G.tray.reduce((s,t)=>s+t.q,0)/G.tray.length,p=clamp(c.patience/c.full);G.streak++;G.best=Math.max(G.best,G.streak);G.served++;c.verdict='served';pay((10+5*c.order.length+15*p)*q*(G.perks.tips?1.25:1),c,'served');leave(c,'served');say('served',{c,q});return true};
  G.shut=()=>{if(G.phase!=='open'||!here()||G.dark)return false;const c=G.now;
    if(c.real){leave(c,'sent');c.verdict='wrong';say('wrong',{c});hurt(c.costume?'That was only a costume. '+c.name+' is real':c.name+' was a real student',c);return true}
    G.streak++;G.best=Math.max(G.best,G.streak);G.caught++;G.found[c.sign]=(G.found[c.sign]||0)+1;c.verdict='caught';pay(30+SIGNS[c.sign].h*40+15*clamp(c.patience/c.full),c,'caught');leave(c,'caught');say('caught',{c,t:SIGNS[c.sign].t});return true};
  G.ring=()=>{if(!G.bell||!here()||G.dark||G.phase!=='open')return false;G.bell=false;G.now.told=true;say('bell',{real:G.now.real});return true};
  // the fuse: three pulls bring the light back
  G.pull=()=>{if(!G.dark)return false;G.dark.n++;say('pull',{n:G.dark.n});if(G.dark.n>=3){G.dark=null;say('light');G.score+=20;say('points',{n:20,what:'light'})}return true};
  G.step=dt=>{if(G.phase!=='open')return;G.t+=dt;if(G.t>=SHIFT){G.phase='over';G.sun=true;G.dark=null;if(G.hp){const n=G.hp*50;G.score+=n;say('points',{n,what:'night'})}clear();say('over',{sun:true});return}for(const g of G.grill)if(g){const a=g.t;g.t+=dt/G.grillTime();if(a<1&&g.t>=1)say('done');if(a<2.6&&g.t>=2.6)say('burning')}
    if(G.cup&&G.cup.on){G.cup.f+=dt/FILL;if(G.perks.cocoa&&G.cup.f>=.82){G.cup.f=.83;G.pour(false)}else if(G.cup.f>=1.12)G.pour(false)}
    if(G.dark){G.dark.t+=dt;if(G.dark.t>=DARK){G.dark=null;say('boo');hurt('The light stayed off too long');say('light')}return}
    const c=G.now;if(!c){if(G.wait>0){G.wait-=dt;return}if(!G.line.length){if(G.phase==='open')dawn();return}G.now=G.line.shift();G.now.t=0;say('come',{c:G.now});return}
    c.t+=dt;
    if(c.state==='walk'){if(c.t>=WALK){c.state='here';c.t=0;say('here',{c})}}
    else if(c.state==='here'){c.patience-=dt;if(G.darkAt>=0&&G.line.length<=G.size(G.night)-1-G.darkAt&&c.t>2.5){G.darkAt=-1;G.dark={t:0,n:0};if(G.cup)G.cup.on=false;say('dark');return}
      if(c.patience<c.full*.3&&!c.hurry){c.hurry=true;say('hurry',{c})}
      if(c.patience<=0){if(c.real){leave(c,'sent');c.verdict='left';say('left',{c});hurt(c.name+' waited too long',c)}else{leave(c,'attack');c.verdict='fooled';say('attack',{c});hurt('You waited too long. '+SIGNS[c.sign].t,c)}}}
    else if(c.t>=(LEAVE[c.verdict==='wrong'?'wrong':c.state]||2.4)){G.now=null;G.left--;G.wait=.25;say('gone',{c})}};
  function dawn(){G.phase='pick';pay(100,null,'night');const have=k=>G.perks[k],l=mixed(Object.keys(POWERS).filter(k=>k==='heart'?G.hp<HEARTS&&rnd()<.6:!have(k)&&(k!=='notes'||G.night>1)));G.offer=l.slice(0,3);say('dawn',{n:G.night});if(!G.offer.length){G.night++;G.start()}}
  G.choose=k=>{if(G.phase!=='pick'||!G.offer.includes(k))return false;if(k==='heart')G.hp=Math.min(HEARTS,G.hp+1);else G.perks[k]=1;say('perk',{p:k});G.night++;G.start();return true};
  G.customer=customer;
  return G}

/* The test players. see: how good they are at noticing (0 to 1), hands: seconds between two taps, look: seconds they take to look */
export const SKILL={first:{see:.45,hands:1.3,look:3.2,slip:.07},beginner:{see:.65,hands:1,look:3,slip:.04},middle:{see:.83,hands:.8,look:2.6,slip:.02},good:{see:.95,hands:.55,look:2.2,slip:.007}};
export function player(k,rnd=Math.random){let busy=0,id=0,mind=null,pull=.8;return(G,dt)=>{if(G.phase==='pick'){G.choose(G.offer[Math.floor(rnd()*G.offer.length)]);return}
  if(G.dark){pull-=dt;if(pull<=0){G.pull();pull=k.hands*.6}return}pull=k.hands*1.6;busy-=dt;if(G.cup&&G.cup.on){if(G.cup.f>.8+(rnd()-.5)*.2*k.hands)G.pour(false);return}if(busy>0)return;const c=G.now;
  if(!c||c.state!=='here'){if(!G.grill.some(Boolean)&&k.hands<1){G.take('hotdog');busy=k.hands}return}
  if(c.id!==id){id=c.id;mind=c.real?rnd()<k.slip*Math.max(1,18/c.full)+(c.costume?.1*(1-k.see):0):rnd()<Math.min(.995,k.see+(1-k.see)*(1-SIGNS[c.sign].h*1.5))*Math.min(1,.55+c.full/40);busy=k.look*(.7+rnd()*.6);return}
  if(G.bell&&rnd()<.3){G.ring();mind=!c.real}if(mind){G.shut();return}busy=k.hands*(.7+rnd()*.6);const w=c.order.find(o=>!G.tray.some(t=>t.k===o)&&(o!=='hotdog'||!G.grill.some(Boolean)||G.grill.some(g=>g&&g.t>=1)));if(w==='cocoa')G.pour(true);else if(w)G.take(w);else if(G.ready())G.serve()}}
