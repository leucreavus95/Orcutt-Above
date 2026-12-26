/* ============================================================
   LESSON RULES: everything about a digital lesson that needs no page.
   Reads the text markup, finds the pen marks inside the narration, scores
   answers, keeps quiz answers away from students, and checks a lesson for
   mistakes. lesson.js uses it in the browser, tools/lesson in Node.
   ============================================================ */
const LessonRules=(()=>{
  const KINDS=['text','big','table','list','cards','work','bar','graph','bars','picture','line','solid','ask'];
  // the measurements each solid can show
  const SOLIDS={cylinder:['r','d','h'],cone:['r','d','h'],sphere:['r','d'],hemisphere:['r','d'],box:['l','w','h']};
  const ASKS=['number','choice','sort','pair','text'];
  const WHO=['I DO','WE DO','TURN & TALK','YOU DO'];
  const MARK=/\{([^{}]+)\}/g;

  /* ---------- text on the page ---------- */
  const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  // [[word]] is a blank, **word** is bold, {3/4} is a stacked fraction
  const blanksIn=t=>[...String(t??'').matchAll(/\[\[(.+?)\]\]/g)].map(m=>m[1]);
  // Exponents are written in lessons as small characters: 10⁻³
  const UP={'⁰':0,'¹':1,'²':2,'³':3,'⁴':4,'⁵':5,'⁶':6,'⁷':7,'⁸':8,'⁹':9,'⁻':'−','⁺':'+','ⁿ':'n','ᵐ':'m','ˣ':'x'},up=s=>[...s].map(c=>UP[c]).join('');
  // A minus stays on the line with its number.
  const EX='[⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺ⁿᵐˣ]+',held=new RegExp(`(?:<span class="tp">\\(</span>(?:(?!class="tp").)*<span class="tp">\\)</span>|\\([^()<>]{1,24}\\)|\\((?:[^()<>]|<span class="nb">[^<>]*</span>)*\\)|[\\w.,]*\\w)${EX}|\\([^()<>]{1,14}\\)`,'g');   // a base and its exponent, or a short group: kept on one line
  // a root sign with its bar over the whole number
  const root=(k,t)=>`<span class="root">${k==='∛'?'<i>3</i>':''}<span class="sr">${k}</span><svg viewBox="0 0 10 20" preserveAspectRatio="none" aria-hidden="true"><path d="M.5 12.5 3 11l3 8L9.6.5"/></svg><span class="rb">${t}</span></span>`;
  const inline=t=>esc(t).replace(/−(?:[√∛](?:\(\{[^{}]+\}\)|[\w.,]*\w)|\[\[.+?\]\]|\{[^{}]+\}|\$?[\w.,]*\w)|\?π/g,'<span class="nb">$&</span>').replace(/\*\*(.+?)\*\*/g,'<b>$1</b>').replace(/\{([^{}/]+)\/([^{}/]+)\}/g,'<span class="frac"><span>$1</span><span class="sr">/</span><span>$2</span></span>')
    .replace(/(\(?)([√∛])(?:\(([^()]+)\)|(\d+(?:,\d{3})*(?:\.\d+)?|\.\d+|[a-z](?![a-z])))((?:\)[⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺ⁿᵐˣ]*)?[.,;:?!]?)/gi,(m,open,k,a,b,end)=>open||end?`<span class="nb">${open}${root(k,a||b)}${end}</span>`:root(k,a||b))   // with what touches it, so no line breaks between
    .replace(/\(([^()]*?class="frac"[^()]*)\)/g,'<span class="tp">(</span>$1<span class="tp">)</span>')   // parentheses as tall as the fraction in them
    .replace(held,'<span class="nb">$&</span>')
    .replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺ⁿᵐˣ]+/g,m=>`<sup><span class="sr">^</span>${up(m)}</sup>`);
  const plain=t=>String(t??'').replace(/\*\*/g,'').replace(/\[\[(.+?)\]\]/g,'$1').replace(/\{([^{}/]+)\/([^{}/]+)\}/g,'$1/$2');

  // The way a math sentence is said out loud, for the browser's reading voice
  const FRAC={'1/2':'one half','1/3':'one third','2/3':'two thirds','1/4':'one fourth','3/4':'three fourths'},ORD={2:'half',3:'third',4:'fourth',5:'fifth',6:'sixth',7:'seventh',8:'eighth',9:'ninth',10:'tenth',12:'twelfth',16:'sixteenth',20:'twentieth',32:'thirty-second',100:'hundredth'};
  const frac=(a,b)=>FRAC[a+'/'+b]||(/^\d+$/.test(a)&&ORD[b]?`${a} ${a==='1'?ORD[b]:b==='2'?'halves':ORD[b]+'s'}`:`${a} over ${b}`);
  const spoken=t=>String(t??'').replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺ⁿᵐˣ]+/g,m=>m==='²'?' squared ':m==='³'?' cubed ':` to the power of ${up(m).replace('−','negative ').replace('+',' plus ')} `).replace(/\*\*/g,'').replace(/\[\[(.+?)\]\]/g,'blank').replace(/(\d?)\{([^{}/]+)\/([^{}/]+)\}(?=(\s*[a-zπ(](?![a-z]))?)/g,(m,n,a,b,next)=>`${n&&n+' and'} ${frac(a,b)} ${next&&!/^\s/.test(next)?'times ':''}`)
    .replace(/√/g,' the square root of ').replace(/∛/g,' the cube root of ').replace(/_{2,}/g,'blank').replace(/\?\s*π/g,'what number times pi').replace(/=\s*\?/g,'equals what?').replace(/([\w)π.%])\s+−\s+/g,'$1 minus ').replace(/([\w)π])−(?=[\w({])/g,'$1 minus ').replace(/−/g,' negative ')
    .replace(/\)\s*\(/g,') times (').replace(/\((\s*(?:negative )?[\w.]+),(\s*(?:negative )?[\w.]+)\)/g,'the point $1, $2').replace(/[×·]/g,' times ').replace(/÷/g,' divided by ').replace(/\+/g,' plus ').replace(/=/g,' equals ').replace(/≤/g,' is less than or equal to ').replace(/≥/g,' is greater than or equal to ').replace(/</g,' is less than ').replace(/>/g,' is greater than ').replace(/≈/g,' is about ').replace(/→/g,' goes to ')
    .replace(/π/g,' pi ').replace(/°\s*C\b/g,' degrees Celsius').replace(/°\s*F\b/g,' degrees Fahrenheit').replace(/°/g,' degrees').replace(/(\d)\s*([a-z])\b(?!')/g,'$1 $2').replace(/\b(\d[\d.,]*) (cm|mL|ft|kg|mpg|mph|km)\b/g,(m,n,u)=>`${n} ${{cm:'centimeters',mL:'milliliters',ft:'feet',kg:'kilograms',mpg:'miles per gallon',mph:'miles per hour',km:'kilometers'}[u]}`)
    .replace(/\s+([.,?!])/g,'$1').replace(/\s+/g,' ').trim();
  // a whole question: its words, then what there is to pick from
  const aloud=q=>[spoken(q.q),...(q.choices||q.items||[]).map(c=>spoken(typeof c==='string'?c:c&&c.label||''))].filter(Boolean).map(s=>/[.?!…]$/.test(s)?s:s+'.').join(' ');

  // Every place the pen can write or mark in a block: address -> what is written there ('' when it is only marked).
  function spots(b){
    const out={};let n=0;const blanks=t=>blanksIn(t).forEach(w=>out[`${b.id}.${++n}`]=w);
    if(b.type==='text'||b.type==='big')blanks(b.text);
    if(b.type==='table')(b.rows||[]).forEach((r,i)=>{r.forEach(blanks);out[`${b.id}.r${i+1}`]=''});
    if(b.type==='list')(b.items||[]).forEach((t,i)=>{blanks(t);out[`${b.id}.i${i+1}`]=''});
    if(b.type==='cards')(b.cards||[]).forEach((c,i)=>{blanks(c.body);out[`${b.id}.c${i+1}`]=''});
    if(b.type==='work')(b.lines||[]).forEach((t,i)=>out[`${b.id}.${i+1}`]=t);
    if(b.type==='bar'){(b.ticks||[]).forEach((t,i)=>out[`${b.id}.${i+1}`]=t.label);out[`${b.id}.fill`]=b.fillLabel||'fill'}
    if(b.type==='graph'){(b.lines||[]).forEach((l,i)=>out[`${b.id}.l${i+1}`]=l.label||'line');(b.paths||[]).forEach((p,i)=>out[`${b.id}.k${i+1}`]=p.label||'path');(b.points||[]).forEach((p,i)=>out[`${b.id}.p${i+1}`]=p.label||'point');if(b.dots)out[`${b.id}.d`]=''}
    if(b.type==='bars')(b.bars||[]).forEach((q,i)=>out[`${b.id}.k${i+1}`]='');
    if(b.type==='line'){(b.arrows||[]).forEach((a,i)=>out[`${b.id}.a${i+1}`]=a.label||'arrow');(b.points||[]).forEach((p,i)=>out[`${b.id}.p${i+1}`]=p.label||'point')}
    if(b.type==='solid'){for(const k in b.labels||{})out[`${b.id}.${k}`]=b.labels[k];(b.items||[]).forEach((q,i)=>out[`${b.id}.k${i+1}`]=q.cap||q.shape)}
    out[b.id]='';
    return out;
  }
  const pageSpots=step=>Object.assign({},...(step.page||[]).map(spots));

  /* ---------- narration ---------- */
  // "the {v.1} correct value" -> what is said, and each mark with the place in the words where it starts
  function readCue(c){
    if(c&&typeof c==='object')return{ask:c.ask,say:'',marks:[]};
    const marks=[];let say='',last=0;
    for(const m of String(c).matchAll(MARK)){
      say+=c.slice(last,m.index);last=m.index+m[0].length;
      const p=m[1].trim().split(/\s+/),act=p.length>1?p[0]:'write',to=p[p.length-1];
      say=say.replace(/\s+$/,' ');marks.push({act,to,at:say.length});
    }
    say+=c.slice(last);
    // taking a mark out can leave two spaces; keep the places in step with the text
    let out='';const map=[];
    for(const ch of say){map.push(out.length);if(!(ch===' '&&(!out||out.endsWith(' '))))out+=ch}
    map.push(out.length);marks.forEach(m=>m.at=map[m.at]);
    return{say:out.trimEnd(),marks};
  }

  /* ---------- answers ---------- */
  // "3/4", "1 1/2", "-2.5", "20%", "$1,200" -> a number, or null
  function toNum(v){
    if(typeof v==='number')return isFinite(v)?v:null;
    let s=String(v??'').trim().replace(/[−–—]/g,'-').replace(/[$,%]/g,'').replace(/\s*[a-z°]+\.?$/i,'').trim().replace(/^[a-z]\s*=\s*/i,'').replace(/^([-+])\s+/,'$1');
    let m=s.match(/^([-+]?)(?:(\d+)\s+)?(\d+)\s*\/\s*(\d+)$/);
    if(m)return +m[4]?(m[1]==='-'?-1:1)*((+m[2]||0)+m[3]/m[4]):null;
    return /^[-+]?(\d+\.?\d*|\.\d+)$/.test(s)?+s:null;
  }
  const near=(a,b,tol)=>a!=null&&Math.abs(a-b)<=(+tol||0)+(b?Math.min(1e-9,Math.abs(b)*1e-6):1e-9);
  const isBlank=(q,v)=>v==null||v===''||(q.type==='pair'&&(!Array.isArray(v)||v.length<2||v.some(x=>x==null||x==='')))||(q.type==='sort'&&(!Array.isArray(v)||q.items.some((_,i)=>v[i]==null)));
  // true, false, or null when a person has to read it
  function isRight(q,v){
    if(isBlank(q,v))return false;
    if(q.type==='number'){
      // "10 to what exponent?": the whole power, typed as 10^-7, is fine too
      const p=String(v).replace(/[−–—]/g,'-').match(/^\s*\(?([\w.]+)\)?\s*\^\s*\(?\s*([-+]?\d+)\s*\)?\s*$/);
      return near(toNum(p&&q.q.includes(p[1]+' to what exponent')?p[2]:v),q.answer,q.tol)}
    if(q.type==='choice')return +v===q.answer;
    if(q.type==='pair')return q.answer.every((a,i)=>near(toNum(v[i]),a,q.tol));
    if(q.type==='sort')return q.answer.every((a,i)=>+v[i]===a);
    return null;
  }
  // An ask block on a page is a question whose kind is the question's type
  const asQ=b=>({...b,type:b.kind});
  // The kind sentence for a mistake the lesson expected, or ''
  function whyWrong(q,v){
    const w=q.wrong||{};
    if(q.type==='number'){const n=toNum(v);for(const k in w){const x=toNum(k);if(near(n,x,Math.max(+q.tol||0,Math.min(.051,Math.abs(x)*.05))))return w[k]}return''}   // room for rounding, less for small numbers
    if(q.type==='pair'){for(const k in w){const p=k.replace(/[()]/g,'').split(',').map(toNum);if(p.every((x,i)=>x!=null&&near(toNum(v[i]),x,q.tol)))return w[k]}return''}
    return w[String(v)]||'';
  }
  const showAnswer=(q,v)=>q.type==='choice'?q.choices[v]??'':q.type==='pair'?(Array.isArray(v)?`(${v.join(', ')})`:''):q.type==='sort'?q.items.map((t,i)=>`${plain(t)}: ${plain(q.bins[(v||[])[i]]??'?')}`).join(', '):v==null||v===''?'':`${v}${typeof v==='number'&&q.unit?(q.unit==='%'?'':' ')+q.unit:''}`;
  // Marks for a finished quiz: {id:{ok:true|false|null}}. Marks a teacher set by hand stay.
  function markQuiz(quiz,given,old){
    const m={};for(const q of quiz){const o=(old||{})[q.id],ok=q.type==='text'?(o&&o.ok!=null?o.ok:isBlank(q,(given||{})[q.id])?false:null):isRight(q,(given||{})[q.id]);
      m[q.id]={ok,why:ok===false?whyWrong(q,(given||{})[q.id]):''}}
    const all=Object.values(m);return{marks:m,right:all.filter(x=>x.ok===true).length,waiting:all.filter(x=>x.ok===null).length,of:quiz.length};
  }

  /* ---------- what a student may have ---------- */
  const SECRET=['answer','check','wrong','explain','tol'];
  // Quiz questions go out without their answers. The full questions are the key.
  function split(lesson){
    const quiz=(lesson.quiz||[]).map(q=>Object.fromEntries(Object.entries(q).filter(([k])=>!SECRET.includes(k))));
    return{open:{...lesson,quiz},key:lesson.quiz||[]};
  }

  // The database records of a lesson pack: what everyone in the class may list, the key, and the parts that open with the lesson.
  // The teacher's page (lesson-store.js) and tools/lesson/publish.mjs both write these.
  function records(pack){
    const{open,key}=split(pack.lesson),audio=pack.audio||{},pages=(open.steps||[]).map(s=>s.id).filter(p=>audio[p]);
    const parts={body:{json:JSON.stringify(open),voiced:pages}};
    for(const p of pages)parts['a-'+p]={mp3:audio[p].mp3,timing:JSON.stringify(audio[p].timing)};
    return{doc:{title:open.title,grade:open.grade||0,unit:open.unit||0,lesson:open.lesson||0,after:open.after||0,kind:open.kind||'lesson',pages:(open.steps||[]).length,practice:(open.practice||[]).length,voice:pages.length?pack.voice||'':'',minutes:minutes(pack)},key:JSON.stringify(key),parts};
  }
  // how long the voice talks, in whole minutes
  const minutes=pack=>{const s=Object.values(pack.audio||{}).reduce((n,a)=>n+(a.timing.dur||0),0);return s?Math.max(1,Math.round(s/60)):0};
  // Where a student is in a lesson: '' before they start, 'Done', or what comes next
  function progress(work,n){
    const w=work||{},seen=Object.values(w.seen||{}).filter(Boolean).length;
    if(w.sent)return'Done';if(!seen&&![w.quiz,w.practice,w.asks].some(o=>Object.keys(o||{}).length))return'';
    if(n.pages&&seen<n.pages)return`Page ${seen+1} of ${n.pages}`;
    return Object.values(w.practice||{}).filter(p=>p.done).length<(n.practice||0)?'Practice is next':n.kind==='test'?'Not sent yet':'Quiz is next';
  }
  // The page that teaches a practice question: the one it names, or the first worked example after the word list.
  function teaches(L,q){
    const S=L.steps||[],i=S.findIndex(s=>s.id===q.page);if(i>=0)return i;
    const j=S.findIndex(s=>s.who==='I DO'&&!/word|vocab/i.test(s.title));return j>=0?j:S.length?0:-1;
  }
  // Teaching order: by grade and unit, then lesson. A test goes last, unless "after" names the lesson it follows.
  const place=n=>parseFloat(n.lesson)||(n.after?parseFloat(n.after)+.5:999);
  const inOrder=(a,b)=>(a.grade||0)-(b.grade||0)||(a.unit||0)-(b.unit||0)||place(a)-place(b);
  // Days without students, 2026-27, from the district calendar
  const OFF=['2026-09-07','2026-11-11',['2026-11-23','2026-11-27'],['2026-12-21','2027-01-11'],'2027-01-18','2027-02-08','2027-02-15','2027-03-15',['2027-03-26','2027-04-02'],'2027-05-31'],LAST='2027-06-04';
  // n class days in a row, as YYYY-MM-DD, starting on day or the first class day after it
  function classDays(day,n){
    const out=[],d=new Date(day+'T12:00:00Z');
    while(out.length<n){const k=d.toISOString().slice(0,10);if(k>LAST&&day<=LAST)break;
      if(d.getUTCDay()%6&&!OFF.some(o=>Array.isArray(o)?k>=o[0]&&k<=o[1]:k===o))out.push(k);d.setUTCDate(d.getUTCDate()+1)}
    return out;
  }
  // "7th grade math" is a grade 7 class
  const ofGrade=(name,g)=>new RegExp(`(^|\\D)${+g}(\\D|$)`).test(String(name||''));

  /* ---------- checking a lesson ---------- */
  // plain arithmetic only: numbers, + - * / ( )
  function sum(expr){
    const s=String(expr).replace(/\s/g,'');if(!/^[\d.+\-*/()]+$/.test(s))throw new Error('not plain arithmetic');
    let i=0;
    const add=()=>{let v=mul();while(s[i]==='+'||s[i]==='-'){const o=s[i++],r=mul();v=o==='+'?v+r:v-r}return v};
    const mul=()=>{let v=one();while(s[i]==='*'||s[i]==='/'){const o=s[i++],r=one();v=o==='*'?v*r:v/r}return v};
    const one=()=>{if(s[i]==='-'){i++;return-one()}if(s[i]==='('){i++;const v=add();if(s[i++]!==')')throw new Error('missing )');return v}
      const m=s.slice(i).match(/^(\d+\.?\d*|\.\d+)/);if(!m)throw new Error('broken arithmetic');i+=m[0].length;return +m[0]};
    const v=add();if(i<s.length)throw new Error('broken arithmetic');return v;
  }
  function checkQ(q,where,bad){
    const at=`${where} question ${q.id||'(no id)'}`;
    if(!q.id)bad.push(`${at}: needs an id`);
    if(!ASKS.includes(q.type))return bad.push(`${at}: unknown type "${q.type}"`);
    if(!q.q)bad.push(`${at}: no question text`);
    if(q.answer==null)bad.push(`${at}: no answer`);
    if(q.type==='number'&&typeof q.answer!=='number')bad.push(`${at}: the answer must be a number`);
    if(q.type==='choice'&&!(q.choices&&q.choices[q.answer]!=null))bad.push(`${at}: the answer is not one of the choices`);
    if(q.type==='choice'&&new Set(q.choices||[]).size<(q.choices||[]).length)bad.push(`${at}: two choices are the same`);
    if(q.type==='pair'&&!(Array.isArray(q.answer)&&q.answer.length===2))bad.push(`${at}: the answer must be [x, y]`);
    if(q.type==='sort'&&!(q.items&&q.bins&&Array.isArray(q.answer)&&q.answer.length===q.items.length&&q.answer.every(a=>q.bins[a]!=null)))bad.push(`${at}: needs items, bins and one answer for each item`);
    if(q.check!=null&&['number','pair'].includes(q.type))[].concat(q.check).forEach((c,i)=>{const want=[].concat(q.answer)[i];
      try{const v=sum(c);if(!(Math.abs(v-want)<=(+q.tol||0)+1e-6))bad.push(`${at}: ${c} is ${+v.toFixed(4)}, but the answer says ${want}`)}catch(e){bad.push(`${at}: check "${c}" is ${e.message}`)}});
    else if(['number','pair'].includes(q.type))bad.push(`${at}: no check`);
    for(const k in q.wrong||{})if(q.answer!=null&&isRight(q,q.type==='pair'?k.replace(/[()]/g,'').split(','):k))bad.push(`${at}: "${k}" is listed as wrong but it is right`);
    if(!q.explain)bad.push(`${at}: no explain`);
  }
  function check(L){
    const bad=[],note=[];
    if(L.format!==1)bad.push('format must be 1');
    if(!/^[a-z0-9-]+$/.test(L.id||''))bad.push('id may only have small letters, numbers and dashes');
    if(!L.title)bad.push('no title');
    if(!(L.steps||[]).length&&!(L.quiz||[]).length)bad.push('no pages and no quiz');
    let words=0;const steps=new Set();
    for(const s of L.steps||[]){
      const at=`page "${s.id}"`;
      if(!/^[a-z0-9-]+$/.test(s.id||''))bad.push(`${at}: id may only have small letters, numbers and dashes`);
      if(steps.has(s.id))bad.push(`${at}: two pages have this id`);steps.add(s.id);
      if(!WHO.includes(s.who))bad.push(`${at}: who must be ${WHO.join(', ')}`);
      if(!s.title)bad.push(`${at}: no title`);
      const ids=new Set();
      for(const b of s.page||[]){
        if(!b.id||ids.has(b.id))bad.push(`${at}: block id "${b.id}" is missing or used twice`);ids.add(b.id);
        if(!KINDS.includes(b.type))bad.push(`${at}: unknown block type "${b.type}"`);
        if(b.type==='ask')checkQ(asQ(b),at,bad);
        if(b.type==='line'){const inside=v=>v>=b.min&&v<=b.max;if(!(b.max>b.min)||!(b.step>0))bad.push(`${at}: number line "${b.id}" needs min, max and step`);
          else if((b.max-b.min)/b.step>24)bad.push(`${at}: number line "${b.id}" has too many ticks`);
          (b.arrows||[]).forEach((a,i)=>{if(!inside(a.from)||!inside(a.to))bad.push(`${at}: arrow ${i+1} of "${b.id}" leaves the number line`);
            const n=String(a.label||'').replace(/[−–]/g,'-').match(/^[+-]\d+(\.\d+)?$/);if(n&&Math.abs(a.to-a.from-+n[0])>1e-9)bad.push(`${at}: arrow ${i+1} of "${b.id}" says ${a.label} but goes from ${a.from} to ${a.to}`)});
          (b.points||[]).forEach((p,i)=>{if(!inside(p.at))bad.push(`${at}: point ${i+1} of "${b.id}" is off the number line`)})}
        if(b.type==='solid')for(const q of b.items||[{shape:b.shape,...b.labels}]){if(!SOLIDS[q.shape]){bad.push(`${at}: solid "${b.id}" must be ${Object.keys(SOLIDS).join(', ')}`);continue}
          for(const k of['r','d','h','l','w'])if(q[k]&&!SOLIDS[q.shape].includes(k))bad.push(`${at}: a ${q.shape} has no label "${k}"`);
          const has=q.inside||b.inside;if(has&&!(['cone','hemisphere'].includes(has)&&['cylinder','hemisphere'].includes(q.shape)))bad.push(`${at}: only a cone or a hemisphere fits inside, in a cylinder or a hemisphere`)}
        for(const t of[b.title,b.fillLabel,b.q,b.explain,b.hint,...(b.choices||[]),...(b.items&&b.type==='ask'?b.items:[]),...(b.head||[]),...(b.cards||[]).flatMap(c=>[c.title,c.small]),...[...(b.ticks||[]),...(b.lines||[]),...(b.paths||[]),...(b.points||[]),...(b.arrows||[]),...(b.bars||[])].map(x=>x&&x.label),...(b.names||[])])
          if(/\[\[/.test(t||''))bad.push(`${at}: "${b.id}" can't show a blank in "${t}"`);
        if(b.type==='graph')(b.paths||[]).forEach((k,i)=>{if(!(k.points||[]).length||k.points.some(([x,y])=>x<b.x[0]||x>b.x[1]||y<b.y[0]||y>b.y[1]))bad.push(`${at}: path ${i+1} of "${b.id}" leaves the graph`)});
        if(b.type==='graph')(b.dots||[]).forEach((d,i)=>{if(!Array.isArray(d)||!(d[0]>=b.x[0]&&d[0]<=b.x[1]&&d[1]>=b.y[0]&&d[1]<=b.y[1]))bad.push(`${at}: dot ${i+1} of "${b.id}" is off the graph`)});
        if(b.type==='picture')(b.items||[b]).forEach((q,i)=>{const me=`picture "${b.id}"${b.items?` item ${i+1}`:''}`,off=p=>!Array.isArray(p)||!(p[0]>=0&&p[0]<=q.w&&p[1]>=0&&p[1]<=q.h);
          if(!(q.w>0)||!(q.h>0)){bad.push(`${at}: ${me} needs w and h`);return}
          if(!q.alt)bad.push(`${at}: ${me} needs alt, a sentence that says what it shows`);
          for(const[k,least]of[['shapes',3],['strokes',2]])(q[k]||[]).forEach((s,n)=>{if(!Array.isArray(s.points)||s.points.length<least)bad.push(`${at}: ${me}: ${k} ${n+1} needs at least ${least} points`);else if(s.points.some(off))bad.push(`${at}: ${me}: ${k} ${n+1} goes outside the picture`);if(s.tone&&!['face','side','top','cut','base','red','yellow','green','blue','none'].includes(s.tone))bad.push(`${at}: ${me}: there is no tone "${s.tone}"`)});
          (q.labels||[]).forEach(t=>{if(!t.text||off([t.x,t.y]))bad.push(`${at}: ${me}: label "${t.text||''}" is empty or outside the picture`)})});
        if(b.type==='bars'){const N=b.names||[],B=b.bars||[];if(!N.length||N.length>4||!B.length||B.length>4)bad.push(`${at}: bars "${b.id}" needs 1 to 4 names and 1 to 4 bars`);
          B.forEach((q,i)=>{const p=q.parts||[],sum=p.reduce((a,c)=>a+c,0);if(!q.label)bad.push(`${at}: bar ${i+1} of "${b.id}" has no label`);if(p.length!==N.length)bad.push(`${at}: bar ${i+1} of "${b.id}" needs one part for each name`);
            if(!(sum>=98.9&&sum<=101.1)||p.some(v=>!(v>=0)))bad.push(`${at}: the parts of bar ${i+1} of "${b.id}" add up to ${sum}, not 100`)})}
        if(b.type==='table'&&(b.rows||[]).some(r=>r.length!==(b.head||r).length))bad.push(`${at}: table "${b.id}" has a row with the wrong number of cells`);
      }
      const sp=pageSpots(s),done=new Set(),asked=new Set();
      (s.cues||[]).forEach((c,i)=>{
        const r=readCue(c);
        if(r.ask){asked.add(r.ask);if(!(s.page||[]).some(b=>b.id===r.ask&&b.type==='ask'))bad.push(`${at} line ${i+1}: there is no question "${r.ask}"`);return}
        const n=r.say.split(/\s+/).filter(Boolean).length;words+=n;
        if(!n)bad.push(`${at} line ${i+1}: nothing is said`);
        if(n>45)note.push(`${at} line ${i+1}: ${n} words is long for one line`);
        if(/[=+×÷%$<>≤≥≈·−*/\\]|\d\.\d|\d/.test(r.say))note.push(`${at} line ${i+1}: write numbers and symbols the way they are said: "${r.say.match(/\S*[\d=+×÷%$<>≤≥≈·−*/\\]\S*/)?.[0]}"`);
        for(const m of r.marks){
          if(!['write','circle','underline','box','point'].includes(m.act))bad.push(`${at} line ${i+1}: unknown mark "${m.act}"`);
          if(!(m.to in sp))bad.push(`${at} line ${i+1}: "${m.to}" is not on the page`);
          else if(m.act==='write'){if(done.has(m.to))bad.push(`${at} line ${i+1}: "${m.to}" is written twice`);done.add(m.to)}
          else if(m.act!=='point'&&sp[m.to]&&!done.has(m.to))bad.push(`${at} line ${i+1}: "${m.to}" is marked before it is written`);
        }
      });
      for(const k in sp)if(sp[k]&&!done.has(k))bad.push(`${at}: nothing writes "${k}" (${sp[k]})`);
      for(const b of s.page||[])if(b.type==='ask'&&!asked.has(b.id))bad.push(`${at}: the voice never stops for question "${b.id}"`);
    }
    for(const part of['practice','quiz']){const ids=new Set();for(const q of L[part]||[]){checkQ(q,part,bad);if(q.page!=null&&!steps.has(q.page))bad.push(`${part} question ${q.id}: there is no page "${q.page}"`);if(ids.has(q.id))bad.push(`${part}: question id "${q.id}" is used twice`);ids.add(q.id)}}
    return{bad,note,words};
  }
  return{KINDS,WHO,SOLIDS,esc,asQ,inline,plain,spoken,aloud,blanksIn,spots,pageSpots,readCue,toNum,isBlank,isRight,whyWrong,showAnswer,markQuiz,split,records,minutes,progress,teaches,inOrder,classDays,ofGrade,sum,check};
})();
if(typeof module!=='undefined')module.exports=LessonRules;
