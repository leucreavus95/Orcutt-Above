/* ================================================================
   ORCUTT ABOVE · THE REALM · at the lantern people's fire
   What a student can do in one of their camps (realm-campfolk.js): sit down, look around, or fight (realm-lampfolk.js).
     story   Sitting brings a tale and the way to a hidden chest. Fighting brings what is in their pack,
             but then no storyteller of that land speaks to the student until the next day
     thief   They look like storytellers. What lies under their blanket gives them away. Whoever takes it back is paid by its owner.
             Whoever calls honest people thieves loses that land's trust for the day
     duel    A friendly match, once for each camp
   Saved in p.lamps: day, no[land]: they don't trust the student today, b[camp]: the stay in which it was beaten, s[camp]: sat down there, w[camp]: match won,
   c[camp]: these thieves know that the student caught them.
   ================================================================ */
RL_CAST.lamp={n:'Lamplighter',r:'One of the lantern people'};RL_CAST.lampk={n:'Lampkeeper',r:'One of the lantern people'};
const rlLampId={lamplighter:'lamp',lampkeeper:'lampk'},RL_LAMPFOLK={lamp:'lamplighter',lampk:'lampkeeper'},RLLAMP={reg:'g'};   // RLLAMP: the land of the camp the student is at
const rlLampFace=who=>rlMonSVG(RL_LAMPFOLK[who],RL_REG[RLLAMP.reg].el,false,{reg:RLLAMP.reg,name:RL_CAST[who].n});
// one tale for each land
const RL_LAMPTALES={g:'They say the giant turtle came here to count the clouds. It fell asleep at seven.',e:'Our grandmother lit her lantern at the mouth of a dragon. It only sneezed.',t:'Every wave brings one word to the shore. Nobody has caught the whole sentence yet.',
  l:'The towers hum when somebody tells the truth. It is very quiet up there lately.',d:'Something in the bog collects left shoes. We never found out what it wears.',s:'It is so cold up here that last winter’s jokes are still frozen. Listen when it thaws.',a:'There is a book in the Archive that reads you back. Be kind to it.'};
const RL_LAMPLOOK={story:['Bedrolls, a tent, wet socks by the fire. Something fat and orange sits under their blanket.','Bedrolls, a tent, a loaf of bread. A small barrel stands under their blanket. It smells of apples.'],
  thief:['Bedrolls, a tent, a rope. Under their blanket, metal shines. It is a bell, and a village’s name is on it.','Bedrolls, a tent, a rope. Under their blanket stands a globe. It says “Library. Do not remove.”']};
const RL_LAMPITEM=['The village bell','The library’s globe'];
const rlLamps=p=>{const d=rlDay(),L=p.lamps||(p.lamps={});if(L.day!==d){L.day=d;L.no={}}for(const k of['no','b','s','w','c'])L[k]=L[k]||{};return L};

function rlLampCamp(o){const p=P_();if(!p)return;const L=rlLamps(p),W=rlLampId[o.who[0]],shy=L.no[o.reg]&&o.kind!=='duel';if(L.b[o.key]===o.T)return;RLLAMP.reg=o.reg;
  const talk=(t,opts,more)=>{rlScene({talk:[].concat(t).map(q=>[W,q]),...(opts?{opts,quiz:1}:{}),...more});rlSceneShow()},bye=['Leave',()=>{}];
  const fight=()=>{const r=rlLampFight(o);if(r.msg)rl3dSay(r.msg)};
  const ask=t=>talk(t,o.kind==='duel'?[...L.w[o.key]===o.T?[]:[['Friendly match',fight]],['Sit',sit],['Look around',look],bye]:[['Sit',sit],['Look around',look],['Fight',()=>talk('We did nothing to you, Keeper. Do you really want this?',[['Fight',fight],['No',()=>{}]])],bye]);
  const sit=()=>{if(o.sit)o.sit();if(o.kind==='duel')return talk('Good. Rest is half of winning.');if(shy)return talk('We heard what you did. No stories for you today.');
    L.s[o.key]=o.T;rlSave(ui.sId);rl3dPush();
    if(o.kind==='thief')return talk('A story? Uh. Once there was a fire. It was warm. The end.');
    talk([RL_LAMPTALES[o.reg],o.hint?`And there is a chest nobody opened. Walk ${o.hint.way} from our fire, about ${o.hint.steps} steps.`:'You found every chest around here. Even we don’t know more.'])};
  const look=()=>{if(o.kind==='duel')return ask('Go ahead, look! That target has seen a lot of us. We miss a lot.');
    rlScene({talk:[['dot',RL_LAMPLOOK[o.kind][o.item]]],quiz:1,opts:[['“That is stolen!”',()=>{if(o.kind==='thief'){L.c[o.key]=o.T;rlSave(ui.sId);return talk('You have good eyes, Keeper. Too good!',[['Take it back',fight]])}
      L.no[o.reg]=1;rlSave(ui.sId);talk('Stolen? That is our dinner! And we thought you were a friend.')}],['Back',()=>ask('Well? What do you say?')]]});rlSceneShow()};
  if(o.kind==='thief'&&L.c[o.key]===o.T)return talk('You again! We are not giving it back.',[['Take it back',fight],bye]);
  ask(o.kind==='duel'?L.w[o.key]===o.T?'That was a good match! We still feel it.':'You look strong, Keeper. How about a friendly match?':shy?'Oh. It is you.':'Hello, Keeper. There is room at our fire.')}

// everyone at the fire, and nobody else. The more they are, the weaker each of them is. Four take a fifth less, or they win far more often than the wild monsters of their land
function rlLampFight(o){const s=S(ui.sId),p=P_(),c=rlCfg(),cost=2;if(!p.team.length)return{msg:rlNoTeam()};if(c.energy&&rlEnergy(p)<cost)return{msg:`Not enough energy to fight. It refills 1 every ${c.energyMin} minutes.`};
  const n=o.who.length,el=RL_REG[o.reg].el,lv=Math.max(1,(o.lv|0)+2-n),wave=rlHarden(o.who.map((id,i)=>rlMonUnit(id,el,Math.max(1,lv-(i?1:0)))),rlHardWild(lv)*(n>3?.8:1));if(c.energy)p.energy-=cost;if(o.kind==='story')rlLamps(p).no[o.reg]=1;rlSave(s.id);rlUI().node=null;
  rlStartBattle(s,p,{lv,fee:c.energy?cost:0,kind:'battle',lamp:{key:o.key,T:o.T,kind:o.kind,item:o.item},reg:o.reg,title:o.kind==='duel'?'Friendly match':o.kind==='thief'?'Caught!':'Lantern people',el},p.team.map(id=>rlHeroUnit(p,id)),[wave]);return{}}
// after the fight (rlbFinish in realm-ui.js)
function rlLampEnd(p,ctx,won){const C=ctx.lamp,L=rlLamps(p),r=ctx.reg,k={g:1,e:2,t:2,l:3,d:3,s:3,a:4}[r]||1;if(!won)return;
  if(C.kind==='duel'){L.w[C.key]=C.T;rlScene({card:1,t:'Good match!',d:'They laugh, shake your hand and give you a small gift.',got:rlReward(p,{gold:100*k*k})});return}
  L.b[C.key]=C.T;
  if(C.kind==='thief')rlScene({card:1,t:RL_LAMPITEM[C.item]+' is safe',d:'You bring it home. The owner is so happy that you get a reward.',got:rlReward(p,{gold:150*k*k})});
  else rlScene({card:1,t:'Their pack',d:'They ran off and left it. The storytellers of this land will remember that today.',got:rlReward(p,{gold:100*k*k})})}
