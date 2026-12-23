/* The page for parents (supporters.html). It takes no card details: it only opens Stripe's own payment page.
   Payments stay closed until both links below are filled in. Only public links belong here, never a Stripe key. */
const SUPPORT_LINK='';     // the Payment Link for $5 a month. The price is written in supporters.html too
const SUPPORT_MANAGE='';   // the login link of Stripe's customer portal, where parents change a card or cancel
(function(){
  const $=id=>document.getElementById(id),stripe=(u,host)=>{try{const x=new URL(u);return x.protocol==='https:'&&x.hostname===host}catch{return false}};
  const open=stripe(SUPPORT_MANAGE,'billing.stripe.com')&&stripe(SUPPORT_LINK,'buy.stripe.com');
  // a code is random letters and numbers, never a name. The link a parent gets carries it after the #, which is not sent to any server
  const code=()=>$('code').value.trim().toUpperCase(),good=c=>/^[A-Z0-9]{8}$/.test(c);
  $('agree').onchange=$('code').oninput=()=>{$('say').textContent=''};
  const c=location.hash.slice(1).toUpperCase();if(good(c))$('code').value=c;
  if(open){$('manage').hidden=false;$('manage').querySelector('a').href=SUPPORT_MANAGE}
  else{$('pay').disabled=true;$('pay').textContent='Payments are not open yet'}
  $('pay').onclick=()=>{
    if(!open)return;
    if(!good(code())){$('say').textContent='Enter the 8-character code from your student’s teacher.';return $('code').focus()}
    if(!$('agree').checked){$('say').textContent='Check the box to agree to the monthly payment.';return $('agree').focus()}
    const u=new URL(SUPPORT_LINK);u.searchParams.set('client_reference_id',code());location.assign(u.href)};
})();
