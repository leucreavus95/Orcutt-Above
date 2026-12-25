/* ================================================================
   ORCUTT ABOVE · THE REALM · moving 3D pictures for battle effects
   Water, ice, stone, vines, dust and light that were rendered in 3D ahead of time, frame by frame (art/fx3-*.webp), so a slow
   computer only has to show pictures. Loaded just before realm-arenafx.js, whose tools draw them.
   Each picture knows its size in metres and where the floor spot is, so fx3(name, place, pixels per metre) is always right.
   How to change or add one: the shaders and tools are in the project's files, fx-3d/tools (bake.js, then pack.py).
   ================================================================ */

// name: [frame width, frame height, frames, frames in a row, and the metres it shows: left, bottom, right, top (0,0 is the floor spot)]
const FX3={blade:[192,192,8,8,-1,-1,1,1],
  burst:[304,288,18,6,-1.17,-0.3,1.17,1.92],
  clod:[96,96,4,4,-0.5,-0.5,0.5,0.5],
  "crack-cold":[384,176,12,5,-1.15,-0.5,1.15,0.55],
  "crack-snow":[384,176,12,5,-1.15,-0.5,1.15,0.55],
  crack:[384,176,12,5,-1.15,-0.5,1.15,0.55],
  crystal:[224,256,1,1,-0.7,-0.2,0.7,1.4],
  crystal2:[224,256,1,1,-0.7,-0.2,0.7,1.4],
  "current-back":[256,320,16,8,-0.76,-0.26,0.76,1.64],
  current:[256,320,16,8,-0.76,-0.26,0.76,1.64],
  drop:[64,64,4,4,-0.5,-0.5,0.5,0.5],
  flower:[224,208,14,9,-0.7,-0.4,0.7,0.9],
  ice:[224,256,1,1,-0.7,-0.2,0.7,1.4],
  ice2:[224,256,1,1,-0.7,-0.2,0.7,1.4],
  icelance:[320,128,1,1,-1.25,-0.5,1.25,0.5],
  lance:[384,128,12,5,-1.2,-0.4,1.2,0.4],
  leaves:[352,176,16,5,-1.1,-0.42,1.1,0.68],
  moon:[384,384,16,5,-1.05,-1.05,1.05,1.05],
  moth:[96,96,8,8,-1,-1,1,1],
  "log-1":[304,128,12,4,-0.76,-0.32,0.76,0.32],
  "log-2":[304,128,12,4,-0.76,-0.32,0.76,0.32],
  "log-3":[304,128,12,4,-0.76,-0.32,0.76,0.32],
  mound:[160,112,10,10,-0.72,-0.36,0.72,0.648],
  "puff-earth":[256,256,16,8,-1,-1,1,1],
  "puff-snow":[256,256,16,8,-1,-1,1,1],
  "puff-soot":[256,256,16,8,-1,-1,1,1],
  puff:[256,256,16,8,-1,-1,1,1],
  ring:[416,192,16,4,-1.3,-0.6,1.3,0.6],
  rock:[96,96,4,4,-0.5,-0.5,0.5,0.5],
  "seal-ice":[512,512,1,1,-1,-1,1,1],
  seal:[512,512,1,1,-1,-1,1,1],
  seed:[224,112,8,8,-1.4,-0.7,1.4,0.7],
  "shard-ice":[80,80,4,4,-0.5,-0.5,0.5,0.5],
  shard:[80,80,4,4,-0.5,-0.5,0.5,0.5],
  shell:[240,320,12,8,-0.66,-0.12,0.66,1.64],
  "slash-ice":[288,288,14,7,-1,-1,1,1],
  slash:[288,288,14,7,-1,-1,1,1],
  splash:[256,288,20,8,-0.88,-0.33,0.88,1.65],
  vine:[192,288,14,10,-0.6,-0.15,0.6,1.65],
  wall:[288,360,1,1,-0.7,-0.2,0.7,1.55],
  "wave-back":[320,288,16,6,-1.05,-0.35,1.05,1.54],
  wave:[320,288,16,6,-1.12,-0.36,1.02,1.566],
  // Brakk's water, filmed from his own arena page (brakk-3d/game/tools/bake.js)
  bead:[56,56,1,1,-0.5,-0.5,0.5,0.5],
  bite:[240,265,12,8,-0.95,-1,0.95,1.1],
  "breaker-back":[304,194,10,6,-1.55,-0.8,1.35,1.05],
  "breaker-crash-back":[320,198,9,6,-1.7,-1.05,1.7,1.05],
  "breaker-crash":[320,198,9,6,-1.7,-1.05,1.7,1.05],
  breaker:[304,194,10,6,-1.55,-0.8,1.35,1.05],
  bubble:[264,264,14,7,-1.1,-1.1,1.1,1.1],
  "crown-wide":[400,249,12,5,-2.05,-0.95,2.05,1.6],
  dome:[240,229,14,8,-1.1,-0.5,1.1,1.6],
  puddle:[256,123,1,1,-1.25,-0.6,1.25,0.6],
  scallop:[240,223,14,8,-1.05,-0.2,1.05,1.75],
  swell:[304,140,12,6,-1.3,-0.6,1.3,0.6],
  // Lysa's glass, filmed from her own arena page (lysa-3d/game/tools/bake.js)
  "glass-bit":[72,72,12,12,-1.3,-1.3,1.3,1.3],
  "glass-light":[180,168,1,1,-1.129,-1.051,1.129,1.051],
  "glass-pane":[360,335,2,2,-1.129,-1.051,1.129,1.051],
  "glass-prism":[164,291,20,12,-0.62,-0.32,0.62,1.88],
  "glass-spear":[272,64,6,6,-0.42,-0.16,0.94,0.16],
  // each element: its ring (wave), what stands around a fighter's feet (aura; all frames in one row, for the style sheet), its burst (blast)
  "aura-dusk":[288,168,16,16,-1.35,-0.6,1.35,0.966],
  "aura-dust":[288,168,16,16,-1.35,-0.6,1.35,0.966],
  "aura-fire":[288,168,16,16,-1.35,-0.6,1.35,0.966],
  "aura-frost":[288,168,16,16,-1.35,-0.6,1.35,0.966],
  "aura-gold":[288,168,16,16,-1.35,-0.6,1.35,0.966],
  "aura-heal":[288,168,16,16,-1.35,-0.6,1.35,0.966],
  "aura-gust":[288,168,16,16,-1.35,-0.6,1.35,0.966],
  "aura-sound":[288,168,16,16,-1.35,-0.6,1.35,0.966],
  "aura-target":[288,168,16,16,-1.35,-0.6,1.35,0.966],
  "aura-volt":[288,168,16,16,-1.35,-0.6,1.35,0.966],
  "aura-water":[288,168,16,16,-1.35,-0.6,1.35,0.966],
  "blast-fire":[288,288,18,7,-1.1,-1,1.1,1.2],
  "blast-frost":[288,288,18,7,-1.1,-1,1.1,1.2],
  "blast-toxic":[288,288,18,7,-1.1,-1,1.1,1.2],
  "drop-toxic":[64,64,4,4,-0.5,-0.5,0.5,0.5],
  fireball:[320,160,12,6,-1.35,-0.6,1.35,0.75],
  flame:[128,192,16,16,-0.5,-0.08,0.5,1.42],
  guard:[224,272,18,9,-0.9,-0.25,0.9,1.935],
  halo:[224,224,12,9,-1.15,-1.15,1.15,1.15],
  "halo-gold":[224,224,12,9,-1.15,-1.15,1.15,1.15],
  "splash-toxic":[256,288,20,8,-0.88,-0.33,0.88,1.65],
  "wave-dusk":[400,232,16,5,-1.35,-0.6,1.35,0.966],
  "wave-dust":[400,232,16,5,-1.35,-0.6,1.35,0.966],
  "wave-fire":[400,232,16,5,-1.35,-0.6,1.35,0.966],
  "wave-frost":[400,232,16,5,-1.35,-0.6,1.35,0.966],
  "wave-gold":[400,232,16,5,-1.35,-0.6,1.35,0.966],
  "wave-gust":[400,232,16,5,-1.35,-0.6,1.35,0.966],
  "wave-sound":[400,232,16,5,-1.35,-0.6,1.35,0.966],
  "wave-toxic":[400,232,16,5,-1.35,-0.6,1.35,0.966],
  "wave-volt":[400,232,16,5,-1.35,-0.6,1.35,0.966],
  // goo and ink, whirlwinds, claw marks, and what the camp captains use; cat-…: their Cataclysms (…-f: the part that stands in front of the person)
  "blast-soot":[288,288,18,7,-1.1,-1,1.1,1.2],
  "goo-cling-ink":[160,232,14,12,-0.52,-0.08,0.52,1.428],
  "goo-cling-inkg":[160,232,14,12,-0.52,-0.08,0.52,1.428],
  "goo-cling":[160,232,14,12,-0.52,-0.08,0.52,1.428],
  "goo-glob-blue":[192,120,10,10,-1.05,-0.5,0.55,0.5],
  "goo-glob-ink":[192,120,10,10,-1.05,-0.5,0.55,0.5],
  "goo-glob-inkg":[192,120,10,10,-1.05,-0.5,0.55,0.5],
  "goo-glob-red":[192,120,10,10,-1.05,-0.5,0.55,0.5],
  "goo-glob":[192,120,10,10,-1.05,-0.5,0.55,0.5],
  "goo-hood-inkg":[224,320,22,9,-0.84,-0.3,0.84,2.1],
  "goo-hood":[224,320,22,9,-0.84,-0.3,0.84,2.1],
  "goo-pool-blue":[288,144,14,7,-1.2,-0.6,1.2,0.6],
  "goo-pool-ink":[288,144,14,7,-1.2,-0.6,1.2,0.6],
  "goo-pool-inkg":[288,144,14,7,-1.2,-0.6,1.2,0.6],
  "goo-pool-red":[288,144,14,7,-1.2,-0.6,1.2,0.6],
  "goo-pool":[288,144,14,7,-1.2,-0.6,1.2,0.6],
  hand:[208,292,20,9,-0.78,-0.3,0.78,1.89],
  heatwave:[288,240,18,7,-1.44,-1.2,1.44,1.2],
  hitflash:[208,208,9,9,-1,-1,1,1],
  letter:[112,112,16,16,-0.62,-0.62,0.62,0.62],
  lightfall:[208,416,18,9,-0.78,-0.32,0.78,2.8],
  meteor:[160,288,10,10,-0.55,-0.42,0.55,1.56],
  "note-two":[104,112,12,12,-0.52,-0.56,0.52,0.56],
  note:[104,112,12,12,-0.52,-0.56,0.52,0.56],
  page:[112,112,16,16,-0.62,-0.62,0.62,0.62],
  "rip-fire":[208,208,14,9,-1,-1,1,1],
  "rip-ice":[208,208,14,9,-1,-1,1,1],
  rip:[208,208,14,9,-1,-1,1,1],
  spore:[176,176,14,11,-1,-1,1,1],
  stamp:[320,160,8,6,-1.05,-0.525,1.05,0.525],
  "whirl-fire":[240,336,24,8,-1,-0.25,1,2.55],
  "whirl-frost":[240,336,24,8,-1,-0.25,1,2.55],
  "whirl-storm":[240,336,24,8,-1,-0.25,1,2.55],
  whirl:[240,336,24,8,-1,-0.25,1,2.55],
  // Solenne's fire, filmed from her own arena page (solenne-3d/game/tools/bake.js)
  "sol-arrow":[264,72,1,1,-0.06,-0.12,0.82,0.12],
  "sol-bird":[448,328,16,4,-0.56,-0.3,0.56,0.52],
  "sol-plume":[96,96,1,1,-0.5,-0.5,0.5,0.5],
  "sol-ring":[336,160,12,6,-1.05,-0.5,1.05,0.5]};
const fx3Src=n=>'art/fx3-'+n+'.webp';
// pictures that take the color of the land they are seen in: the owl's whirlwind, and in Hollowmere the dust and torn-up soil, which are bog and not sand.
// Light and dark stay as painted; deep: how much of the color also darkens them
const FX3_LAND={l:{whirl:['#f0cf6a',.2]},s:{whirl:['#a9d8f6',0]},d:{whirl:['#b98aff',.35],'puff-earth':['#8a7bb4',.55],'wave-dust':['#8a7bb4',.45],'crack-cold':['#8a7bb4',.45],'aura-dust':['#8a7bb4',.45]}};
const fx3Dye=n=>{const L=typeof rlFoeReg==='function'&&FX3_LAND[rlFoeReg('water')];return L&&L[n]||null};
function fx3Tint(x,im,sx,sy,w,h,[col,deep]){x.globalCompositeOperation='copy';x.drawImage(im,sx,sy,w,h,0,0,w,h);x.fillStyle=col;x.globalCompositeOperation='color';x.fillRect(0,0,w,h);
  if(deep){x.globalCompositeOperation='multiply';x.globalAlpha=deep;x.fillRect(0,0,w,h);x.globalAlpha=1}x.globalCompositeOperation='destination-in';x.drawImage(im,sx,sy,w,h,0,0,w,h);x.globalCompositeOperation='source-over'}
let fx3One=null;   // one frame in the color of the land, for a picture that is not unpacked
// older names that other effects still ask for
const FX3_AS={'crag-crack':'crack','crag-dust':'puff-earth','crag-snow':'puff-snow','kai-ring':'ring','crag-crystal':'crystal','arlo-crystal':'ice','digby-clod':'clod#0'};
/* A browser unpacks a picture the first time it is drawn, and may forget it again. The big ones (up to 9 MB) took the whole fight with them for a moment, right
   when a skill struck. So a battle's pictures are unpacked before the first blow, one at a time, and kept as canvases until it is over (fx3Drop).
   The rest beyond FX3_ROOM points, and any that isn't ready yet, are drawn from the picture itself as before. */
const FX3_SHEET=new Map(),FX3_ROOM=navigator.deviceMemory<=4?2e7:3e7;   // 80 or 120 MB
let fx3Todo=[],fx3Run=0,fx3Since=0;
function fx3Unpack(names){fx3Drop();const run=fx3Run,probe=document.createElement('canvas').getContext('2d');let room=FX3_ROOM;fx3Since=performance.now();
  fx3Todo=[...new Set(names)].filter(n=>{const[w,h,N,cols]=FX3[n]||[0,0,0,1],size=w*Math.min(N,cols)*h*Math.ceil(N/cols);if(size<2e5||size>room)return false;room-=size;return true});
  const next=()=>{if(run!==fx3Run||!fx3Todo.length)return;if(VFX.items.length)return setTimeout(next,150);
    const n=fx3Todo[0],im=ART_IMG[fx3Src(n)],go=()=>{if(run===fx3Run){fx3Todo.shift();setTimeout(next,document.querySelector('.cmx')?0:30)}};
    im.decode().then(()=>{if(run!==fx3Run)return;const c=document.createElement('canvas');c.width=im.naturalWidth;c.height=im.naturalHeight;const x=c.getContext('2d'),dye=fx3Dye(n);if(dye)fx3Tint(x,im,0,0,c.width,c.height,dye);else x.drawImage(im,0,0);probe.drawImage(c,0,0,1,1,0,0,1,1);FX3_SHEET.set(n,c)}).catch(()=>{}).then(go)};next()}
function fx3Drop(){fx3Run++;fx3Todo=[];for(const c of FX3_SHEET.values())c.width=c.height=0;FX3_SHEET.clear()}
// still unpacking? The loading picture waits for it, but never long
const fx3Busy=()=>fx3Todo.length>0&&performance.now()-fx3Since<4000;
// a picture of one frame: {im, x, y, w, h}. k: 0..1 through the frames, or none for one that loops by itself. 'rock#2' is one frame on its own
function fx3Frame(n,k,fps=18){const[b,i]=n.split('#'),B=FX3[b],im=B&&(FX3_SHEET.get(b)||artImg(fx3Src(b)));if(!im)return null;const[w,h,N,cols]=B;
  const f=i!==undefined?i%N:k===undefined?Math.floor(performance.now()/1000*fps*vSp())%N:Math.max(0,Math.min(N-1,Math.floor(k*N)));const x=f%cols*w,y=Math.floor(f/cols)*h,dye=!FX3_SHEET.has(b)&&im.naturalWidth?fx3Dye(b):null;if(!dye)return{im,x,y,w,h};
  const c=fx3One||(fx3One=document.createElement('canvas'));if(c.width!==w||c.height!==h){c.width=w;c.height=h}fx3Tint(c.getContext('2d'),im,x,y,w,h,dye);return{im:c,x:0,y:0,w,h}}
// one frame cut out, for tints
const FX3_CUT={};function fx3Cut(n){if(FX3_CUT[n])return FX3_CUT[n];const F=fx3Frame(n,0);if(!F)return null;const c=document.createElement('canvas');c.width=F.w;c.height=F.h;c.getContext('2d').drawImage(F.im,F.x,F.y,F.w,F.h,0,0,F.w,F.h);return FX3_CUT[n]=c}
// draw frame k of a picture with its floor spot at p, m pixels to the metre. d: -1 mirrors it, r: turn, tall: stretched upward
function fx3Draw(c,n,k,p,m,{a=1,d=1,r=0,tall=1,fps}={}){const F=fx3Frame(n,k,fps);if(!F||a<=0||m<=0)return;const[,,,,x0,y0,x1,y1]=FX3[n.split('#')[0]];
  c.save();c.globalAlpha*=Math.min(1,a);c.translate(p.x,p.y);c.scale(d,tall);if(r)c.rotate(r);c.drawImage(F.im,F.x,F.y,F.w,F.h,x0*m,-y1*m,(x1-x0)*m,(y1-y0)*m);c.restore()}
// play one from its first frame to its last over `life` seconds, or let it loop. fin, fout: seconds to fade in and out; grow: seconds to grow;
// hold: the share of its life after which the last frame stands still; back: played backwards
function fx3(n,p,m,{life=.8,delay=0,floor=false,loop=false,fps=18,fin=0,fout=0,grow=0,hold=1,back=false,end,...o}={}){
  fxAdd(life,delay,(c,u,dt,t)=>{const k=loop?(t*fps/FX3[n][2])%1:Math.min(.9999,u/hold),g=grow?Math.max(.02,fxBack(Math.min(1,t/grow))):1;
    fx3Draw(c,n,back?.9999-k:k,p,m*g,{...o,a:(o.a===undefined?1:o.a)*Math.min(1,fin?t/fin:1,fout?(life-t)/fout:1)})},end,floor)}
// something that pushes up out of the ground at p and sinks back into it: whatever is still below the floor is cut off
function fx3Rise(n,p,m,{life=2,up=.2,down=.4,delay=0,floor=false,onUp,d=1,wide=1,foot=0}={}){let shown=false;const H=FX3[n][7];
  fxAdd(life,delay,(c,u,dt,t)=>{const k=t<up?fxBack(t/up):t<life-down?1:1-fxEase(Math.min(1,(t-(life-down))/down)),z=t<up||t>life-down?vR(-.012,.012)*m:0;if(!shown&&t>=up){shown=true;if(onUp)onUp()}
    if(k<=0)return;c.save();c.beginPath();c.rect(p.x-2*m,p.y-3*m,4*m,3*m+(k>=1&&t<life-down?.3:.05)*m+foot);c.clip();c.translate(p.x+z,p.y+(1-k)*H*m);c.scale(d*wide,1);fx3Draw(c,n,0,{x:0,y:0},m);c.restore()},null,floor)}
// the pictures each champion needs, and each kind of monster, by element
const FX3_FOR={turtle:['splash','drop','ring','wave','wave-back','lance','current','current-back'],moth:['puff','slash','blade','moon','seal','moth'],ram:['crack','puff-earth','crystal','crystal2','wall','rock','shard'],
  tree:['vine','flower','seed','leaves','puff-earth'],ice:['slash-ice','ice','ice2','icelance','shard-ice','seal-ice','shell','puff-snow'],mole:['burst','clod','mound','puff-earth'],
  beav:['log-1','log-2','log-3'],
  crab:['bite','breaker','breaker-back','breaker-crash','breaker-crash-back','bubble','crown-wide','dome','puddle','scallop','swell','bead'],
  phx:['blast-fire','sol-bird','sol-ring','sol-arrow','sol-plume'],
  glass:['glass-spear','glass-bit','glass-prism','glass-pane','glass-light'],
  'm:':['puff-earth','crack-cold','rock','rip','hitflash'],'m:fire':['crack','rip-fire'],'m:light':['lightfall'],'m:wind':['whirl'],'m:owl':['whirl'],'m:specter':['hand'],'m:papergolem':['page'],
  'm:slime:g':['goo-glob','goo-pool'],'m:slime:e':['goo-glob-red','goo-pool-red'],'m:slime:t':['goo-glob-blue','goo-pool-blue'],'m:inkling:d':['goo-glob-ink','goo-pool-ink','goo-cling-ink','goo-hood'],'m:inkling:a':['goo-glob-inkg','goo-pool-inkg','goo-cling-inkg','goo-hood-inkg'],'m:wraith':['goo-glob-ink','goo-pool-ink','goo-cling-ink'],
  'm:water':['splash','drop','ring','ice','ice2','shard-ice'],'m:dark':['puff','slash','seal','moth'],'m:wolf':['halo-gold'],'m:crab':['dome','bead','crown-wide'],'m:leviathan':['splash','drop','ring'],'m:frostfang':['puff-soot','blast-frost','wave-frost','ice','ice2','shard-ice'],
  // the pictures of each element (fxKind in realm-elemfx.js)
  'k:*':['aura-target','guard','wave-dust','puff-snow','shard-ice'],'k:fire':['wave-fire','aura-fire','blast-fire','flame','fireball'],'k:water':['ring','splash','drop','aura-water'],'k:frost':['crack-snow','rip-ice','wave-frost','aura-frost','blast-frost','ice','ice2'],
  'k:volt':['wave-volt','aura-volt'],'k:sound':['wave-sound','aura-sound','halo'],'k:gust':['wave-gust','aura-gust'],'k:gold':['wave-gold','aura-gold'],'k:dusk':['wave-dusk','aura-dusk'],'k:dust':['wave-dust','aura-dust'],
  'k:poison':['wave-toxic','blast-toxic','splash-toxic','drop-toxic']};
function fx3Fetch(ids){for(const id of ids)for(const n of FX3_FOR[id]||[]){const s=fx3Src(n);if(ART_IMG[s])continue;artImg(s);if(ART_IMG[s].decode)ART_IMG[s].decode().catch(()=>{})}}
// a battle has begun: get what its fighters need on the way before the first blow
function fx3Battle(b){const L=new Set(['k:*']);for(const u of b.B.all?b.B.all():[...b.B.side[0],...b.B.side[1]]){if(typeof fxKind==='function')L.add('k:'+fxKind(u));for(const s of u.sk||[])for(const f of s.fx||[])if(f[0]==='poison')L.add('k:poison');else if(f[0]==='burn')L.add('k:fire');else if(f[0]==='chill'||f[0]==='freeze')L.add('k:frost');if(u.kind==='hero')L.add(u.id);else{L.add('m:');L.add('m:'+u.el);L.add('m:'+u.id);if(typeof rlFoeReg==='function')L.add('m:'+u.id+':'+rlFoeReg(u.el));if(u.art)L.add('m:'+u.art)}}fx3Fetch(L);
  // the champions' own pictures first, then the elements, then the monsters
  const at=k=>k[0]==='k'?1:k[0]==='m'&&k[1]===':'?2:0;fx3Unpack([...L].sort((x,y)=>at(x)-at(y)).flatMap(k=>FX3_FOR[k]||[]))}
