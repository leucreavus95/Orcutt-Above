/* ============================================================
   VOICE POINTS: the teacher says "remove 1 point from Chris for
   disrupting class" or "give table 3 two points" and it's done.
   Speech comes from the browser (Chrome on Android and desktop).
   vParse turns a sentence into an action; nothing in it touches state.
   ============================================================ */
const V_NUM={zero:0,one:1,won:1,a:1,an:1,two:2,to:2,too:2,three:3,tree:3,four:4,for:4,fore:4,five:5,six:6,seven:7,eight:8,ate:8,nine:9,ten:10,
  eleven:11,twelve:12,fifteen:15,twenty:20,couple:2,single:1,once:1};
const V_NEG=['remove','take','took','minus','subtract','lose','loses','deduct','dock','docked','away','negative','penalize','penalty'];
const V_POS=['give','gave','add','plus','award','reward','bonus'];
const V_ALL=['everyone','everybody','whole','all','entire','class'];
const V_SKIP=new Set(['class','students','everyone','during','today','right','now','just','so','he','she','they','them','him','her','remove','take','give','add','points','point','from','to','for','the','a','an','and','table','pod','group','number','because','of','minus','plus','please','with','away','off','in','on','at']);

function vWords(t){return String(t||'').toLowerCase().replace(/[’']/g,'').replace(/[^a-z0-9#\s-]/g,' ').replace(/-/g,' ').split(/\s+/).filter(Boolean)}
function vLev(a,b){if(a===b)return 0;const m=a.length,n=b.length;if(!m||!n)return m||n;let p=Array.from({length:n+1},(_,j)=>j);
  for(let i=1;i<=m;i++){const c=[i];for(let j=1;j<=n;j++)c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));p=c}return p[n]}
// how well a heard word matches a name: 1 exact, a bit less for one slip, 0 no match
function vNameScore(w,name){if(!w||!name)return 0;if(w===name)return 1;if(name.length<4||w.length<3)return 0;
  if(name.endsWith('s')&&w===name.slice(0,-1)||w===name+'s')return .95;   // "Chris's", "Marky's"
  if(w.length>=3&&name.startsWith(w))return .8;   // "Dom" for Dominic
  const d=vLev(w,name);return d<=1?.85:(d===2&&name.length>=7?.7:0)}
const vNum=w=>/^\d+$/.test(w)?+w:(w in V_NUM?V_NUM[w]:null);
const vStem=w=>w.replace(/(ing|ive|ed|ion|ions|s)$/,'').slice(0,6);

/* pool: [{id,name}], pods: number of table pods, behaviors: [{name,pts}]
   returns {ok, kind:'students'|'table', ids, pod, pts, label, unsure:[{word,choices:[ids]}], err} */
function vParse(text,pool,pods,behaviors){
  const raw=String(text||'').trim(),w=vWords(raw);
  if(!w.length)return{ok:false,err:"I didn't hear anything."};
  // reason: whatever comes after "for" / "because" (but not "for" used as the number 4 before "point")
  let cut=-1;
  for(let i=0;i<w.length;i++){if(w[i]==='because'){cut=i;break}
    if(w[i]==='for'&&!/^points?$/.test(w[i+1]||'')&&i>0){cut=i;break}}
  const head=cut<0?w:w.slice(0,cut),why=cut<0?[]:w.slice(cut+1).filter(x=>x!=='being'&&x!=='of');
  // sign
  let sign=0;head.forEach(x=>{if(V_NEG.includes(x))sign=-1;else if(!sign&&V_POS.includes(x))sign=1});
  if(head.includes('lose')||head.includes('loses'))sign=-1;
  // amount: the number just before "point(s)", else any number not used as a table number
  let amt=null,podIdx=-1;
  for(let i=0;i<head.length;i++){
    if(/^(table|pod|group|desk)s?$/.test(head[i])){let j=i+1;if(head[j]==='number'||head[j]==='#')j++;const n=vNum(head[j]);if(n!=null&&n>=1&&n<=pods){podIdx=j;break}}
  }
  for(let i=1;i<head.length;i++)if(/^points?$/.test(head[i])&&i-1!==podIdx){const n=vNum(head[i-1]);if(n!=null&&!(head[i-1]==='a'&&false)){amt=n;break}}
  if(amt==null)for(let i=0;i<head.length;i++){if(i===podIdx)continue;if(/^\d+$/.test(head[i])){amt=+head[i];break}}
  // a behaviour the reason (or the whole sentence) names, never one that points the other way
  let beh=null,best=0;
  const reasonW=(why.length?why:head).filter(x=>!V_SKIP.has(x));
  (behaviors||[]).forEach(b=>{const bw=vWords(b.name).filter(x=>x.length>2);if(!bw.length)return;if(sign&&Math.sign(b.pts)===-sign)return;
    const hit=bw.filter(x=>reasonW.some(r=>r===x||(r.length>3&&x.length>3&&vStem(r)===vStem(x)))).length/bw.length;
    if(hit>best||(hit===best&&hit>0&&beh&&Math.sign(b.pts)===sign&&Math.sign(beh.pts)!==sign)){best=hit;beh=b}});
  if(best<.5)beh=null;
  if(!sign&&beh)sign=Math.sign(beh.pts)||1;
  if(!sign)sign=1;
  if(amt==null&&beh)amt=Math.abs(beh.pts);
  if(amt==null)return{ok:false,err:'How many points? Try "give Chris 2 points for helping".'};
  if(amt<=0||amt>50)return{ok:false,err:`${amt} points seems off. Say a number from 1 to 50.`};
  const pts=sign*amt;
  const reasonTxt=why.join(' ');
  const label=beh?beh.name:(reasonTxt?reasonTxt.charAt(0).toUpperCase()+reasonTxt.slice(1):(pts>0?'Points':'Points taken'));
  // who
  if(podIdx>=0)return{ok:true,kind:'table',pod:vNum(head[podIdx])-1,pts,label,heard:raw};
  const isNameW=x=>!V_SKIP.has(x)&&vNum(x)==null&&!V_NEG.includes(x)&&!V_POS.includes(x)&&!['point','points','lose','loses'].includes(x);
  if(head.some(x=>['everyone','everybody'].includes(x))||(head.includes('whole')&&head.includes('class'))||(head.includes('all')&&(head.includes('students')||head.includes('class'))))
    return{ok:true,kind:'students',ids:pool.map(s=>s.id),all:true,pts,label,heard:raw};
  const people=pool.map(s=>{const p=vWords(s.name);return{id:s.id,first:p[0]||'',last:p[p.length-1]||'',full:p}});
  const ids=[],unsure=[],used=new Set();
  for(let i=0;i<head.length;i++){const x=head[i];if(!isNameW(x))continue;
    let top=0,hits=[];people.forEach(p=>{const sc=vNameScore(x,p.first);if(sc>top){top=sc;hits=[p]}else if(sc&&sc===top)hits.push(p)});
    if(!top)continue;
    if(hits.length>1){ // two students share a first name: use a last name or initial said next
      const nx=head[i+1]||'';const by=hits.filter(p=>p.full.length>1&&(vNameScore(nx,p.last)>=.85||(nx.length===1&&p.last[0]===nx)));
      if(by.length===1){hits=by;i++}}
    if(hits.length===1){if(!used.has(hits[0].id)){used.add(hits[0].id);ids.push(hits[0].id)}}
    else unsure.push({word:x,choices:hits.map(p=>p.id)});
  }
  if(!ids.length&&!unsure.length)return{ok:false,err:`I couldn't find a student's name in "${raw}".`};
  return{ok:true,kind:'students',ids,unsure,pts,label,heard:raw};
}

/* ---------- the Voice tab ---------- */
const VOICE={rec:null,on:false,heard:'',interim:'',done:[],pick:null,err:''};
const vSupported=()=>!!(window.SpeechRecognition||window.webkitSpeechRecognition);
// which class the voice commands go to: one of the teacher's classes, or homeroom
function vClass(){if(ui.vHR)return tblHR();const c=C(ui.vClass)||C(ui.classId)||state.classes[0];return c?tbl(c):null}
function tVoice(){
  const c=vClass(),sup=vSupported();
  const hist=VOICE.done.slice(0,8).map(d=>`<li class="vh${d.undone?' undone':''}"><b class="num ${d.pts<0?'bad':'good'}">${signed(d.pts)}</b><span>${esc(d.who)}<small>${esc(d.label)} · ${new Date(d.t).toLocaleTimeString([], {hour:'numeric',minute:'2-digit'})}</small></span>${d.undone?'<em>Undone</em>':`<button class="btn sm" data-a="vUndo" data-v="${d.id}">Undo</button>`}</li>`).join('');
  const pick=VOICE.pick?`<div class="panel vpick"><b>Which ${esc(VOICE.pick.word)}?</b><div class="row">${VOICE.pick.choices.map(id=>`<button class="btn" data-a="vPick" data-v="${id}">${esc(S(id).name)}</button>`).join('')}<button class="btn" data-a="vPickNo">Cancel</button></div></div>`:'';
  return`<div class="spread"><div><h2>Voice points</h2><p class="muted">Tap the mic and say what happened. It saves right away, and you can undo it.</p></div>
    <div class="row">${state.classes.map(k=>`<button class="pill" data-a="vClass" data-v="${k.id}" aria-pressed="${!ui.vHR&&c&&c.id===k.id}">${esc(k.name)}</button>`).join('')}<button class="pill" data-a="vHome" aria-pressed="${!!ui.vHR}">Homeroom</button></div></div>
   <div class="vbox">
     <button class="vmic${VOICE.on?' on':''}" data-a="vMic" ${sup?'':'disabled'} aria-label="${VOICE.on?'Stop listening':'Tap and speak'}"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3M8.5 21h7"/></svg></button>
     <p class="vstate" aria-live="polite">${VOICE.on?'Listening…':sup?'Tap and speak':'Voice needs Chrome. You can type instead.'}</p>
     <p class="vheard">${esc(VOICE.on?(VOICE.interim||VOICE.heard):VOICE.heard)}</p>
     ${VOICE.err?`<p class="bad vmsg" role="alert">${esc(VOICE.err)}</p>`:''}
     ${pick}
     <form class="vtype" data-c="vType"><input id="v-txt" type="text" placeholder="Or type it: give table 3 two points" autocomplete="off"><button class="btn" type="submit">Go</button></form>
   </div>
   ${hist?`<h3 style="margin-top:14px">Just now</h3><ul class="vhist">${hist}</ul>`:''}
   <div class="vhelp muted" style="margin-top:16px"><b>Say things like</b><ul>
     <li>"Remove 1 point from Chris for disrupting class"</li><li>"Give Mia and Jacob 2 points for helping"</li>
     <li>"Give table 3 two points"</li><li>"Take a point from table 5"</li><li>"Give everyone 1 point for working hard"</li></ul>
     <p>Names come from ${esc(c?c.name:'this class')}. A reason that matches one of your behaviors uses that behavior.</p></div>`;
}
function vRun(text){
  VOICE.err='';VOICE.pick=null;VOICE.heard=text;
  const c=vClass();if(!c){VOICE.err='Add a class first.';return render()}
  const pool=tPool(c).map(s=>({id:s.id,name:s.name}));
  const r=vParse(text,pool,POD_N,state.behaviors);
  if(!r.ok){VOICE.err=r.err;vBuzz(false);return render()}
  if(r.kind==='table'){c.tpts[r.pod]+=r.pts;save();
    vLog({kind:'table',cls:c.hr?'hr':c.id,pod:r.pod,pts:r.pts,label:r.label,who:'Table '+(r.pod+1)});vBuzz(true);return render()}
  if(r.ids.length)vGive(r.ids,r.pts,r.label,r.all?'Everyone in '+c.name:null);
  if(r.unsure&&r.unsure.length){const u=r.unsure[0];VOICE.pick={word:u.word,choices:u.choices,pts:r.pts,label:r.label}}
  vBuzz(true);render();
}
function vGive(ids,pts,label,whoLabel){
  const g=applyPoints(ids,label,pts,'Voice');
  vLog({kind:'students',g,pts,label,who:whoLabel||ids.map(id=>S(id).name).join(', ')});
}
function vLog(d){d.id=uid();d.t=Date.now();VOICE.done.unshift(d);if(VOICE.done.length>30)VOICE.done.length=30;toast(`${signed(d.pts)} ${d.who} · ${d.label}`)}
function vBuzz(ok){try{navigator.vibrate&&navigator.vibrate(ok?40:[60,60,60])}catch(e){}}
function vListen(){
  const R=window.SpeechRecognition||window.webkitSpeechRecognition;if(!R)return;
  if(VOICE.on&&VOICE.rec){VOICE.rec.stop();return}
  const rec=new R();VOICE.rec=rec;rec.lang='en-US';rec.interimResults=true;rec.maxAlternatives=1;rec.continuous=false;
  VOICE.on=true;VOICE.interim='';VOICE.err='';let final='';
  rec.onresult=e=>{let t='';for(let i=e.resultIndex;i<e.results.length;i++){if(e.results[i].isFinal)final+=e.results[i][0].transcript;else t+=e.results[i][0].transcript}
    VOICE.interim=final+t;const el=document.querySelector('.vheard');if(el)el.textContent=VOICE.interim};
  rec.onerror=e=>{VOICE.err=e.error==='not-allowed'||e.error==='service-not-allowed'?'The microphone is blocked. Allow it for this site in Chrome\'s settings.':e.error==='no-speech'?"I didn't hear anything. Tap and try again.":'Voice stopped: '+e.error};
  rec.onend=()=>{VOICE.on=false;VOICE.rec=null;if(final.trim())vRun(final.trim());else render()};
  try{rec.start()}catch(e){VOICE.on=false;VOICE.err='Could not start the microphone.'}
  render();
}
const VOICE_ACTIONS={
  vMic(){vListen()},
  vClass(d){ui.vHR=false;ui.vClass=d.v;VOICE.pick=null;render()},
  vHome(){ui.vHR=true;VOICE.pick=null;render()},
  vPick(d){const p=VOICE.pick;if(!p)return;VOICE.pick=null;vGive([d.v],p.pts,p.label);render()},
  vPickNo(){VOICE.pick=null;render()},
  vUndo(d){const x=VOICE.done.find(y=>y.id===d.v);if(!x||x.undone)return;
    if(x.kind==='table'){const c=x.cls==='hr'?tblHR():tbl(C(x.cls));if(c){c.tpts[x.pod]-=x.pts;save()}}
    else undoGroup(x.g);
    x.undone=true;toast('Undone');render()},
};
if(typeof module!=='undefined')module.exports={vParse};
