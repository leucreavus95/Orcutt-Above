/* ================================================================
   A CLASSMATE'S CARD: walk up to another student in the Realm and press F.
   It shows their level, title, how far they are in the story, their arena record and their team with
   its numbers. The browser of the student being looked at puts the card together (rlMateMine) when the
   live server asks for it, so nothing about them is stored or readable for longer than the look.
   Points, gems, gold and everything from the classroom side stay out of it on purpose.
   The button is in the 3D pages (near() in realm-friends.js); the questions and answers go through
   realm-live.js and rumble-server/src/crew.js.
   ================================================================ */
const RLMT={id:null,shut:null,wait:0,c:null,late:false};
const rlMateNum=(v,m)=>typeof v==='number'&&isFinite(v)?Math.max(0,Math.min(m,Math.round(v))):0;
// this student's own card, short enough for one message
function rlMateMine(){const s=S(ui.sId),p=s&&RLS.cache[s.id];if(!p||!p.heroes)return null;
  const t=p.team.filter(id=>p.heroes[id]&&RL_H[id]).slice(0,4).map(id=>{const st=rlHeroStats(p,id),h=p.heroes[id];return[id,h.lv,h.st,st.hp,st.atk,st.def,st.spd,rlPower(st),h.sk,[st.cr,st.cd,st.acc,st.res,st.steal||0].map(rlR1),st.bs||{}]});   // the last three are for a friendly battle
  const open=Object.keys(RL_REG).filter(r=>RL_NODES.some(n=>n.reg===r&&p.vis[n.id])),A=rlCfg().arena?state.arena&&state.arena[s.id]:null;
  return{l:levelOf(s.xp).L,ti:s.equip.title||'',h:Object.keys(p.heroes).filter(id=>RL_H[id]).length,g:open[open.length-1]||'g',b:Object.keys(RL_REG).filter(r=>p.clr[r+'8']).length,t,...rlCfg().arena?{a:A?[A.r,A.w,A.l]:[1000,0,0]}:{}}}
// one champion of theirs as an opponent, or nothing when the card came without what a battle needs
function rlMateUnit(q){const n=(v,a,b)=>typeof v==='number'&&isFinite(v)?Math.max(a,Math.min(b,v)):a,x=q[9];if(!Array.isArray(q[8])||!Array.isArray(x))return null;const bs={};
  if(q[10]&&typeof q[10]==='object')for(const k of Object.keys(q[10]))if(Object.hasOwn(RL_SETS,k)&&RL_SETS[k].reg)bs[k]=q[10][k]>=6?6:4;
  const st=Math.round(n(q[2],1,RL_STAGES));return{...rlHeroUnit(null,q[0],{hp:n(q[3],1,1e6),atk:n(q[4],1,1e5),def:n(q[5],1,1e5),spd:n(q[6],1,400),cr:n(x[0],0,100),cd:n(x[1],0,1000),acc:n(x[2],0,1000),res:n(x[3],0,100),steal:n(x[4],0,100),...Object.keys(bs).length?{bs}:{}}),lv:Math.round(n(q[1],1,99)),st,name:crName(q[0],st),sk:rlStageSk(q[0],st),skl:[0,1,2].map(i=>Math.round(n(q[8][i],1,rlSkMax(q[0],i))))}}
/* a friendly battle against the team on the card. It plays like an arena battle (the classmate's champions fight on their own, questions and all),
   but costs nothing and changes nothing: no rating, rewards, levels, meals or energy, so nobody can farm a friend */
const rlMateFoes=c=>rlCfg().arena&&c&&c.t.length&&c.t.every(q=>q.u)?c.t.map(q=>q.u):null;
function rlMateFight(){const o=RLLV.all.get(RLMT.id),f=rlMateFoes(RLMT.c),s=S(ui.sId),p=P_();if(!o||!f||!p||!p.team.length||rlUI().b)return;const name=o.n;rlMateClose();
  rlStartBattle(s,p,{friend:name,arenaVs:{name},title:'Friendly battle with '+name,el:RL_H[f[0].id].el,lv:0},p.team.map(id=>rlHeroUnit(p,id)),[f],{enemyLeader:true})}
// what came over the line is only believed as far as it makes sense
function rlMateRead(c){if(!c||typeof c!=='object')return null;const n=rlMateNum,has=(o,k)=>typeof k==='string'&&Object.hasOwn(o,k);
  return{l:n(c.l,999),ti:has(ITEM,c.ti)&&c.ti.startsWith('ti-')?ITEM[c.ti].n:'',h:n(c.h,RL_HEROES.length),g:has(RL_REG,c.g)?c.g:'g',b:n(c.b,Object.keys(RL_REG).length),
    t:(Array.isArray(c.t)?c.t:[]).slice(0,4).filter(q=>Array.isArray(q)&&has(RL_H,q[0])).map(q=>({id:q[0],lv:Math.max(1,n(q[1],99)),st:Math.max(1,n(q[2],RL_STAGES)),hp:n(q[3],1e6),atk:n(q[4],1e5),def:n(q[5],1e5),spd:n(q[6],1e4),pw:n(q[7],1e6),u:rlMateUnit(q)})),
    a:Array.isArray(c.a)?{r:n(c.a[0],9999),w:n(c.a[1],1e5),l:n(c.a[2],1e5)}:null}}
function rlMateAsk(){RLMT.late=false;clearTimeout(RLMT.wait);RLMT.wait=setTimeout(()=>{if(RLMT.id!=null&&!RLMT.c){RLMT.late=true;rlMateDraw()}},4000);if(!rlLvSay({k:'see',id:RLMT.id}))RLMT.late=true}
// the 3D pages open it with a classmate's id, and close it with null. shut: tells them that it was closed here
function rlMateShow(id,shut){if(id==null)return rlMateClose(true);RLMT.id=id;RLMT.shut=shut;RLMT.c=null;rlMateAsk();rlMateDraw()}
function rlMateClose(quiet){if(RLMT.id==null)return;clearTimeout(RLMT.wait);const f=RLMT.shut;Object.assign(RLMT,{id:null,shut:null,c:null});document.getElementById('rl-mate')?.remove();if(!quiet&&f)try{f()}catch(e){}}
function rlMateGot(id,c){if(id!==RLMT.id)return;clearTimeout(RLMT.wait);RLMT.c=rlMateRead(c);RLMT.late=!RLMT.c;rlMateDraw()}
function rlMateDraw(){const o=RLLV.all.get(RLMT.id);if(!o)return rlMateClose();rlMatePaint(o,RLMT.c,RLMT.late)}
/* Group fights begin with a boss the student has beaten alone. Until then the card leads to the one a class fights without that: the roaming
   boss that is out. The marker stays on it until its fight begins or it leaves, they choose something else to do, or 10 minutes are over */
let rlRoamTo=null;const rlRoamKey=p=>{const st=rlSt(p);return JSON.stringify([st.want,st.make,st.follow,p.pin])};
function rlRoamGo(){const p=P_();if(!p)return;const v=rlRbOut();if(!v)return toast('No boss is out right now. Look again later.');if(!rlRegOpen(p,v.r))return toast(`${RB7[v.r][0]} is in ${RL_REG[v.r].n}, a land you haven’t reached yet.`,0,5000);rlRoamTo={r:v.r,s:ui.sId,k:rlRoamKey(p),t:Date.now()+6e5};rl3dPush();toast(`${RB7[v.r][0]} is marked. Walk there together!`)}
function rlRoamStep(p){const G=rlRoamTo;if(!G)return null;if(G.s!==ui.sId||rlTut(p)||Date.now()>G.t||RLRB.on||rlRoamKey(p)!==G.k||(rlRbOut()||{}).r!==G.r){rlRoamTo=null;return null}return{n:RB7[G.r][0],d:'Fight it together.',at:G.r+'0',go:'roam:'+G.r,side:'roam'}}
// a classmate's face
function rlMatePic(l){const{ride,...look}=l&&typeof l==='object'?l:{};try{const k=avAsk(Object.keys(look).length?look:lookOf({}),'bust');return`<svg viewBox="0 0 200 220" aria-hidden="true"><g></g><image data-av="${k}" ${AVP.have.has(k)?`href="${AVP.have.get(k)}"`:''} width="200" height="220"/></svg>`}catch(e){return''}}
function rlMatePaint(o,c,late){
  let b=document.getElementById('rl-mate');if(!b){b=document.createElement('section');b.id='rl-mate';b.setAttribute('role','dialog');document.body.append(b);
    b.onclick=e=>{const a=e.target.closest('[data-mate]');if(!a)return;if(a.dataset.mate==='x'){rlMateClose();document.querySelector('.rl-home iframe,.rl3d-frame')?.focus()}else if(a.dataset.mate==='fight')rlMateFight();else if(a.dataset.mate==='co'){const id=RLMT.id;rlMateClose();if(rlCoMine(P_()).length)rlCoOpen(id);else rlRoamGo()}else{rlMateAsk();rlMateDraw()}}}
  b.setAttribute('aria-label',o.n+'’s card');
  const pic=rlMatePic(o.look);
  const mine=P_()&&P_().team.length,rookie=!rlCoMine(P_()).length,N=v=>v.toLocaleString('en-US'),T=c&&c.a?rlTier(c.a.r):null;
  b.innerHTML=`<header><div class="pic">${pic}</div><div class="m-who"><h2>${esc(o.n)}</h2>${c&&c.ti?`<p class="m-ti">${esc(c.ti)}</p>`:''}${c?`<p class="ml">Level ${c.l}</p>`:''}</div><button type="button" class="x" data-mate="x" aria-label="Close">✕</button></header>
  ${!c?`<div class="m-wait" role="status">${late?`<p>The card didn’t come through.</p><button type="button" class="btn" data-mate="again">Try again</button>`:'<p>Getting the card…</p>'}</div>`:`
  <dl class="facts"><div><dt>Team power</dt><dd>${N(c.t.reduce((a,q)=>a+q.pw,0))}</dd></div><div><dt>Champions</dt><dd>${c.h} of ${RL_HEROES.length}</dd></div>${T?`<div><dt>Arena</dt><dd style="color:${T.c}">${T.n}</dd><dd class="s">${c.a.w} won, ${c.a.l} lost</dd></div>`:''}<div><dt>Farthest land</dt><dd class="t">${esc(RL_REG[c.g].n)}</dd></div><div><dt>Bosses beaten</dt><dd>${c.b} of ${Object.keys(RL_REG).length}</dd></div></dl>
  <h3>Current team</h3>${c.t.length?`<ul>${c.t.map(q=>`<li><div class="rl-pframe r${RL_H[q.id].r}">${rlHeroSVG(q.id,{st:q.st,motes:false})}</div><div class="n"><b>${esc(crName(q.id,q.st))}</b><span>Level ${q.lv} ${rlStars(RL_H[q.id].r)}</span><span class="st"><u><i>HP</i> ${N(q.hp)}</u> <u><i>ATK</i> ${N(q.atk)}</u> <u><i>DEF</i> ${N(q.def)}</u> <u><i>SPD</i> ${N(q.spd)}</u></span></div><div class="pw"><b>${N(q.pw)}</b><span>power</span></div></li>`).join('')}</ul>`:'<p class="m-none">No champions in the team yet.</p>'}<footer>${rlMateFoes(c)?`<button type="button" class="btn pri m-fight" data-mate="fight"${mine?'':' disabled'}>Friendly battle</button><p class="m-note">Your team against theirs. Nothing is won or lost.</p>`:''}<button type="button" class="btn m-fight" data-mate="co"${mine&&!(rookie&&rlTut(P_()))?'':' disabled'}>${rookie?'Fight the roaming boss together':rlCoMine(P_()).length>1?'Fight a boss together':'Fight Thornback together'}</button><p class="m-note">${!mine?'Add champions to your own team first.':!rookie?'':rlTut(P_())?'Finish your first quest first.':'A boss for the whole class. The marker leads you to it.'}</p></footer>`}`}
// on the island a battle covers the island, which waits hidden until it is over
const _sRealmM=sRealm;sRealm=function(s){if(!RLHM.open||!rlUI().b)return _sRealmM(s);RLHM.open=false;try{return _sRealmM(s)}finally{RLHM.open=true}};
// Esc closes the card before it opens the menu. It also goes away with the world, for a battle or a menu
const _rlMenuKeyM=rlMenuKey;rlMenuKey=function(code){if(code==='Escape'&&RLMT.id!=null){rlMateClose();return true}return _rlMenuKeyM(code)};
const _rl3dSyncM=rl3dSync;rl3dSync=function(){_rl3dSyncM();if(RLHM.wrap){const d=rlUI().b?'none':'',w=RLHM.wrap.style;if(w.display!==d){w.display=d;if(!d)RLHM.f.focus()}}if(RLMT.id!=null&&(ui.mode!=='student'||ui.sTab!=='realm'||rlUI().b||rlMenuOn()||rlUI().modal))rlMateClose()};
(function(){const st=document.createElement('style');st.textContent=`#rl-mate{position:fixed;z-index:46;right:14px;top:50%;transform:translateY(-50%);width:min(390px,calc(100vw - 28px));max-height:min(720px,calc(100dvh - 28px));overflow:auto;box-sizing:border-box;padding:16px;border-radius:18px;background:#17141f;color:#f4f1fa;border:1px solid rgba(255,255,255,.16);box-shadow:0 24px 60px rgba(0,0,0,.6);font-size:14px;animation:rlmt .18s ease-out}
@keyframes rlmt{from{opacity:0;translate:16px 0}}#rl-mate *{box-sizing:border-box}#rl-mate h2,#rl-mate h3,#rl-mate p,#rl-mate dl,#rl-mate dd,#rl-mate ul{margin:0;padding:0}
#rl-mate header{display:flex;align-items:center;gap:14px}#rl-mate .pic{flex:none;width:92px;height:101px;border-radius:14px;overflow:hidden;background:radial-gradient(circle at 50% 35%,#4c4370,#241f38)}#rl-mate .pic svg{display:block;width:100%;height:100%}
#rl-mate .m-who{flex:1;min-width:0}#rl-mate h2{font-size:23px;line-height:1.15;overflow-wrap:anywhere}#rl-mate .m-ti{color:#ffd23f;font-weight:700;margin-top:3px}#rl-mate .ml{margin-top:5px;color:#cfc8de;font-weight:700}
#rl-mate .x{align-self:flex-start;width:40px;height:40px;border:0;border-radius:11px;background:rgba(255,255,255,.1);color:inherit;font:700 16px system-ui,sans-serif;cursor:pointer}#rl-mate .x:hover{background:rgba(255,255,255,.2)}
#rl-mate .m-wait{padding:34px 0 20px;text-align:center;color:#cfc8de}#rl-mate .m-wait .btn{margin-top:12px}
#rl-mate .facts{display:grid;grid-template-columns:repeat(6,1fr);gap:7px;margin:14px 0 16px}#rl-mate .facts div{grid-column:span 2;background:rgba(255,255,255,.07);border-radius:11px;padding:8px 10px;min-width:0}#rl-mate .facts div:nth-last-child(-n+2){grid-column:span 3}#rl-mate .facts dt{font-size:12px;color:#b9b2c9}#rl-mate .facts dd{font-size:16px;font-weight:800;line-height:1.25}#rl-mate .facts .s{font-size:12px;font-weight:600;color:#cfc8de}#rl-mate .facts .t{font-size:14px}
#rl-mate .facts:not(:has(div:nth-child(5))) div{grid-column:span 3}
#rl-mate h3{font-size:15px;margin-bottom:8px}#rl-mate ul{list-style:none;display:grid;gap:7px}#rl-mate li{display:flex;align-items:center;gap:11px;padding:7px 10px 7px 7px;border-radius:12px;background:rgba(255,255,255,.07)}#rl-mate li .rl-pframe{flex:none;width:58px}#rl-mate .n{flex:1;min-width:0;display:flex;flex-direction:column;line-height:1.35}#rl-mate .n b{font-size:15px}#rl-mate .n span{font-size:12.5px;color:#cfc8de}#rl-mate .n .rl-stars{color:#ffd60a}#rl-mate .n .st{font-variant-numeric:tabular-nums}#rl-mate .n u{text-decoration:none;white-space:nowrap;margin-right:5px}#rl-mate .n i{font-style:normal;font-size:11px;color:#9d95b3}
#rl-mate .pw{text-align:right;font-size:11.5px;color:#b9b2c9}#rl-mate .pw b{display:block;font-size:17px;color:#fff;font-variant-numeric:tabular-nums}#rl-mate .m-none{color:#cfc8de}#rl-mate footer{position:sticky;bottom:-16px;margin:0 -16px -16px;padding:10px 16px 12px;background:#17141f}#rl-mate .m-fight{width:100%;min-height:44px}#rl-mate .m-note+.m-fight{margin-top:9px}#rl-mate .m-note:empty{display:none}#rl-mate .m-note{margin-top:6px;text-align:center;font-size:12.5px;color:#cfc8de}
@media(max-width:660px){#rl-mate{left:8px;right:8px;top:auto;bottom:8px;transform:none;width:auto;max-height:min(66dvh,560px);padding:12px;border-radius:16px}#rl-mate footer{bottom:-12px;margin:0 -12px -12px;padding:8px 12px 10px}@keyframes rlmt{from{opacity:0;translate:0 16px}}#rl-mate .pic{width:70px;height:77px}#rl-mate h2{font-size:20px}#rl-mate .facts{margin:10px 0 12px}}
/* a low upright phone: at least the first champion of the team is in sight */
@media(max-width:660px) and (min-height:501px) and (max-height:700px){#rl-mate{max-height:76dvh}#rl-mate .pic{width:54px;height:59px}#rl-mate .facts{margin:8px 0;gap:6px}#rl-mate .facts div{padding:5px 9px}#rl-mate h3{margin-bottom:5px}}
body:has(#rl-mate) .rlm-tr{visibility:hidden}@media(min-width:1000px) and (min-height:501px) and (max-height:800px){#rl-mate{padding:12px 14px}#rl-mate .pic{width:58px;height:64px}#rl-mate .facts{margin:10px 0;gap:6px}#rl-mate .facts div{padding:5px 10px}#rl-mate li{padding:4px 10px 4px 5px}#rl-mate li .rl-pframe{width:48px}#rl-mate ul{gap:5px}#rl-mate footer{bottom:-12px;margin:0 -14px -12px;padding:8px 14px 10px}#rl-mate .m-fight{min-height:38px}}@media(min-width:1000px) and (min-height:501px) and (max-height:700px){#rl-mate .n .st{display:none}#rl-mate li .rl-pframe{width:38px}#rl-mate .m-note{font-size:12px}}@media(prefers-reduced-motion:reduce){#rl-mate{animation:none}}`;document.head.append(st)})();
