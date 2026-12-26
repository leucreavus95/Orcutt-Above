/* THE LOADING SCREEN: one full picture of a champion or boss, gently moving, used wherever the game waits
   (the Realm's world, labyrinths, the housing island, battles). Every wait shows another picture, in random order.

     const c=RlComic.open('world',{label:'The Realm'});   // the same id twice gives the same screen
     c.set(.4);                                            // how far it really is, 0 to 1. Never goes back
     c.done().then(...)                                    // fills the bar and leaves. The promise ends when it is gone

   delay: ms to wait first, so a short wait shows nothing at all.
   Once a picture is there it stays for MIN ms, so that students get to see it. c.left: how many of those are still to come.
   cut: there at once, without fading in, where the world behind it must not be seen first (it comes back from a battle, or jumps).
   c.stay(): something is still on its way, so the picture may stay for another LIMIT from now.
   pic: a scene's id, to show that picture and no other.
   Everything moves by CSS transform and opacity only: while a world is being built the page's own code stands still for
   seconds at a time, and those two keep moving through it. Pages inside a frame use parent.RlComic.
   A new scene: art/comic/<id>.webp, 1600 by 900, and a line in SCENES. */
const RlComic=(()=>{
  // at: the point of the picture (16 wide, 9 high) that must stay in sight, in %. c: colour of its light. fly: what drifts through the air (FLY below)
  const SCENES=[
    {id:'ren',fly:'ember',at:[63,37],c:'#ff8a1f'},
    {id:'kai',fly:'spray',at:[55,26],c:'#2fd6d0'},
    {id:'crag',fly:'rock',at:[61,29],c:'#ffa02e'},
    {id:'nyx',fly:'moon',at:[64,29],c:'#b79bff'},
    {id:'voltan',fly:'bolt',at:[54,29],c:'#5cc8ff'},
    {id:'arlo',fly:'snow',at:[67,28],c:'#8fe4ff'},
    {id:'solenne',fly:'plume',at:[53,46],c:'#ffd23f'},
    {id:'origa',fly:'paper',at:[63,41],c:'#ffd9a0'},
    {id:'brontos',fly:'bolt',at:[60,36],c:'#ffd23f'},
    {id:'fern',fly:'leaf',at:[57,43],c:'#b6f03c'},
    {id:'digby',fly:'rock',at:[61,33],c:'#ffc05a'},
    {id:'chime',fly:'chime',at:[61,53],c:'#5fe0c8'},
    {id:'wick',fly:'ember',at:[60,45],c:'#ffb52e'},
    {id:'burl',fly:'chip',at:[51,32],c:'#ffe2ae'},
    {id:'brakk',fly:'spray',at:[58,34],c:'#3fa8f0'},
    {id:'lysa',fly:'glass',at:[58,29],c:'#ffb02e'},
    {id:'garrow',fly:'rock',at:[52,38],c:'#4fd8b8'},
    {id:'vexis',fly:'leaf',at:[58,38],c:'#a8f03c'},
    {id:'tink',fly:'ember',at:[56,57],c:'#3fe08a'},
    {id:'pip',fly:'leaf',at:[53,44],c:'#a4f03c'},
    {id:'sage',fly:'leaf',at:[56,37],c:'#a8e06c'},
    {id:'thorne',fly:'leaf',at:[57,39],c:'#5fe0c0'},
    {id:'milo',fly:'chip',at:[56,36],c:'#ffd23f'},
    {id:'brenna',fly:'ember',at:[67,33],c:'#ffc04a'},
    {id:'kestran',fly:'rock',at:[47,36],c:'#2fd68c'},
    {id:'ignis',fly:'ember',at:[57,33],c:'#ff7a1f'},
    {id:'corvin',fly:'moon',at:[64,22],c:'#a583ff'},
    {id:'aster',fly:'moon',at:[53,32],c:'#8f9cff'},
    {id:'kael',fly:'snow',at:[46,34],c:'#8fd4ff'},
    {id:'kasim',fly:'rock',at:[40,43],c:'#ffc24a'},
    {id:'rowan',fly:'ember',at:[41,39],c:'#ff5a4a'},
    {id:'aurelle',fly:'leaf',at:[45,36],c:'#5fe8c4'},
    {id:'marla',fly:'spray',at:[43,35],c:'#4fd8a8'},
    {id:'maren',fly:'spray',at:[43,25],c:'#4aa8ff'},
    {id:'bruna',fly:'ember',at:[42,34],c:'#ff9a2e'},
    {id:'mirelle',fly:'plume',at:[44,34],c:'#c08aff'},
    {id:'varek',fly:'ember',at:[41,32],c:'#ff7a2a'},
    {id:'bram',fly:'rock',at:[45,33],c:'#ffc85a'},
    {id:'sable',fly:'moon',at:[45,34],c:'#a07cff'},
    {id:'thalos',fly:'spray',at:[46,39],c:'#3fd0d8'},
    {id:'rio',fly:'plume',at:[49,34],c:'#ffc04a'},
    {id:'wren',fly:'leaf',at:[49,31],c:'#9fe05a'},
    {id:'tavi',fly:'moon',at:[48,33],c:'#7fb4ff'},
    {id:'leviathan',fly:'spray',at:[48,29],c:'#36c9a8'},
    {id:'frostfang',fly:'snow',at:[43,35],c:'#9fdcff'}];
  const LIMIT=45e3,MIN=3500;
  const V=(document.currentScript&&document.currentScript.src.split('?')[1])||'',pic=n=>'art/comic/'+n+'.webp'+(V?'?'+V:'');
  const CSS=`
@font-face{font-family:Bangers;src:url(art/comic/bangers.woff2) format('woff2');font-display:block}
.cmx{position:fixed;inset:0;z-index:99990;overflow:hidden;background:#14101c;color:#14101c;user-select:none;-webkit-user-select:none;animation:cmx-in .25s both}
.cmx.cut{animation:none}
.cmx.off{opacity:0;transition:opacity .32s;pointer-events:none}
@keyframes cmx-in{from{opacity:0}}
/* the picture. On an upright phone it is wider than the screen and pans slowly, so the whole swing is seen */
.cmx-box{position:absolute;inset:0;background:radial-gradient(circle at var(--fx) var(--fy),var(--c),#14101c 75%)}
.cmx-box.tall{left:-30%;width:160%;animation:cmx-pan 11s ease-in-out infinite alternate}
@keyframes cmx-pan{from{transform:translateX(8%)}to{transform:translateX(-8%)}}
.cmx-box img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:var(--ax) var(--ay);opacity:0;transition:opacity .35s}
.cmx-box img.on{opacity:1}
/* a slow ride towards the hero */
.cmx-mv{position:absolute;inset:0;transform-origin:var(--fx) var(--fy);animation:cmx-ride 9s ease-in-out infinite alternate}
@keyframes cmx-ride{from{transform:scale(1.02)}to{transform:scale(1.1) translate(-.6%,-.4%)}}
/* the picture's own light: its bright parts (slash, fire, ice) swell and fade, and a gleam passes over them */
.cmx-lit{position:absolute;inset:0;mix-blend-mode:screen;animation:cmx-lit 2.6s ease-in-out infinite alternate}
.cmx-lit img{filter:brightness(.62) contrast(2.4)}
@keyframes cmx-lit{from{opacity:0}to{opacity:.6}}
.cmx-gleam{position:absolute;inset:-10% -60%;mix-blend-mode:soft-light;background:linear-gradient(105deg,transparent 43%,rgba(255,255,255,.6) 50%,transparent 57%);animation:cmx-gleam 5.2s ease-in-out .5s infinite both}
@keyframes cmx-gleam{0%{transform:translateX(-45%)}55%,100%{transform:translateX(45%)}}
.cmx-fly{position:absolute;inset:0;overflow:hidden}
.cmx-fly i{position:absolute;left:var(--l);top:var(--u);width:var(--w);height:var(--w);background:var(--k);clip-path:var(--shape);opacity:0;animation:cmx-fly var(--t) linear var(--a) infinite}
@keyframes cmx-fly{0%{opacity:0;transform:translate(0,0) rotate(0) scale(.6)}15%{opacity:.95}50%{transform:translate(calc(var(--x)*.5 + var(--s)),calc(var(--y)*.5)) rotate(calc(var(--r)*.5)) scale(1)}80%{opacity:.9}100%{opacity:0;transform:translate(var(--x),var(--y)) rotate(var(--r)) scale(.7)}}
.cmx-dim{position:absolute;inset:auto 0 0;height:34%;background:linear-gradient(transparent,rgba(12,9,18,.62))}
.cmx-foot{position:absolute;left:50%;bottom:max(18px,env(safe-area-inset-bottom));width:min(760px,calc(100vw - 28px));transform:translateX(-50%) skewX(-8deg);padding:9px 20px 13px;box-sizing:border-box;background:#fff;border:4px solid #14101c;box-shadow:7px 7px 0 #14101c}
.cmx-row{display:flex;align-items:baseline;gap:12px;transform:skewX(8deg);font:400 clamp(21px,3.2vw,31px)/1.1 Bangers,Impact,sans-serif;letter-spacing:.045em}
.cmx-row b{flex:1;font-weight:400;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.cmx-n{height:1.1em;overflow:hidden;text-align:right}.cmx-n span{display:block;white-space:pre;will-change:transform}.cmx-row i{height:1.3em;overflow:hidden;text-align:right;font:600 14px/1.3 system-ui,sans-serif;letter-spacing:0}.cmx-row i span{display:block;white-space:pre;will-change:transform}
.cmx-bar{position:relative;height:17px;margin-top:6px;border:3px solid #14101c;background:#d9d0bb;overflow:hidden}
.cmx-fill{position:absolute;inset:0;background:#ffc51f;transform-origin:0 50%;transform:scaleX(0);will-change:transform}
.cmx-shine{position:absolute;inset:0;background:linear-gradient(100deg,transparent 40%,rgba(255,255,255,.85) 50%,transparent 60%);animation:cmx-shine 1.5s linear infinite}
@keyframes cmx-shine{from{transform:translateX(-60%)}to{transform:translateX(60%)}}
/* an upright phone: the time left goes under the name, so the name is never cut short */
@media(max-width:480px){.cmx-row{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:0 12px}.cmx-row .cmx-n{grid-area:1/2}.cmx-row i{grid-area:2/1/3/3;text-align:left}}
@media(max-height:460px){.cmx-foot{padding:5px 16px 8px;bottom:9px}.cmx-bar{height:12px;margin-top:3px}.cmx-row{font-size:20px}}
@media(prefers-reduced-motion:reduce){.cmx-box.tall,.cmx-mv,.cmx-shine{animation:none}.cmx-lit,.cmx-gleam,.cmx-fly{display:none}}`;
  const ON=new Map();let styled=false,bag=[],next=null;const fetched=new Map();
  const style=()=>{if(styled)return;styled=true;const s=document.createElement('style');s.textContent=CSS;document.head.append(s)};
  function get(src){if(!fetched.has(src)){const im=new Image();im.decoding='async';im.src=src;fetched.set(src,im)}}
  // every picture once, in random order, before any comes again. The last one is remembered, so a fresh visit starts with another
  function pick(){let was='';try{was=localStorage.getItem('cmx')}catch(e){}
    if(!bag.length)bag=SCENES.map(s=>[Math.random(),s]).sort((a,b)=>a[0]-b[0]).map(q=>q[1]);
    // never the same picture twice in a row
    const i=bag.findLastIndex(s=>s.id!==was);return bag.splice(i<0?bag.length-1:i,1)[0]}
  // the next picture comes early, so the screen is there at once
  function ahead(){if(!next){next=pick();get(pic(next.id))}return next}
  // what drifts through each scene: [colours, shape, size in vmin, drift across in vmax, drift down in vmax]
  const SHAPE={spark:'polygon(50% 0,58% 42%,100% 50%,58% 58%,50% 100%,42% 58%,0 50%,42% 42%)',drop:'circle(42%)',shard:'polygon(50% 0,88% 60%,58% 100%,18% 70%)',feather:'polygon(0 50%,30% 22%,100% 44%,34% 74%)'};
  const FLY={ember:[['#ffd76a','#ff8a1f','#ff4d1a'],'shard',1,8,-34],spray:[['#fff','#bff6ff','#59dcd8'],'drop',1,6,-22],rock:[['#ffd08a','#ff8a2a','#ffb35c'],'shard',1.1,5,-26],moon:[['#fff','#d9c8ff','#a583ff'],'spark',2,4,-9],bolt:[['#fff','#9fe6ff','#ffe45c'],'spark',2.2,3,-7],
    snow:[['#fff','#e6f8ff','#bfe9ff'],'drop',1.1,-12,36],plume:[['#fff1b0','#ffb52e','#ff7a2a'],'feather',2.2,10,-26],leaf:[['#d9ff7a','#8fd63a','#fff6e0'],'feather',2,14,18],chime:[['#fff','#bff6ee','#3fd6b8'],'spark',2.2,3,-8],chip:[['#c98f4e','#8a5a2e','#f0d29a'],'shard',1.4,12,14],glass:[['#fff0b8','#ffb52e','#e07a10'],'shard',1.8,6,-16],
    paper:[['#fffaf0','#f1e6cf','#e8604e'],'feather',2.4,34,10]};
  const fly=k=>{const[C,sh,w,x,y]=FLY[k],R=Math.random;return'<div class="cmx-fly">'+Array.from({length:26},(_,i)=>{const t=5+R()*5;return`<i style="--k:${C[i%3]};--shape:${SHAPE[sh]};--w:${(w*(.5+R())).toFixed(2)}vmin;--l:${(R()*110-5-x/2).toFixed()}%;--u:${(R()*110-5-y/2).toFixed()}%;--x:${(x*(.6+R()*.8)).toFixed(1)}vmax;--y:${(y*(.6+R()*.8)).toFixed(1)}vmax;--s:${(R()*6-3).toFixed(1)}vmax;--r:${Math.round(R()*500-250)}deg;--t:${t.toFixed(1)}s;--a:${(-R()*t).toFixed(1)}s"></i>`}).join('')+'</div>'};
  // cuts the picture to w by h pixels so that the scene's point comes near the middle: where that point ends up, and object-position, in %
  function frame(s,w,h){const r=16/9,W=Math.max(w,h*r),H=W/r,one=(at,all,room,to)=>{const spare=room-all;if(spare>-1)return[at,50];const off=Math.min(0,Math.max(spare,room*to-all*at/100));return[(off+all*at/100)/room*100,off/spare*100]},a=one(s.at[0],W,w,.5),b=one(s.at[1],H,h,.38);
    return[a[0],b[0],a[1],b[1]].map(v=>+v.toFixed(1))}
  function scene(want){const s=want&&SCENES.find(q=>q.id===want)||ahead(),tall=innerHeight>innerWidth,[fx,fy,ax,ay]=frame(s,innerWidth*(tall?1.6:1),innerHeight),el=document.createElement('div'),img=n=>`<img alt="" src="${pic(n)}">`;if(s===next)next=null;
    try{localStorage.setItem('cmx',s.id)}catch(e){}
    el.className='cmx-box'+(tall?' tall':'');el.style.cssText=`--c:${s.c};--fx:${fx}%;--fy:${fy}%;--ax:${ax}%;--ay:${ay}%`;
    el.innerHTML=`<div class="cmx-mv">${img(s.id)}<div class="cmx-lit">${img(s.id)}</div></div><div class="cmx-gleam"></div>${fly(s.fly)}`;
    el.querySelectorAll('img').forEach(im=>{const on=()=>im.classList.add('on');im.complete&&im.naturalWidth?on():im.onload=on});
    return el}
  /* THE BAR AND THE SECONDS both come from one number: how much longer it will take. What a caller sets says how far the work is, but equal
     steps of work don't take equal time, so each wait remembers when it reached which step (`cmx-t-<id>`), and the next one reads its time off that.
     A device that is new here starts from USUAL, measured on a slowed-down computer, and says no seconds until a fifth of the way. */
  const USUAL={world:[[.3,.01],[.57,.38],[.75,.49],[.86,.7],[.95,.95]]};
  function past(id){let all=0,at=USUAL[id]||[];try{const o=JSON.parse(localStorage.getItem('cmx-t-'+id));if(o&&o.all>0&&Array.isArray(o.at)){all=o.all;at=o.at}}catch(e){}
    return{all,at:[[0,0],...at,[1,1]]}}
  // the part of the time that has gone by when the work is at p, and when the next remembered step is due
  function partOf(at,p){let i=1;while(i<at.length-1&&at[i][0]<=p)i++;const[a,ta]=at[i-1],[b,tb]=at[i];return[ta+(tb-ta)*Math.min(1,Math.max(0,(p-a)/Math.max(.001,b-a))),tb]}
  // from q on, evenly to the end in `ms`, and slower and slower if it takes longer after all. Never stands still, never arrives by itself
  const glide=(q,ms,t)=>{const u=t/ms;return q+(.99-q)*(u<.8?u:1-.2*Math.exp(-(u-.8)/.2))},AHEAD=45e3;
  /* The seconds count down one by one. They are a strip of lines too, moved by the browser, so they go on while the page stands still (up to 20 s on
     a Chromebook). A new estimate never makes the number jump or go up: it only counts a little faster or slower from there. */
  const TOP=90,SAYS=['\u00a0','almost there',...Array.from({length:TOP-1},(_,n)=>`about ${n+2} s left`)].join('\n');
  function open(id,o={}){
    if(ON.has(id)){const h=ON.get(id);if(o.label)h.name(o.label);return h}
    const t0=performance.now(),last=past(id),steps=[];let el=null,p=0,pAt=0,from=0,span=9e3,since=t0,moving=[],label=o.label||'',up=0,seen=0,secs=0,rate=1,ended=null,shown,till=t0+LIMIT;
    const show=()=>{if(ended)return;style();up=performance.now();el=document.createElement('div');el.className='cmx'+(o.cut?' cut':'');el.setAttribute('role','status');el.setAttribute('aria-label','Loading '+label);
      el.innerHTML=`<div class="cmx-dim"></div><div class="cmx-foot"><div class="cmx-row"><b></b><i aria-hidden="true"><span>${SAYS}</span></i><div class="cmx-n" aria-hidden="true"><span>${Array.from({length:101},(_,n)=>n+'%').join('\n')}</span></div></div><div class="cmx-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100"><div class="cmx-fill"></div><div class="cmx-shine"></div></div></div>`;
      el.prepend(scene(o.pic));document.body.append(el);names();draw();setTimeout(ahead,2500);
      // the time counts from the moment the picture itself is there, 1.5 s later at the latest
      const im=el.querySelector('.cmx-mv img');if(im.complete)seen=up;else{const on=()=>seen=seen||performance.now();im.addEventListener('load',on);im.addEventListener('error',on);setTimeout(on,1500)}};
    const at=()=>glide(from,span,performance.now()-since);   // how full the bar is right now
    // how much longer: the last time on this device, more and more corrected by how fast this one goes
    const left=()=>{const t=performance.now()-t0,[f,due]=partOf(last.at,p),own=f>=.2?pAt/f:0,w=last.all?Math.min(1,f*1.6):1,all=own?own*w+last.all*(1-w):last.all||(USUAL[id]?14e3:5e3);
      return Math.max(400,Math.max(all-t,all*(1-due)))};   // a step that is late moves everything after it
    const count=()=>secs&&Math.max(.01,secs-rate*(performance.now()-since)/1000);   // the number on the screen right now, 0: none yet
    const line=n=>`translateY(${-n/(TOP+1)*100}%)`;
    const tell=()=>{if(!last.all&&partOf(last.at,p)[0]<.2)return[{transform:line(0)},{transform:line(0)}];
      if(!secs)secs=Math.min(TOP,span/1000);rate=Math.max(.4,Math.min(3,secs/(span/1000)));
      const K=[],S=AHEAD/1000;for(let n=Math.max(1,Math.ceil(secs));n>=1;n--){const t=Math.max(0,(secs-n)/rate);if(t<S)K.push({offset:t/S,transform:line(n),easing:'step-end'})}
      return[...K,{offset:1,transform:K.at(-1).transform}]};
    // The next seconds are handed to the browser in one go, so the bar and the percent keep moving while the page itself stands still
    const move=(path,ms,C)=>{const[fill,num,sec]=['.cmx-fill','.cmx-n span','.cmx-row i span'].map(q=>el.querySelector(q)),N=90,A=[],B=[];let was=-1;
      for(let i=0;i<=N;i++)A.push({transform:`scaleX(${path(i/N*ms).toFixed(4)})`});
      for(let i=0;i<=240;i++){const n=Math.floor(path(i/240*ms)*100+1e-6);if(n!==was)B.push({offset:i/240,transform:`translateY(${-n/1.01}%)`,easing:'step-end'});was=n}
      if(B.at(-1).offset<1)B.push({offset:1,transform:B.at(-1).transform});
      const old=moving;moving=[fill.animate(A,{duration:ms,fill:'forwards'}),num.animate(B,{duration:ms,fill:'forwards'}),sec.animate(C,{duration:ms,fill:'forwards'})];old.forEach(a=>a.cancel());
      el.querySelector('.cmx-bar').setAttribute('aria-valuenow',Math.floor(path(0)*100))};
    const draw=()=>{if(!el||ended)return;from=at();secs=count();since=performance.now();span=left();move(t=>glide(from,span,t),AHEAD,tell())};
    const names=()=>{if(el){const t=typeof RLLINE!=='undefined'&&RLLINE.down?'No internet. Waiting…':label,b=el.querySelector('.cmx-row b');if(b.textContent!==t){b.textContent=t;el.querySelector('.cmx-row i').style.visibility=t===label?'':'hidden'}}};   // down: realm-line.js
    const H={set(v,name){if(name)label=name;if(v>p){p=Math.min(1,v);pAt=performance.now()-t0;const w=steps.at(-1);if(!w||p-w[0]>=.02)steps.push([p,pAt])}names();return H},name(t){label=t;names();return H},stay(){till=performance.now()+LIMIT;return H},get up(){return!!el},get left(){return el?Math.max(0,MIN-(seen?performance.now()-seen:0)):0},get p(){return p},
      done(){if(ended)return ended;clearTimeout(shown);clearInterval(tick);const q=at();
        return ended=new Promise(ok=>{if(!el){ON.delete(id);return ok()}
          // the bar fills over the time that is left, so it never stands at 100% and waits
          const t1=performance.now(),all=Math.max(260,Math.min(700,(1-q)*1400),H.left+100),leave=()=>{el.classList.add('off');const T=performance.now()-t0;try{localStorage.setItem('cmx-t-'+id,JSON.stringify({all:Math.round(T),at:steps.map(([a,t])=>[+a.toFixed(3),+(t/T).toFixed(3)])}));localStorage.removeItem('cmx-'+id)}catch(e){}setTimeout(()=>{el.remove();ON.delete(id);ok()},330)};
          p=1;move(t=>q+(1-q)*Math.min(1,t/(all*.9)),all,Array(2).fill({transform:line(all>1500?1:0)}));
          const wait=()=>{if(!el.isConnected)return ok();const t=performance.now()-t1;if(t>=all&&!H.left)leave();else setTimeout(wait,Math.max(60,Math.min(200,all-t)))};wait()})},
      // leave at once, without filling the bar: the student went somewhere else, or there is a message to read
      drop(){clearTimeout(shown);clearInterval(tick);if(el)el.remove();ON.delete(id);ended=ended||Promise.resolve()}};
    const tick=setInterval(()=>{if(performance.now()>till)return void H.done();draw();names()},500);ON.set(id,H);
    if(o.delay)shown=setTimeout(show,o.delay);else show();return H}
  // once a student is in, the first picture comes quietly, so the first wait has it
  const idle=setInterval(()=>{try{if(ui.mode!=='student')return}catch(e){return}clearInterval(idle);setTimeout(ahead,1500)},2000);
  return{MIN,open,get busy(){return ON.size>0},ahead:()=>{style();ahead()},get:id=>ON.get(id)||null,SCENES}})();
window.RlComic=RlComic;
