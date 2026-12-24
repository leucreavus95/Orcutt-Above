/* The rules of Library Mice: the library, the snacks, hiding as a book, the cat, classmates, tricks. No pictures and no sound in here,
   so a bot can play it without a screen (tools/mice/bot.mjs). mice3d.js draws what this says and turns `events` into effects and sounds.
   Metres, for a mouse 1.6 tall, so everything else in the library is huge. The middle of the room is 0, x goes right and z goes toward the camera. */
export const W=23,D=16,ME={r:.34,speed:5,lives:3,hide:.22,creep:1.05,reach:.8,home:1.75};
export const HOLES=[{x:0,z:-D+.5,a:Math.PI/2},{x:-W+.5,z:4.9,a:0},{x:W-.5,z:-4.9,a:Math.PI}];      // the first one is home from the start; a: the way out
export const TIME=80,GOAL=n=>4+2*n,NEAR=1.5;                      // NEAR: this close to books, a book looks as if it belongs there
export const SNACKS={cracker:{n:'Cracker',pts:10,w:1,odds:5},berry:{n:'Strawberry',pts:15,w:1,odds:4},cheese:{n:'Cheese',pts:20,w:1,odds:3.5},cookie:{n:'Cookie',pts:25,w:1,odds:2.5},cupcake:{n:'Cupcake',pts:50,w:2,odds:.8}};
export const CATS={cat:{r:.95,nose:2.75,long:1.55,walk:2.35,run:5.55,see:9.5,half:.62,leap:5.4,crouch:.55,rest:1.15,turn:4.6},kit:{r:.58,nose:1.85,long:.95,walk:3,run:5.35,see:6.4,half:.72,leap:4,crouch:.45,rest:.9,turn:6.5}};
export const KINDS={zoom:'The cat has the zoomies: he runs faster',dark:'Lights out: nobody can see far',party:'Party leftovers: cupcakes everywhere'};
export const PALS=[{n:'Maya',speed:4.3,wary:.85},{n:'Leo',speed:4.6,wary:.5},{n:'Zoe',speed:4,wary:1}];

// every trick is something new to see or do. d: what it does, m: what one more level adds
export const TRICKS={
  arms:{n:'Strong arms',d:'Carry 2 more snacks at a time.',max:2},
  yarn:{n:'More yarn',d:'One more ball of yarn every night. The cat can’t resist it.',max:3},
  hole:{n:'New mouse hole',d:'Another way home, in the wall on the left.',m:'One more hole, in the wall on the right.',max:2},
  socks:{n:'Soft socks',d:'Nobody hears you run.',max:1},
  paper:{n:'Paper mouse',d:'Once a night, the cat grabs a paper mouse instead of you.',m:'One more paper mouse every night.',max:2},
  pepper:{n:'Pepper',d:'When the cat sniffs at your book, he sneezes and runs away.',max:1},
  bell:{n:'Cat bell',d:'A bell on his collar. An arrow always shows you where he is.',max:1},
  shoes:{n:'Quick feet',d:'Run faster.',max:2},
  walkie:{n:'Walkie-talkies',d:'Classmates hear the cat coming and hide in time.',max:1},
  cheese:{n:'Moon cheese',d:'One more life, and all your lives back.',max:2}};

const TAU=Math.PI*2,clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),hyp=Math.hypot,wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));

/* ---------- the furniture. Every piece fits into 5.8 x 5.6 metres around its middle, so there is always a way around it ----------
   x, z: the middle, w, d: half of how wide and deep, h: height. books: a book can hide there. low: mice run underneath, cats can't. see: a cat can look past it */
const solid=(x,z,w,d,h,o)=>({x,z,w,d,h,...o});
export const PIECES={
  shelf:()=>[solid(0,-.7,2.7,.72,2.7,{books:1}),solid(-1.75,1.75,.95,.72,1.5,{books:1})],
  stacks:()=>[solid(-1.75,-1.4,1,.78,1.9,{books:1}),solid(1.5,-.95,1.05,.8,1.35,{books:1}),solid(-.35,1.6,1.05,.78,1.65,{books:1})],
  // books that stand like dominoes: the gaps are just wide enough for a mouse
  gaps:()=>[-2.5,-1.25,0,1.25,2.5].map(x=>solid(x,0,.2,1.25,1.85,{books:1})),
  table:()=>[...[-1,1].flatMap(a=>[-1,1].map(b=>solid(a*2.35,b*1.35,.17,.17,2,{see:1,leg:1}))),solid(0,0,2.6,1.6,2.2,{low:1})],
  // open books that stand like tents: in at the front, out at the back
  tents:()=>[...[[-1.35,-.9],[1.55,.95]].flatMap(([x,z])=>[solid(x,z,1.15,.95,1.6,{low:1,books:1}),...[-1,1].map(k=>solid(x+k*1.02,z,.13,.95,.8,{see:1,leg:1}))]),solid(1.7,-1.75,.9,.6,.55,{see:1,books:1})],
  cart:()=>[solid(0,-.2,2.15,.95,2.5,{books:1})],
  chair:()=>[solid(-.9,-.6,1.5,1.35,2.4,{}),solid(1.95,.95,.8,.68,1.45,{books:1})],
  globe:()=>[solid(-1.1,-.7,.85,.85,2.6,{round:1,see:1}),solid(1.35,.8,1.25,1.25,1.05,{round:1,see:1}),solid(1.5,-1.75,.95,.7,.95,{books:1,see:1})],
  basket:()=>[solid(-.6,-.3,1.7,1.3,.8,{see:1,basket:1})]};
export const SLOTS=[];for(const z of[-8.9,.3,9.5])for(const x of[-17.6,-8.8,0,8.8,17.6])SLOTS.push([x,z]);
// how far a point is from a piece, and the way out of it
const outOf=(s,x,z)=>{if(s.round){const dx=x-s.x,dz=z-s.z,d=hyp(dx,dz)||.01;return[d-s.w,dx/d,dz/d]}const dx=x-s.x,dz=z-s.z,ax=Math.abs(dx)-s.w,az=Math.abs(dz)-s.d,sx=Math.sign(dx)||1,sz=Math.sign(dz)||1;if(ax>0&&az>0){const d=hyp(ax,az);return[d,ax/d*sx,az/d*sz]}return ax>az?[ax,sx,0]:[az,0,sz]};
// does the line from a to b go through it?
const cuts=(s,ax,az,bx,bz)=>{let t0=0,t1=1;for(const[p,q,m,h]of[[ax,bx,s.x,s.w],[az,bz,s.z,s.d]]){const d=q-p,a=m-h-p,b=m+h-p;if(Math.abs(d)<1e-6){if(a>0||b<0)return false;continue}const u=Math.min(a/d,b/d),v=Math.max(a/d,b/d);t0=Math.max(t0,u);t1=Math.min(t1,v)}return t0<t1};

/* ---------- finding a way: a floor of half-metre tiles ---------- */
const C=.5,NX=W*2/C,NZ=D*2/C,tile=(x,z)=>clamp(Math.floor((z+D)/C),0,NZ-1)*NX+clamp(Math.floor((x+W)/C),0,NX-1),mid=i=>[(i%NX+.5)*C-W,(Math.floor(i/NX)+.5)*C-D],STEP=[1,-1,NX,-NX,NX+1,NX-1,-NX+1,-NX-1];
function floorFor(blocks,r){const f=new Uint8Array(NX*NZ);for(let i=0;i<f.length;i++){const[x,z]=mid(i);f[i]=Math.abs(x)<W-r&&Math.abs(z)<D-r&&blocks.every(s=>outOf(s,x,z)[0]>r)?1:0}return f}
function nearest(f,x,z){let i=tile(x,z);if(f[i])return i;let best=-1,bd=99;const cx=i%NX,cz=Math.floor(i/NX);for(let a=-7;a<8;a++)for(let b=-7;b<8;b++){const X=cx+a,Z=cz+b;if(X<0||Z<0||X>=NX||Z>=NZ||!f[Z*NX+X])continue;const[mx,mz]=mid(Z*NX+X),d=hyp(mx-x,mz-z);if(d<bd){bd=d;best=Z*NX+X}}return best}
const clear=(f,ax,az,bx,bz)=>{const n=Math.ceil(hyp(bx-ax,bz-az)/.2);for(let i=1;i<=n;i++)if(!f[tile(ax+(bx-ax)*i/n,az+(bz-az)*i/n)])return false;return true};
const far=new Int16Array(NX*NZ),line=new Int32Array(NX*NZ);
function route(f,ax,az,bx,bz){const a=nearest(f,ax,az),b=nearest(f,bx,bz);if(a<0||b<0)return[];far.fill(-1);far[b]=0;line[0]=b;let n=1;
  for(let k=0;k<n&&far[a]<0;k++){const i=line[k],x=i%NX;for(let j=0;j<8;j++){const q=i+STEP[j];if(q<0||q>=f.length||far[q]>=0||!f[q])continue;const dx=q%NX-x;if(Math.abs(dx)>1)continue;if(j>3&&(!f[i+dx]||!f[q-dx]))continue;far[q]=far[i]+1;line[n++]=q}}
  if(far[a]<0)return[];const all=[mid(a)];let i=a;while(i!==b){let m=i;for(const s of STEP){const q=i+s;if(q>=0&&q<f.length&&far[q]>=0&&far[q]<far[m]&&Math.abs(q%NX-i%NX)<2&&(Math.abs(s)===1||Math.abs(s)===NX||f[i+(q%NX-i%NX)]&&f[q-(q%NX-i%NX)]))m=q}if(m===i)break;i=m;all.push(mid(i))}
  // straight lines where nothing is in the way
  const out=[];let p=[ax,az],k=0;while(k<all.length){let far_=k;for(let j=Math.min(all.length-1,k+30);j>k;j--)if(clear(f,p[0],p[1],...all[j])){far_=j;break}out.push(all[far_]);p=all[far_];k=far_+1}return out}

export function newGame(rnd=Math.random){
  const G={t:0,night:0,phase:'ready',time:0,long:TIME,goal:0,got:0,score:0,lives:ME.lives,most:ME.lives,up:{},kind:null,open:1,
    me:{i:0,x:0,z:-13.4,vx:0,vz:0,face:Math.PI/2,book:false,hid:0,load:[],safe:0,known:false,creeping:false,yarn:1,paper:0,free:0},
    pals:[],cats:[],vac:null,snacks:[],yarns:[],offer:null,pieces:[],solids:[],events:[],id:0,stats:{nights:0,snacks:0,saved:0,fooled:0,escaped:0,caught:0}};
  const me=G.me,say=(k,o)=>G.events.push({k,...o}),lv=k=>G.up[k]||0,rr=(a,b)=>a+(b-a)*rnd(),pick=l=>l[Math.floor(rnd()*l.length)];
  G.lv=lv;G.cap=()=>3+2*lv('arms');G.points=()=>Math.round(G.score);G.homes=()=>HOLES.slice(0,1+lv('hole'));const mice=[me,...G.pals];

  /* ---------- the library is set up anew for every game ---------- */
  {const kinds=['shelf','shelf','shelf','stacks','stacks','stacks','gaps','gaps','table','table','tents','cart','chair','globe'];for(let i=kinds.length;i--;){const j=Math.floor(rnd()*(i+1));[kinds[i],kinds[j]]=[kinds[j],kinds[i]]}
    const den=10+pick([0,1,3,4]);SLOTS.forEach(([x,z],i)=>{const k=i===den?'basket':kinds.pop(),m=rnd()<.5?-1:1,p={k,x,z,m,id:i};G.pieces.push(p);for(const s of PIECES[k]())G.solids.push({...s,x:x+s.x*m,z:z+s.z,k})})
    G.den={x:SLOTS[den][0]+G.pieces[den].m*-.6,z:SLOTS[den][1]-.3,m:G.pieces[den].m}}
  const small=G.solids.filter(s=>!s.low),big=G.solids.filter(s=>!s.leg),F={mouse:floorFor(small,ME.r+.06),cat:floorFor(big,CATS.cat.r+.05),kit:floorFor(big,CATS.kit.r+.05),vac:floorFor(big,.85)},shelter=G.solids.filter(s=>s.books),tall=G.solids.filter(s=>!s.see&&!s.low);
  PALS.forEach((p,i)=>{const q={i:i+1,n:p.n,P:p,x:0,z:0,vx:0,vz:0,face:Math.PI/2,book:false,hid:0,load:[],safe:0,known:false,state:'out',calm:0,job:null,free:0,wait:0};G.pals.push(q);mice.push(q)});
  const inside=(s,x,z)=>outOf(s,x,z)[0]<0;
  G.cosy=o=>shelter.some(s=>outOf(s,o.x,o.z)[0]<NEAR&&!(s.low&&inside(s,o.x,o.z)));             // among books
  G.under=o=>G.solids.some(s=>s.low&&inside(s,o.x,o.z));
  G.homeOf=o=>G.homes().find(h=>hyp(h.x-o.x,h.z-o.z)<ME.home);
  function push(o,r,list,walls=true){for(let n=0;n<2;n++)for(const s of list){const[d,x,z]=outOf(s,o.x,o.z);if(d<r){o.x+=x*(r-d);o.z+=z*(r-d)}}if(walls){o.x=clamp(o.x,-W+r,W-r);o.z=clamp(o.z,-D+r,D-r)}}
  const sees=(ax,az,b)=>!tall.some(s=>cuts(s,ax,az,b.x,b.z));

  /* ---------- nights ---------- */
  function spot(min=7){for(let i=0;i<200;i++){const x=rr(-W+1,W-1),z=rr(-D+1.4,D-1);if(!F.mouse[tile(x,z)]||G.homes().some(h=>hyp(h.x-x,h.z-z)<min)||G.vac&&hyp(G.vac.x-x,G.vac.z-z)<2.4||G.snacks.some(s=>hyp(s.x-x,s.z-z)<2.6))continue;return{x,z}}return{x:rr(-8,8),z:14.8}}
  function snack(k,at){if(!k){const l=Object.entries(SNACKS).map(([k,s])=>[k,s.odds*(k==='cupcake'?G.kind==='party'?14:G.night>1?1:0:1)]);let q=rnd()*l.reduce((a,b)=>a+b[1],0);for(const[n,w]of l){q-=w;if(q<=0){k=n;break}}}
    // cupcakes lie where the cat sleeps, or far from home
    let p=at;if(!p&&k==='cupcake'&&G.kind!=='party')for(let i=0;i<40&&!p;i++){const x=G.den.x+rr(-4,4),z=G.den.z+rr(-4,4);if(Math.abs(x)<W-1&&Math.abs(z)<D-1&&F.mouse[tile(x,z)]&&hyp(x-G.den.x,z-G.den.z)>2.4)p={x,z}}p||=spot();const s={id:++G.id,k,...p,age:0,turn:rnd()*TAU};G.snacks.push(s);return s}
  function newCat(k,x,z){const K=CATS[k];return{id:++G.id,k,K,x,z,face:-Math.PI/2,v:0,state:'walk',t:0,aw:[0,0,0,0],eye:0,way:[],wayT:0,goal:null,target:null,last:null,lost:0,cool:0,bored:0,see:K.see,nap:0,lift:0}}
  function night(first){G.night++;const n=G.night;G.phase='night';G.time=G.long=TIME;G.got=0;G.goal=GOAL(n);G.offer=null;G.snacks=[];G.yarns=[];G.open=1;G.kind=n>2?['zoom','dark','party'][(n+G.id)%3]:null;G.warned=false;
    Object.assign(me,{x:0,z:-13.7,vx:0,vz:0,book:false,hid:0,load:[],safe:1,known:false,yarn:1+lv('yarn'),paper:lv('paper')});me.face=Math.PI/2;
    G.pals.forEach((p,i)=>Object.assign(p,{x:(i-1)*1.25,z:-13.1+(i===1?1:0),vx:0,vz:0,face:Math.PI/2,book:false,hid:0,load:[],safe:1,known:false,state:'out',calm:0,job:null,free:0,wait:.6+i*.9}));
    const out={x:G.den.x+(G.den.x>0?-1:1)*4.2,z:G.den.z};G.cats=[newCat('cat',out.x,out.z)];if(n>3)G.cats.push(newCat('kit',-G.den.x*.6,3.8));for(const c of G.cats){const t=nearest(F[c.k],c.x,c.z);[c.x,c.z]=mid(t);c.see=c.K.see*(G.kind==='dark'?.68:1)+Math.min(2,.2*n)}
    G.vac=n>1?{x:0,z:5,a:0,v:0,wait:3,turn:0}:null;if(G.vac)[G.vac.x,G.vac.z]=mid(nearest(F.vac,rr(-12,12),4.9));
    for(let i=0;i<G.goal+4;i++)snack();if(first){const c=G.snacks[0];c.k='cheese';Object.assign(c,{x:rr(-2.5,2.5),z:-12.4});const t=nearest(F.mouse,c.x,c.z);[c.x,c.z]=mid(t)}
    say('night',{n,first,kind:G.kind,fresh:n===2?'vac':n===4?'kit':null})}
  function dawn(){G.stats.nights++;G.score+=100;const pool=Object.keys(TRICKS).filter(k=>lv(k)<TRICKS[k].max);G.offer=[];while(G.offer.length<3&&pool.length)G.offer.push(pool.splice(Math.floor(rnd()*pool.length),1)[0]);me.book=false;me.vx=me.vz=0;for(const p of G.pals)p.vx=p.vz=0;G.phase='pick';say('dawn',{n:G.night})}
  G.start=()=>{if(G.phase==='ready')night(true)};
  G.choose=k=>{if(G.phase!=='pick'||!G.offer.includes(k))return false;G.up[k]=lv(k)+1;if(k==='cheese'){G.most++;G.lives=G.most}say('trick',{p:k});night();return true};
  function end(why){G.phase='over';G.why=why;me.vx=me.vz=0;say('over',{why})}

  /* ---------- caught ---------- */
  function spill(o,near=1){for(const k of o.load){const a=rnd()*TAU,p={x:o.x+Math.cos(a)*near,z:o.z+Math.sin(a)*near};push(p,.3,small);snack(k,p)}o.load=[]}
  function caught(o,c){if(o.safe>0||G.phase!=='night')return;c.state='land';c.t=0;c.target=null;c.cool=1.5;c.aw=[0,0,0,0];
    if(o===me&&me.paper>0){me.paper--;me.safe=2;me.book=false;say('paper',{x:o.x,z:o.z});c.state='play';c.t=2;c.toy={x:o.x,z:o.z,paper:1};return}
    say('caught',{o,x:o.x,z:o.z,c});o.known=false;o.book=false;
    if(o===me){spill(me);G.lives--;G.stats.caught++;if(G.lives<=0)return end('cat');Object.assign(me,{x:0,z:-13.7,vx:0,vz:0,face:Math.PI/2,safe:2.6,hid:0});say('back',{});if(hyp(c.x,c.z+14)<9)go(c,{x:G.den.x,z:G.den.z})}
    else{spill(o);const a=o.i*1.25-.9;o.state='jar';o.free=0;const p={x:G.den.x+(G.den.x>0?-1:1)*(2.8+(o.i%2)*.7),z:G.den.z+(o.i-2)*2.05};push(p,.7,big);Object.assign(o,{x:p.x,z:p.z,vx:0,vz:0,face:a,job:null});say('jar',{o})}}

  /* ---------- the cats ---------- */
  function go(c,p){c.state='walk';c.t=0;c.goal=p;c.wayT=0;c.target=null}
  const roam=c=>{// often somewhere near a mouse that is out, so there is never a quiet corner for long
    let p=null;for(let i=0;i<30&&!p;i++){const o=rnd()<.62?me:pick(G.pals),k=rnd()<.7,x=k?o.x+rr(-9,9):rr(-W,W),z=k?o.z+rr(-8,8):rr(-D,D);if(Math.abs(x)<W-1&&Math.abs(z)<D-1&&F[c.k][tile(x,z)]&&hyp(x-c.x,z-c.z)>5&&G.homes().every(h=>hyp(h.x-x,h.z-z)>3.4))p={x,z}}go(c,p||{x:0,z:4.9})};
  const canSee=(c,o)=>{if(o.state==='jar'||o.safe>0||G.homeOf(o))return 0;const dx=o.x-c.x,dz=o.z-c.z,d=hyp(dx,dz),off=Math.abs(wrap(Math.atan2(dz,dx)-c.face));if(o.book&&!o.creeping&&!o.known)return 0;
    if(G.under(o)&&d>3.4)return 0;if(!(d<c.see&&off<c.K.half)&&!(d<2.3&&off<1.9&&!o.book))return 0;return sees(c.x,c.z,o)?Math.max(.15,1-d/c.see):0};
  function moveCat(c,dt){const K=c.K,n=G.night,zoom=G.kind==='zoom'?1.17:1;c.t+=dt;c.cool-=dt;c.eye=0;if(c.state!=='leap')c.lift=Math.max(0,(c.lift||0)-dt*6);const st=c.state,busy=st==='crouch'||st==='leap'||st==='land'||st==='play'||st==='sneeze';
    /* looking */
    if(!busy&&!(c.nap>0))for(const o of mice){const s=canSee(c,o),i=o.i;if(s){c.aw[i]=Math.min(1,c.aw[i]+dt*(1+2.6*s+.09*n)*(o.book?.7:1)*(1+.12*o.load.length)*(i?.8:1));if(c.aw[i]>=1&&st!=='hunt'||c.aw[i]>=1&&c.target!==o&&c.lost>.4){c.state='hunt';c.t=0;c.target=o;c.lost=0;c.bored=0;c.last={x:o.x,z:o.z};c.wayT=0;say('spot',{c,o})}else if(st==='walk'&&c.aw[i]>.2&&c.cool<=0){c.state='look';c.t=0;c.mind={x:o.x,z:o.z};say('huh',{c,o})}}else c.aw[i]=Math.max(0,c.aw[i]-dt*.4)}
    c.eye=Math.max(...c.aw);
    let tx=null,tz=null,v=0,turn=null;const T=c.target;
    if(c.state==='walk'){if(!c.goal)roam(c);if(hyp(c.goal.x-c.x,c.goal.z-c.z)<1.2||c.t>14){c.goal=null;c.state='look';c.t=0;c.mind=null}else{tx=c.goal.x;tz=c.goal.z;v=K.walk*(1+.03*n)*zoom*(c.fast?1.9:1)}}
    else if(c.state==='look'){if(c.mind)turn=Math.atan2(c.mind.z-c.z,c.mind.x-c.x);else turn=(c.f0??=c.face)+Math.sin(c.t*2.6)*1.15;if(c.t>(c.mind?1.1:1.9)){c.f0=undefined;c.fast=0;
        // he wants to know what is there
        if(c.mind&&c.eye>.3)go(c,{...c.mind});else{const b=mice.filter(o=>o.book&&hyp(o.x-c.x,o.z-c.z)<6.5&&sees(c.x,c.z,o)).sort((p,q)=>hyp(p.x-c.x,p.z-c.z)-hyp(q.x-c.x,q.z-c.z))[0];if(b&&c.cool<=0&&rnd()<(G.cosy(b)?.42+.03*n:.95)){c.state='sniff';c.t=0;c.target=b;c.sn=0;c.wayT=0}else roam(c)}c.mind=null}}
    else if(c.state==='hunt'){const s=canSee(c,T);if(T.state==='jar'||T.safe>0){roam(c);return}if(s){c.last={x:T.x,z:T.z};c.lost=0;if(T.book)T.known=true}else c.lost+=dt;const d=hyp(T.x-c.x,T.z-c.z),dl=hyp(c.last.x-c.x,c.last.z-c.z);
      if(G.homeOf(T)||c.lost>2.4||c.lost>.25&&dl<1.3||c.bored>2.6){T.known=false;c.aw[T.i]=0;c.state='look';c.t=0;c.mind=null;c.cool=c.bored>2.6?3:0;c.target=null;say('lost',{c,o:T});if(T===me){G.score+=10;G.stats.escaped++}return}
      tx=c.last.x;tz=c.last.z;v=K.run*(1+.022*Math.min(12,n))*zoom;
      const cover=G.under(T)||!F[c.k][nearest(F[c.k],T.x,T.z)]||hyp(...mid(nearest(F[c.k],T.x,T.z)).map((q,i)=>q-(i?T.z:T.x)))>1.1;if(d<3.2&&cover){c.bored+=dt;turn=Math.atan2(T.z-c.z,T.x-c.x);if(d<2.2)v=0}
      else if(s&&d<K.leap*.9&&d>1&&c.cool<=0&&Math.abs(wrap(Math.atan2(T.z-c.z,T.x-c.x)-c.face))<.5&&clear(F[c.k],c.x,c.z,T.x-(T.x-c.x)/d*.8,T.z-(T.z-c.z)/d*.8)){c.state='crouch';c.t=0;say('crouch',{c})}}
    else if(c.state==='sniff'){const d=hyp(T.x-c.x,T.z-c.z),near=c.K.nose;if(!T.book||T.state==='jar'){c.aw[T.i]=Math.max(c.aw[T.i],.7);c.state='look';c.t=0;c.mind={x:T.x,z:T.z};c.target=null}
      else if(d>near+.25&&c.sn<=0){tx=T.x;tz=T.z;v=K.walk*.95;if(c.t>6)roam(c)}
      else{if(c.sn<=0)say('sniff',{c,o:T});c.sn+=dt;turn=Math.atan2(T.z-c.z,T.x-c.x);const cosy=G.cosy(T);
        if(T===me&&lv('pepper')&&c.sn>.8){c.state='sneeze';c.t=0;say('sneeze',{c});return}
        if(T.creeping&&T===me){c.aw[0]=1;T.known=true}
        if(!cosy&&c.sn>1.15){T.known=true;c.state='hunt';c.t=0;c.last={x:T.x,z:T.z};c.lost=0;c.cool=.2;say('spot',{c,o:T});return}
        if(c.sn>2.3){if(T===me){G.score+=20;G.stats.fooled++}say('fooled',{c,o:T});c.cool=6;roam(c)}}}
    else if(c.state==='crouch'){turn=Math.atan2(T.z+T.vz*.2-c.z,T.x+T.vx*.2-c.x);if(c.t>K.crouch-.12)turn=null;if(c.t>=K.crouch){const d=hyp(T.x+T.vx*.18-c.x,T.z+T.vz*.18-c.z),l=clamp(d-K.r*.75,.6,K.leap);c.state='leap';c.t=0;c.from=[c.x,c.z];let q=l;const bad=q=>{const x=c.x+Math.cos(c.face)*q,z=c.z+Math.sin(c.face)*q;return!F[c.k][tile(x,z)]||taken(c,x,z)};for(let i=.5;i<q;i+=.25)if(taken(c,c.x+Math.cos(c.face)*i,c.z+Math.sin(c.face)*i)){q=i;break}while(q>.4&&bad(q))q-=.25;c.to=[c.x+Math.cos(c.face)*q,c.z+Math.sin(c.face)*q];c.air=.2+q*.055;say('leap',{c})}}
    else if(c.state==='leap'){const q=clamp(c.t/c.air);c.x=c.from[0]+(c.to[0]-c.from[0])*q;c.z=c.from[1]+(c.to[1]-c.from[1])*q;c.lift=Math.sin(Math.PI*q);c.v=hyp(c.to[0]-c.from[0],c.to[1]-c.from[1])/c.air;if(q>.55)grab(c,.32);if(c.state==='leap'&&q>=1){c.state='land';c.t=0;c.lift=0;say('land',{c})}return}
    else if(c.state==='land'){if(c.t<.1)grab(c,.25);if(c.t>K.rest){c.cool=.5;if(c.target&&canSee(c,c.target)){c.state='hunt';c.t=0;c.last={x:c.target.x,z:c.target.z};c.lost=0}else{c.state='look';c.t=0;c.mind=null;if(c.target)c.target.known=false;c.target=null}}}
    else if(c.state==='play'){const y=c.toy,d=hyp(y.x-c.x,y.z-c.z);if(d>c.K.nose-.55){tx=y.x;tz=y.z;v=K.run*.85;c.t-=dt}else turn=Math.atan2(y.z-c.z,y.x-c.x);c.near=d<c.K.nose-.2;if(c.t>(y.paper?4:5.2)||y.gone){y.gone=true;c.near=false;c.cool=1;c.state='look';c.t=0;c.mind=null}}
    else if(c.state==='sneeze'){if(c.t>.9){const s=c.x>0?-1:1,p=mid(nearest(F[c.k],s*rr(9,W-2),rr(-4,4)));go(c,{x:p[0],z:p[1]});c.fast=1;c.cool=5}}
    /* walking: he turns, and goes where he looks */
    let want=turn;if(tx!==null&&v>0){c.wayT-=dt;if(c.wayT<=0||!c.way.length){c.wayT=.3;c.way=clear(F[c.k],c.x,c.z,tx,tz)?[[tx,tz]]:route(F[c.k],c.x,c.z,tx,tz)}while(c.way.length>1&&hyp(c.way[0][0]-c.x,c.way[0][1]-c.z)<.6)c.way.shift();const p=c.way[0];if(p){want=Math.atan2(p[1]-c.z,p[0]-c.x);if(hyp(p[0]-c.x,p[1]-c.z)<.25)v=0}else v=0}
    if(want!==null){const q=wrap(want-c.face);const most=K.turn*dt*(st==='hunt'?1.5:c.v<1?.7:1);c.spin=(c.spin||0)+(clamp(q*9,-most/dt,most/dt)-(c.spin||0))*(1-Math.exp(-dt*12));c.face=wrap(c.face+c.spin*dt);v*=clamp(1.25-Math.abs(q)*1.1,.0,1)}
    c.v+=(v-c.v)*(1-Math.exp(-dt*(v>c.v?5:10)));if(c.state!=='leap'){c.x+=Math.cos(c.face)*c.v*dt;c.z+=Math.sin(c.face)*c.v*dt}
    push(c,K.r,big);
    // his back half swings around with him and stays out of the furniture too
    for(const s of big){const bx=c.x-Math.cos(c.face)*K.long,bz=c.z-Math.sin(c.face)*K.long,[d,x,z]=outOf(s,bx,bz);if(d<K.r*.62){const p=K.r*.62-d,k=-Math.sin(c.face)*-x+Math.cos(c.face)*-z;c.x+=x*p*.25;c.z+=z*p*.25;c.face=wrap(c.face+clamp(k*p/K.long,-3*dt,3*dt))}}
    // a book on the floor is something to walk around
    for(const o of mice)if(o.book&&!o.known&&o.state!=='jar'){const dx=c.x-o.x,dz=c.z-o.z,d=hyp(dx,dz)||.01,at=Math.abs(wrap(Math.atan2(-dz,-dx)-c.face)),q=(at<.75?K.nose-.12:K.r+.62)-d;if(q>0&&c.state!=='leap'){c.x+=dx/d*q;c.z+=dz/d*q}}
    if(c.state==='hunt'||c.state==='walk')grab(c,.05)}
  function grab(c,extra){for(const o of mice){if(o.state==='jar'||o.safe>0||o.book&&!o.known||G.homeOf(o)||G.under(o))continue;const fx=c.x+Math.cos(c.face)*c.K.r*.8,fz=c.z+Math.sin(c.face)*c.K.r*.8;if(Math.min(hyp(o.x-fx,o.z-fz),hyp(o.x-c.x,o.z-c.z))<c.K.r*.8+ME.r+extra){caught(o,c);return}}}

  // where a cat's back is closest to a spot: chest at 0, hips behind it. Gives the way from him to the spot and how far that is
  const spine=(c,x,z,front=.35)=>{const fx=Math.cos(c.face),fz=Math.sin(c.face),k=clamp((x-c.x)*fx+(z-c.z)*fz,-c.K.long*1.1,c.K.r*front),dx=x-c.x-fx*k,dz=z-c.z-fz*k,d=hyp(dx,dz)||.01;return[dx/d,dz/d,d]};
  const gapOf=(a,b)=>{let g=[1,0,99];for(const k of[1,.5,0,-.6,-1.2,-1.7]){const q=spine(a,b.x+Math.cos(b.face)*b.K.r*k,b.z+Math.sin(b.face)*b.K.r*k,1);if(q[2]<g[2])g=q}return g};
  // the cats keep out of each other and out of the vacuum. One in the air can't, so the other one makes room, and he never jumps at a spot that is taken
  // (a push that would throw him to the other side of a shelf doesn't count)
  const shove=(c,dx,dz)=>{const x=c.x,z=c.z;c.x+=dx;c.z+=dz;push(c,c.K.r,big);if(hyp(c.x-x,c.z-z)<=hyp(dx,dz)*1.5+.01)return true;c.x=x;c.z=z;return false};
  function apart(dt){const v=G.vac,[a,b]=G.cats;
    if(v)for(const c of G.cats){if(c.state==='leap')continue;const[x,z,d]=spine(c,v.x,v.z),q=Math.min(c.K.r*.6+.95-d,dt*7);if(q>0)shove(c,-(x-z*.5)*q,-(z+x*.5)*q)||shove(c,-(x+z*.5)*q,-(z-x*.5)*q)}
    if(b){const[x,z,d]=gapOf(a,b),q=Math.min((a.K.r+b.K.r)*.75-d,dt*8);if(q>0){const w=b.state==='leap'?0:a.state==='leap'?1:.7,ok=w&&(shove(b,(x-z*.4)*q*w,(z+x*.4)*q*w)||shove(b,(x+z*.4)*q*w,(z-x*.4)*q*w));if(a.state!=='leap'){const k=ok?1-w:1;shove(a,-x*q*k,-z*q*k)}}}}
  const taken=(c,x,z)=>G.vac&&hyp(G.vac.x-x,G.vac.z-z)<c.K.r*.6+1.05||G.cats.some(o=>o!==c&&spine(o,x,z,1)[2]<(o.K.r+c.K.r)*.8);

  /* ---------- the robot vacuum: it never sees anybody, but it bumps, eats snacks and makes noise ---------- */
  function moveVac(dt){const v=G.vac;if(!v)return;for(const s of G.snacks)if(s.age>.3&&!s.gone&&hyp(s.x-v.x,s.z-v.z)<1.25){s.gone=true;say('gulp',{x:s.x,z:s.z,s})}
    if((v.wait-=dt)>0){v.v=0;v.a+=wrap(v.to??v.a)-0&&wrap((v.to??v.a)-v.a)*(1-Math.exp(-dt*5));return}v.v=2.5+.1*G.night;const x=v.x+Math.cos(v.a)*v.v*dt,z=v.z+Math.sin(v.a)*v.v*dt,cat=G.cats.find(c=>{const[dx,dz,d]=spine(c,x,z);return d<c.K.r*.6+1&&dx*Math.cos(v.a)+dz*Math.sin(v.a)<0});
    if(!F.vac[tile(x,z)]||cat){v.wait=.55;let a=v.a+Math.PI*rr(.35,1.65);for(let i=0;i<14&&!clear(F.vac,v.x,v.z,v.x+Math.cos(a)*2.2,v.z+Math.sin(a)*2.2);i++)a=rnd()*TAU;v.to=a;say('bonk',{x:v.x,z:v.z});return}v.x=x;v.z=z;
    for(const o of mice)if(o.state!=='jar'&&o.safe<=0&&hyp(o.x-x,o.z-z)<.8+ME.r){const dx=o.x-x,dz=o.z-z,d=hyp(dx,dz)||1;o.vx=dx/d*8;o.vz=dz/d*8;o.x+=dx/d*.15;o.z+=dz/d*.15;o.book=false;o.dizzy=.5;if(o===me)me.lock=true;spill(o,.9);o.safe=.9;say('bump',{o,x:o.x,z:o.z});noise(o.x,o.z,9)}}
  // nobody walks through a cat (a line from his chest to his tail), through a glass or through each other
  function solid(o){if(o.state==='jar')return;const v=G.vac;if(v&&(v.v===0||o.safe>0)){const dx=o.x-v.x,dz=o.z-v.z,d=hyp(dx,dz)||.01,q=.86+ME.r-d;if(q>0){o.x+=dx/d*q;o.z+=dz/d*q}}
    for(const c of G.cats){if(c.state==='leap')continue;const fx=Math.cos(c.face),fz=Math.sin(c.face),k=clamp((o.x-c.x)*fx+(o.z-c.z)*fz,-c.K.long*1.15,c.K.r*.5),dx=o.x-c.x-fx*k,dz=o.z-c.z-fz*k,d=hyp(dx,dz)||.01,q=c.K.r*.62+ME.r-d;if(q>0){o.x+=dx/d*q;o.z+=dz/d*q}}
    for(const p of G.pals)if(p!==o&&p.state==='jar'){const dx=o.x-p.x,dz=o.z-p.z,d=hyp(dx,dz)||.01,q=1.42-d;if(q>0){o.x+=dx/d*q;o.z+=dz/d*q}}}
  function noise(x,z,r){for(const c of G.cats)if((c.state==='walk'||c.state==='look')&&c.cool<=0&&!c.mind&&hyp(c.x-x,c.z-z)<r){c.state='look';c.t=.35;c.mind={x,z};c.aw=c.aw.map(a=>Math.max(a,.31));c.cool=2;say('hear',{c})}}

  /* ---------- picking up, bringing home ---------- */
  const weight=o=>o.load.reduce((s,k)=>s+SNACKS[k].w,0);G.weight=weight;
  function hands(o,dt){const cap=o===me?G.cap():1;for(const s of G.snacks)if(!s.gone&&s.age>(s.own?0:.5)&&hyp(s.x-o.x,s.z-o.z)<ME.reach&&(weight(o)+SNACKS[s.k].w<=cap||!o.load.length)){s.gone=true;o.load.push(s.k);say('take',{o,s})}
    if(o.load.length&&G.homeOf(o)&&(o.put=(o.put||0)-dt)<=0){o.put=.16;const k=o.load.shift(),extra=G.got>=G.goal;G.got++;const p=(o===me?SNACKS[k].pts*(extra?2:1):5);G.score+=p;if(o===me)G.stats.snacks++;say('home',{o,s:k,p,extra});if(G.got===G.goal)say('goal',{})}}

  /* ---------- classmates ---------- */
  function movePal(p,dt){if(p.state==='jar'){p.vx=p.vz=0;if(hyp(p.x-me.x,p.z-me.z)<2.05&&!me.book){p.free+=dt/1.3;if(p.free>=1){p.state='out';p.free=0;p.safe=2.5;p.wait=.2;G.stats.saved++;G.score+=40;say('saved',{o:p})}}else p.free=Math.max(0,p.free-dt);return}
    p.wait-=dt;p.dizzy=Math.max(0,(p.dizzy||0)-dt);p.look=(p.look||0)-dt;const sharp=lv('walkie')?1.25:p.P.wary;
    if(p.look<=0){p.look=.25;let bad=null,bd=99;for(const c of G.cats){if(c.state==='play'||c.state==='sneeze')continue;const d=hyp(c.x-p.x,c.z-p.z),at=Math.abs(wrap(Math.atan2(p.z-c.z,p.x-c.x)-c.face)),q=c.target===p&&c.state!=='sniff'?0:d;if((c.target===p||d<(at<1?9.5:4.5)*sharp&&sees(c.x,c.z,p))&&q<bd){bd=q;bad=c}}p.bad=bad;
      if(bad){p.calm=1.2+rnd();const hunted=bad.target===p&&bad.state!=='sniff';if(!p.flee||!hunted&&!p.book||hyp(p.flee.x-p.x,p.flee.z-p.z)<.4&&hunted&&!p.book){let best=null,b=-99;for(let i=0;i<14;i++){const s=pick(shelter),a=rnd()*TAU,x=s.x+Math.cos(a)*(s.w+.75),z=s.z+Math.sin(a)*(s.d+.75);if(!F.mouse[tile(x,z)]||Math.abs(x)>W-1||Math.abs(z)>D-1)continue;const q=-hyp(x-p.x,z-p.z)*1.1+hyp(x-bad.x,z-bad.z)*.8+(sees(bad.x,bad.z,{x,z})?0:4);if(q>b){b=q;best={x,z}}}p.flee=best}}}
    p.calm-=dt;let tx=null,tz=null,v=p.P.speed;
    if(p.calm>0&&p.flee){tx=p.flee.x;tz=p.flee.z;v*=1.1;const c=p.bad,hot=c&&c.target===p&&c.lost<.2&&c.state!=='sniff';if(hyp(tx-p.x,tz-p.z)<.45||!hot&&c&&hyp(c.x-p.x,c.z-p.z)<5.5&&G.cosy(p)&&!canSee(c,p)){tx=null;if(!hot)p.book=true}else if(p.book&&hot)p.book=false}
    else{p.flee=null;p.book=false;if(p.wait>0)tx=null;else if(p.load.length){const h=G.homes().slice().sort((a,b)=>hyp(a.x-p.x,a.z-p.z)-hyp(b.x-p.x,b.z-p.z))[0];tx=h.x+Math.cos(h.a)*.9;tz=h.z+Math.sin(h.a)*.9;if(G.homeOf(p))p.wait=2.6}
      else{if(!p.job||p.job.gone){let b=null,bd=99;for(const s of G.snacks){if(s.gone||s.k==='cupcake'&&G.kind!=='party'||G.pals.some(o=>o!==p&&o.job===s))continue;const d=hyp(s.x-p.x,s.z-p.z)*(.6+rnd()*.9)+(hyp(s.x-me.x,s.z-me.z)<4?6:0);if(d<bd){bd=d;b=s}}p.job=b}if(p.job){tx=p.job.x;tz=p.job.z}}}
    let vx=0,vz=0;if(tx!==null&&!p.book){p.wayT=(p.wayT||0)-dt;if(p.wayT<=0||!p.way||hyp(p.wx-tx,p.wz-tz)>.8){p.wayT=.6;p.wx=tx;p.wz=tz;p.way=clear(F.mouse,p.x,p.z,tx,tz)?[[tx,tz]]:[...route(F.mouse,p.x,p.z,tx,tz),[tx,tz]]}while(p.way.length>1&&hyp(p.way[0][0]-p.x,p.way[0][1]-p.z)<.35)p.way.shift();const q=p.way[0];if(q){const dx=q[0]-p.x,dz=q[1]-p.z,d=hyp(dx,dz);if(d>.08){v=Math.min(v,p.way.length>1?9:d*5);vx=dx/d*v;vz=dz/d*v}}}
    drive(p,vx,vz,dt);for(const o of mice)if(o!==p&&o.state!=='jar'){const dx=p.x-o.x,dz=p.z-o.z,d=hyp(dx,dz)||.01;if(d<.85&&!p.book){const q=Math.min(.85-d,dt*(o===me?7:3.5));p.x+=dx/d*q;p.z+=dz/d*q}}solid(p);push(p,ME.r,small);if(!p.book)hands(p,dt)}
  function drive(o,vx,vz,dt){const k=1-Math.exp(-dt*(o.dizzy>0?3:12));o.vx+=(vx-o.vx)*k;o.vz+=(vz-o.vz)*k;o.x+=o.vx*dt;o.z+=o.vz*dt;if(!(o.dizzy>0)&&hyp(o.vx,o.vz)>.5)o.face=Math.atan2(o.vz,o.vx);o.safe=Math.max(0,o.safe-dt)}

  /* ---------- one step ---------- */
  // input: mx, mz where the student walks (length up to 1), hide: held down, toss: one press, aim: an angle for the yarn or null, sleep: one press at the hole once there is enough
  G.step=(dt,I)=>{
    if(G.phase!=='night'){for(const s of G.snacks)s.age+=dt;return}G.t+=dt;G.time-=dt;
    if(G.time<12&&!G.warned){G.warned=true;say('soon',{})}
    if(G.time<=0){if(G.got>=G.goal)dawn();else end('sun');return}
    if(I.sleep&&G.got>=G.goal&&G.homeOf(me)&&!me.load.length){dawn();return}
    /* the student */
    let mx=I.mx||0,mz=I.mz||0;const ml=hyp(mx,mz);if(ml>1){mx/=ml;mz/=ml}me.dizzy=Math.max(0,(me.dizzy||0)-dt);
    if(I.hide&&!me.book&&!(me.dizzy>0)&&!G.homeOf(me)){me.book=true;me.hid=0;me.known=false;for(const c of G.cats)if(canSee(c,{...me,book:false})&&(c.state==='hunt'&&c.target===me||c.aw[0]>.55))me.known=true;say('hide',{cosy:G.cosy(me),known:me.known})}
    else if(!I.hide&&me.book){me.book=false;me.known=false;say('unhide',{})}
    if(me.book)me.hid+=dt;me.creeping=me.book&&ml>.2;
    const sp=(me.book?ME.creep:ME.speed*(1+.1*lv('shoes'))*(1-.055*weight(me)))*(me.dizzy>0?.2:1);drive(me,mx*sp,mz*sp,dt);solid(me);push(me,me.book?.5:ME.r,small);if(!me.book)hands(me,dt);
    if(!me.book&&ml>.6&&!lv('socks')&&!(me.dizzy>0))noise(me.x,me.z,2.7+.55*weight(me));
    if(I.toss&&me.yarn>0&&!me.book){me.yarn--;const a=I.aim??me.face;let q=7;const y={id:++G.id,x:me.x,z:me.z,x0:me.x,z0:me.z,a,t:0};while(q>.6&&!clear(F.vac,...mid(nearest(F.vac,me.x,me.z)),me.x+Math.cos(a)*q,me.z+Math.sin(a)*q))q-=.4;y.q=q;G.yarns.push(y);say('toss',{y})}
    for(const y of G.yarns){y.t+=dt;const k=clamp(y.t/.75),e=1-(1-k)**2;if(k<1||!y.done){y.x=y.x0+Math.cos(y.a)*y.q*e;y.z=y.z0+Math.sin(y.a)*y.q*e}if(k>=1&&!y.done){y.done=true;push(y,.42,big);for(const c of G.cats)if(hyp(c.x-y.x,c.z-y.z)<11&&c.state!=='leap'&&c.state!=='sneeze'){if(c.target)c.target.known=false;c.target=null;c.state='play';c.t=0;c.wayT=0;c.toy=y;c.aw=[0,0,0,0];y.on=1;say('purr',{c})}if(!y.on)y.gone2=6}if(y.done&&!y.on&&(y.gone2-=dt)<=0)y.gone=true}G.yarns=G.yarns.filter(y=>!y.gone);
    /* everybody else */
    for(const p of G.pals)movePal(p,dt);const was=G.cats.map(c=>[c.x,c.z]);for(const c of G.cats){moveCat(c,dt);if(G.phase!=='night')return}moveVac(dt);
    apart(dt);
    // whatever pushed a cat out of the way, he slides there and never jumps
    G.cats.forEach((c,i)=>{const[x,z]=was[i],dx=c.x-x,dz=c.z-z,d=hyp(dx,dz),most=dt*(c.state==='leap'?40:8.5);if(d>most){c.x=x+dx/d*most;c.z=z+dz/d*most}});
    for(const s of G.snacks)s.age+=dt;G.snacks=G.snacks.filter(s=>!s.gone);if(G.snacks.length<Math.max(5,G.goal-G.got+3)&&(G.more=(G.more||0)-dt)<=0){G.more=2.5;const s=snack();say('new',{s})}
  };
  G.route=(ax,az,bx,bz)=>clear(F.mouse,ax,az,bx,bz)?[[bx,bz]]:[...route(F.mouse,ax,az,bx,bz),[bx,bz]];G.sees=sees;G.canSee=canSee;G.shelter=shelter;G.free=(x,z)=>!!F.mouse[tile(x,z)];G.tall=tall;G.small=small;G.big=big;G.floor=F;
  return G}
