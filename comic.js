/* THE LOADING SCREEN: a comic page of the game's own champions and bosses, used wherever the game waits
   (the Realm's world, labyrinths, the housing island, battles).

     const c=RlComic.open('world',{label:'The Realm'});   // the same id twice gives the same screen
     c.set(.4);                                            // how far it really is, 0 to 1. Never goes back
     c.done().then(...)                                    // fills the bar and leaves. The promise ends when it is gone

   delay: ms to wait first, so a short wait shows nothing at all. min: ms it stays once it is up, so it never just flashes.
   Everything moves by CSS transform and opacity only: while a world is being built the page's own code stands still for
   seconds at a time, and those two keep moving through it. Pages inside a frame use parent.RlComic.
   A new scene: its picture in art/comic, and a line in SCENES. */
const RlComic=(()=>{
  // at: the point of the picture (3 wide, 2 high) that must stay in sight, in %. boss: no weapon slash. c: colour of the speed lines and lettering
  // fly: what flies out of the picture (FLY below). cut: <id>-front.webp holds the hero alone, to move in front of the speed lines. sfx: the lettering, with its place in % and tilt
  const SCENES=[
    {id:'ren',fly:'ember',at:[47,30],c:'#ff8a1f',cut:true,sfx:'FWOOOSH!',tx:28,ty:80,tr:-10},
    {id:'kai',fly:'spray',at:[48,24],c:'#2fd6d0',cut:true,sfx:'SPLASH!',tx:74,ty:78,tr:-8},
    {id:'crag',fly:'rock',at:[50,26],c:'#ffa02e',cut:true,sfx:'KRAKOOM!',tx:27,ty:74,tr:-8},
    {id:'nyx',fly:'moon',at:[44,38],c:'#b79bff',cut:true,sfx:'SHHHK!',tx:72,ty:80,tr:-8},
    {id:'voltan',fly:'bolt',at:[48,22],c:'#5cc8ff',cut:true,sfx:'KZZAK!',tx:74,ty:80,tr:-8},
    {id:'arlo',fly:'snow',at:[48,20],c:'#8fe4ff',cut:true,sfx:'KRISHH!',tx:74,ty:80,tr:-8},
    {id:'solenne',fly:'plume',at:[50,38],c:'#ffd23f',cut:true,sfx:'TWANG!',tx:28,ty:80,tr:-8},
    {id:'origa',fly:'paper',at:[50,34],c:'#ff5a4a',cut:true,sfx:'WHIRRR!',tx:72,ty:78,tr:-8},
    {id:'leviathan',boss:true,fly:'spray',at:[50,30],c:'#36c9a8',cut:true,sfx:'KRA-DOOM!',tx:50,ty:66,tr:-7},
    {id:'frostfang',boss:true,fly:'snow',at:[50,22],c:'#9fdcff',cut:true,sfx:'THOOM!',tx:72,ty:64,tr:-8}];
  // each page has three panels, as corner points in % of the screen: [wide screen, tall screen]
  const PAGES=[
    [['0,0 63,0 51,100 0,100','64.4,0 100,0 100,44 58.8,55','58.3,58 100,47 100,100 52.6,100'],
     ['0,0 100,0 100,43 0,52','0,53.6 53,49 45,100 0,100','55,48.8 100,44.7 100,100 47,100']],
    [['0,0 42,0 47.5,56 0,46','0,49 47.8,59 51.7,100 0,100','43.4,0 100,0 100,100 53.2,100'],
     ['0,0 47,0 55,41 0,46','49,0 100,0 100,37 57,40.8','0,47.6 100,38.6 100,100 0,100']],
    [['0,0 100,0 100,50 0,62','0,65 56,58.2 49,100 0,100','57.6,58 100,53 100,100 50.6,100'],
     ['0,0 100,0 100,32 0,40','0,41.6 100,33.6 100,64 0,71','0,72.6 100,65.6 100,100 0,100']]];
  const BIG=[0,2,0];                       // the panel of each page that gets the best picture
  const HOLD=6200,LIMIT=45e3;
  const V=(document.currentScript&&document.currentScript.src.split('?')[1])||'',pic=n=>'art/comic/'+n+'.webp'+(V?'?'+V:'');
  const CSS=`
@font-face{font-family:Bangers;src:url(art/comic/bangers.woff2) format('woff2');font-display:block}
.cmx{position:fixed;inset:0;z-index:99990;overflow:hidden;background:#f4ecd8;color:#14101c;user-select:none;-webkit-user-select:none;animation:cmx-in .16s both}
.cmx.off{opacity:0;transform:scale(1.12);transition:opacity .32s,transform .32s cubic-bezier(.6,0,1,.6);pointer-events:none}
@keyframes cmx-in{from{opacity:0}}
.cmx-page{position:absolute;inset:0;animation:cmx-cam 9s ease-in-out infinite alternate}
@keyframes cmx-cam{from{transform:scale(1.015) rotate(-.35deg)}to{transform:scale(1.05) rotate(.45deg)}}
.cmx-p{position:absolute;inset:0;transform-origin:var(--ox) var(--oy);animation:cmx-slam .42s cubic-bezier(.2,1.25,.35,1) var(--d) both}
@keyframes cmx-slam{0%{opacity:0;transform:translate(var(--sx),var(--sy)) scale(1.7) rotate(var(--sr))}35%{opacity:1}70%{transform:scale(.985) rotate(0)}100%{opacity:1;transform:none}}
.cmx-page.out .cmx-p{animation:cmx-out .3s cubic-bezier(.6,0,.9,.4) var(--o) both}
@keyframes cmx-out{to{opacity:0;transform:translate(calc(var(--sx)*-1.2),calc(var(--sy)*-1.2)) scale(1.25) rotate(var(--sr))}}
.cmx-clip,.cmx-ink{position:absolute;inset:0;width:100%;height:100%}
.cmx-ink{overflow:visible}.cmx-ink polygon{fill:none;stroke:#14101c;stroke-width:7;stroke-linejoin:miter;vector-effect:non-scaling-stroke}
.cmx-box{position:absolute;overflow:hidden;background:radial-gradient(circle at var(--fx) var(--fy),#fff 0,var(--c) 22%,#14101c 100%)}
.cmx-box img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:var(--ax) var(--ay);opacity:0;transition:opacity .2s}
.cmx-box img.on{opacity:1}
.cmx-mv{position:absolute;inset:0;transform-origin:var(--fx) var(--fy);animation:var(--mv) 7.5s cubic-bezier(.12,.75,.3,1) var(--d) both}
.cmx-mv.near{animation-name:var(--mn)}
@keyframes cmx-push{from{transform:scale(1.02)}to{transform:scale(1.09)}}        @keyframes cmx-pushn{from{transform:scale(1)}to{transform:scale(1.2)}}
@keyframes cmx-left{from{transform:scale(1.16) translateX(4%)}to{transform:scale(1.16) translateX(-3%)}} @keyframes cmx-leftn{from{transform:scale(1.16) translateX(7%)}to{transform:scale(1.22) translateX(-6%)}}
@keyframes cmx-tilt{from{transform:scale(1.1) rotate(-2.5deg)}to{transform:scale(1.2) rotate(2deg)}} @keyframes cmx-tiltn{from{transform:scale(1.1) rotate(-3deg)}to{transform:scale(1.22) rotate(3deg)}}
@keyframes cmx-rise{from{transform:scale(1.16) translateY(5%)}to{transform:scale(1.16) translateY(-3%)}} @keyframes cmx-risen{from{transform:scale(1.16) translateY(9%)}to{transform:scale(1.24) translateY(-4%)}}
/* speed lines: three drawings of them, shown in turn like a hand-drawn film */
.cmx-ray{position:absolute;left:var(--fx);top:var(--fy);width:240vmax;height:240vmax;margin:-120vmax 0 0 -120vmax;
  background:repeating-conic-gradient(from 0deg,transparent 0 2.1deg,rgba(255,255,255,.5) 2.3deg 2.6deg,transparent 2.9deg 5.3deg,rgba(20,16,28,.5) 5.5deg 6.2deg,transparent 6.4deg 9deg);
  -webkit-mask:radial-gradient(circle,transparent 0 var(--rr),#000 calc(var(--rr)*1.9));mask:radial-gradient(circle,transparent 0 var(--rr),#000 calc(var(--rr)*1.9));animation:cmx-ray .36s steps(1) infinite}
@keyframes cmx-ray{0%{transform:rotate(0)}33%{transform:rotate(3.7deg)}66%{transform:rotate(7.9deg)}}
.cmx-fly{position:absolute;inset:0;overflow:hidden}
.cmx-fly i{position:absolute;left:var(--fx);top:var(--fy);width:var(--w);height:var(--w);background:var(--k);clip-path:var(--shape);opacity:0;animation:cmx-fly var(--t) cubic-bezier(.5,0,.9,.6) var(--a) infinite}
@keyframes cmx-fly{0%{opacity:0;transform:translate(0,0) rotate(0) scale(.15)}18%{opacity:1}85%{opacity:1}100%{opacity:0;transform:translate(var(--x),var(--y)) rotate(var(--r)) scale(2.6)}}
.cmx-glow{position:absolute;inset:0;background:radial-gradient(circle at var(--fx) var(--fy),var(--c),transparent 58%);mix-blend-mode:screen;animation:cmx-glow 1.1s ease-in-out infinite alternate}
@keyframes cmx-glow{from{opacity:.05}to{opacity:.38}}
/* the slash: a crescent that whips across the big panel, first as it lands, then every three seconds */
.cmx-cut{position:absolute;left:-12%;top:-5%;width:124%;height:110%;opacity:0;transform-origin:0 85%;animation:cmx-cut 3s linear calc(var(--d) + .62s) infinite}
@keyframes cmx-cut{0%{opacity:0;transform:rotate(16deg) scale(.12,.5)}1.5%{opacity:1}7%{opacity:1;transform:none}11%{opacity:.95;transform:scale(1.03,1.02)}19%{opacity:0;transform:scale(1.12,1.1) rotate(-4deg)}100%{opacity:0;transform:scale(1.12,1.1) rotate(-4deg)}}
.cmx-dot{position:absolute;inset:0;background:radial-gradient(circle,#14101c 32%,transparent 36%) 0 0/7px 7px;opacity:.34;-webkit-mask:linear-gradient(var(--da),#000,transparent 42%);mask:linear-gradient(var(--da),#000,transparent 42%)}
.cmx-hit{position:absolute;inset:0;background:#fff;opacity:0;animation:cmx-hit .4s ease-out calc(var(--d) + .16s) both}
@keyframes cmx-hit{from{opacity:.85}to{opacity:0}}
.cmx-sfx{position:absolute;left:var(--tx);top:var(--ty);font:400 clamp(30px,var(--ts),124px)/.85 Bangers,Impact,sans-serif;letter-spacing:.03em;color:var(--c);white-space:nowrap;
  -webkit-text-stroke:.13em #14101c;paint-order:stroke fill;filter:drop-shadow(.05em .06em 0 #14101c);animation:cmx-sfx .5s cubic-bezier(.2,1.6,.4,1) calc(var(--d) + .3s) both}
@keyframes cmx-sfx{from{opacity:0;transform:translate(-50%,-50%) rotate(var(--tr)) scale(3)}40%{opacity:1}to{transform:translate(-50%,-50%) rotate(var(--tr)) scale(1)}}
.cmx-foot{position:absolute;left:50%;bottom:max(18px,env(safe-area-inset-bottom));width:min(760px,calc(100vw - 28px));transform:translateX(-50%) skewX(-8deg);padding:9px 20px 13px;box-sizing:border-box;background:#fff;border:4px solid #14101c;box-shadow:7px 7px 0 #14101c}
.cmx-row{display:flex;align-items:baseline;gap:12px;transform:skewX(8deg);font:400 clamp(21px,3.2vw,31px)/1.1 Bangers,Impact,sans-serif;letter-spacing:.045em}
.cmx-row b{flex:1;font-weight:400;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.cmx-row i{font:600 14px system-ui,sans-serif;letter-spacing:0;white-space:nowrap}
.cmx-bar{position:relative;height:17px;margin-top:6px;border:3px solid #14101c;background:#d9d0bb;overflow:hidden}
.cmx-fill{position:absolute;inset:0;background:#ffc51f;transform-origin:0 50%;transform:scaleX(0);transition:transform .45s cubic-bezier(.3,.7,.4,1)}
.cmx-shine{position:absolute;inset:0;background:linear-gradient(100deg,transparent 40%,rgba(255,255,255,.85) 50%,transparent 60%);animation:cmx-shine 1.5s linear infinite}
@keyframes cmx-shine{from{transform:translateX(-60%)}to{transform:translateX(60%)}}
@media(max-height:460px){.cmx-foot{padding:5px 16px 8px;bottom:9px}.cmx-bar{height:12px;margin-top:3px}.cmx-row{font-size:20px}}
@media(prefers-reduced-motion:reduce){.cmx-page,.cmx-mv,.cmx-ray,.cmx-shine,.cmx-glow{animation:none}.cmx-glow,.cmx-fly,.cmx-cut{display:none}.cmx-p,.cmx-page.out .cmx-p,.cmx-sfx{animation:cmx-in .4s both}.cmx-sfx{transform:translate(-50%,-50%) rotate(var(--tr))}.cmx-hit{display:none}}`;
  const ON=new Map(),esc=t=>String(t).replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';');
  let styled=false,bag=[],turn=Math.floor(Math.random()*PAGES.length);
  const style=()=>{if(styled)return;styled=true;const s=document.createElement('style');s.textContent=CSS;document.head.append(s)};
  // three scenes that weren't just shown, one of them fit for the big panel
  function pick(){const out=[];while(out.length<3){if(!bag.length)bag=SCENES.filter(s=>!out.includes(s)).sort(()=>Math.random()-.5);out.push(bag.pop())}return out}
  let next=null;const fetched=new Map();
  function get(src){if(!fetched.has(src)){const im=new Image();im.decoding='async';im.src=src;fetched.set(src,im)}return fetched.get(src)}
  // the next page's pictures come early, so the screen is there at once
  function ahead(){if(!next){next=pick();for(const s of next){get(pic(s.id));if(s.cut)get(pic(s.id+'-front'))}}return next}
  // what flies out of each scene toward the viewer: [colours, shape, size in vmin]
  const SHAPE={spark:'polygon(50% 0,62% 38%,100% 50%,62% 62%,50% 100%,38% 62%,0 50%,38% 38%)',drop:'circle(42%)',shard:'polygon(50% 0,88% 60%,58% 100%,18% 70%)',feather:'polygon(0 50%,30% 22%,100% 44%,34% 74%)'};
  const FLY={ember:[['#ffd76a','#ff8a1f','#ff4d1a'],'shard',1.5],spray:[['#fff','#bff6ff','#59dcd8'],'drop',1.5],rock:[['#2a2230','#ff8a2a','#57444a'],'shard',3],moon:[['#fff','#d9c8ff','#a583ff'],'spark',2],bolt:[['#fff','#9fe6ff','#ffe45c'],'spark',2.4],snow:[['#fff','#cdf2ff','#8fd8ff'],'shard',1.9],plume:[['#fff1b0','#ffb52e','#ff7a2a'],'feather',3],paper:[['#fffaf0','#f1e6cf','#d8402f'],'feather',3]};
  const fly=(k,n)=>{const[C,sh,w]=FLY[k];return'<div class="cmx-fly">'+Array.from({length:n},(_,i)=>{const a=i*2.4+Math.random(),d=60+Math.random()*40;return`<i style="--k:${C[i%3]};--shape:${SHAPE[sh]};--w:${(w*(.6+Math.random()*.9)).toFixed(1)}vmin;--x:${(Math.cos(a)*d).toFixed()}vmax;--y:${(Math.sin(a)*d).toFixed()}vmax;--r:${Math.round(Math.random()*900-450)}deg;--t:${(1.3+Math.random()*1.5).toFixed(2)}s;--a:${(-Math.random()*2.6).toFixed(2)}s"></i>`}).join('')+'</div>'};
  const CUT='<svg class="cmx-cut" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 86Q46 -22 100 26Q52 6 0 86" style="fill:var(--c)"/><path d="M4 78Q48 -14 99 25.4Q53 1 4 78" fill="#fff"/><path d="M10 82Q56 14 92 38Q58 22 10 82" style="fill:var(--c)" opacity=".7"/></svg>';
  // cuts the picture to a panel of w by h pixels so that the scene's point comes near its middle: where that point ends up, and object-position, in %
  function frame(s,w,h){const W=Math.max(w,h*1.5),H=W/1.5,one=(at,all,room,to)=>{const spare=room-all;if(spare>-1)return[at,50];const off=Math.min(0,Math.max(spare,room*to-all*at/100));return[(off+all*at/100)/room*100,off/spare*100]},a=one(s.at[0],W,w,.5),b=one(s.at[1],H,h,.42);
    return[a[0],b[0],a[1],b[1]].map(v=>+v.toFixed(1))}
  const MOVES=['push','left','tilt','rise'];
  function page(){const S=ahead(),k=turn++%PAGES.length,tall=innerHeight>innerWidth,P=PAGES[k][tall?1:0],order=[0,1,2];next=null;
    const el=document.createElement('div');el.className='cmx-page';
    el.innerHTML=order.map(i=>{const s=S[(i-BIG[k]+3)%3],pts=P[i].split(' ').map(q=>q.split(',').map(Number)),X=pts.map(q=>q[0]),Y=pts.map(q=>q[1]),x=Math.min(...X),y=Math.min(...Y),w=Math.max(...X)-x,h=Math.max(...Y)-y,
        [fx,fy,ax,ay]=frame(s,w*innerWidth/100,h*innerHeight/100),ox=X.reduce((a,b)=>a+b)/4,oy=Y.reduce((a,b)=>a+b)/4,big=i===BIG[k],mv=s.mv||MOVES[(i+k)%4],img=(n,c)=>`<div class="cmx-mv ${c}"><img alt="" src="${pic(n)}"></div>`;
      return`<div class="cmx-p" style="z-index:${big?2:1};--c:${s.c};--ox:${ox}%;--oy:${oy}%;--d:${(.05+i*.26).toFixed(2)}s;--o:${i*.05}s;--sx:${(ox-50)*.8}vw;--sy:${(oy-50)*.8}vh;--sr:${i%2?7:-7}deg;--fx:${fx}%;--fy:${fy}%;--ax:${ax}%;--ay:${ay}%;--mv:cmx-${mv};--mn:cmx-${mv}n;--rr:${big?17:11}vmax;--da:${i%2?'to top left':'to top right'}">
        <div class="cmx-clip" style="clip-path:polygon(${pts.map(q=>q[0]+'% '+q[1]+'%').join()})"><div class="cmx-box" style="left:${x}%;top:${y}%;width:${w}%;height:${h}%">${img(s.id,'')}<div class="cmx-ray"></div>${s.cut?img(s.id+'-front','near'):''}<div class="cmx-glow"></div>${s.fly?fly(s.fly,big?18:8):''}${big&&!s.boss?CUT:''}<div class="cmx-dot"></div><div class="cmx-hit"></div></div></div>
        <svg class="cmx-ink" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><polygon points="${P[i]}"/></svg>
        ${s.sfx&&big?`<span class="cmx-sfx" style="--tx:${Math.min(tall?64:82,Math.max(tall?36:18,x+w*s.tx/100))}%;--ty:${Math.min(tall?78:72,y+h*s.ty/100)}%;--ts:${tall?14:8}vw;--tr:${s.tr||-9}deg">${esc(s.sfx)}</span>`:''}</div>`}).join('');
    el.querySelectorAll('img').forEach(im=>{const on=()=>im.classList.add('on');im.complete&&im.naturalWidth?on():im.onload=on});
    return el}
  const past=id=>{try{return+localStorage.getItem('cmx-'+id)||0}catch(e){return 0}};
  function open(id,o={}){
    if(ON.has(id)){const h=ON.get(id);if(o.label)h.name(o.label);return h}
    const t0=performance.now(),last=past(id);let el=null,p=0,label=o.label||'',up=0,flip=0,said=0,ended=null,shown;
    const show=()=>{if(ended)return;style();up=performance.now();el=document.createElement('div');el.className='cmx';el.setAttribute('role','status');el.setAttribute('aria-label','Loading '+label);
      el.innerHTML=`<div class="cmx-foot"><div class="cmx-row"><b></b><i></i><span></span></div><div class="cmx-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100"><div class="cmx-fill"></div><div class="cmx-shine"></div></div></div>`;
      el.prepend(page());document.body.append(el);void el.offsetWidth;draw();ahead();
      flip=setInterval(()=>{const old=el.querySelector('.cmx-page');old.classList.add('out');setTimeout(()=>old.remove(),420);old.after(page());setTimeout(ahead,900)},HOLD)};
    // seconds left: from this wait's own speed, steadied by how long it took on this device the last time
    const guess=()=>{const t=performance.now()-t0;if(p>.97||t<900||p<.12&&!last)return'';const own=t*(1-p)/Math.max(p,.05),old=last?Math.max(0,last*(1-p)):own,n=Math.ceil((own*p+old*(1-p))/1000),s=said&&n>said&&n<said+4?said:n;said=s;return s>90?'':s<2?p<.8?'':'almost there':`about ${s} s left`};
    const draw=()=>{if(!el)return;const n=Math.round(p*100);el.querySelector('.cmx-fill').style.transform=`scaleX(${p})`;el.querySelector('.cmx-bar').setAttribute('aria-valuenow',n);el.querySelector('.cmx-row b').textContent=label;el.querySelector('.cmx-row span').textContent=n+'%';el.querySelector('.cmx-row i').textContent=guess()};
    const H={set(v,name){if(name)label=name;if(v>p)p=Math.min(1,v);draw();return H},name(t){label=t;draw();return H},get up(){return!!el},get p(){return p},
      done(){if(ended)return ended;clearTimeout(shown);clearTimeout(limit);clearInterval(tick);try{localStorage.setItem('cmx-'+id,Math.round(performance.now()-t0))}catch(e){}
        return ended=new Promise(ok=>{if(!el){ON.delete(id);return ok()}p=1;draw();setTimeout(()=>{el.classList.add('off');setTimeout(()=>{clearInterval(flip);el.remove();ON.delete(id);ok()},330)},Math.max(260,(o.min||0)-(performance.now()-up)))})},
      // leave at once, without filling the bar: the student went somewhere else, or there is a message to read
      drop(){clearTimeout(shown);clearTimeout(limit);clearInterval(tick);clearInterval(flip);if(el)el.remove();ON.delete(id);ended=ended||Promise.resolve()}};
    const tick=setInterval(draw,500),limit=setTimeout(()=>H.done(),LIMIT);ON.set(id,H);
    if(o.delay)shown=setTimeout(show,o.delay);else show();return H}
  // once a student is in, the first page's pictures come quietly, so the first wait has them
  const idle=setInterval(()=>{try{if(ui.mode!=='student')return}catch(e){return}clearInterval(idle);setTimeout(ahead,1500)},2000);
  return{open,ahead:()=>{style();ahead()},get:id=>ON.get(id)||null,SCENES}})();
window.RlComic=RlComic;
