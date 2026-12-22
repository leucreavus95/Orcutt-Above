"use strict";
/* ================================================================
   WEEKLY ORDERS: three villagers ask for things, and pay in gold
   A page of the trading stand's window (realm-market.js). Every week,
   from Monday, one asks for a material, one for cooked meals and one
   for two things together. They pay far more than the goods are worth
   at the stand, and there is a bonus for filling all three.
   The lots are drawn from the week and the class, out of the lands the
   student has reached, and written into the save the first time the
   student looks, so a land reached later does not change them.
   p.ord = {w: week, l: [{who, t, need: [[kind, n]...], c: gold, d: 1 when filled}], b: 1 when the bonus was paid}
   Loaded after realm-merchant.js.
   ================================================================ */
const RL_ORDPAY=4,RL_ORDBONUS=.5;   // times the stand's value; the bonus, as a share of the three together
const RL_ORDWHO=['Rowan','Sage','Robin','Quinn','Ash','Marlow','Wren','Briar','Ellis','Linden','Juniper','Reed','Hollis','Clover','Tamsin','Alder'];
// why someone needs a thing, by its kind
const RL_ORDWHY={wood:['The barn roof is leaking again. I need good beams to mend it.','I’m building a longer table, so everyone in the village fits.','The footbridge lost its railing in the storm.'],
 ore:['The smith is out of metal, and every door in the village needs a hinge.','I promised the harbor a new bell, and a bell takes a lot of metal.','Our lanterns are falling apart. I want to make new ones.'],
 plant:['I’m weaving blankets before the nights get cold.','The healer’s shelves are empty, and I said I would fill them.','We need rope and cloth for the market tents.'],
 meal:['We’re having a feast for the whole village, and I can’t cook that much alone.','The watch stands out there all night. They deserve something warm.','My sister’s family is visiting, and they are always hungry.'],
 two:['I’m fixing up the old mill, and it needs a bit of everything.','I’m making a gift for the school, but I can’t find all the parts.','A traveler’s cart broke down here. Help me put it back together.']};
// the Monday this week began on
const rlOrdWeek=(d=new Date())=>{const m=new Date(d.getFullYear(),d.getMonth(),d.getDate()-(d.getDay()+6)%7);return m.getFullYear()+'-'+(m.getMonth()+1)+'-'+m.getDate()};
const rlOrdLeft=(d=new Date())=>{const n=7-(d.getDay()+6)%7;return n>1?`${n} days`:'one day'};
const rlOrdMealVal=m=>RL_MEAL[m].need.reduce((a,x)=>a+rlMkMatVal(x.k)*x.n,0);
const rlOrdVal=([k,n])=>(Object.hasOwn(RL_MEAL,k)?rlOrdMealVal(k):rlMkMatVal(k))*n;
// a need is [a material or a meal's land, how many]. Lands have one letter, materials more, so they can't be mixed up
function rlOrdMake(p,cls,w){
  const R=rlSeed('orders'+w+cls),pick=a=>a[Math.floor(R()*a.length)],regs=Object.keys(RL_REG).filter(r=>rlRegOpen(p,r)),top=regs.slice(-2),names=[],who=()=>{let n;do n=pick(RL_ORDWHO);while(names.includes(n));names.push(n);return n};
  const pay=need=>Math.round(need.reduce((a,x)=>a+rlOrdVal(x),0)*RL_ORDPAY/50)*50,one=(t,need)=>({who:who(),t:pick(RL_ORDWHY[t]),need,c:pay(need)});
  const k1=pick(['wood','ore','plant']),m1=rlRegMat(pick(top),k1),r2=pick(regs),k2=pick(['wood','ore','plant'].filter(k=>k!==k1));
  return{w,l:[one(k1,[[m1,30+5*Math.floor(R()*4)]]),one('meal',[[pick(top),3+Math.floor(R()*2)]]),one('two',[[rlRegMat(r2,k2),20],[pick(RL_REGPART[r2]),6]])]}}
function rlOrders(p,cls){const w=rlOrdWeek();return p.ord&&p.ord.w===w?p.ord:p.ord=rlOrdMake(p,cls,w)}
const rlOrdHave=(p,k)=>Object.hasOwn(RL_MEAL,k)?rlMeals(p)[k]||0:rlMatHave(p,k);
const rlOrdCan=(p,o)=>!o.d&&o.need.every(([k,n])=>rlOrdHave(p,k)>=n);
const rlOrdBonus=O=>Math.round(O.l.reduce((a,o)=>a+o.c,0)*RL_ORDBONUS/50)*50;
// hands the goods over. Returns the gold paid, or 0 when it can't be done
function rlOrdFill(p,cls,i,w){const O=rlOrders(p,cls),o=O.l[i];if(O.w!==w||!o||!rlOrdCan(p,o))return 0;
  for(const[k,n]of o.need)if(Object.hasOwn(RL_MEAL,k))rlMeals(p)[k]-=n;else rlMatSpend(p,k,n);
  let c=o.c;o.d=1;if(!O.b&&O.l.every(x=>x.d)){O.b=1;c+=rlOrdBonus(O)}p.gold+=c;return c}
const rlOrdName=(k,n)=>Object.hasOwn(RL_MEAL,k)?n===1?RL_MEAL[k].n:RL_MEAL[k].pl:RL_MAT[k].n;
function rlOrdersHTML(s,p){const had=p.ord&&p.ord.w,O=rlOrders(p,s.classId);if(had!==O.w)setTimeout(()=>rlSave(s.id),0);const done=O.l.filter(o=>o.d).length;
  return`<p class="muted">Three villagers need help this week. New orders in ${rlOrdLeft()}.</p><div class="rlo">${O.l.map((o,i)=>{const can=rlOrdCan(p,o);
    return`<div class="rlo-o${o.d?' done':''}"><div class="rlo-w">${rlCastSVG('order '+o.who)}</div><b class="rlo-n">${esc(o.who)}</b><p>${esc(o.t)}</p><ul>${o.need.map(([k,n])=>{const h=rlOrdHave(p,k),meal=Object.hasOwn(RL_MEAL,k);return`<li class="${o.d||h>=n?'ok':''}">${meal?rlMealIcon(k):rlMatIcon(k)}<span><b>${esc(rlOrdName(k,n))}</b><small>${esc(meal?`Cooked at a campfire in ${RL_REG[k].n}`:RL_MAT[k].from?'From '+RL_MAT[k].from:rlMkSub({k:'mat',m:k}))}</small></span><span class="num">${o.d?'✓':`${Math.min(h,999)} / ${n}`}</span></li>`}).join('')}</ul>
      ${o.d?'<span class="good rlo-t">Thank you!</span>':`<button class="btn${can?' pri':''}" data-a="rlOrdGive" data-v="${i}" data-w="${esc(O.w)}" ${can?'':'disabled'} aria-label="Hand over for ${rlNum(o.c)} gold">Hand over · ${RL_ICON.gold} ${rlNum(o.c)}</button>`}</div>`}).join('')}</div>
  <p class="rlo-b${O.b?' good':''}">${O.b?`All three filled this week. The village paid you a bonus of ${rlNum(rlOrdBonus(O))} gold.`:`Fill all three for a bonus of <b>${RL_ICON.gold} ${rlNum(rlOrdBonus(O))}</b> (${done} of 3 done)`}</p>`}
Object.assign(REALM_ACTIONS,{
  rlOrders(){rlMarket('orders')},
  rlOrdGive(d){const p=P_(),M=rlUI().modal,s=S(ui.sId),i=+d.v,O=rlOrders(p,s.classId),o=O.l[i];if(!o||!rlOrdCan(p,o))return render();
    const c=rlOrdFill(p,s.classId,i,d.w);if(M)Object.assign(M,c?{note:`${o.who} thanks you and pays ${rlNum(c)} gold!${O.b&&c>o.c?' That includes the bonus for all three.':''}`,bad:false}:{note:'The orders have just changed. Take another look.',bad:true});rlSave(ui.sId);if(typeof rl3dPush==='function')rl3dPush();render()}
});
(function(){const st=document.createElement('style');st.textContent=`
.rlo{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}.rlo-o{display:flex;flex-direction:column;gap:9px;padding:14px;border-radius:14px;background:rgba(255,255,255,.05);border:1.5px solid rgba(255,210,63,.35)}.rlo-o.done{border-color:#5fe0b0}
.rlo-w{height:132px;display:grid;place-items:end center;overflow:hidden;border-radius:10px;background:radial-gradient(circle at 50% 40%,rgba(255,232,170,.22),rgba(255,255,255,.03) 70%)}.rlo-w svg,.rlo-w img{height:128px;width:auto;max-width:100%}.rlo-n{text-align:center}.rlo-o p{margin:0;font-size:14px;line-height:1.4;flex:1}
.rlo ul{list-style:none;margin:0;padding:0;display:grid;gap:6px}.rlo li{display:grid;grid-template-columns:34px minmax(0,1fr) auto;gap:9px;align-items:center;color:#ffc9a8}.rlo li.ok{color:#a9efc4}.rlo li .rl-mi{width:34px;height:34px}.rlo li b,.rlo li small{display:block}.rlo li b{color:#fff}.rlo li small{color:#b9b5cc;font-size:13px}
.rlo-t{text-align:center;font-weight:700;padding:9px 0}.rlo-b{margin:0;text-align:center}.rl-btabs{flex-wrap:wrap}
@media(max-width:760px){.rlo{grid-template-columns:minmax(0,1fr)}.rlo-w{height:104px}.rlo-w svg,.rlo-w img{height:100px}}
`;document.head.appendChild(st)})();
