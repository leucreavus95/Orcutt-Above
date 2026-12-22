/* A small whiteboard for working out a question: <rl-pad k="key"></rl-pad>.
   Draws with a finger, a pen or the mouse. The work is kept under its key, so a screen that draws
   itself again (after an answer, or when a phone turns) keeps it. With the fold attribute it starts
   as a button. Nothing drawn is saved or sent anywhere. */
(function(){
const KEEP=new Map(); // key -> {s: strokes, open}. A stroke is {c: colour or null for the eraser, p: [x, y, …]} as shares of the board's width
const INK=[['#1d2433','Black'],['#1f63d6','Blue'],['#d0263f','Red']],PEN=3,RUB=30;
class RlPad extends HTMLElement{
  connectedCallback(){
    if(this.cv)return;
    const k=this.getAttribute('k')||'';
    if(!KEEP.has(k)){KEEP.set(k,{s:[],open:!this.hasAttribute('fold')});if(KEEP.size>6)KEEP.delete(KEEP.keys().next().value)}
    this.d=KEEP.get(k);this.ink=INK[0][0];
    this.innerHTML=`<button type="button" class="pad-open">✎ Whiteboard</button><div class="pad-box"><div class="pad-bar">${INK.map(([c,n])=>`<button type="button" class="pad-ink" data-ink="${c}" style="--ic:${c}" aria-label="${n} pen" title="${n} pen"></button>`).join('')}<button type="button" data-ink="">Eraser</button><span></span><button type="button" data-do="undo">Undo</button><button type="button" data-do="clear">Clear</button></div><div class="pad-area"><canvas aria-label="Whiteboard for your work"></canvas><i>Work it out here</i></div></div>`;
    this.cv=this.querySelector('canvas');this.g=this.cv.getContext('2d');
    this.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;e.stopPropagation();b.blur();
      if(b.classList.contains('pad-open'))this.d.open=true;
      else if(b.dataset.ink!=null)this.ink=b.dataset.ink||null;
      else if(b.dataset.do==='undo')this.d.s.pop();
      else this.d.s.length=0;
      this.show()});
    const cv=this.cv;let id=null;
    const at=e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.width]};
    cv.addEventListener('pointerdown',e=>{if(id!=null||e.button)return;e.preventDefault();id=e.pointerId;try{cv.setPointerCapture(id)}catch(_){}
      const s={c:this.ink,p:at(e)};this.d.s.push(s);this.stroke(s,0);this.hint()});
    cv.addEventListener('pointermove',e=>{if(e.pointerId!==id)return;const s=this.d.s[this.d.s.length-1];if(!s)return;const from=s.p.length-2;
      for(const q of(e.getCoalescedEvents&&e.getCoalescedEvents().length?e.getCoalescedEvents():[e]))s.p.push(...at(q));this.stroke(s,from)});
    const up=e=>{if(e.pointerId===id)id=null};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
    this.ro=new ResizeObserver(()=>this.fit());this.ro.observe(cv);this.show()}
  disconnectedCallback(){if(this.ro)this.ro.disconnect()}
  hint(){this.querySelector('.pad-area i').hidden=this.d.s.length>0}
  show(){this.classList.toggle('open',this.d.open);this.querySelectorAll('[data-ink]').forEach(b=>b.setAttribute('aria-pressed',(b.dataset.ink||null)===this.ink));this.hint();this.fit()}
  fit(){const w=this.cv.clientWidth,h=this.cv.clientHeight,r=Math.min(2,window.devicePixelRatio||1);if(!w||!h)return;
    this.W=w;this.cv.width=Math.round(w*r);this.cv.height=Math.round(h*r);this.g.setTransform(r,0,0,r,0,0);this.d.s.forEach(s=>this.stroke(s,0))}
  // draws a stroke from its point number `from` (counted in numbers, two a point) to its end
  stroke(s,from){const g=this.g,W=this.W,p=s.p;if(!W)return;g.globalCompositeOperation=s.c?'source-over':'destination-out';g.strokeStyle=s.c||'#000';g.lineWidth=s.c?PEN:RUB;g.lineCap=g.lineJoin='round';
    g.beginPath();g.moveTo(p[from]*W,p[from+1]*W);if(p.length-from<=2)g.lineTo(p[from]*W+.01,p[from+1]*W);for(let i=from+2;i<p.length;i+=2)g.lineTo(p[i]*W,p[i+1]*W);g.stroke()}
}
customElements.define('rl-pad',RlPad);
const st=document.createElement('style');st.textContent=`
rl-pad{display:block;width:100%;min-width:0}rl-pad .pad-box{display:none}rl-pad.open .pad-box{display:flex;flex-direction:column;gap:6px;height:100%}rl-pad.open .pad-open{display:none}
rl-pad button{font:600 14px/1 var(--body);color:#f4efe7;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.16);border-radius:9px;padding:0 12px;min-height:36px;cursor:pointer}
rl-pad button[aria-pressed=true]{outline:2px solid #ffd60a;outline-offset:1px}
.rl-made rl-pad{--ph:140px}
.pad-bar{display:flex;gap:7px;align-items:center}.pad-bar span{flex:1}
rl-pad .pad-ink{width:36px;padding:0;background:radial-gradient(circle,var(--ic) 0 9px,#fbfaf5 10px)}
.pad-area{position:relative;flex:1 1 var(--ph,190px);min-height:0;border-radius:10px;overflow:hidden;background:#fbfaf5}
.pad-area canvas{position:absolute;inset:0;width:100%;height:100%;touch-action:none;cursor:crosshair}
.pad-area i{position:absolute;left:12px;top:10px;font-style:normal;font-size:14px;color:#6d6a75;pointer-events:none}.pad-area i[hidden]{display:none}`;
document.head.appendChild(st);
})();
