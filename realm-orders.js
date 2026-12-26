"use strict";
/* ================================================================
   VILLAGE ORDERS: three villagers ask for things, and pay in gold
   A page of the trading stand's window (realm-market.js). Every half
   hour (Albert, Dec 22, 2026) one asks for a material, one for a cooked
   meal and one for two things together. They pay more than the goods
   are worth at the stand, and there is a bonus for filling all three.
   The orders are small, so a set takes a few minutes, and the pay is set
   so that gold still matters (upgrades, houses).
   They are drawn from the half hour and the class, out of the lands the
   student has reached, and written into the save the first time the
   student looks, so a land reached later does not change them.
   p.ord = {w: half hour, l: [{who, need: [[kind, n]...], c: gold, d: 1 when filled}], b: 1 when the bonus was paid}
   Loaded after realm-merchant.js.
   ================================================================ */
const RL_ORDPAY=2,RL_ORDBONUS=.25,RL_ORDTIME=18e5;   // times the stand's value; the bonus, as a share of the three together
const RL_ORDWHO=['Rowan','Sage','Robin','Quinn','Ash','Marlow','Lark','Briar','Ellis','Linden','Juniper','Reed','Hollis','Clover','Tamsin','Alder'];
// the Monday this week began on (the house stamps count by it)
const rlOrdWeek=(d=new Date())=>{const m=new Date(d.getFullYear(),d.getMonth(),d.getDate()-(d.getDay()+6)%7);return m.getFullYear()+'-'+(m.getMonth()+1)+'-'+m.getDate()};
const rlOrdSlot=(t=Date.now())=>'h'+Math.floor(t/RL_ORDTIME);
const rlOrdLeft=(t=Date.now())=>`${Math.ceil((RL_ORDTIME-t%RL_ORDTIME)/6e4)} min`;
const rlOrdMealVal=m=>RL_MEAL[m].need.reduce((a,x)=>a+rlMkMatVal(x.k)*x.n,0);
const rlOrdVal=([k,n])=>(Object.hasOwn(RL_MEAL,k)?rlOrdMealVal(k):rlMkMatVal(k))*n;
// a need is [a material or a meal's land, how many]. Lands have one letter, materials more, so they can't be mixed up
function rlOrdMake(p,cls,w){
  const R=rlSeed('orders'+w+cls),pick=a=>a[Math.floor(R()*a.length)],regs=Object.keys(RL_REG).filter(r=>r==='g'||RL_NODES.some(n=>n.reg===r&&p.vis[n.id])),top=regs.slice(-2),names=[],who=()=>{let n;do n=pick(RL_ORDWHO);while(names.includes(n));names.push(n);return n};
  const pay=need=>Math.round(need.reduce((a,x)=>a+rlOrdVal(x),0)*RL_ORDPAY/10)*10,one=need=>({who:who(),need,c:pay(need)});
  // the meal burns wood of its own land, so nobody else asks for that: cooking must not take from another order what was gathered for it
  const m=pick(top),r1=pick(top),r2=pick(regs),kinds=(r,not)=>['wood','ore','plant'].filter(k=>k!==not&&!(k==='wood'&&r===m)),k1=pick(kinds(r1)),m1=rlRegMat(r1,k1),k2=pick(kinds(r2,k1));
  return{w,l:[one([[m1,10+Math.floor(R()*6)]]),one([[m,1]]),one([[rlRegMat(r2,k2),7],[pick(RL_REGPART[r2]),2]])]}}
function rlOrders(p,cls){const w=rlOrdSlot();return p.ord&&p.ord.w===w?p.ord:p.ord=rlOrdMake(p,cls,w)}
const rlOrdHave=(p,k)=>Object.hasOwn(RL_MEAL,k)?rlMeals(p)[k]||0:rlMatHave(p,k);
const rlOrdCan=(p,o)=>!o.d&&o.need.every(([k,n])=>rlOrdHave(p,k)>=n);
const rlOrdBonus=O=>Math.round(O.l.reduce((a,o)=>a+o.c,0)*RL_ORDBONUS/10)*10;
// hands the goods over. Returns the gold paid, or 0 when it can't be done
function rlOrdFill(p,cls,i,w){const O=rlOrders(p,cls),o=O.l[i];if(O.w!==w||!o||!rlOrdCan(p,o))return 0;
  for(const[k,n]of o.need)if(Object.hasOwn(RL_MEAL,k))rlMeals(p)[k]-=n;else rlMatSpend(p,k,n);
  let c=o.c;o.d=1;if(!O.b&&O.l.every(x=>x.d)){O.b=1;c+=rlOrdBonus(O)}p.gold+=c;return c}
const rlOrdName=(k,n)=>Object.hasOwn(RL_MEAL,k)?n===1?RL_MEAL[k].n:RL_MEAL[k].pl:RL_MAT[k].n;
function rlOrdersHTML(s,p){const had=p.ord&&p.ord.w,O=rlOrders(p,s.classId);if(had!==O.w)setTimeout(()=>rlSave(s.id),0);const done=O.l.filter(o=>o.d).length;
  return`<div class="rl-shoph"><h4>${done}/3 done</h4><span class="muted" id="rlo-left">New in ${rlOrdLeft()}</span></div><div class="rlo">${O.l.map((o,i)=>{const can=rlOrdCan(p,o);
    return`<div class="rlo-o${o.d?' done':''}"><div class="rlo-w">${rlCastSVG('order '+o.who)}</div><b class="rlo-n">${esc(o.who)}</b><div class="rl-lns">${o.need.map(([k,n])=>{const h=rlOrdHave(p,k),meal=Object.hasOwn(RL_MEAL,k);return rlLine(meal?rlMealIcon(k):rlMatIcon(k),esc(rlOrdName(k,n)),`${Math.min(h,999)}/${n}`,{ok:!!o.d||h>=n,pct:o.d?1:h/n,v:k,w:n,act:rlCanSeek(p,k)?'rlSeek':''})}).join('')}</div>
      ${o.d?'<span class="good rlo-t">Thank you!</span>':`<button class="btn${can?' pri':''}" data-a="rlOrdGive" data-v="${i}" data-w="${esc(O.w)}" ${can?'':'disabled'} aria-label="Sell for ${rlNum(o.c)} gold">Sell for ${RL_ICON.gold} ${rlNum(o.c)}</button>`}</div>`}).join('')}</div>
  <p class="rlo-b${O.b?' good':''}">${O.b?'✓ ':''}Bonus for all three: <b>${RL_ICON.gold} ${rlNum(rlOrdBonus(O))}</b></p>`}
// the time left, while the page is open; new orders show by themselves
// a student still on the way with an order that is gone now is told so, once back in the world, and the marker lets go of it
setInterval(()=>{const p=ui.mode==='student'&&ui.sTab==='realm'&&P_(),w=p&&p.st&&p.st.want;if(!w||!w.o||w.o===rlOrdSlot()||rlUI().v!=='world'||rlUI().b||rlUI().modal||rlMenuOn())return;
  delete p.st.want;rlSave(ui.sId);rl3dPush();rl3dSay('The village orders have changed. New ones wait at the trading stand.')},5e3);
setInterval(()=>{const e=document.getElementById('rlo-left');if(!e)return;const p=P_();if(p.ord&&p.ord.w!==rlOrdSlot())render();else e.textContent='New in '+rlOrdLeft()},5e3);
Object.assign(REALM_ACTIONS,{
  rlOrdGive(d){const p=P_(),M=rlUI().modal,s=S(ui.sId),i=+d.v,O=rlOrders(p,s.classId),o=O.l[i],from=p.gold;if(!o||!rlOrdCan(p,o))return render();
    if(O.w!==d.w){const note='The orders have just changed. Take another look.';if(M)Object.assign(M,{note,bad:true});render();if(M)rlReceipt({word:'Not this time',name:note,bad:true});return}
    return rlStep(p=>{const c=rlOrdFill(p,s.classId,i,d.w);return c&&{c,all:c>o.c}},({c,all})=>{if(M)Object.assign(M,{note:`${o.who} thanks you and pays ${rlNum(c)} gold!${all?' That includes the bonus for all three.':''}`,bad:false});
      if(typeof rl3dPush==='function')rl3dPush();render();if(M)rlReceipt({word:'Sold!',icon:rlMkIcon({k:'gold'}),name:`${o.who} thanks you!`,gold:c,from})})}
});
(function(){const st=document.createElement('style');st.textContent=`
.rlo{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}.rlo-o{display:flex;flex-direction:column;gap:9px;padding:14px;border-radius:14px;background:rgba(255,255,255,.05);border:1.5px solid rgba(255,210,63,.35)}.rlo-o.done{border-color:#5fe0b0}
.rlo-w{height:132px;display:grid;place-items:end center;overflow:hidden;border-radius:10px;background:radial-gradient(circle at 50% 40%,rgba(255,232,170,.22),rgba(255,255,255,.03) 70%)}.rlo-w svg,.rlo-w img{height:128px;width:auto;max-width:100%}.rlo-n{text-align:center}
.rlo .rl-lns{flex:1;align-content:start}
.rlo-t{text-align:center;font-weight:700;padding:9px 0}.rlo-b{margin:0;text-align:center}.rl-btabs{flex-wrap:wrap}
@media(max-width:760px){.rlo{grid-template-columns:minmax(0,1fr);gap:9px}.rlo-o{display:grid;grid-template-columns:70px minmax(0,1fr);gap:6px 12px;padding:10px}.rlo-w{grid-row:1/3;height:84px;align-self:center}.rlo-w svg,.rlo-w img{height:82px}.rlo-n{text-align:left}.rlo-o>.btn,.rlo-t{grid-column:1/-1}}
/* a small phone, upright or sideways: the count goes under the name, so that the two never run into each other */
@media(max-width:400px),(max-width:760px) and (max-height:500px){.rlo .rl-lns>*{display:grid;grid-template-columns:28px minmax(0,1fr) 20px;gap:0 10px}.rlo .rl-lns>*>:not(span:not(.rl-mi),b,u){grid-row:1/3}.rlo .rl-lns>*>b{grid-area:2/2;text-align:left}.rlo .rl-lns>.ok>b{grid-area:1/3/3/4;text-align:center}}
/* sideways the three stand side by side: the goods get the whole width, under the villager */
@media(max-width:760px) and (max-height:500px){body .rlo .rlo-o{grid-template-columns:44px minmax(0,1fr);gap:6px 8px;align-content:space-between}body .rlo .rlo-w{grid-row:auto;height:46px}body .rlo .rlo-w :is(svg,img){height:44px}.rlo .rlo-n{align-self:center}.rlo .rl-lns{grid-column:1/-1}}
@media(max-width:340px){.rlo-o{grid-template-columns:52px minmax(0,1fr)}}
`;document.head.appendChild(st)})();
