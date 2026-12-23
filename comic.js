/* THE LOADING SCREEN: one full picture of a champion or boss, gently moving, used wherever the game waits
   (the Realm's world, labyrinths, the housing island, battles). Every wait shows another picture, in random order.

     const c=RlComic.open('world',{label:'The Realm'});   // the same id twice gives the same screen
     c.set(.4);                                            // how far it really is, 0 to 1. Never goes back
     c.done().then(...)                                    // fills the bar and leaves. The promise ends when it is gone

   delay: ms to wait first, so a short wait shows nothing at all.
   Once a picture is there it stays for MIN ms, so that students get to see it. c.left: how many of those are still to come.
   pic: a scene's id, to show that picture and no other.
   Everything moves by CSS transform and opacity only: while a world is being built the page's own code stands still for
   seconds at a time, and those two keep moving through it. Pages inside a frame use parent.RlComic.
   A new scene: art/comic/<id>.webp (the scenery), <id>-front.webp (the hero alone) and a line in SCENES. */
const RlComic=(()=>{
  // at: the point of the picture (3 wide, 2 high) that must stay in sight, in %. c: colour of its light. fly: what drifts through the air (FLY below)
  // more: the same champion's other pictures, art/comic/<id>-<name>.webp, 16 wide and 9 high, each with its own point.
  // A close-up (face) is one flat picture without a -front: its edges melt into the dark, and two layers would show them twice
  const SCENES=[
    {id:'ren',fly:'ember',at:[56,40],c:'#ff8a1f',more:{spirit:[48,45],face:[53,52]}},
    {id:'kai',fly:'spray',at:[51,50],c:'#2fd6d0',more:{spirit:[48,45],face:[60,48]}},
    {id:'crag',fly:'rock',at:[55,46],c:'#ffa02e',more:{spirit:[48,45],face:[58,42]}},
    {id:'nyx',fly:'moon',at:[52,38],c:'#b79bff',more:{spirit:[48,45],face:[48,52]}},
    {id:'voltan',fly:'bolt',at:[46,43],c:'#5cc8ff',more:{spirit:[48,45],face:[45,52]}},
    {id:'arlo',fly:'snow',at:[64,44],c:'#8fe4ff',more:{spirit:[48,45],face:[49,52]}},
    {id:'solenne',fly:'plume',at:[49,50],c:'#ffd23f',more:{spirit:[48,45],face:[41,52]}},
    {id:'origa',fly:'paper',at:[52,45],c:'#ffd9a0',more:{spirit:[48,45],face:[55,52]}},
    {id:'brontos',fly:'bolt',at:[60,42],c:'#ffd23f',more:{spirit:[48,45],face:[54,52]}},
    {id:'fern',fly:'leaf',at:[51,50],c:'#b6f03c',more:{spirit:[48,45],face:[50,52]}},
    {id:'digby',fly:'rock',at:[55,45],c:'#ffc05a',more:{spirit:[48,45],face:[55,52]}},
    {id:'chime',fly:'chime',at:[57,52],c:'#5fe0c8',more:{spirit:[48,45],face:[54,52]}},
    {id:'wick',fly:'ember',at:[55,52],c:'#ffb52e',more:{spirit:[48,45],face:[56,52]}},
    {id:'burl',fly:'chip',at:[55,45],c:'#ffe2ae',more:{spirit:[48,45],face:[53,52]}},
    {id:'brakk',fly:'spray',at:[63,39],c:'#3fa8f0',more:{spirit:[48,45],face:[55,52]}},
    {id:'lysa',fly:'glass',at:[46,43],c:'#ffb02e',more:{spirit:[48,45],face:[53,52]}},
    {id:'garrow',fly:'rock',at:[43,46],c:'#3ff0a0',more:{spirit:[48,45],face:[42,52]}},
    {id:'tink',fly:'ember',at:[49,52],c:'#5cff8a',more:{spirit:[48,45],face:[55,52]}},
    {id:'vexis',fly:'leaf',at:[45,48],c:'#b4e63c',more:{spirit:[48,45],face:[50,52]}},
    {id:'leviathan',fly:'spray',at:[50,45],c:'#36c9a8'},
    {id:'frostfang',fly:'snow',at:[50,48],c:'#9fdcff'}].flatMap(({more,...s})=>[{...s,who:s.id},...Object.entries(more||{}).map(([n,at])=>({...s,id:s.id+'-'+n,who:s.id,at,r:16/9,flat:n==='face',wide:n==='spirit'}))]);
  const LIMIT=45e3,MIN=3500;
  const V=(document.currentScript&&document.currentScript.src.split('?')[1])||'',pic=n=>'art/comic/'+n+'.webp'+(V?'?'+V:'');
  const CSS=`
@font-face{font-family:Bangers;src:url(art/comic/bangers.woff2) format('woff2');font-display:block}
.cmx{position:fixed;inset:0;z-index:99990;overflow:hidden;background:#14101c;color:#14101c;user-select:none;-webkit-user-select:none;animation:cmx-in .25s both}
.cmx.off{opacity:0;transition:opacity .32s;pointer-events:none}
@keyframes cmx-in{from{opacity:0}}
/* the picture. On an upright phone it is wider than the screen and pans slowly, so the whole swing is seen */
.cmx-box{position:absolute;inset:0;background:radial-gradient(circle at var(--fx) var(--fy),var(--c),#14101c 75%)}
.cmx-box.tall{left:-30%;width:160%;animation:cmx-pan 11s ease-in-out infinite alternate}
@keyframes cmx-pan{from{transform:translateX(8%)}to{transform:translateX(-8%)}}
.cmx-box img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:var(--ax) var(--ay);opacity:0;transition:opacity .35s}
.cmx-box img.on{opacity:1}
/* the hero moves a little more than the land behind, which gives the picture depth */
.cmx-mv{position:absolute;inset:0;transform-origin:var(--fx) var(--fy);animation:cmx-far 9s ease-in-out infinite alternate}
.cmx-mv.near{animation-name:cmx-near}
@keyframes cmx-far{from{transform:scale(1.03)}to{transform:scale(1.06) translate(.5%,.3%)}}
@keyframes cmx-near{from{transform:scale(1.03)}to{transform:scale(1.095) translate(-.5%,-.5%)}}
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
.cmx-row b{flex:1;font-weight:400;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.cmx-row i{font:600 14px system-ui,sans-serif;letter-spacing:0;white-space:nowrap}
.cmx-bar{position:relative;height:17px;margin-top:6px;border:3px solid #14101c;background:#d9d0bb;overflow:hidden}
.cmx-fill{position:absolute;inset:0;background:#ffc51f;transform-origin:0 50%;transform:scaleX(0);transition:transform .45s cubic-bezier(.3,.7,.4,1)}
.cmx-shine{position:absolute;inset:0;background:linear-gradient(100deg,transparent 40%,rgba(255,255,255,.85) 50%,transparent 60%);animation:cmx-shine 1.5s linear infinite}
@keyframes cmx-shine{from{transform:translateX(-60%)}to{transform:translateX(60%)}}
@media(max-height:460px){.cmx-foot{padding:5px 16px 8px;bottom:9px}.cmx-bar{height:12px;margin-top:3px}.cmx-row{font-size:20px}}
@media(prefers-reduced-motion:reduce){.cmx-box.tall,.cmx-mv,.cmx-shine{animation:none}.cmx-lit,.cmx-gleam,.cmx-fly{display:none}}`;
  const ON=new Map();let styled=false,bag=[],next=null;const fetched=new Map();
  const style=()=>{if(styled)return;styled=true;const s=document.createElement('style');s.textContent=CSS;document.head.append(s)};
  function get(src){if(!fetched.has(src)){const im=new Image();im.decoding='async';im.src=src;fetched.set(src,im)}}
  // every picture once (wide: two figures side by side, not for an upright phone), in random order, before any comes again. The last one is remembered, so a fresh visit starts with another
  function pick(){let was='';try{was=localStorage.getItem('cmx')}catch(e){}
    const up=innerHeight>innerWidth;if(up)bag=bag.filter(s=>!s.wide);if(!bag.length)bag=SCENES.filter(s=>!up||!s.wide).map(s=>[Math.random(),s]).sort((a,b)=>a[0]-b[0]).map(q=>q[1]);
    // never the same champion twice in a row
    const i=bag.findLastIndex(s=>s.who!==was);return bag.splice(i<0?bag.length-1:i,1)[0]}
  // the next picture comes early, so the screen is there at once
  function ahead(){if(!next){next=pick();get(pic(next.id));if(!next.flat)get(pic(next.id+'-front'))}return next}
  // what drifts through each scene: [colours, shape, size in vmin, drift across in vmax, drift down in vmax]
  const SHAPE={spark:'polygon(50% 0,58% 42%,100% 50%,58% 58%,50% 100%,42% 58%,0 50%,42% 42%)',drop:'circle(42%)',shard:'polygon(50% 0,88% 60%,58% 100%,18% 70%)',feather:'polygon(0 50%,30% 22%,100% 44%,34% 74%)'};
  const FLY={ember:[['#ffd76a','#ff8a1f','#ff4d1a'],'shard',1,8,-34],spray:[['#fff','#bff6ff','#59dcd8'],'drop',1,6,-22],rock:[['#ffd08a','#ff8a2a','#ffb35c'],'shard',1.1,5,-26],moon:[['#fff','#d9c8ff','#a583ff'],'spark',2,4,-9],bolt:[['#fff','#9fe6ff','#ffe45c'],'spark',2.2,3,-7],
    snow:[['#fff','#e6f8ff','#bfe9ff'],'drop',1.1,-12,36],plume:[['#fff1b0','#ffb52e','#ff7a2a'],'feather',2.2,10,-26],leaf:[['#d9ff7a','#8fd63a','#fff6e0'],'feather',2,14,18],chime:[['#fff','#bff6ee','#3fd6b8'],'spark',2.2,3,-8],chip:[['#c98f4e','#8a5a2e','#f0d29a'],'shard',1.4,12,14],glass:[['#fff0b8','#ffb52e','#e07a10'],'shard',1.8,6,-16],
    paper:[['#fffaf0','#f1e6cf','#e8604e'],'feather',2.4,34,10]};
  const fly=k=>{const[C,sh,w,x,y]=FLY[k],R=Math.random;return'<div class="cmx-fly">'+Array.from({length:26},(_,i)=>{const t=5+R()*5;return`<i style="--k:${C[i%3]};--shape:${SHAPE[sh]};--w:${(w*(.5+R())).toFixed(2)}vmin;--l:${(R()*110-5-x/2).toFixed()}%;--u:${(R()*110-5-y/2).toFixed()}%;--x:${(x*(.6+R()*.8)).toFixed(1)}vmax;--y:${(y*(.6+R()*.8)).toFixed(1)}vmax;--s:${(R()*6-3).toFixed(1)}vmax;--r:${Math.round(R()*500-250)}deg;--t:${t.toFixed(1)}s;--a:${(-R()*t).toFixed(1)}s"></i>`}).join('')+'</div>'};
  // cuts the picture to w by h pixels so that the scene's point comes near the middle: where that point ends up, and object-position, in %
  function frame(s,w,h){const r=s.r||1.5,W=Math.max(w,h*r),H=W/r,one=(at,all,room,to)=>{const spare=room-all;if(spare>-1)return[at,50];const off=Math.min(0,Math.max(spare,room*to-all*at/100));return[(off+all*at/100)/room*100,off/spare*100]},a=one(s.at[0],W,w,.5),b=one(s.at[1],H,h,.38);
    return[a[0],b[0],a[1],b[1]].map(v=>+v.toFixed(1))}
  function scene(want){const s=want&&SCENES.find(q=>q.id===want)||ahead(),tall=innerHeight>innerWidth,[fx,fy,ax,ay]=frame(s,innerWidth*(tall?1.6:1),innerHeight),el=document.createElement('div'),img=n=>`<img alt="" src="${pic(n)}">`;if(s===next)next=null;
    try{localStorage.setItem('cmx',s.who)}catch(e){}
    el.className='cmx-box'+(tall?' tall':'');el.style.cssText=`--c:${s.c};--fx:${fx}%;--fy:${fy}%;--ax:${ax}%;--ay:${ay}%`;
    el.innerHTML=`<div class="cmx-mv">${img(s.id)}<div class="cmx-lit">${img(s.id)}</div></div>${s.flat?'':`<div class="cmx-mv near">${img(s.id+'-front')}<div class="cmx-lit">${img(s.id+'-front')}</div></div>`}<div class="cmx-gleam"></div>${fly(s.fly)}`;
    el.querySelectorAll('img').forEach(im=>{const on=()=>im.classList.add('on');im.complete&&im.naturalWidth?on():im.onload=on});
    return el}
  const past=id=>{try{return+localStorage.getItem('cmx-'+id)||0}catch(e){return 0}};
  function open(id,o={}){
    if(ON.has(id)){const h=ON.get(id);if(o.label)h.name(o.label);return h}
    const t0=performance.now(),last=past(id);let el=null,p=0,label=o.label||'',up=0,seen=0,said=0,ended=null,shown;
    const show=()=>{if(ended)return;style();up=performance.now();el=document.createElement('div');el.className='cmx';el.setAttribute('role','status');el.setAttribute('aria-label','Loading '+label);
      el.innerHTML=`<div class="cmx-dim"></div><div class="cmx-foot"><div class="cmx-row"><b></b><i></i><span></span></div><div class="cmx-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100"><div class="cmx-fill"></div><div class="cmx-shine"></div></div></div>`;
      el.prepend(scene(o.pic));document.body.append(el);draw();setTimeout(ahead,2500);
      // the time counts from the moment the picture itself is there, 1.5 s later at the latest
      const im=el.querySelector('.cmx-mv img');if(im.complete)seen=up;else{const on=()=>seen=seen||performance.now();im.addEventListener('load',on);im.addEventListener('error',on);setTimeout(on,1500)}};
    // seconds left: from this wait's own speed, steadied by how long it took on this device the last time
    const guess=()=>{if(ended)return'';const t=performance.now()-t0;if(p>.97||t<900||p<.12&&!last)return'';const own=t*(1-p)/Math.max(p,.05),old=last?Math.max(0,last*(1-p)):own,n=Math.ceil((own*p+old*(1-p))/1000),s=said&&n>said&&n<said+4?said:n;said=s;return s>90?'':s<2?p<.8?'':'almost there':`about ${s} s left`};
    const draw=()=>{if(!el)return;const n=Math.round(p*100);el.querySelector('.cmx-fill').style.transform=`scaleX(${p})`;el.querySelector('.cmx-bar').setAttribute('aria-valuenow',n);el.querySelector('.cmx-row b').textContent=label;el.querySelector('.cmx-row span').textContent=n+'%';el.querySelector('.cmx-row i').textContent=guess()};
    const H={set(v,name){if(name)label=name;if(v>p)p=Math.min(1,v);draw();return H},name(t){label=t;draw();return H},get up(){return!!el},get left(){return el?Math.max(0,MIN-(seen?performance.now()-seen:0)):0},get p(){return p},
      done(){if(ended)return ended;clearTimeout(shown);clearTimeout(limit);clearInterval(tick);try{localStorage.setItem('cmx-'+id,Math.round(performance.now()-t0))}catch(e){}
        return ended=new Promise(ok=>{if(!el){ON.delete(id);return ok()}
          // the bar fills over the time that is left, so it never stands at 100% and waits
          const p0=p,t1=performance.now(),all=Math.max(260,H.left+100),leave=()=>{el.classList.add('off');setTimeout(()=>{el.remove();ON.delete(id);ok()},330)};
          const fill=()=>{if(!el.isConnected)return ok();const t=performance.now()-t1;p=all<600?1:Math.min(1,p0+(1-p0)*t/(all-250));draw();if(t>=all&&!H.left)leave();else setTimeout(fill,Math.max(60,Math.min(200,all-t)))};fill()})},
      // leave at once, without filling the bar: the student went somewhere else, or there is a message to read
      drop(){clearTimeout(shown);clearTimeout(limit);clearInterval(tick);if(el)el.remove();ON.delete(id);ended=ended||Promise.resolve()}};
    const tick=setInterval(draw,500),limit=setTimeout(()=>H.done(),LIMIT);ON.set(id,H);
    if(o.delay)shown=setTimeout(show,o.delay);else show();return H}
  // once a student is in, the first picture comes quietly, so the first wait has it
  const idle=setInterval(()=>{try{if(ui.mode!=='student')return}catch(e){return}clearInterval(idle);setTimeout(ahead,1500)},2000);
  return{MIN,open,ahead:()=>{style();ahead()},get:id=>ON.get(id)||null,SCENES}})();
window.RlComic=RlComic;
