/* The page for parents (supporters.html). It takes no card details: it only opens Stripe's own payment page.
   Payments stay closed until every link below is filled in. Only public Payment Links belong here, never a Stripe key. */
const SUPPORT_PLANS=[
  {usd:5,link:''},
  {usd:10,link:''},
  // Stripe has no free amount that repeats every month, so its page sells $1 a month and the parent sets how many
  {usd:'custom',link:''}];
const SUPPORT_MANAGE='';   // the login link of Stripe's customer portal, where parents change a card or cancel
(function(){
  const $=id=>document.getElementById(id),stripe=(u,host)=>{try{const x=new URL(u);return x.protocol==='https:'&&x.hostname===host}catch{return false}};
  const open=stripe(SUPPORT_MANAGE,'billing.stripe.com')&&SUPPORT_PLANS.every(p=>stripe(p.link,'buy.stripe.com'));
  // a code is random letters and numbers, never a name. The link a parent gets carries it after the #, which is not sent to any server
  const code=()=>$('code').value.trim().toUpperCase(),good=c=>/^[A-Z0-9]{8}$/.test(c);
  let plan=SUPPORT_PLANS[0];
  const terms=()=>{$('terms').textContent=`I am the student’s parent or guardian. I agree to pay ${plan.usd==='custom'?'the amount I choose on Stripe’s page':'$'+plan.usd} every month until I cancel. I can cancel online at any time.`;
    $('agree').checked=false;$('own').hidden=plan.usd!=='custom'};
  $('agree').onchange=$('code').oninput=()=>{$('say').textContent=''};
  for(const p of SUPPORT_PLANS){const l=document.createElement('label'),i=document.createElement('input'),b=document.createElement('b'),s=document.createElement('span');
    l.className='plan';i.type='radio';i.name='plan';i.checked=p===plan;i.onchange=()=>{plan=p;terms()};b.textContent=p.usd==='custom'?'Custom':'$'+p.usd;s.textContent='a month';l.append(i,b,s);$('plans').append(l)}
  terms();
  const c=location.hash.slice(1).toUpperCase();if(good(c))$('code').value=c;
  if(open){$('manage').hidden=false;$('manage').querySelector('a').href=SUPPORT_MANAGE}
  else{$('pay').disabled=true;$('pay').textContent='Payments are not open yet'}
  $('pay').onclick=()=>{
    if(!open)return;
    if(!good(code())){$('say').textContent='Enter the 8-character code from your student’s teacher.';return $('code').focus()}
    if(!$('agree').checked){$('say').textContent='Check the box to agree to the monthly payment.';return $('agree').focus()}
    const u=new URL(plan.link);u.searchParams.set('client_reference_id',code());location.assign(u.href)};
})();
