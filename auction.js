/* ============================================================ SILENT AUCTIONS
   Students bid points (not coins) on real prizes from their teacher. Everyone sees the top bid, nobody sees who made it
   until the teacher closes the auction.
   auctions/{id}  what the classes see: {title,pic,photo,classes,min,t,st:'open'|'done',top,n,end:{t,sid,name,amt,g}}. Never a bidder's name.
   bids/{sid}     only that student and the teacher can read it: {amt:{auction: their bid},held:{auction: points on hold},sum: of held,last: the auction this write is about}
   The database rules check every bid against the student's points and the points they have on hold. */
const AUC_PICS={
  card:['Gift card','<rect x="12" y="26" width="96" height="62" rx="9" fill="#1f8f63"/><path d="M12 48h96v14H12z" fill="#f4efe7"/><path d="M58 26h14v62H58z" fill="#ffd60a"/><path d="M65 26c-6-16-26-14-22-3 2 5 14 5 22 3zm0 0c6-16 26-14 22-3-2 5-14 5-22 3z" fill="#ffd60a" stroke="#b98a00" stroke-width="2"/>'],
  drink:['Drink','<path d="M36 34h48l-7 66H43z" fill="#f4efe7"/><path d="M38.5 54h43l-3 28h-37z" fill="#c07a3e"/><rect x="31" y="24" width="58" height="12" rx="5" fill="#6d4526"/><path d="M66 24l7-16 12 3" fill="none" stroke="#ff4d6d" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>'],
  snack:['Snack','<path d="M32 18h56l-4 10 6 64-6 10H36l-6-10 6-64z" fill="#ff8a1f"/><path d="M32 18h56l-3 8H35zM36 102h48l4-8H32z" fill="#d9620a"/><circle cx="60" cy="58" r="20" fill="#ffd60a"/><path d="M48 60c6-12 18-12 24 0-6 8-18 8-24 0z" fill="#d9620a"/>'],
  supplies:['Supplies','<rect x="26" y="20" width="50" height="78" rx="5" fill="#4aa8ff"/><path d="M34 20v78" stroke="#1c6fe0" stroke-width="5"/><rect x="43" y="34" width="25" height="14" rx="2" fill="#f4efe7"/><path d="M86 26h12v56l-6 14-6-14z" fill="#ffd60a"/><path d="M86 26h12v9H86z" fill="#ff5fa2"/><path d="M86 82h12l-6 14z" fill="#f4efe7"/>'],
  pass:['Class pass','<path d="M14 36h92v14a10 10 0 0 0 0 20v14H14V70a10 10 0 0 0 0-20z" fill="#b970ff"/><path d="M38 40v40" stroke="#f4efe7" stroke-width="3" stroke-dasharray="5 5"/><path d="M71 45l5 10 11 1.5-8 7.5 2 11-10-5-10 5 2-11-8-7.5 11-1.5z" fill="#ffd60a"/>'],
  box:['Surprise','<path d="M22 50h76v48H22z" fill="#ff5fa2"/><path d="M16 34h88v18H16z" fill="#ff8ac0"/><path d="M52 34h16v64H52z" fill="#ffd60a"/><path d="M60 34c-6-20-30-16-24-4 3 6 16 6 24 4zm0 0c6-20 30-16 24-4-3 6-16 6-24 4z" fill="#ffd60a" stroke="#b98a00" stroke-width="2"/>'],
};
const aucCfg=()=>state.settings.auction||(state.settings.auction={on:true});
const AUC={list:[],bids:{},tick:{},keep:new Set()};   // tick: "Handed over" boxes whose change is still being saved. keep: see aucDoneList
const aucLive=()=>store.kind==='live';
const aucAll=()=>aucLive()?AUC.list:state.auctions||(state.auctions=[]);
const aucBook=()=>aucLive()?AUC.bids:state.bids||(state.bids={});
const aucGet=id=>aucAll().find(a=>a.id===id);
const aucPic=a=>a.photo?`<img src="${esc(a.photo)}" alt="">`:`<svg viewBox="0 0 120 120" aria-hidden="true">${(AUC_PICS[a.pic]||AUC_PICS.box)[1]}</svg>`;
const aucMine=(a,sid)=>((aucBook()[sid]||{}).amt||{})[a.id];
const aucLeads=(a,sid)=>!a.end&&!!a.top&&aucMine(a,sid)===a.top;
const aucNext=a=>a.top?a.top+1:a.min;
// everyone's bids, highest first (only the teacher's page has them all)
const aucBids=a=>Object.keys(aucBook()).filter(sid=>S(sid)&&aucMine(a,sid)).map(sid=>[sid,aucMine(a,sid)]).sort((x,y)=>y[1]-x[1]);
// points a student can still bid here: what they have, less what they lead with elsewhere
function aucHave(s,a){const held=aucAll().filter(x=>x!==a&&aucLeads(x,s.id)).reduce((n,x)=>n+x.top,0);return{free:Math.max(0,s.points-held),held}}
// a prize its winner is still waiting for: not ticked as handed over
const aucOwed=a=>!!a.end&&!!a.end.sid&&!!S(a.end.sid)&&!a.given;
// A result stays for 3 days. The winner sees it until the prize is handed over, because after a weekend or a school break
// the points are gone and nothing else would say why. 90 days at most, for a tick that was forgotten
const aucFor=s=>aucAll().filter(a=>{if(!a.classes.includes(s.classId))return false;if(!a.end)return true;
  const d=(Date.now()-a.end.t)/864e5;return d<3||d<90&&a.end.sid===s.id&&aucOwed(a)});

/* ---------- student: a panel on Home ---------- */
function sAuctions(s){
  if(!aucCfg().on)return'';const list=aucFor(s).sort((a,b)=>!!a.end-!!b.end||b.t-a.t);if(!list.length)return'';
  const{free:left,held}=aucHave(s,null);
  return`<div class="panel auc"><div class="spread"><h3>Silent auction</h3><span class="muted"><b class="num">${left}</b> points to spend${held?` · ${held} on your top bids`:''}</span></div><div class="alist">${list.map(a=>aucCard(a,s)).join('')}</div></div>`;
}
function aucCard(a,s){
  const n=a.n||0,mine=aucMine(a,s.id),lead=aucLeads(a,s.id),{free,held}=aucHave(s,a),next=aucNext(a);
  const head=`<div class="apic">${aucPic(a)}</div><div class="ainfo"><b class="anm">${esc(a.title)}</b>${a.note?`<span class="muted">${esc(a.note)}</span>`:''}`;
  if(a.end){const me=a.end.sid===s.id;return`<article class="acard done${me?' won':''}">${head}<p class="${me?'good':'muted'}">${me?`You won for ${a.end.amt} points!`:`Won by <b>${esc(a.end.name)}</b> for ${a.end.amt} points`}</p></div></article>`}
  const v=Math.max(ui.bid&&ui.bid[a.id]||next,next),can=free>=next;   // a number that is too high stays in the box, and the bid is refused
  return`<article class="acard${lead?' lead':mine?' out':''}">${head}</div>
    <div class="atop"><b class="num">${a.top||a.min}</b><small>${a.top?`top bid · ${n} ${n===1?'bidder':'bidders'}`:'starting bid'}</small></div>
    <div class="abid"><p class="${lead?'good':mine?'bad':'muted'}">${lead?'You have the top bid':mine?`You were outbid. You bid ${mine}`:'Bids are anonymous'}</p>
    ${can?`<div class="arow"><div class="astep"><button data-a="aucStep" data-v="${a.id}:-1" aria-label="Lower"${v<=next?' disabled':''}>−</button><input type="number" id="ab-${a.id}" data-c="aucAmt" data-v="${a.id}" value="${v}" min="${next}" max="${free}" inputmode="numeric" aria-label="Your bid for ${esc(a.title)}"><button data-a="aucStep" data-v="${a.id}:1" aria-label="Higher"${v>=free?' disabled':''}>+</button></div><button class="btn ${lead?'':'pri'}" data-a="aucBid" data-v="${a.id}">${lead?'Raise':'Bid'}</button></div>`
      :lead?`<p class="muted small">You have no points left to raise it.</p>`:`<p class="muted small">You need ${next} points to bid.${held?` ${held} of yours are in another auction.`:''}</p>`}</div></article>`;
}
function aucSetBid(a,s,v){const next=aucNext(a),{free}=aucHave(s,a);(ui.bid=ui.bid||{})[a.id]=Math.max(next,Math.min(free,v||next));return ui.bid[a.id]}

/* ---------- teacher: a row in Games & shop ---------- */
// the last 8, and every older prize still to hand over. One ticked just now stays until the page is loaded again, so a wrong tick can be taken back
const aucDoneList=done=>done.filter((a,i)=>{if(aucOwed(a))AUC.keep.add(a.id);return i<8||AUC.keep.has(a.id)});
const aucInfo=()=>{const o=aucAll().filter(a=>!a.end).length;return o?`${o} open`:'None open'};
function tAuctions(){
  const all=aucAll(),open=all.filter(a=>!a.end).sort((a,b)=>b.t-a.t),done=all.filter(a=>a.end).sort((a,b)=>b.end.t-a.end.t);
  return`${ui.aucNew?aucForm(ui.aucNew):`<div class="row"><button class="btn pri" data-a="aucNew">New auction</button></div>`}
   ${open.length?`<div class="tauc">${open.map(aucRow).join('')}</div>`:''}
   ${done.length?`<h4 class="phead">Closed</h4><div class="tauc">${aucDoneList(done).map(aucDone).join('')}</div>`:''}`;
}
const aucWho=a=>state.classes.filter(c=>a.classes.includes(c.id)).map(c=>esc(c.name.split(' · ')[0])).join(', ');
function aucRow(a){
  const b=aucBids(a),show=ui.aucShow===a.id;
  return`<article class="trow"><div class="apic">${aucPic(a)}</div><div class="ainfo"><b class="anm">${esc(a.title)}</b><span class="muted">${aucWho(a)} · ${b.length} ${b.length===1?'bidder':'bidders'}</span></div>
   <div class="atop"><b class="num">${a.top||a.min}</b><small>${a.top?'top bid':'starting bid'}</small></div>
   <div class="row abtns">${b.length?`<button class="btn sm" data-a="aucShow" data-v="${a.id}" aria-expanded="${show}">${show?'Hide names':'Show names'}</button>`:''}<button class="btn sm pri" data-a="aucClose" data-v="${a.id}">Close</button></div>
   ${show?`<ol class="abids">${b.map(([sid,amt])=>`<li><span>${esc(S(sid).name)}</span><b class="num">${amt}</b><button class="btn sm" data-a="aucDrop" data-v="${a.id}:${sid}" aria-label="Remove ${esc(S(sid).name)}'s bid">Remove</button></li>`).join('')}</ol>`:''}</article>`;
}
function aucDone(a){
  return`<article class="trow done"><div class="apic">${aucPic(a)}</div><div class="ainfo"><b class="anm">${esc(a.title)}</b><span class="muted">${a.end.sid?`<b>${esc(a.end.name)}</b> won for ${a.end.amt} points`:'Closed without a winner: its class was deleted'}</span></div>
   <div class="row abtns">${a.end.sid?`<label class="agive"><input type="checkbox" id="ag-${a.id}" data-c="aucGiven" data-v="${a.id}"${AUC.tick[a.id]??a.given?' checked':''}> Handed over</label>`:''}${!a.end.sid||state.log.some(l=>l.g===a.end.g)?`<button class="btn sm" data-a="aucReopen" data-v="${a.id}">Reopen</button>`:''}</div></article>`;
}
function aucForm(n){
  return`<div class="aform"><label class="f">Prize<input type="text" id="an-title" value="${esc(n.title)}" maxlength="60" placeholder="$5 coffee gift card"></label>
   <label class="f">Starting bid<input type="number" id="an-min" data-c="aucMin" value="${n.min}" min="1" inputmode="numeric"></label>
   <div class="f2"><span>Picture</span><div class="apics">${Object.entries(AUC_PICS).map(([k,[nm]])=>`<button data-a="aucPick" data-v="${k}" aria-pressed="${!n.photo&&n.pic===k}" aria-label="${nm}" title="${nm}">${aucPic({pic:k})}</button>`).join('')}<label class="aup${n.photo?' on':''}">${n.photo?aucPic(n):'Your photo'}<input type="file" id="an-photo" data-c="aucPhoto" accept="image/*" aria-label="Use your own photo"></label></div></div>
   <div class="f2"><span>Classes</span><div class="row">${state.classes.map(c=>`<button class="pill" data-a="aucCls" data-v="${c.id}" aria-pressed="${n.classes.includes(c.id)}">${esc(c.name)}</button>`).join('')}</div></div>
   <div class="row"><button class="btn pri" data-a="aucStart">Start auction</button><button class="btn" data-a="aucCancel">Cancel</button></div></div>`;
}
// keep what is typed when a picture or a class is picked
const aucKeep=()=>{const n=ui.aucNew;if(n&&document.getElementById('an-title')){n.title=val('an-title');n.min=Math.max(1,parseInt(val('an-min'),10)||1)}return n};
const AUC_ACTIONS={
  // changes the number in place, so the page isn't drawn again on every tap
  aucStep(d){const[id,n]=d.v.split(':'),a=aucGet(id),s=S(ui.sId),e=document.getElementById('ab-'+id);if(!a||!s||!e)return;AUC_CHANGE.aucAmt(e,(+e.value||aucNext(a))+ +n)},
  async aucBid(d){
    const a=aucGet(d.v),s=S(ui.sId);if(!a||a.end||!s||AUC.busy)return;
    const v=parseInt(val('ab-'+a.id),10)||0,next=aucNext(a),{free}=aucHave(s,a);
    // never turned into another number: a typing mistake must not bid all the points
    if(v<next||v>free){(ui.bid=ui.bid||{})[a.id]=v;render();toast(v<next?`Bid at least ${next}. Your bid was not placed.`:`You can bid up to ${free}. Your bid was not placed.`);return}
    if(lineCheck()){toast('No internet connection. Your bid was not placed.');return}
    AUC.busy=true;
    try{await aucPlace(a.id,s,v);if(ui.bid)delete ui.bid[a.id];toast(`You bid ${v} points`)}
    catch(e){if(ui.bid)delete ui.bid[a.id];console.warn('Bid',e&&e.message);toast({low:'Someone just bid more. Try again.',done:'This auction just closed.',short:'You don\'t have enough points for that.'}[e&&e.auc]||(e&&e.code==='permission-denied'?'That bid didn\'t go through. Check the top bid and try again.':'')||'Your bid was not saved. Try again.')}
    AUC.busy=false;render();
  },
  aucNew(){ui.aucNew={title:'',min:10,pic:'card',classes:state.classes.map(c=>c.id)};render();const e=document.getElementById('an-title');if(e)e.focus()},
  aucCancel(){ui.aucNew=null;render()},
  aucPick(d){const n=aucKeep();n.pic=d.v;n.photo=null;render()},
  aucCls(d){const n=aucKeep();n.classes=n.classes.includes(d.v)?n.classes.filter(x=>x!==d.v):[...n.classes,d.v];render()},
  aucStart(){
    const n=aucKeep();if(!n.title){toast('Name the prize first');document.getElementById('an-title').focus();return}if(!n.classes.length){toast('Pick at least one class');return}
    aucDo(()=>aucPut({id:uid(),title:n.title,pic:n.pic,photo:n.photo||null,classes:n.classes,min:n.min,t:Date.now(),st:'open',top:0,n:0}),'Auction started',()=>{ui.aucNew=null});
  },
  aucShow(d){ui.aucShow=ui.aucShow===d.v?null:d.v;render()},
  aucDrop(d){const[id,sid]=d.v.split(':');let r;aucDo(async()=>{r=await aucRemove(id,sid)},()=>'Bid removed'+aucGone(r))},
  aucClose(d){
    const a=aucGet(d.v);if(!a)return;const w=aucBids(a).find(([sid,amt])=>S(sid).points>=amt);
    confirmBox(`Close ${a.title}?`,w?`${w[1]} points are taken from the winner, and their name is shown to the class.`:'There is no winner, so this auction is removed.','Close auction',()=>{
      let x;aucDo(async()=>{x=await aucFinish(a.id)},()=>x?`${x.name} won ${a.title}`:'Auction removed',()=>{ui.aucShow=null});
    });
  },
  // one that closed because its class was deleted opens again for the classes there are now
  aucReopen(d){const a=aucGet(d.v);if(!a||!a.end)return;const g=a.end.g,here=a.classes.filter(C),classes=here.length?here:state.classes.map(c=>c.id);
    if(!classes.length)return toast('Add a class first');
    let r;aucDo(async()=>{r=await aucAgain(a.id,classes);if(g)undoGroup(g)},()=>'Auction open again'+aucGone(r))},
};
const AUC_CHANGE={
  aucMin(el){el.value=Math.max(1,parseInt(el.value,10)||1)},
  aucAmt(el,n){
    const a=aucGet(el.dataset.v),s=S(ui.sId);if(!a||!s)return;const v=n==null?(ui.bid=ui.bid||{})[a.id]=parseInt(el.value,10)||0:el.value=aucSetBid(a,s,n),b=el.parentElement.querySelectorAll('button');
    b[0].disabled=v<=aucNext(a);b[1].disabled=v>=aucHave(s,a).free;
  },
  // ticks made quickly one after the other are saved one after the other
  async aucGiven(el){const id=el.dataset.v,on=el.checked;AUC.tick[id]=on;while(AUC.busy)await wait(50);if(AUC.tick[id]!==on)return;
    await aucDo(()=>aucEdit(id,{given:on}),'',()=>{const a=aucGet(id);if(a)a.given=on});if(AUC.tick[id]===on){delete AUC.tick[id];render()}},
  aucPhoto(el){
    const f=el.files&&el.files[0],n=aucKeep();if(!f||!n)return;const im=new Image(),u=URL.createObjectURL(f);
    im.onerror=()=>{URL.revokeObjectURL(u);toast('That picture did not open')};
    im.onload=()=>{const c=document.createElement('canvas'),z=Math.min(im.width,im.height);c.width=c.height=240;c.getContext('2d').drawImage(im,(im.width-z)/2,(im.height-z)/2,z,z,0,0,240,240);URL.revokeObjectURL(u);n.photo=c.toDataURL('image/jpeg',.8);render()};im.src=u;
  },
};

/* ---------- saving ----------
   aucTx runs one change as a whole: read the auction and some students' bids, change them, write them back.
   On the live site that is a database transaction, so two bids at the same moment can't both be the top one. */
const aucErr=k=>Object.assign(new Error(k),{auc:k});
const aucCopy=v=>JSON.parse(JSON.stringify(v));
const aucBlank=()=>({owner:aucLive()?LIVE.owner:'',amt:{},held:{},sum:0,last:''});
async function aucTx(id,sids,fn){
  const make=(a,B,st)=>{const out=fn(a,B,st)||{};return{a,B,...out}};
  if(!aucLive()){
    const a=aucGet(id);if(!a)throw aucErr('done');const B={};sids.forEach(i=>B[i]=aucCopy(aucBook()[i]||aucBlank()));
    const r=make(aucCopy(a),B,i=>S(i).points);Object.assign(a,r.a);if(!r.a.end)delete a.end;if(r.drop)state.auctions=aucAll().filter(x=>x!==a);
    Object.assign(aucBook(),r.B);if(r.pay){S(r.pay.sid).points-=r.pay.amt;state.log.unshift(r.pay.log)}save();return r;
  }
  const db=LIVE.db,aRef=db.doc('auctions/'+id);let r;
  await db.runTransaction(async tx=>{
    const ad=await tx.get(aRef);if(!ad.exists)throw aucErr('done');
    const B={},had={},pts={};
    for(const i of sids){const d=await tx.get(db.doc('bids/'+i));had[i]=d.exists;B[i]=d.exists?d.data():aucBlank();if(LIVE.role==='teacher'){const s=await tx.get(db.doc('students/'+i));pts[i]=s.exists?s.data().points:0}}
    const before=aucCopy(B);r=make({...ad.data(),id},B,i=>i in pts?pts[i]:S(i).points);
    if(r.drop)tx.delete(aRef);else tx.set(aRef,aucDoc(r.a));
    for(const i of sids)if(!lSame(before[i],r.B[i]))tx.set(db.doc('bids/'+i),r.B[i]);
    if(r.pay){tx.update(db.doc('students/'+r.pay.sid),{points:firebase.firestore.FieldValue.increment(-r.pay.amt)});tx.set(db.doc('log/'+r.pay.log.id),{...r.pay.log,classId:S(r.pay.sid).classId,owner:LIVE.owner})}
  });
  return r;
}
const aucDoc=a=>{const o={...a};delete o.id;if(!o.end)delete o.end;return o};
// a student's points on hold: set to n for this auction, or let go with 0
function aucHold(b,id,n){b.sum=b.sum-(b.held[id]||0)+n;if(n)b.held[id]=n;else delete b.held[id];b.last=id}
async function aucPlace(id,s,v){
  // let go of points on hold where this student was outbid or the auction ended. One at a time: the rules check each.
  const b=aucBook()[s.id];
  if(b)for(const k of Object.keys(b.held)){const x=aucGet(k);if(k===id||x&&aucLeads(x,s.id))continue;
    if(aucLive()){const n=aucCopy(aucBook()[s.id]);if(!(k in n.held))continue;aucHold(n,k,0);await Promise.race([LIVE.db.doc('bids/'+s.id).set(n),wait(8000).then(()=>{throw new Error('no answer')})]);AUC.bids[s.id]=n}else aucHold(b,k,0)}
  return aucTx(id,[s.id],(a,B,pts)=>{
    const m=B[s.id];if(a.st!=='open')throw aucErr('done');if(v<aucNext(a))throw aucErr('low');
    if(!m.amt[id])a.n=(a.n||0)+1;m.amt[id]=v;aucHold(m,id,v);if(m.sum>pts(s.id))throw aucErr('short');a.top=v;
  });
}
// the teacher's page read the bidders before a newer bid came in
const aucFresh=(a,seen)=>{if(a.top!==seen)throw aucErr('low')};
// Somebody else leads after a bid went away: the highest bidder whose points aren't already in another auction they lead.
// Higher bids that can't be paid go too, or one student's points would be promised twice. Gives back whose
function aucNextTop(a,B,id,pts){
  const gone=[],left=Object.keys(B).filter(i=>B[i].amt[id]).sort((x,y)=>B[y].amt[id]-B[x].amt[id]);
  const free=i=>pts(i)-aucAll().filter(x=>x.id!==id&&aucLeads(x,i)).reduce((n,x)=>n+x.top,0);
  while(left[0]&&free(left[0])<B[left[0]].amt[id]){const i=left.shift();gone.push(i);delete B[i].amt[id];aucHold(B[i],id,0)}
  a.n=left.length;a.top=left[0]?B[left[0]].amt[id]:0;
  if(left[0]&&B[left[0]].held[id]!==a.top)aucHold(B[left[0]],id,a.top);
  return{gone};
}
const aucGone=r=>r&&r.gone&&r.gone.length?`. ${r.gone.map(i=>S(i)?S(i).name:'').filter(Boolean).join(' and ')} no longer had the points for their bid, so it was removed too`:'';
// the teacher takes one bid away; the next highest leads again
const aucRemove=(id,sid,seen=aucGet(id).top)=>aucTx(id,[...new Set([sid,...aucBids(aucGet(id)).map(x=>x[0])])],(a,B,pts)=>{
  aucFresh(a,seen);
  const m=B[sid];if(!m||!m.amt[id])return;delete m.amt[id];aucHold(m,id,0);
  return aucNextTop(a,B,id,pts);
});
// the highest bidder who still has the points wins and pays. With nobody, the auction is removed.
async function aucFinish(id){
  if(aucLive())await flush();let win=null;const seen=aucGet(id).top;
  await aucTx(id,aucBids(aucGet(id)).map(x=>x[0]),(a,B,pts)=>{
    if(a.st!=='open')throw aucErr('done');aucFresh(a,seen);const sid=Object.keys(B).filter(i=>B[i].amt[id]&&S(i)&&pts(i)>=B[i].amt[id]).sort((x,y)=>B[y].amt[id]-B[x].amt[id])[0];
    if(!sid){win=null;return{drop:true}}
    const amt=B[sid].amt[id],t=Date.now(),g='auc-'+uid();win={sid,name:S(sid).name,amt};a.st='done';a.end={t,...win,g};
    return{pay:{sid,amt,log:{id:uid(),g,t,sid,name:a.title,pts:-amt,coins:0,xp:0,gm:0,note:'Silent auction'}}};
  });
  return win;
}
async function aucPut(a){if(aucLive())await LIVE.db.doc('auctions/'+a.id).set({...aucDoc(a),owner:LIVE.owner});else{aucAll().push(a);save()}}
const aucEdit=(id,o)=>aucTx(id,[],a=>{Object.assign(a,o)});
// open again with the bids that are still there: the winner may have been removed from the class since
const aucAgain=(id,classes)=>aucTx(id,aucBids(aucGet(id)).map(x=>x[0]),(a,B,pts)=>{
  const was=a.end||{};Object.assign(a,{st:'open',end:null,given:false,classes});
  return aucNextTop(a,B,id,i=>pts(i)+(i===was.sid?was.amt:0));   // the winner gets those points back right after this
});
async function aucDo(fn,msg,then){
  if(AUC.busy)return;AUC.busy=true;
  try{await fn();if(then)then();if(msg)toast(typeof msg==='function'?msg():msg)}catch(e){console.warn('Auction',e&&e.message);toast('That was not saved. Try again.')}
  AUC.busy=false;render();
}
// open auctions whose classes are all deleted close without a winner. Reopen brings them back
async function aucLone(){
  const l=aucAll().filter(a=>!a.end&&!a.classes.some(C));if(!l.length)return;
  for(const a of l)try{await aucEdit(a.id,{st:'done',end:{t:Date.now(),sid:'',name:'',amt:0,g:''},top:0,n:0})}catch(e){console.warn('Auction',e&&e.message)}
  render();
}
// a removed student's bids go too
async function aucForget(sid){
  if(!aucBook()[sid])return;
  try{for(const a of aucAll().filter(a=>!a.end&&aucMine(a,sid)))await aucRemove(a.id,sid);if(aucLive())await LIVE.db.doc('bids/'+sid).delete();else{delete aucBook()[sid];save()}}
  catch(e){console.warn('Auction',e&&e.message)}
}
// live site: keep the auctions and the bids this page may read up to date
function aucListen(){
  AUC.list=[];AUC.bids={};const db=LIVE.db,me=LIVE.role==='student'?LIVE.sess.sid:null;
  const on=(q,fn)=>LIVE.unsub.push(q.onSnapshot(fn,e=>console.warn('Auctions',e&&e.message)));
  const draw=()=>{if(LIVE.ready&&LIVE.onChange&&!AUC.busy)LIVE.onChange()};
  const own=c=>db.collection(c).where('owner','==',LIVE.owner);let first=true;
  on(me?db.collection('auctions').where('classes','array-contains',LIVE.sess.cid):own('auctions'),q=>{
    const was=AUC.list;AUC.list=q.docs.map(d=>({...d.data(),id:d.id}));
    if(me&&!first)for(const a of AUC.list){const o=was.find(x=>x.id===a.id);if(!o)toast('New silent auction: '+a.title);else if(a.end&&!o.end&&a.end.sid===me)toast(`You won ${a.title}!`);
      // the student's own bid may arrive a moment after the auction, so wait before saying they were outbid
      else if(!a.end&&aucLeads(o,me)&&a.top>o.top)setTimeout(()=>{const x=aucGet(a.id);if(x&&!x.end&&x.top>aucMine(x,me))toast('You were outbid on '+x.title)},900)}
    first=false;draw();
  });
  if(me)on(db.doc('bids/'+me),d=>{if(d.exists)AUC.bids[me]=d.data();else delete AUC.bids[me];draw()});
  else on(own('bids'),q=>{AUC.bids={};q.docs.forEach(d=>AUC.bids[d.id]=d.data());draw()});
}
