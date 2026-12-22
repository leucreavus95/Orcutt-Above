/* ============================================================ SILENT AUCTIONS
   Students bid points (not coins) on real prizes from their teacher. Everyone sees the top bid, nobody sees who made it
   until the teacher closes the auction. An auction: {id,title,note,pic,photo,classes,min,t,bids:{sid:points},end:{t,sid,name,amt},given} */
const AUC_PICS={
  card:['Gift card','<rect x="12" y="26" width="96" height="62" rx="9" fill="#1f8f63"/><path d="M12 48h96v14H12z" fill="#f4efe7"/><path d="M58 26h14v62H58z" fill="#ffd60a"/><path d="M65 26c-6-16-26-14-22-3 2 5 14 5 22 3zm0 0c6-16 26-14 22-3-2 5-14 5-22 3z" fill="#ffd60a" stroke="#b98a00" stroke-width="2"/>'],
  drink:['Drink','<path d="M36 34h48l-7 66H43z" fill="#f4efe7"/><path d="M38.5 54h43l-3 28h-37z" fill="#c07a3e"/><rect x="31" y="24" width="58" height="12" rx="5" fill="#6d4526"/><path d="M66 24l7-16 12 3" fill="none" stroke="#ff4d6d" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>'],
  snack:['Snack','<path d="M32 18h56l-4 10 6 64-6 10H36l-6-10 6-64z" fill="#ff8a1f"/><path d="M32 18h56l-3 8H35zM36 102h48l4-8H32z" fill="#d9620a"/><circle cx="60" cy="58" r="20" fill="#ffd60a"/><path d="M48 60c6-12 18-12 24 0-6 8-18 8-24 0z" fill="#d9620a"/>'],
  supplies:['Supplies','<rect x="26" y="20" width="50" height="78" rx="5" fill="#4aa8ff"/><path d="M34 20v78" stroke="#1c6fe0" stroke-width="5"/><rect x="43" y="34" width="25" height="14" rx="2" fill="#f4efe7"/><path d="M86 26h12v56l-6 14-6-14z" fill="#ffd60a"/><path d="M86 26h12v9H86z" fill="#ff5fa2"/><path d="M86 82h12l-6 14z" fill="#f4efe7"/>'],
  pass:['Class pass','<path d="M14 36h92v14a10 10 0 0 0 0 20v14H14V70a10 10 0 0 0 0-20z" fill="#b970ff"/><path d="M38 40v40" stroke="#f4efe7" stroke-width="3" stroke-dasharray="5 5"/><path d="M71 45l5 10 11 1.5-8 7.5 2 11-10-5-10 5 2-11-8-7.5 11-1.5z" fill="#ffd60a"/>'],
  box:['Surprise','<path d="M22 50h76v48H22z" fill="#ff5fa2"/><path d="M16 34h88v18H16z" fill="#ff8ac0"/><path d="M52 34h16v64H52z" fill="#ffd60a"/><path d="M60 34c-6-20-30-16-24-4 3 6 16 6 24 4zm0 0c6-20 30-16 24-4-3 6-16 6-24 4z" fill="#ffd60a" stroke="#b98a00" stroke-width="2"/>'],
};
// points a won prize cost: a line in the student's history, which Undo or Reopen gives back
function aucPay(s,a,amt){const g='auc-'+a.id+'-'+uid();s.points-=amt;state.log.unshift({id:uid(),g,t:Date.now(),sid:s.id,name:a.title,pts:-amt,coins:0,xp:0,gm:0,note:'Silent auction'});return g}
const aucCfg=()=>state.settings.auction||(state.settings.auction={on:true});
const aucAll=()=>state.auctions||(state.auctions=[]);
const aucGet=id=>aucAll().find(a=>a.id===id);
const aucPic=a=>a.photo?`<img src="${esc(a.photo)}" alt="">`:`<svg viewBox="0 0 120 120" aria-hidden="true">${(AUC_PICS[a.pic]||AUC_PICS.box)[1]}</svg>`;
const aucBids=a=>Object.entries(a.bids||{}).filter(([sid])=>S(sid)).sort((x,y)=>y[1]-x[1]);
const aucTop=a=>{const b=aucBids(a)[0];return b?{sid:b[0],amt:b[1]}:null};
const aucNext=a=>{const t=aucTop(a);return t?t.amt+1:a.min};
// points a student can still bid here: what they have, less what they lead with elsewhere
function aucHave(s,a){
  const held=aucAll().filter(x=>!x.end&&x!==a).reduce((n,x)=>{const t=aucTop(x);return n+(t&&t.sid===s.id?t.amt:0)},0);
  return{free:Math.max(0,s.points-held),held};
}
const aucFor=s=>aucAll().filter(a=>a.classes.includes(s.classId)&&(!a.end||Date.now()-a.end.t<3*864e5));

/* ---------- student: a panel on Home ---------- */
function sAuctions(s){
  if(!aucCfg().on)return'';const list=aucFor(s).sort((a,b)=>!!a.end-!!b.end||b.t-a.t);if(!list.length)return'';
  const{free:left,held}=aucHave(s,null);
  return`<div class="panel auc"><div class="spread"><h3>Silent auction</h3><span class="muted"><b class="num">${left}</b> points to spend${held?` · ${held} on your top bids`:''}</span></div><div class="alist">${list.map(a=>aucCard(a,s)).join('')}</div></div>`;
}
function aucCard(a,s){
  const t=aucTop(a),n=aucBids(a).length,mine=(a.bids||{})[s.id],lead=t&&t.sid===s.id,{free,held}=aucHave(s,a),next=aucNext(a);
  const head=`<div class="apic">${aucPic(a)}</div><div class="ainfo"><b class="anm">${esc(a.title)}</b>${a.note?`<span class="muted">${esc(a.note)}</span>`:''}`;
  if(a.end){const me=a.end.sid===s.id;return`<article class="acard done${me?' won':''}">${head}<p class="${me?'good':'muted'}">${!a.end.sid?'Closed with no bids':me?`You won for ${a.end.amt} points!`:`Won by <b>${esc(a.end.name)}</b> for ${a.end.amt} points`}</p></div></article>`}
  const v=Math.min(Math.max(ui.bid&&ui.bid[a.id]||next,next),Math.max(free,next)),can=free>=next;
  return`<article class="acard${lead?' lead':mine?' out':''}">${head}</div>
    <div class="atop"><b class="num">${t?t.amt:a.min}</b><small>${t?`top bid · ${n} ${n===1?'bidder':'bidders'}`:'starting bid'}</small></div>
    <div class="abid"><p class="${lead?'good':mine?'bad':'muted'}">${lead?'You have the top bid':mine?`You were outbid. You bid ${mine}`:'Bids are anonymous'}</p>
    ${can?`<div class="arow"><div class="astep"><button data-a="aucStep" data-v="${a.id}:-1" aria-label="Lower"${v<=next?' disabled':''}>−</button><input type="number" id="ab-${a.id}" data-c="aucAmt" data-v="${a.id}" value="${v}" min="${next}" max="${free}" inputmode="numeric" aria-label="Your bid for ${esc(a.title)}"><button data-a="aucStep" data-v="${a.id}:1" aria-label="Higher"${v>=free?' disabled':''}>+</button></div><button class="btn ${lead?'':'pri'}" data-a="aucBid" data-v="${a.id}">${lead?'Raise':'Bid'}</button></div>`
      :`<p class="muted small">You need ${next} points to bid.${held?` ${held} of yours are in another auction.`:''}</p>`}</div></article>`;
}
function aucSetBid(a,s,v){const next=aucNext(a),{free}=aucHave(s,a);(ui.bid=ui.bid||{})[a.id]=Math.max(next,Math.min(free,v||next));return ui.bid[a.id]}

/* ---------- teacher: a row in Games & shop ---------- */
const aucInfo=()=>{const o=aucAll().filter(a=>!a.end).length;return o?`${o} open`:'None open'};
function tAuctions(){
  const all=aucAll(),open=all.filter(a=>!a.end).sort((a,b)=>b.t-a.t),done=all.filter(a=>a.end).sort((a,b)=>b.end.t-a.end.t);
  return`${ui.aucNew?aucForm(ui.aucNew):`<div class="row"><button class="btn pri" data-a="aucNew">New auction</button></div>`}
   ${open.length?`<div class="tauc">${open.map(aucRow).join('')}</div>`:''}
   ${done.length?`<h4 class="phead">Closed</h4><div class="tauc">${done.slice(0,8).map(aucDone).join('')}</div>`:''}`;
}
const aucWho=a=>state.classes.filter(c=>a.classes.includes(c.id)).map(c=>esc(c.name.split(' · ')[0])).join(', ');
function aucRow(a){
  const t=aucTop(a),b=aucBids(a),show=ui.aucShow===a.id;
  return`<article class="trow"><div class="apic">${aucPic(a)}</div><div class="ainfo"><b class="anm">${esc(a.title)}</b><span class="muted">${aucWho(a)} · ${b.length} ${b.length===1?'bidder':'bidders'}</span></div>
   <div class="atop"><b class="num">${t?t.amt:a.min}</b><small>${t?'top bid':'starting bid'}</small></div>
   <div class="row abtns">${b.length?`<button class="btn sm" data-a="aucShow" data-v="${a.id}" aria-expanded="${show}">${show?'Hide names':'Show names'}</button>`:''}<button class="btn sm pri" data-a="aucClose" data-v="${a.id}">Close</button></div>
   ${show?`<ol class="abids">${b.map(([sid,amt])=>`<li><span>${esc(S(sid).name)}</span><b class="num">${amt}</b><button class="btn sm" data-a="aucDrop" data-v="${a.id}:${sid}" aria-label="Remove ${esc(S(sid).name)}'s bid">Remove</button></li>`).join('')}</ol>`:''}</article>`;
}
function aucDone(a){
  return`<article class="trow done"><div class="apic">${aucPic(a)}</div><div class="ainfo"><b class="anm">${esc(a.title)}</b><span class="muted">${a.end.sid?`<b>${esc(a.end.name)}</b> won for ${a.end.amt} points`:'No bids'}</span></div>
   <div class="row abtns">${a.end.sid?`<label class="agive"><input type="checkbox" id="ag-${a.id}" data-c="aucGiven" data-v="${a.id}"${a.given?' checked':''}> Handed over</label>`:''}${!a.end.sid||state.log.some(l=>l.g===a.end.g)?`<button class="btn sm" data-a="aucReopen" data-v="${a.id}">Reopen</button>`:''}</div></article>`;
}
function aucForm(n){
  return`<div class="aform"><label class="f">Prize<input type="text" id="an-title" value="${esc(n.title)}" maxlength="60" placeholder="$5 coffee gift card"></label>
   <label class="f">Starting bid<input type="number" id="an-min" value="${n.min}" min="1" inputmode="numeric"></label>
   <div class="f2"><span>Picture</span><div class="apics">${Object.entries(AUC_PICS).map(([k,[nm]])=>`<button data-a="aucPick" data-v="${k}" aria-pressed="${!n.photo&&n.pic===k}" aria-label="${nm}" title="${nm}">${aucPic({pic:k})}</button>`).join('')}<label class="aup${n.photo?' on':''}">${n.photo?aucPic(n):'Your photo'}<input type="file" id="an-photo" data-c="aucPhoto" accept="image/*" aria-label="Use your own photo"></label></div></div>
   <div class="f2"><span>Classes</span><div class="row">${state.classes.map(c=>`<button class="pill" data-a="aucCls" data-v="${c.id}" aria-pressed="${n.classes.includes(c.id)}">${esc(c.name)}</button>`).join('')}</div></div>
   <div class="row"><button class="btn pri" data-a="aucStart">Start auction</button><button class="btn" data-a="aucCancel">Cancel</button></div></div>`;
}
// keep what is typed when a picture or a class is picked
const aucKeep=()=>{const n=ui.aucNew;if(n&&document.getElementById('an-title')){n.title=val('an-title');n.min=Math.max(1,parseInt(val('an-min'),10)||1)}return n};
// who wins if it closes now: the highest bidder who still has the points
function aucWinner(a){for(const[sid,amt]of aucBids(a)){const s=S(sid);if(s.points>=amt)return{sid,amt,name:s.name}}return null}
const AUC_ACTIONS={
  aucStep(d){const[id,n]=d.v.split(':'),a=aucGet(id),s=S(ui.sId);if(!a||!s)return;aucSetBid(a,s,(+val('ab-'+id)||aucNext(a))+ +n);render()},
  aucBid(d){
    const a=aucGet(d.v),s=S(ui.sId);if(!a||a.end||!s)return;
    const v=parseInt(val('ab-'+a.id),10)||0,next=aucNext(a),{free}=aucHave(s,a);
    if(v<next||v>free){aucSetBid(a,s,v);render();toast(v<next?`Bid at least ${next}`:`You can bid up to ${free}`);return}
    a.bids=a.bids||{};a.bids[s.id]=v;if(ui.bid)delete ui.bid[a.id];save();render();toast(`You bid ${v} points`);
  },
  aucNew(){ui.aucNew={title:'',min:10,pic:'card',classes:state.classes.map(c=>c.id)};render();const e=document.getElementById('an-title');if(e)e.focus()},
  aucCancel(){ui.aucNew=null;render()},
  aucPick(d){const n=aucKeep();n.pic=d.v;n.photo=null;render()},
  aucCls(d){const n=aucKeep();n.classes=n.classes.includes(d.v)?n.classes.filter(x=>x!==d.v):[...n.classes,d.v];render()},
  aucStart(){
    const n=aucKeep();if(!n.title){toast('Name the prize first');document.getElementById('an-title').focus();return}if(!n.classes.length){toast('Pick at least one class');return}
    aucAll().push({id:uid(),t:Date.now(),bids:{},...n});ui.aucNew=null;save();render();toast('Auction started');
  },
  aucShow(d){ui.aucShow=ui.aucShow===d.v?null:d.v;render()},
  aucDrop(d){const[id,sid]=d.v.split(':'),a=aucGet(id);if(!a)return;delete a.bids[sid];save();render();toast('Bid removed')},
  aucClose(d){
    const a=aucGet(d.v),w=a&&aucWinner(a);if(!a)return;
    confirmBox(`Close ${a.title}?`,w?`${w.amt} points are taken from the winner, and their name is shown to the class.`:'Nobody has bid, so there is no winner.','Close auction',()=>{
      const x=aucWinner(a);a.end={t:Date.now(),...(x||{})};if(x)a.end.g=aucPay(S(x.sid),a,x.amt);
      ui.modal=null;ui.aucShow=null;save();render();toast(x?`${x.name} won ${a.title}`:'Auction closed');
    });
  },
  aucReopen(d){const a=aucGet(d.v);if(!a||!a.end)return;if(a.end.g)undoGroup(a.end.g);delete a.end;delete a.given;save();render();toast('Auction open again')},
};
const AUC_CHANGE={
  aucAmt(el){const a=aucGet(el.dataset.v),s=S(ui.sId);if(a&&s)el.value=aucSetBid(a,s,parseInt(el.value,10))},
  aucGiven(el){const a=aucGet(el.dataset.v);if(a){a.given=el.checked;save()}},
  aucPhoto(el){
    const f=el.files&&el.files[0],n=aucKeep();if(!f||!n)return;const im=new Image(),u=URL.createObjectURL(f);
    im.onerror=()=>{URL.revokeObjectURL(u);toast('That picture did not open')};
    im.onload=()=>{const c=document.createElement('canvas'),z=Math.min(im.width,im.height);c.width=c.height=240;c.getContext('2d').drawImage(im,(im.width-z)/2,(im.height-z)/2,z,z,0,0,240,240);URL.revokeObjectURL(u);n.photo=c.toDataURL('image/jpeg',.8);render()};im.src=u;
  },
};
