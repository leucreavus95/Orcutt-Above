/* ================================================================
   TRAVELERS AND THE BANDIT, the page around the 3D world (realm-caravan.js draws them and says where a bandit comes).
   Here: the book of what students did about it, the battle for a traveler, the gift, and the pack a student carries.
   The live server (crew.js) keeps the same book for the whole class, so there is one gift or one pack for each attack.
   Without a connection, or with a server that doesn't know travelers yet, the student's own page keeps it.
   Loaded after realm-live.js.
   ================================================================ */
/* What it pays, all in one place (the Game Loop's numbers, Dec 25, 2026: helping pays more, so nobody waits until the traveler dies). gold: at any level, and for each level.
   mats: materials of that land. gear: how likely a piece of gear is. The battle itself pays what a wandering monster's does */
const RL_TRAV={gift:{gold:[40,10],mats:3,gear:.1},pack:{gold:[30,8],mats:2,gear:0}};
function rlTravPay(p,kind,reg,lv){const T=RL_TRAV[kind],got=rlReward(p,{gold:T.gold[0]+T.gold[1]*lv}),L=['wood','ore','plant'].map(t=>rlRegMat(reg,t)).filter(Boolean),n={};
  for(let i=0;i<T.mats&&L.length;i++){const k=rlRand(L);n[k]=(n[k]||0)+1}
  for(const k in n){const fit=rlGather(p,k,n[k]),over=n[k]-fit;if(over)p.store[k]=(p.store[k]||0)+over;got.push({k:'mat',m:k,v:n[k]})}   // what no longer fits into the bag goes to the workbench
  if(Math.random()<T.gear){const g=rlFindPiece(p,reg,{r:'common'});if(g)got.push({k:'gear',g})}
  return got}
/* key -> {by, f, held, won, got, who}: who fights the bandit since when, how many ms the traveler was safe in earlier fights, when the bandit was beaten, when and by whom the pack was taken.
   Times are the server's */
const RLTV={book:new Map(),knows:false,fight:null,ask:null},rlTvNow=()=>rlLvDoor.clock(),rlTvMe=()=>RLLV.me||'me';
const RLTV_FIGHT=15*60e3,RLTV_KEEP=40*60e3;   // the longest fight that counts, as in crew.js; how long an attack is remembered
function rlTvGot(L,all){RLTV.knows=true;if(all)RLTV.book.clear();if(Array.isArray(L))for(const[k,by,f,held,won,got,who]of L){RLTV.book.set(k,{by,f,held,won,got,who});
    const A=RLTV.ask;if(A&&A.key===k&&got){RLTV.ask=null;who===RLLV.me?rlTvMine(A):rl3dSay('Somebody else was faster.')}}}
const rlTvOf=k=>{let o=RLTV.book.get(k);if(!o)RLTV.book.set(k,o={by:'',f:0,held:0,won:0,got:0,who:''});return o};
function rlTvHelp(key,o){const s=S(ui.sId),p=P_(),R=rlUI(),c=rlCfg();if(!p||!p.team.length)return{ok:false,msg:rlNoTeam()};
  const cost=2;if(c.energy&&rlEnergy(p)<cost)return{ok:false,msg:`Not enough energy to fight. It refills 1 every ${c.energyMin} minutes.`};
  const B=rlTvOf(key),now=rlTvNow();if(B.won||B.got||B.by&&now-B.f<RLTV_FIGHT)return{ok:false,msg:'Somebody is already helping.'};
  const lv=Math.max(1,o.lv|0),reg=RL_REG[o.reg]?o.reg:'g',wave=rlBanditWave(lv);
  if(c.energy)p.energy-=cost;rlSave(s.id);R.node=null;Object.assign(B,{by:rlTvMe(),f:now});RLTV.fight={key,by:B.by,reg,lv};rlLvSay({k:'tv',t:key,s:'on'});
  rlStartBattle(s,p,{lv,fee:c.energy?cost:0,kind:'battle',how:'sly',trav:key,reg,title:'Bandit',el:RL_REG[reg].el,loseNote:'The bandit is still there.'},p.team.map(id=>rlHeroUnit(p,id)),[wave]);return{ok:true}}
// while a student chooses: how to hit someone who dodges
const _rlbPanelTv=rlbPanel;rlbPanel=function(){_rlbPanelTv();const b=rlUI().b;if(!b||b.res||b.math||b.phase!=='pick'||!b.B.side[1].some(u=>u.alive&&u.dodge))return;const h=document.getElementById('rlb-hint'),u=b.B.find(b.actor);if(!h||!u)return;
  h.textContent=b.pick!=null?u.sk[b.pick].tg==='e1'?'He dodges this 3 times out of 4. Tap him to try.':h.textContent:'He dodges. Skills that hit all enemies never miss.'};
// the battle is over, or was left. Won: the gift, for the result window
function rlTvEnd(p,won){const F=RLTV.fight;if(!F)return[];RLTV.fight=null;const B=rlTvOf(F.key),now=rlTvNow();if(!B.by||B.by===F.by){if(won)B.won=now;else B.held+=Math.min(RLTV_FIGHT,now-B.f);B.by='';B.f=0}
  rlLvSay({k:'tv',t:F.key,s:won?'won':'lost'});return won?rlTravPay(p,'gift',F.reg,F.lv):[]}
function rlTvTake(key,o){const p=P_();if(!p)return;if(p.pack)return{ok:false,msg:'You can only carry one pack.'};const B=rlTvOf(key);if(B.got||B.won)return;
  if(RLTV.knows&&RLLV.me){if(RLTV.ask&&Date.now()-RLTV.ask.at<3000)return;RLTV.ask={key,...o,at:Date.now()};rlLvSay({k:'tv',t:key,s:'got'});return}   // the server says who was first
  B.got=rlTvNow();B.who=rlTvMe();rlTvMine({key,...o})}
function rlTvMine(o){const p=P_();if(!p||p.pack)return;p.pack={r:RL_REG[o.r]?o.r:'g',lv:Math.max(1,o.lv|0)};rlSave(ui.sId);rlTvLook();rl3dSay('The pack is heavy. Carry it to a village to open it.')}
function rlTvOpen(){const p=P_(),k=p&&p.pack;if(!k)return;delete p.pack;const got=rlTravPay(p,'pack',k.r,k.lv);rlScene({card:1,t:'The traveler’s pack',s:'',d:'You untie the straps and look inside.',got});rlSave(ui.sId);rlTvLook();rl3dPush();rlSceneShow()}
function rlTvLeave(){const p=P_();if(!p||!p.pack)return;delete p.pack;rlSave(ui.sId);rlTvLook()}
// classmates see the pack on this student's back (rlLvLook)
function rlTvLook(){const p=P_(),on=!!(p&&p.pack);if(RLLV.pack===on)return;RLLV.pack=on;rlLvSync()}
const rlTvDoor={of:k=>{const o=RLTV.book.get(k);return o?{...o,mine:!!o.by&&!!RLTV.fight&&o.by===RLTV.fight.by}:null},help:rlTvHelp,take:rlTvTake,open:rlTvOpen,leave:rlTvLeave,pack:()=>{const p=P_();return p&&p.pack||null}};
const _rlBridgeTv=rl3dBridge;rl3dBridge=function(){_rlBridgeTv();window.__rlWorld.trav=rlTvDoor};
const _rl3dSyncTv=rl3dSync;rl3dSync=function(){_rl3dSyncTv();rlTvLook();if(RLTV.fight&&!rlUI().b)rlTvEnd(null,false);
  if(RLTV.book.size>60){const t=rlTvNow();for(const[k,o]of RLTV.book)if(!o.by&&t-Math.max(o.won,o.got,o.last||(o.last=t))>RLTV_KEEP)RLTV.book.delete(k)}};
