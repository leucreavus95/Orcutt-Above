"use strict";
/* ================================================================
   REPORT BUG: a tab at the edge of the screen, everywhere in the Realm (also in fights, windows and on the island). Key: X.
   Like a snipping tool: it takes a picture of the screen, the student drags a box around the problem, draws on it with a
   red pen, writes what went wrong and sends it. (Albert, Dec 26, 2026)

   A report is one document in Firestore, bugs/{student}_{day}_{0..19}: at most 20 a day for each student (firestore.rules).
     owner, classId, sid, name, t: when, day, n: its place in that day      say: what they wrote      pic: the picture, a JPEG as a data: address
     info: where they were, as JSON (rlBugInfo)      st: 'new', 'ok' (Albert approved a fix, thanked) or 'no' (nothing wrong)
   Only the teacher can read them: Classroom > Realm > Bug reports. Nothing is repaired or thanked by itself.
   "Approve fix and thank" puts a letter with RLBUG.prize in the student's mail (bugMail on the student's record, rlBugMail()).
   Reports are not part of the backups: their pictures are large and nobody needs them back.
   ================================================================ */
const RLBUG={on:false,busy:false,list:null,load:false,err:'',errs:[],local:[],most:20,prize:{rares:1}};
addEventListener('error',e=>{if(e.message)RLBUG.errs=[...RLBUG.errs,`${e.message} (${String(e.filename||'').split('/').pop().split('?')[0]}:${e.lineno})`.slice(0,160)].slice(-4)});

/* ---------- a picture of the screen ----------
   A web page can't photograph itself without a permission window, which school computers often refuse. So the page is copied
   into an SVG with its styles and pictures inside, and that is drawn on a canvas. The 3D pictures are copied from their canvases. */
const rlBugData=(()=>{const had=new Map();return url=>{if(url.startsWith('data:'))return Promise.resolve(url);if(had.has(url))return had.get(url);
  const c=new AbortController(),t=setTimeout(()=>c.abort(),4000),p=fetch(url,{signal:c.signal,cache:'force-cache'}).then(r=>{if(!r.ok)throw r.status;return r.blob()})
    .then(b=>new Promise((ok,no)=>{const f=new FileReader();f.onload=()=>ok(f.result);f.onerror=no;f.readAsDataURL(b)})).catch(()=>'').finally(()=>clearTimeout(t));
  had.set(url,p);p.then(d=>{if(!d)had.delete(url)});if(had.size>150)had.delete(had.keys().next().value);return p}})();
const RL_CSSURL=/url\((?:"([^"]*)"|'([^']*)'|([^)"']*))\)/g;
async function rlBugUrls(css,base){const m=new Map();for(const x of css.matchAll(RL_CSSURL)){const u=x[1]??x[2]??x[3];if(u&&!/^(data:|#)/.test(u))m.set(u,'')}
  await Promise.all([...m.keys()].map(async u=>{try{m.set(u,await rlBugData(new URL(u,base).href))}catch(e){}}));
  return css.replace(RL_CSSURL,(all,a,b,c)=>{const u=a??b??c;return m.has(u)?`url("${m.get(u)||'data:,'}")`:all})}
// is a font face one that this page has really loaded?
const rlBugFont=(d,r)=>{const f=k=>(r.style.getPropertyValue(k)||'').replace(/["'\s]/g,'').toLowerCase(),n=f('font-family'),w=f('font-weight')||'normal',u=f('unicode-range');
  const same=(a,b)=>a===b||a==='normal'&&b==='400'||a==='400'&&b==='normal';
  return[...d.fonts].some(q=>q.status==='loaded'&&q.family.replace(/["'\s]/g,'').toLowerCase()===n&&same(q.weight,w)&&(!u||q.unicodeRange.replace(/\s/g,'').toLowerCase()===u))};
/* The style rules that count for this screen: @media is decided here, because a picture has no touch screen, and a picture in a
   rule is only fetched when something on the page can use it. */
async function rlBugCss(win){const d=win.document,out=[];
  const walk=(rules,base)=>{for(const r of rules){const t=r.constructor.name;
    if(t==='CSSMediaRule'){if(win.matchMedia(r.media.mediaText).matches)walk(r.cssRules,base)}
    else if(t==='CSSSupportsRule'){if(win.CSS.supports(r.conditionText))walk(r.cssRules,base)}
    else if(t==='CSSKeyframesRule'||t==='CSSImportRule')continue;
    else if(t==='CSSFontFaceRule'){if(rlBugFont(d,r))out.push(rlBugUrls(r.cssText,base))}
    else if(/url\((?!["']?(data:|#))/.test(r.cssText)){let use=true;if(r.selectorText)try{use=!!d.querySelector(r.selectorText.replace(/::?(before|after)/g,''))}catch(e){}
      out.push(use?rlBugUrls(r.cssText,base):r.cssText.replace(RL_CSSURL,(a,x,y,z)=>/^(data:|#)/.test(x??y??z)?a:'none'))}
    else out.push(r.cssText)}};
  for(const s of d.styleSheets){if(s.disabled||s.media.mediaText&&!win.matchMedia(s.media.mediaText).matches)continue;const base=s.href||d.baseURI;let rules=null;
    try{rules=s.cssRules}catch(e){try{const n=new win.CSSStyleSheet();n.replaceSync(await(await fetch(s.href,{signal:AbortSignal.timeout(4000)})).text());rules=n.cssRules}catch(e){}}
    if(rules)walk(rules,base)}
  return(await Promise.all(out)).join('\n')}
const RL_BUGBOX=['position','top','right','bottom','left','width','height','margin','padding','border','border-radius','box-sizing','display','object-fit','object-position','opacity','transform','translate','scale','rotate','z-index','filter','mix-blend-mode','background-color','flex','grid-area','align-self','justify-self','visibility','mask-image'];
const rlBugSet=(e,k,v)=>e.style.setProperty(k,v,'important');
// a canvas that was just drawn is still full until the browser has shown it: so it is copied right after the page's own drawing, in the same picture
const rlBugCanvas=(win,cv)=>new Promise(ok=>{const o=document.createElement('canvas');o.width=cv.width;o.height=cv.height;if(!cv.width||!cv.height)return ok('');
  const x=o.getContext('2d'),t=document.createElement('canvas');t.width=t.height=12;const y=t.getContext('2d',{willReadFrequently:true});let n=0,done=false;
  const end=()=>{if(done)return;done=true;clearTimeout(late);try{ok(o.toDataURL('image/webp',.92))}catch(e){ok('')}},late=setTimeout(()=>{take();end()},1200);
  const take=()=>{try{x.clearRect(0,0,o.width,o.height);x.drawImage(cv,0,0);y.clearRect(0,0,12,12);y.drawImage(o,0,0,12,12);return y.getImageData(0,0,12,12).data.some((v,i)=>i%4<3&&v>0)}catch(e){return true}};
  // the world stands still under a window: it is asked to draw itself once more
  try{if(win.__rlShot&&win.__rlShot()===cv&&take())return end()}catch(e){}
  if(take())return end();
  const step=()=>{if(done)return;if(take()||++n>10)end();else win.requestAnimationFrame(step)};win.requestAnimationFrame(step)});
/* A document as the text of an SVG. Everything about it is read at once, before the first wait, so that nothing moves in between */
function rlBugPage(win){const d=win.document,W=win.innerWidth,H=win.innerHeight,jobs=[],moving=new Map();
  for(const a of d.getAnimations?d.getAnimations():[]){const f=a.effect;if(!f||!f.target||f.pseudoElement)continue;const S=moving.get(f.target)||new Set();
    for(const k of f.getKeyframes())for(const p in k)if(!['offset','computedOffset','easing','composite'].includes(p))S.add(p==='cssOffset'?'offset':p.replace(/[A-Z]/g,c=>'-'+c.toLowerCase()));moving.set(f.target,S)}
  const inline=(c,s)=>{const t=c.getAttribute('style');if(t&&/url\(/.test(t))jobs.push(rlBugUrls(t,d.baseURI).then(v=>c.setAttribute('style',v)))};
  const picture=(o,cs,job)=>{const c=d.createElement('img');for(const k of['class','id'])if(o.hasAttribute(k))c.setAttribute(k,o.getAttribute(k));for(const k of RL_BUGBOX)rlBugSet(c,k,cs.getPropertyValue(k));rlBugSet(c,'max-width','none');rlBugSet(c,'max-height','none');
    if(o.localName==='iframe')rlBugSet(c,'object-fit','fill');jobs.push(job.then(u=>{if(u)c.setAttribute('src',u);else rlBugSet(c,'visibility','hidden')}));return c};
  const copy=o=>{if(o.nodeType===3)return d.createTextNode(o.data.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]/g,''));
    if(o.nodeType!==1||/^(script|style|link|meta|noscript|title|template|head)$/.test(o.localName)||o.hasAttribute('data-noshot'))return null;
    const html=o.namespaceURI==='http://www.w3.org/1999/xhtml',cs=html?win.getComputedStyle(o):null;
    if(html&&cs.display==='none'&&!o.querySelector('defs,symbol'))return /^(canvas|iframe|video|img)$/.test(o.localName)?null:o.cloneNode(false);   // empty, but there: styles ask whether it exists (:has)
    const box=html&&/^(canvas|iframe|video)$/.test(o.localName);
    if(box){const r=o.getBoundingClientRect();if(cs.visibility==='hidden'||r.width<1||r.height<1)return null;
      if(o.localName==='iframe'){let w=null;try{w=o.contentWindow;if(!w.document.body)w=null}catch(e){w=null}return w?picture(o,cs,rlBugPage(w).then(s=>rlBugDraw(s,w.innerWidth,w.innerHeight)).then(c=>c.toDataURL('image/webp',.92)).catch(()=>'')):null}
      if(o.localName==='video')return null;
      return picture(o,cs,rlBugCanvas(win,o))}
    const c=o.cloneNode(false);for(const a of[...c.attributes])if(/^on/i.test(a.name)||/[^\w:.-]/.test(a.name))c.removeAttribute(a.name);inline(c);
    if(o.localName==='img'){c.removeAttribute('srcset');c.removeAttribute('loading');c.removeAttribute('src');const u=o.currentSrc||o.src;if(u&&o.naturalWidth)jobs.push(rlBugData(u).then(v=>{if(v)c.setAttribute('src',v)}));return c}
    if(o.localName==='image'){const k=o.hasAttribute('href')?'href':'xlink:href',u=o.getAttribute(k);if(u&&!/^(data:|#)/.test(u))jobs.push(rlBugData(new URL(u,d.baseURI).href).then(v=>c.setAttribute(k,v||'data:,')))}
    if(o.localName==='input'){c.setAttribute('value',o.type==='password'?'':o.value);if(o.checked)c.setAttribute('checked','');else c.removeAttribute('checked')}
    if(o.localName==='textarea'){c.textContent=o.value;return c}
    if(moving.has(o)){const s=cs||win.getComputedStyle(o);for(const k of moving.get(o))rlBugSet(c,k,s.getPropertyValue(k))}
    for(const q of o.childNodes){const k=copy(q);if(k)c.append(k)}
    if(o.localName==='select')[...c.querySelectorAll('option')].forEach((e,i)=>{if(i===o.selectedIndex)e.setAttribute('selected','');else e.removeAttribute('selected')});
    // a list that was scrolled: a copy starts at its top again, so what is in it moves up. What sticks to an edge stays there
    if(html&&(o.scrollTop||o.scrollLeft)&&o!==d.documentElement&&o!==d.body)[...o.children].forEach((e,i)=>{const k=c.children[i];if(!k||c.children.length!==o.children.length)return;const s=win.getComputedStyle(e);if(s.position==='fixed'||s.position==='sticky')return;rlBugSet(k,'translate',`${-o.scrollLeft}px ${-o.scrollTop}px`)});
    return c};
  const root=copy(d.documentElement),css=rlBugCss(win),NS='http://www.w3.org/2000/svg',svg=d.createElementNS(NS,'svg'),fo=d.createElementNS(NS,'foreignObject'),st=d.createElement('style');
  svg.setAttribute('width',W);svg.setAttribute('height',H);for(const a of d.documentElement.attributes)if(/^(class|lang|data-)/.test(a.name))svg.setAttribute(a.name,a.value);
  svg.style.fontSize=win.getComputedStyle(d.documentElement).fontSize;fo.setAttribute('width','100%');fo.setAttribute('height','100%');
  const y=win.scrollY;if(y)rlBugSet(root,'margin-top',-y+'px');rlBugSet(root,'width',W+'px');
  return(async()=>{const text=await css;await Promise.all(jobs);
    st.textContent=text.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g,'')+'\n*,*::before,*::after{animation:none!important;transition:none!important;caret-color:transparent!important}';
    root.prepend(st);fo.append(root);svg.append(fo);return new XMLSerializer().serializeToString(svg)})()}
async function rlBugDraw(svg,W,H){const im=new Image();im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);await im.decode();
  const k=Math.min(devicePixelRatio||1,2,Math.max(1,1920/W)),c=document.createElement('canvas');c.width=Math.round(W*k);c.height=Math.round(H*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height);return c}
// if a browser can't draw the copy: at least the 3D picture
async function rlBugPlain(){const c=document.createElement('canvas');c.width=innerWidth;c.height=innerHeight;const x=c.getContext('2d');x.fillStyle='#14101c';x.fillRect(0,0,c.width,c.height);
  const put=async(win,X,Y)=>{for(const e of win.document.querySelectorAll('canvas,iframe')){const r=e.getBoundingClientRect();if(r.width<40||r.height<40||win.getComputedStyle(e).visibility==='hidden')continue;
    if(e.localName==='iframe'){try{await put(e.contentWindow,X+r.left,Y+r.top)}catch(q){}continue}
    const u=await rlBugCanvas(win,e);if(!u)continue;const im=new Image();im.src=u;try{await im.decode();x.drawImage(im,X+r.left,Y+r.top,r.width,r.height)}catch(q){}}};
  await put(window,0,0);return c}
async function rlBugShot(){try{return await rlBugDraw(await rlBugPage(window),innerWidth,innerHeight)}catch(e){console.warn('Bug picture',e);return rlBugPlain()}}

/* ---------- where the student was ---------- */
function rlBugInfo(){const o={},put=(k,f)=>{try{const v=f();if(v!=null&&v!=='')o[k]=v}catch(e){}},R=rlUI(),p=P_();
  put('version',()=>verMine());put('screen',()=>`${innerWidth}x${innerHeight} @${devicePixelRatio||1}${matchMedia('(pointer:coarse)').matches?' touch':''}`);put('browser',()=>navigator.userAgent.slice(0,180));
  put('window',()=>R.b?'fight':typeof RLHM!=='undefined'&&RLHM.f?'island':R.modal?`${R.v} > ${R.modal.t}`:R.v);
  put('fight',()=>R.b&&{title:R.b.ctx.title,phase:R.b.phase,over:!!R.b.res,question:R.b.math?String(R.b.math.q.topic):undefined,champions:R.b.team});
  put('spot',()=>{const m=RL3.f.contentWindow.__rl3.me;return[Math.round(m.x*10)/10,Math.round(m.z*10)/10]});
  put('next',()=>rlNext(p).n);put('team',()=>p.team.map(id=>`${id} ${p.heroes[id].lv}`).join(', '));put('errors',()=>RLBUG.errs.length?RLBUG.errs:null);
  return JSON.stringify(o).slice(0,2400)}

/* ---------- the snipping tool ---------- */
const rlBugIcon=()=>rlMenuIcon('<path d="M8 9a4 4 0 0 1 8 0v6a4 4 0 0 1-8 0zM12 11v8M9 5.500L7 3M15 5.500L17 3M8 11H3.500M8 15l-4 2.500M16 11h4.500M16 15l4 2.500"/>');
const rlBugHere=()=>typeof ui!=='undefined'&&ui.mode==='student'&&ui.sTab==='realm'&&!!P_()&&!!P_().started&&!rlOut();
function rlBugTab(){let b=document.getElementById('rl-bug');const on=rlBugHere()&&!RLBUG.on;if(!on){if(b)b.remove();return}if(b)return;
  b=document.createElement('button');b.id='rl-bug';b.type='button';b.setAttribute('data-noshot','');b.title='Report a bug (X)';b.setAttribute('aria-label','Report a bug');b.innerHTML=rlBugIcon()+'<span>Report Bug</span>';b.onclick=rlBugOpen;document.body.append(b)}
{const draw=render;render=function(){const r=draw.apply(this,arguments);rlBugTab();return r}}
setInterval(rlBugTab,1000);
{const key=rlMenuKey;rlMenuKey=function(code){if(code==='KeyX'&&rlBugHere()&&!RLBUG.on){rlBugOpen();return true}return RLBUG.on?false:key(code)}}
const rlBugHold=v=>{try{RL3.f.contentWindow.__rlHold(v||!!RLGD.held||!!RLSC.on)}catch(e){}};
// while it is open, no key reaches the game
addEventListener('keydown',e=>{const o=RLBUG.on&&document.getElementById('rl-snip');if(o&&!o.contains(e.target)){e.preventDefault();e.stopImmediatePropagation();o.focus()}},true);
function rlBugClose(){RLBUG.on=false;const o=document.getElementById('rl-snip');if(o)o.remove();rlBugHold(false);rlBugTab();try{(document.querySelector('.rl-home iframe')||document.getElementById('rlm-win')||RL3.f).focus()}catch(e){}}

async function rlBugOpen(){if(RLBUG.on||!rlBugHere())return;RLBUG.on=true;
  const info=rlBugInfo(),shot=rlBugShot();   // both look at the screen before anything on it changes
  const o=document.createElement('section');o.id='rl-snip';o.tabIndex=-1;o.setAttribute('data-noshot','');o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');o.setAttribute('aria-label','Report a bug');
  o.innerHTML='<p class="sn-wait" role="status">Taking a picture…</p>';for(const t of['keydown','keyup','keypress'])o.addEventListener(t,e=>{e.stopPropagation();if(t==='keydown'&&e.key==='Escape'){e.preventDefault();rlBugClose()}});
  document.body.append(o);rlBugTab();rlBugHold(true);o.focus();
  const pic=await shot;if(!o.isConnected)return;rlBugSnip(o,{pic,info,say:''})}

// step 1: drag a box around the problem
function rlBugSnip(o,J){o.className='snip';o.innerHTML=`<div class="sn-pic"></div><div class="sn-box" hidden></div><div class="sn-bar"><b>Drag a box around the problem</b><button class="btn" data-s="all">Whole screen</button><button class="btn" data-s="x">Cancel</button></div>`;
  J.pic.className='';o.querySelector('.sn-pic').append(J.pic);const box=o.querySelector('.sn-box'),bar=o.querySelector('.sn-bar');let a=null,r=null;
  const at=e=>{const q=J.pic.getBoundingClientRect(),c=(v,m)=>Math.max(0,Math.min(m,v));return[c(e.clientX-q.left,q.width),c(e.clientY-q.top,q.height)]};
  const cut=(x,y,w,h)=>{const q=J.pic.getBoundingClientRect(),k=J.pic.width/q.width,l=J.pic.height/q.height,c=document.createElement('canvas');c.width=Math.max(1,Math.round(w*k));c.height=Math.max(1,Math.round(h*l));c.getContext('2d').drawImage(J.pic,x*k,y*l,w*k,h*l,0,0,c.width,c.height);J.cut=c;J.ink=[];rlBugEdit(o,J)};
  const down=e=>{if(e.button||!e.isPrimary||bar.contains(e.target))return;e.preventDefault();o.focus();a=at(e);r=null;o.setPointerCapture(e.pointerId);bar.classList.add('off')};
  const move=e=>{if(!a)return;const b=at(e);r=[Math.min(a[0],b[0]),Math.min(a[1],b[1]),Math.abs(a[0]-b[0]),Math.abs(a[1]-b[1])];box.hidden=false;box.style.cssText=`left:${r[0]}px;top:${r[1]}px;width:${r[2]}px;height:${r[3]}px`};
  const up=e=>{if(!a)return;a=null;bar.classList.remove('off');if(e.type==='pointerup'&&r&&r[2]>=24&&r[3]>=24)return cut(...r);box.hidden=true};
  Object.assign(o,{onpointerdown:down,onpointermove:move,onpointerup:up,onpointercancel:up});
  o.querySelector('[data-s="all"]').onclick=()=>{const q=J.pic.getBoundingClientRect();cut(0,0,q.width,q.height)};o.querySelector('[data-s="x"]').onclick=rlBugClose}

// step 2: the red pen, the comment, and off it goes
function rlBugEdit(o,J){Object.assign(o,{onpointerdown:null,onpointermove:null,onpointerup:null,onpointercancel:null});o.className='edit';
  o.innerHTML=`<div class="sn-win"><header><h2>Report a bug</h2><button class="btn" data-s="x">Cancel</button></header><div class="sn-in"><div class="sn-art"><canvas aria-label="Your picture. Draw on it with the red pen"></canvas></div>
   <div class="sn-tools"><span class="sn-pen">${rlMenuIcon('<path d="M4 20l1-4L16.500 4.500a2.100 2.100 0 0 1 3 3L8 19z"/>')}Red pen</span><button class="btn sm" data-s="undo">Undo</button><button class="btn sm" data-s="again">New picture</button></div>
   <div class="sn-say"><textarea maxlength="500" rows="3" placeholder="What went wrong?" aria-label="What went wrong?"></textarea><p class="bad" role="alert" hidden></p><button class="btn pri" data-s="send">Send</button></div></div></div>`;
  const $=q=>o.querySelector(q),cv=$('canvas'),x=cv.getContext('2d'),T=$('textarea'),undo=$('[data-s="undo"]'),send=$('[data-s="send"]'),bad=$('.bad');T.value=J.say;T.oninput=()=>{J.say=T.value};
  cv.width=J.cut.width;cv.height=J.cut.height;const wide=()=>Math.max(3,cv.width/Math.max(1,cv.getBoundingClientRect().width)*4);
  const line=s=>{x.strokeStyle=x.fillStyle='#ff1f2d';x.lineWidth=s.w;x.lineCap=x.lineJoin='round';x.beginPath();s.p.forEach(([a,b],i)=>i?x.lineTo(a,b):x.moveTo(a,b));if(s.p.length<2){x.arc(...s.p[0],s.w/2,0,7);x.fill()}else x.stroke()};
  const draw=()=>{x.drawImage(J.cut,0,0);J.ink.forEach(line);undo.disabled=!J.ink.length};draw();
  let now=null;const at=e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left)*cv.width/r.width,(e.clientY-r.top)*cv.height/r.height]};
  cv.onpointerdown=e=>{if(e.button||!e.isPrimary||RLBUG.busy)return;e.preventDefault();cv.setPointerCapture(e.pointerId);now={w:wide(),p:[at(e)]};J.ink.push(now);draw()};
  cv.onpointermove=e=>{if(!now)return;for(const q of e.getCoalescedEvents&&e.getCoalescedEvents().length?e.getCoalescedEvents():[e])now.p.push(at(q));draw()};
  cv.onpointerup=cv.onpointercancel=()=>{now=null};
  undo.onclick=()=>{J.ink.pop();draw()};$('[data-s="again"]').onclick=()=>rlBugSnip(o,J);$('[data-s="x"]').onclick=rlBugClose;
  const say=t=>{bad.textContent=t;bad.hidden=!t};
  send.onclick=async()=>{if(RLBUG.busy)return;RLBUG.busy=send.disabled=true;send.textContent='Sending…';say('');let r;try{r=await rlBugSend(J.say.trim(),rlBugJpeg(cv),J.info)}catch(e){console.warn('Bug report',e);r='It was not sent. Try again.'}
    RLBUG.busy=false;if(!o.isConnected)return;if(r&&r!=='later'){say(r);send.disabled=false;send.textContent='Send';return}rlBugClose();toast(r?'Your internet is slow. Keep this page open and your report goes out by itself.':'Your report was sent. Thank you!')};
  if(matchMedia('(pointer:fine)').matches)T.focus();else o.focus()}
// small enough for one document (1 MB)
function rlBugJpeg(cv){let k=Math.min(1,1600/Math.max(cv.width,cv.height));for(let q=.88;;){const c=document.createElement('canvas');c.width=Math.max(1,Math.round(cv.width*k));c.height=Math.max(1,Math.round(cv.height*k));const x=c.getContext('2d');x.fillStyle='#000';x.fillRect(0,0,c.width,c.height);x.drawImage(cv,0,0,c.width,c.height);
  const d=c.toDataURL('image/jpeg',q);if(d.length<6e5)return d;if(q>.6)q-=.14;else k*=.8}}

/* ---------- sending ---------- */
// '' when it was sent, 'later' when it is on its way over a slow line (Firestore keeps trying), otherwise what to tell the student
async function rlBugSend(say,pic,info){const s=S(ui.sId),t=Date.now(),day=Math.floor(t/864e5),d={owner:typeof LIVE!=='undefined'&&LIVE.owner||'',classId:s.classId,sid:s.id,name:s.name,t,day,say:say.slice(0,500),pic,info,st:'new'};
  if(store.kind!=='live'){RLBUG.local.unshift({id:`${s.id}_${day}_${RLBUG.local.length}`,n:RLBUG.local.length,...d});return''}
  if(navigator.onLine===false||LINE.lost)return'No internet right now. Keep this open and try again.';
  let n=0;const key='oa-bugs-'+s.id;try{const m=JSON.parse(localStorage.getItem(key));if(m&&m.day===day)n=m.n}catch(e){}
  // a place that is taken refuses a second report, so the next one is tried
  for(;n<RLBUG.most;n++)try{await Promise.race([LIVE.db.doc(`bugs/${s.id}_${day}_${n}`).set({...d,n}),new Promise((ok,no)=>setTimeout(no,15e3,{code:'slow'}))]);try{localStorage.setItem(key,JSON.stringify({day,n:n+1}))}catch(e){}return''}
    catch(e){if(e.code==='slow'){try{localStorage.setItem(key,JSON.stringify({day,n:n+1}))}catch(e){}return'later'}if(e.code!=='permission-denied')throw e}
  return'You sent a lot of reports today. Tell your teacher about this one.'}

/* ---------- the teacher's list ---------- */
async function rlBugLoad(){if(RLBUG.load)return;RLBUG.load=true;RLBUG.err='';const seen=RLBUG.list&&rlBugSeen();
  try{RLBUG.list=store.kind!=='live'?RLBUG.local:(await LIVE.db.collection('bugs').where('owner','==',LIVE.owner).get({source:'server'})).docs.map(d=>({...d.data(),id:d.id})).sort((a,b)=>b.t-a.t)}
  catch(e){console.warn('Bug reports',e);RLBUG.list=RLBUG.list||[];RLBUG.err='The reports did not load.'}
  RLBUG.load=false;if(document.getElementById('rl-bugs')&&rlBugSeen()!==seen)render()}   // nothing new: the page stays as it is, so no press is lost
const rlBugSeen=()=>RLBUG.err+RLBUG.list.map(b=>b.id+b.st).join();
// opening the Realm row asks for new reports; the ones from before stay until the answer comes (without any, rlBugTeach asks)
{const fold=A.tFold;A.tFold=function(){const r=fold.apply(this,arguments);if(ui.tOpen==='realm'&&RLBUG.list)rlBugLoad();return r}}
const rlBugSay={new:'New',ok:'Fix approved, thanked',no:'Nothing wrong'};
function rlBugTeach(){if(!RLBUG.list&&!RLBUG.load)setTimeout(rlBugLoad);const L=RLBUG.list||[],n=L.filter(b=>b.st==='new').length;
  return`<div class="panel stack" id="rl-bugs"><div class="row" style="justify-content:space-between"><h3>Bug reports${n?` <span class="pill">${n} new</span>`:''}</h3><button class="btn sm" data-a="rlBugAgain">Refresh</button></div>${RLBUG.err?`<p class="bad">${RLBUG.err}</p>`:''}
   ${!RLBUG.list?'<p class="muted">Loading…</p>':L.length?`<div class="bug-list">${L.map(b=>{const ok=/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(b.pic||'');return`<article class="bug ${b.st==='new'?'new':''}" data-bug="${esc(b.id)}">${ok?`<button class="bug-pic" data-a="rlBugBig" data-v="${esc(b.id)}" aria-label="Open the picture"><img src="${b.pic}" alt="Picture from ${esc(b.name)}"></button>`:''}
     <div class="bug-t"><b>${esc(b.name)}</b><span class="muted">${new Date(b.t).toLocaleString('en-US',{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'})} · ${rlBugSay[b.st]||''}</span><p>${b.say?esc(b.say):'<span class="muted">No comment</span>'}</p><details><summary>Details</summary><pre>${esc(rlBugNice(b.info))}</pre></details>
     <div class="row">${b.st==='new'?`<button class="btn sm pri" data-a="rlBugOk" data-v="${esc(b.id)}" title="Sends 1 blue summon stone by mail">Approve fix and thank ${esc(b.name)}</button><button class="btn sm" data-a="rlBugNo" data-v="${esc(b.id)}">Nothing wrong</button>`:`<button class="btn sm danger" data-a="rlBugDel" data-v="${esc(b.id)}">Delete</button>`}</div></div></article>`}).join('')}</div>`:'<p class="muted">No reports yet.</p>'}</div>`}
// the list stands at the top of the teacher's Realm page
const _tRealmBug=tRealm;tRealm=()=>_tRealmBug().replace('<div class="stack">',()=>'<div class="stack">'+rlBugTeach());
const rlBugNice=t=>{try{return JSON.stringify(JSON.parse(t),null,1).replace(/^[{}]\n?|\n[{}]$/g,'')}catch(e){return String(t||'')}};
const rlBugOf=id=>(RLBUG.list||[]).find(b=>b.id===id);
// gives back whether this page was the one that decided it, so that nobody is thanked twice
async function rlBugMark(b,st){if(b.st!=='new'||b.busy)return false;b.busy=true;
  try{if(store.kind==='live'){const ref=LIVE.db.doc('bugs/'+b.id),was=await LIVE.db.runTransaction(async t=>{const d=await t.get(ref);if(!d.exists||d.data().st!=='new')return d.exists?d.data().st:'gone';t.update(ref,{st});return''});if(was){b.st=was;return false}}b.st=st;return true}
  catch(e){console.warn('Bug report',e);toast('That was not saved. Try again.');return false}finally{b.busy=false}}
Object.assign(REALM_ACTIONS,{
  rlBugAgain(){rlBugLoad()},
  async rlBugOk(d){const b=rlBugOf(d.v);if(!b||!await rlBugMark(b,'ok'))return render();const s=S(b.sid);
    if(s){s.bugMail=[...(Array.isArray(s.bugMail)?s.bugMail:[]),b.id];save();toast(`${s.name} gets a thank-you letter in the Realm.`)}else toast('This student is no longer in your classes.');render()},
  async rlBugNo(d){const b=rlBugOf(d.v);if(b)await rlBugMark(b,'no');render()},
  async rlBugDel(d){const b=rlBugOf(d.v);if(!b||!confirm('Delete this report?'))return;try{if(store.kind==='live')await LIVE.db.doc('bugs/'+b.id).delete();RLBUG.list=RLBUG.list.filter(x=>x!==b);RLBUG.local=RLBUG.local.filter(x=>x!==b)}catch(e){toast('It was not deleted. Try again.')}render()},
  rlBugBig(d){const b=rlBugOf(d.v);if(!b)return;const o=document.createElement('button');o.id='bug-big';o.setAttribute('aria-label','Close the picture');const i=new Image();i.src=b.pic;i.alt='';o.append(i);o.onclick=()=>o.remove();o.onkeydown=e=>{if(e.key==='Escape')o.remove()};document.body.append(o);o.focus()}});

/* ---------- the thank-you letter: the teacher's page can't write in a save that is open somewhere else, so the student's own page puts it there ---------- */
function rlBugMail(s,p){if(!Array.isArray(s.bugMail)||!s.bugMail.length)return;let n=0;
  for(const id of s.bugMail)if(rlMailSend(p,{k:'bug_'+id,n:'Thank you!',tx:'You found a real bug. Thanks for helping the Realm.',rw:{...RLBUG.prize}}))n++;
  s.bugMail=[];save();rlSave(s.id);if(n)rlUI().flash='You have mail: a thank-you for your bug report'}

{const st=document.createElement('style');st.textContent=`
#rl-bug{position:fixed;z-index:2147479000;left:0;top:50%;transform:translateY(-50%);display:flex;flex-direction:column;align-items:center;gap:7px;box-sizing:border-box;padding:9px 5px;border:1px solid rgba(255,255,255,.2);border-left:0;border-radius:0 11px 11px 0;background:rgba(18,16,30,.86);color:#fff;font:700 13px/1 var(--body,system-ui,sans-serif);cursor:pointer;touch-action:manipulation}
#rl-bug span{writing-mode:vertical-rl;transform:rotate(180deg);white-space:nowrap}#rl-bug .rlm-i{width:20px;height:20px;color:#ff6b6b}#rl-bug:hover{border-color:#ffd23f}#rl-bug:focus-visible{outline:3px solid #ffd23f;outline-offset:2px}
#rl-snip{position:fixed;inset:0;z-index:2147483100;outline:none;color:#fff;font-family:var(--body,system-ui,sans-serif);user-select:none;-webkit-user-select:none}#rl-snip [hidden]{display:none!important}
#rl-snip .sn-wait{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);margin:0;padding:12px 20px;border-radius:12px;background:#12101e;font-weight:700}
#rl-snip.snip{cursor:crosshair;touch-action:none;background:#000}.sn-pic,.sn-pic canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
.sn-pic::after{content:'';position:absolute;inset:0;background:rgba(8,6,16,.4)}#rl-snip:has(.sn-box:not([hidden])) .sn-pic::after{display:none}
.sn-box{position:absolute;box-sizing:border-box;border:2px solid #fff;outline:1px solid #000;box-shadow:0 0 0 9999px rgba(8,6,16,.5);pointer-events:none}#rl-snip.snip{overflow:hidden}
.sn-bar{position:absolute;left:50%;top:max(12px,env(safe-area-inset-top));transform:translateX(-50%);display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:8px 10px;box-sizing:border-box;width:max-content;max-width:calc(100% - 20px);padding:9px 10px 9px 16px;border-radius:13px;background:#12101e;border:1px solid rgba(255,255,255,.18);cursor:default}.sn-bar.off{opacity:0;pointer-events:none}.sn-bar b{font-size:17px}
#rl-snip.edit{display:grid;place-items:center;padding:16px;box-sizing:border-box;background:rgba(8,6,16,.8)}
.sn-win{box-sizing:border-box;width:min(900px,100%);max-height:100%;display:flex;flex-direction:column;border-radius:14px;border:1px solid rgba(255,255,255,.16);background:#14111f;overflow:hidden}
.sn-win header{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:10px 14px;border-bottom:1px solid rgba(255,255,255,.1)}.sn-win h2{margin:0;font-size:24px}
.sn-in{display:flex;flex-direction:column;gap:10px;padding:14px;min-height:0}.sn-art{flex:0 1 auto;min-height:0;display:grid;place-items:center;border-radius:9px;background:#07060c;overflow:hidden}.sn-art canvas{display:block;max-width:100%;max-height:min(52vh,calc(100vh - 330px));cursor:crosshair;touch-action:none}
.sn-tools{display:flex;align-items:center;gap:8px;flex:none}.sn-pen{display:flex;align-items:center;gap:6px;margin-right:auto;color:#ff6b6b;font-weight:700}
.sn-say{display:flex;flex-direction:column;gap:10px;flex:none}.sn-say textarea{box-sizing:border-box;width:100%;resize:none;padding:10px 12px;border-radius:9px;border:1px solid rgba(255,255,255,.25);background:#0c0a14;color:#fff;font:500 16px/1.35 var(--body,system-ui,sans-serif);user-select:text;-webkit-user-select:text}.sn-say textarea:focus{outline:2px solid #ffd23f}.sn-say p{margin:0}.sn-say .btn{align-self:flex-end;min-width:130px;padding:11px 18px}
@media(max-width:700px),(max-height:500px){#rl-bug{padding:8px 4px}#rl-bug span{display:none}body:has(.rlm-win,.rl-game>.scrim) #rl-bug{opacity:.6}#rl-snip.edit{padding:0}.sn-win{width:100%;height:100%;border:0;border-radius:0}.sn-bar b{font-size:15px}.sn-say .btn{align-self:stretch}}
/* a phone held upright: the edge belongs to the whiteboard during a question and to the first column of a window, so the tab moves to the free top */
@media(max-width:700px) and (min-height:501px){body:has(.rlb-mathov.sheet) #rl-bug{top:2px;transform:none}body:has(.rlm-win) #rl-bug{top:12px;left:auto;right:60px;transform:none;opacity:1;border-left:1px solid rgba(255,255,255,.2);border-radius:11px}}
@media(max-height:500px){.sn-win header{padding:5px 12px}.sn-win h2{font-size:19px}.sn-in{flex:1;display:grid;grid-template-columns:minmax(0,1.5fr) minmax(210px,1fr);grid-template-rows:auto minmax(0,1fr);gap:8px 12px;padding:8px 12px}.sn-art{grid-row:1/3}.sn-art canvas{max-height:calc(100vh - 66px)}.sn-tools{gap:5px}.sn-tools .btn{padding:5px 7px}.sn-pen{font-size:0;gap:0}.sn-say textarea{flex:1;min-height:60px}}
/* a phone held sideways, during a question: up in the corner and no wider than the edge of the card, so it lies on no answer, title or clock */
@media(max-height:500px){body:has(.rlb-mathov) #rl-bug{top:2px;transform:none;padding:9px 1px;border-radius:0 8px 8px 0}body:has(.rlb-mathov) #rl-bug .rlm-i{width:18px;height:18px}}
.bug-list{display:grid;gap:12px;max-height:70vh;overflow:auto}.bug{display:grid;grid-template-columns:minmax(120px,260px) minmax(0,1fr);gap:14px;padding:12px;border-radius:10px;border:1px solid var(--line);background:var(--surface2)}.bug.new{border-color:var(--accent)}.bug-pic{padding:0;border:0;background:none;cursor:zoom-in;align-self:start}.bug-pic img{display:block;width:100%;max-height:190px;object-fit:contain;border-radius:7px;background:#000}.bug-t{display:flex;flex-direction:column;gap:5px;min-width:0;grid-column:-2/-1}.bug-t p{margin:0;overflow-wrap:anywhere;white-space:pre-wrap}.bug-t pre{margin:6px 0 0;font-size:12px;white-space:pre-wrap;overflow-wrap:anywhere}.bug-t summary{cursor:pointer;color:var(--muted);font-size:14px}
@media(max-width:560px){.bug{grid-template-columns:1fr}}#bug-big{position:fixed;inset:0;z-index:9000;display:grid;place-items:center;padding:20px;border:0;background:rgba(0,0,0,.85);cursor:zoom-out}#bug-big img{max-width:100%;max-height:calc(100vh - 40px)}`;document.head.append(st)}
