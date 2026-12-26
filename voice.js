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
// words beside a name that aren't one
const V_NOTNAME=new Set(['also','too','then','each','both','apiece','student','kid','kids','boys','girls','boy','girl','partner','partners','friend','friends','buddy','teammate','thank','thanks','you','your','his','their','my','our','me','mister','mr','mrs','ms','miss','good','great','nice','job','work','extra','more','get','gets','got','have','has','well','okay','ok','hey','um','uh','all','whole']);
const V_BUT=['except','excluding','besides','but','without'];
// a number that can't be another word: "to", "for", "a" and "won" may be
const vSure=x=>/^\d+$/.test(x||'')||['one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve','fifteen','twenty'].includes(x);
const vStem=w=>w.replace(/(ing|ive|ed|ion|ions|s)$/,'').slice(0,6);

/* pool: [{id,name}], pods: number of table pods, behaviors: [{name,pts}]
   returns {ok, kind:'students'|'table', ids, pods:[...], pts, label, unsure:[{word,choices:[ids]}], err} */
// "Take 2 points from Ana and give Ben 1 point" is two sentences: cuts at an "and" with an amount before it and a new amount after it.
// A part without a word like give or take means the same as the one before it. Gives back a list of texts
function vSplit(text){
  const w=vWords(text),out=[];let from=0,verb='';
  const isVerb=x=>V_POS.includes(x)||V_NEG.includes(x),table=x=>/^(table|pod|group|desk)s?$/.test(x||'');
  const amount=(a,b)=>{for(let i=a;i<b;i++)if(/^points?$/.test(w[i+1]||'')&&i+1<b&&vNum(w[i])!=null||vSure(w[i])&&/^(from|to)$/.test(w[i+1]||'')&&!table(w[i-1]))return true;return false};
  const put=(a,b)=>{const p=w.slice(a,b),v=p.find(isVerb);if(v)verb=V_NEG.includes(v)?'take':'give';out.push(v||!verb?p.join(' '):verb+' '+p.join(' '))};
  for(let i=1;i<w.length-1;i++){if(w[i]!=='and'&&w[i]!=='then'||!amount(from,i))continue;
    let j=i+1;while(['and','then','also'].includes(w[j]))j++;
    let end=j;while(end<w.length&&!isVerb(w[end]))end++;
    const why=w.slice(from,i).some((x,k,l)=>x==='because'||x==='for'&&k&&!/^points?$/.test(l[k+1]||''));   // inside a reason only a new give or take starts a new sentence
    if(isVerb(w[j])?!amount(j,w.length):why||!amount(j,end))continue;
    put(from,i);from=j;i=j}
  if(!out.length)return[String(text||'').trim()];
  put(from,w.length);return out;
}
function vParse(text,pool,pods,behaviors){
  const raw=String(text||'').trim(),w=vWords(raw).filter((x,i,l)=>!(x==='for'&&V_BUT.includes(l[i-1])));   // "except for Ben"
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
  let amt=null,at=-1,podIdx=-1;const tables=[],inTable=new Set();   // at: where the amount is
  for(let i=0;i<head.length;i++){
    if(/^(table|pod|group|desk)s?$/.test(head[i])){let j=i+1;if(head[j]==='number'||head[j]==='#')j++;const n=vNum(head[j]);if(n==null||j+1===head.length&&!vSure(head[j])||!vSure(head[j])&&/^points?$/.test(head[j+1]||''))continue;
      // "table 3 and 4", "tables 3, 4 and 5"
      for(;;){if(podIdx<0)podIdx=j;inTable.add(j);const t=vNum(head[j]);if(!(t>=1&&t<=pods))return{ok:false,err:`There is no table ${t}. Say a number from 1 to ${pods}.`};if(!tables.includes(t-1))tables.push(t-1);
        const k=head[j+1]==='and'?j+2:/s$/.test(head[i])?j+1:-1;if(k<0||!vSure(head[k])||/^points?$/.test(head[k+1]||''))break;j=k}}
  }
  for(let i=1;i<head.length;i++)if(/^points?$/.test(head[i])&&!inTable.has(i-1)){const n=vNum(head[i-1]);if(n!=null&&!(head[i-1]==='a'&&false)){amt=n;at=i-1;break}}
  if(amt==null)for(let i=0;i<head.length;i++){if(inTable.has(i))continue;if(/^\d+$/.test(head[i])){amt=+head[i];at=i;break}}
  if(head.filter((x,i)=>/^points?$/.test(x)&&i&&!inTable.has(i-1)&&vNum(head[i-1])!=null).length>1)return{ok:false,err:'I heard more than one amount. Say them one after the other.'};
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
  const isNameW=x=>!V_SKIP.has(x)&&vNum(x)==null&&!V_NEG.includes(x)&&!V_POS.includes(x)&&!['point','points','lose','loses'].includes(x);
  const people=pool.map(s=>{const p=vWords(s.name);return{id:s.id,first:p[0]||'',last:p[p.length-1]||'',full:p}});
  // the students named from word a on. lost: names nobody has, in a list with "and"
  const who=(a,all)=>{
    const ids=[],unsure=[],lost=[],used=new Set();let near=[];   // near: the names of who was found just before, so a last name isn't lost
    const fit=x=>{let top=0,hits=[];if(x&&isNameW(x))people.forEach(p=>{const sc=vNameScore(x,p.first);if(sc>top){top=sc;hits=[p]}else if(sc&&sc===top)hits.push(p)});return hits};
    // names stand before the amount, or after "to" and "from". What else follows the amount is a reason
    const place=i=>all||at<0||i<at||head.slice(at+1,i).some((x,k)=>x==='from'||x==='to'),list=head.some((x,i)=>x==='and'&&place(i));
    for(let i=a;i<head.length;i++){const x=head[i];if(!isNameW(x))continue;let hits=fit(x);
      if(!hits.length){if(x.length>1&&place(i)&&!V_NOTNAME.has(x)&&!V_BUT.includes(x)&&!near.some(n=>vNameScore(x,n))&&(all||list&&(head[i-1]==='and'||head[i+1]==='and'||!near.length&&fit(head[i+1]).length)))lost.push(x);if(all)near=[];continue}
      near=hits.flatMap(p=>p.full);
      if(hits.length>1){ // two students share a first name: use a last name or initial said next
        const nx=head[i+1]||'';const by=hits.filter(p=>p.full.length>1&&(vNameScore(nx,p.last)>=.85||(nx.length===1&&p.last[0]===nx)));
        if(by.length===1){hits=by;i++}}
      if(hits.length===1){if(!used.has(hits[0].id)){used.add(hits[0].id);ids.push(hits[0].id)}}
      else unsure.push({word:x,choices:hits.map(p=>p.id)});
    }
    return{ids,unsure,lost}};
  const cap=x=>x[0].toUpperCase()+x.slice(1);
  if(tables.length){
    if(head.includes('and')&&who(0).ids.length&&head.some((x,i)=>x==='and'&&!inTable.has(i-1)&&!inTable.has(i+1)&&(/^(table|pod|group|desk)s?$/.test(head[i+1]||'')||who(i+1).ids.length)))return{ok:false,err:'Say tables and students one after the other, not together.'};
    return{ok:true,kind:'table',pod:tables[0],pods:tables,pts,label,heard:raw}}
  const every=head.findIndex((x,i)=>x==='everyone'||x==='everybody'||x==='whole'&&head.includes('class')||x==='all'&&(head.includes('students')||head.includes('class')));
  if(every>=0){
    const but=head.findIndex((x,i)=>i>every&&V_BUT.includes(x));
    if(but<0)return{ok:true,kind:'students',ids:pool.map(s=>s.id),all:true,pts,label,heard:raw};
    // the names right behind "except", up to the amount
    const stop=at>but?at:head.length,keep=head.length;head.length=stop;const no=who(but+1,true);head.length=keep;
    if(no.unsure.length)return{ok:false,err:`Two students are called ${cap(no.unsure[0].word)}. Say the last name too. Nobody got points.`};
    if(no.lost.length||!no.ids.length)return{ok:false,err:`I couldn't find ${no.lost.length?no.lost.map(x=>`"${cap(x)}"`).join(' or '):'who to leave out'}. Nobody got points.`};
    return{ok:true,kind:'students',ids:pool.map(s=>s.id).filter(i=>!no.ids.includes(i)),all:true,but:no.ids,pts,label,heard:raw}}
  const{ids,unsure,lost}=who(0);
  if(!ids.length&&!unsure.length)return{ok:false,err:`I couldn't find a student's name in "${raw}".`};
  return{ok:true,kind:'students',ids,unsure,lost,pts,label,heard:raw};
}

/* ---------- the mic on the Class page ---------- */
const VOICE={rec:null,on:false,heard:'',interim:'',done:[],pick:null,err:''};
const vSupported=()=>!!(window.SpeechRecognition||window.webkitSpeechRecognition);
// voice commands go to the class open on the Class page (or homeroom)
function vClass(){return tCur()||null}
function tVoice(){
  // somebody in the question may have been removed since
  while(VOICE.pick&&!(VOICE.pick.choices=VOICE.pick.choices.filter(S)).length)vNext(VOICE.pick);
  const sup=vSupported(),pick=VOICE.pick?`<div class="vpick"><b>Which ${esc(VOICE.pick.word)}?</b><div class="row">${VOICE.pick.choices.map(id=>`<button class="btn sm" data-a="vPick" data-v="${id}">${esc(S(id).name)}</button>`).join('')}<button class="btn sm" data-a="vPickNo">Cancel</button></div></div>`:'';
  return`<div class="panel vbox"><div class="vtop">
     <button class="vmic${VOICE.on?' on':''}" data-a="vMic" ${sup?'':'disabled'} aria-label="${VOICE.on?'Stop listening':'Tap and speak'}"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3M8.5 21h7"/></svg></button>
     <div><p class="vstate" aria-live="polite">${VOICE.on?'Listening…':sup?'Tap and speak':'Voice needs Chrome'}</p><p class="vheard">${esc(VOICE.on?(VOICE.interim||VOICE.heard):VOICE.heard)}</p></div></div>
     ${VOICE.err?`<p class="bad vmsg" role="alert">${esc(VOICE.err)}</p>`:''}
     ${pick}
     <form class="vtype" data-c="vType"><input id="v-txt" type="text" placeholder="Give table 3 two points" aria-label="Type points" autocomplete="off"><button class="btn" type="submit">Go</button></form>
     <details class="vhelp muted"><summary>What to say</summary><ul>
     <li>"Remove 1 point from Chris for disrupting class"</li><li>"Give Mia and Jacob 2 points for helping"</li>
     <li>"Take a point from table 5"</li><li>"Give tables 3 and 4 two points"</li><li>"Give everyone except Ben 1 point"</li><li>"Take 2 points from Ana and give Ben 1 point"</li><li>"Give everyone 1 point for working hard"</li></ul></details></div>`;
}
// the next name that fits more than one student
function vNext(p){const[u,...rest]=p.rest||[];VOICE.pick=u?{...p,...u,rest}:null}
function vRun(text){
  const box=document.getElementById('v-txt');if(box)box.value='';
  VOICE.err='';VOICE.pick=null;VOICE.heard=text;
  const c=vClass();if(!c){VOICE.err='Add a class first.';return render()}
  const pool=tPool(c).map(s=>({id:s.id,name:s.name}));
  // all of it is understood first, so half a sentence never counts
  const all=vSplit(text).map(x=>vParse(x,pool,POD_N,state.behaviors)),bad=all.find(r=>!r.ok);
  if(bad){VOICE.err=bad.err+(all.length>1&&!/Nobody got/.test(bad.err)?' Nobody got points.':'');vBuzz(false);return render()}
  const ask=[],lost=[];
  for(const r of all){
    if(r.kind==='table'){for(const i of r.pods){c.tpts[i]+=r.pts;vLog({kind:'table',cls:c.hr?'hr':c.id,pod:i,pts:r.pts,label:r.label,who:'Table '+(i+1)})}save();continue}
    if(r.ids.length)vGive(r.ids,r.pts,r.label,r.all?'Everyone in '+c.name+(r.but?' except '+r.but.map(id=>S(id).name).join(' and '):''):null);
    (r.unsure||[]).forEach(u=>ask.push({...u,pts:r.pts,label:r.label}));lost.push(...(r.lost||[]));
  }
  if(ask.length)VOICE.pick={...ask[0],rest:ask.slice(1)};
  if(lost.length)VOICE.err=`I couldn't find ${lost.map(x=>`"${x[0].toUpperCase()+x.slice(1)}"`).join(' or ')} in this class.`;
  vBuzz(!VOICE.err);render();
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
  vPick(d){const p=VOICE.pick;if(!p)return;vGive([d.v],p.pts,p.label);vNext(p);render()},
  vPickNo(){if(VOICE.pick)vNext(VOICE.pick);render()},
  vUndo(d){const x=VOICE.done.find(y=>y.id===d.v);if(!x||x.undone)return;
    if(x.kind==='table'){const c=x.cls==='hr'?tblHR():tbl(C(x.cls));if(c){c.tpts[x.pod]-=x.pts;save()}}
    else undoGroup(x.g);
    x.undone=true;toast('Undone');render()},
};
if(typeof module!=='undefined')module.exports={vParse,vSplit};
