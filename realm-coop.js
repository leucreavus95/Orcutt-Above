/* ================================================================
   THORNBACK TOGETHER: two or three classmates against one boss.
   Each student has a root that only their own team can break, and Thornback can't be hurt while a root lives, so nobody is carried.
   In every round everyone picks a skill and answers a question of their own at the same time. Then each student's champion uses that
   skill, one after the other, and Thornback strikes back at everybody's own team.
   The referee is rumble-server/src/coop.js (rounds, clocks, how much is left of the roots and of the boss). This file asks, plays
   the round on the normal battle screen with the normal battle engine, and gives the reward, which comes from one's own answers.
   Messages go through realm-live.js. Loaded after it.
   ================================================================ */
const CO={skill:15,ask:30,   // seconds for a skill and for a question
  place:30,   // seconds the referee keeps the place of a broken line (HOLD in coop.js)
  back:60,   // seconds a broken line has to come back; the end of a fight waits for it longer than the place in the fight
  c:['#ffc845','#4fd0ee','#cf97ff'],        // the student's own color, and the two friends'
  ink:['#b06a00','#0b7494','#7431c4'],      // the same as ink on paper
};
/* the bosses, by their place on the map. lv: his level, and the highest a champion fights at; hits: good hits a part takes; atk: his strength
   against the solo boss before RL_HARD, so a harder solo fight doesn't make this one harder; part: what each student has to break;
   wide, tall: places on the floor (realm-view.js), the student's part in the middle, the friends' parts with their champions beside
   them; big: a part next to a fighter */
const CO_B={
  g8:{n:'Thornback',place:'Thornback Den',N:'Thornback',title:'Thornback the Elder',el:'wind',lv:8,hits:4.6,atk:.702,part:'root',parts:'roots',art:'root',big:1.35,
    wide:{boss:[0,-14.5],root:[[0,-2.4],[-8.2,-6.6],[8.2,-6.6]],pal:[[-15.4,-6.4],[15.4,-6.4]],mine:{1:[-3.2],3:[-8.6,-3.2,5.4]}},
    tall:{boss:[0,-16.5],root:[[0,-3.6],[-4.7,-8],[4.7,-8]],pal:[[-5.9,-3.6],[5.9,-3.6]],mine:{1:[-1.8],3:[-5.2,-1.8,3.2]}},
    rule:'Break your root, then hit him together.',
    open:'Every root is broken',lock:'Protected until every root is broken',quiet:'That root goes quiet'},
  e8:{n:'the Pyre Colossus',place:'the Pyre Colossus',N:'The Colossus',title:'The Pyre Colossus',el:'fire',lv:13,hits:2.7,atk:.473,part:'plate',parts:'plates',art:'plate',big:1.4,shell:4,
    wide:{boss:[0,-15],root:[[0,-4.2],[-7.8,-7.6],[7.8,-7.6]],pal:[[-15.4,-6.4],[15.4,-6.4]],mine:{1:[-3.2],3:[-8.6,-3.2,5.4]}},
    tall:{boss:[0,-16.5],root:[[0,-4.4],[-4.7,-8.6],[4.7,-8.6]],pal:[[-5.9,-3.6],[5.9,-3.6]],mine:{1:[-1.8],3:[-5.2,-1.8,3.2]}},
    rule:'Break your plate, then hit him while he kneels.',
    open:'His shell is broken',lock:'Protected until every plate is broken',quiet:'That plate goes dark'},
  t8:{n:'the Leviathan',place:'Leviathan’s Maw',N:'The Leviathan',title:'The Leviathan',el:'water',lv:13,hits:2.7,atk:.864,part:'bell',parts:'bells',art:'seabell',big:.88,sea:1,
    wide:{boss:[0,-15.5],root:[[0,-1.9],[-8.4,-7],[8.4,-7]],pal:[[-15.4,-6.4],[15.4,-6.4]],mine:{1:[-3.2],3:[-8.6,-3.2,5.4]}},
    tall:{boss:[0,-18],root:[[0,-2.6],[-4.7,-9.4],[4.7,-9.4]],pal:[[-5.9,-3.6],[5.9,-3.6]],mine:{1:[-1.8],3:[-5.2,-1.8,3.2]}},
    rule:'When he dives, ring your bell to call him up.',
    own:'They rise when he dives. Yours is in the middle',mine:'Your bell rings!',theirs:'’s bell rings!',done:'ringing',
    open:'The bells call him up',lock:'Under water',quiet:'That bell stays silent'},
  // own fire in the middle, right in front of the student's champions. mine: their places for a team of 1 or 3, whose middle one would stand in front of it
  s8:{n:'Frostfang',place:'Frostfang the Snowbound',N:'Frostfang',title:'Frostfang the Snowbound',el:'water',lv:34,hits:2.7,atk:.882,part:'fire',parts:'fires',art:'firebowl',big:.88,fire:1,
    wide:{boss:[0,-15.5],root:[[0,-1.3],[-8.6,-8.6],[8.6,-8.6]],pal:[[-15.4,-6.4],[15.4,-6.4]],mine:{1:[-3.2],3:[-8.6,-3.2,5.4]}},
    tall:{boss:[0,-17.5],root:[[0,-2.4],[-4.9,-9.2],[4.9,-9.2]],pal:[[-5.9,-1.6],[5.9,-1.6]],mine:{1:[-1.8],3:[-5.2,-1.8,3.2]}},
    rule:'Light your fire, then hit him while he chokes on the smoke.',
    own:'Light yours, the golden one, before the avalanche',mine:'Your fire burns!',theirs:'’s fire burns!',done:'burning',
    open:'Every fire burns',quiet:'That fire goes out'},
  l8:{n:'the Gilded Arbiter',place:'the Gilded Arbiter',N:'The Arbiter',title:'The Gilded Arbiter',el:'light',lv:24,hits:2.7,atk:.434,part:'scale',parts:'scales',art:'judgescale',big:.88,law:1,
    wide:{boss:[0,-15.5],root:[[0,-1.6],[-8.6,-8.2],[8.6,-8.2]],pal:[[-15.4,-6.4],[15.4,-6.4]],mine:{1:[-3.4],3:[-8.6,-3.4,5.4]}},
    tall:{boss:[0,-17.5],root:[[0,-2.6],[-4.9,-9.2],[4.9,-9.2]],pal:[[-5.9,-1.6],[5.9,-1.6]],mine:{1:[-2],3:[-5.2,-2,3.2]}},
    rule:'Tip your scale, and all pick the same skill as the first of you.',
    own:'Tip yours, the one in the middle. The first pick of a round sets the skill for everyone',mine:'Your scale tips!',theirs:'’s scale tips!',done:'tipped',
    open:'Every scale has tipped',quiet:'That scale stays still'},
  d8:{n:'the Eraser Wraith',place:'the Eraser Wraith',N:'The Eraser Wraith',title:'The Eraser Wraith',el:'dark',lv:24,hits:2.7,atk:.57,part:'page',parts:'pages',art:'namepage',big:.88,pages:1,
    wide:{boss:[0,-15.5],root:[[0,-1.6],[-8.6,-8.2],[8.6,-8.2]],pal:[[-15.4,-6.4],[15.4,-6.4]],mine:{1:[-3.2],3:[-8.6,-3.2,5.4]}},
    tall:{boss:[0,-17.5],root:[[0,-2.6],[-4.9,-9.2],[4.9,-9.2]],pal:[[-5.9,-1.6],[5.9,-1.6]],mine:{1:[-1.8],3:[-5.2,-1.8,3.2]}},
    rule:'Write your page, and give each other back the skills he wipes out.',
    own:'Right answers write yours, the one in the middle',mine:'Your page is full!',theirs:'’s page is full!',done:'full',
    open:'Every page is full',quiet:'That page stays blank'},
  // three pages that belong to everybody (leaf): n, the trick each one stops, and what that means for the students
  a8:{n:'the Blank',place:'the Blank',N:'The Blank',title:'The Blank',el:'dark',lv:45,hits:2.7,atk:.53,part:'story',parts:'pages',art:'storypage',big:.88,tale:1,
    leaf:[{n:'Memory',t:'Forget',d:'He can’t make you forget any more'},{n:'Warmth',t:'Cold Silence',d:'His cold can’t reach you any more'},{n:'Ending',t:'The Last Page',d:'The Last Page is only half as strong now'}],
    wide:{boss:[0,-15.5],root:[[-8.6,-8.2],[0,-1.6],[8.6,-8.2]],pal:[[-15.4,-6.4],[15.4,-6.4]],mine:{1:[-3.2],3:[-8.6,-3.2,5.4]}},
    tall:{boss:[0,-17.5],root:[[-4.1,-10.2],[0,-2.6],[4.1,-10.2]],pal:[[-5.9,-3.6],[5.9,-3.6]],mine:{1:[-1.8],3:[-5.2,-1.8,3.2]}},
    rule:'Each of you writes a line on all three pages. A full page stops one of his tricks.',
    own:'Each of you writes one line on every page',
    open:'The story is whole',quiet:'The others finish the story'}};
const CK=()=>CO_B[RLCO.b]||CO_B.g8;
// the parts of the Leviathan, of Frostfang, of the Arbiter and of the Eraser Wraith take two right answers, whoever strikes, and come back; the referee says what comes next (c.ph)
const rlCoTwo=K=>!!(K.sea||K.fire||K.law||K.pages||K.tale);
// whoever joins has beaten him alone first, so nobody is carried past a land
const rlCoKnows=(p,b)=>!!(p&&p.clr&&p.clr[b]);
const rlCoMine=p=>Object.keys(CO_B).filter(b=>rlCoKnows(p,b));
const RLCO={b:'g8',with:null,me:'',lob:null,inv:null,late:0,q:Promise.resolve(),note:''};
const rlCoOn=()=>{const b=rlUI().b;return b&&b.co?b.co:null};
const rlCoName=id=>{const o=RLLV.all.get(id),c=rlCoOn(),q=c&&c.pals.find(g=>g.id===id);return q?q.n:o?o.n:'A classmate'};
const rlCoFirst=n=>String(n||'A classmate').trim().split(/\s+/)[0].slice(0,14);   // names on the battlefield are short
const rlCoList=L=>L.length<2?L.join(''):L.slice(0,-1).join(', ')+' and '+L[L.length-1];

/* ---------- teams ---------- */
// the same student with stronger champions brought down to the boss's level, so that nobody carries the others; weaker ones stay as they are. bare: without gear, to see what the gear is worth
const rlCoP=(p,bare)=>({...p,...bare?{shr:{}}:{},heroes:Object.fromEntries(rlCoIds(p).map(id=>[id,{...p.heroes[id],lv:Math.min(p.heroes[id].lv,CK().lv),...bare?{g:[]}:{}}]))});
const rlCoIds=p=>p.team.filter(id=>p.heroes[id]&&RL_H[id]).slice(0,4);
// the numbers stop at the boss's level; the look stays the student's own
const rlCoUnits=(p,bare)=>{const q=rlCoP(p,bare);return rlCoIds(p).map(id=>{const lv=p.heroes[id].lv;return{...rlHeroUnit(q,id),lv}})};
const rlCoTeam=()=>{const p=P_(),q=p&&rlCoP(p);return p?rlCoIds(p).map(id=>{const st=rlHeroStats(q,id),h=p.heroes[id];return[id,h.lv,h.st,st.hp,st.atk,st.def,st.spd,0,h.sk,[st.cr,st.cd,st.acc,st.res,st.steal||0].map(rlR1),st.bs||{}]}):[]};
const rlCoRead=t=>(Array.isArray(t)?t:[]).slice(0,4).filter(q=>Array.isArray(q)&&typeof q[0]==='string'&&Object.hasOwn(RL_H,q[0])).map(rlMateUnit).filter(Boolean);
const rlCoHits=s=>!s.pas&&s.m>0&&(s.tg==='e1'||s.tg==='eA');
// a skill for friends hits nobody, but its answer counts too: a bit less than an average attack, as a share of the student's own part
const rlCoHelp=(K,ok)=>.8/K.hits*(ok?1:RL_QA.weak/RL_QA.right);
// whom a skill goes for when the student didn't choose: a first skill for one friend goes to the weakest of them (rlCbFoe)
const rlCoWhom=(c,u,i,t)=>u.sk[i].tg==='a1'?rlCbFoe(c.B,u):t.uid;
// what a right answer does to the root on average, over the team's attacks
function rlCoHit(defs,root){const B=rlBattle(defs,[[root]]),t=B.side[1][0];B.status='co';let sum=0,n=0;
  for(const u of B.side[0])u.sk.forEach((s,i)=>{if(rlCoHits(s))for(let k=0;k<8;k++){t.maxHp=1e7;t.hp=9e6;t.fx=[];u.fx=[];u.cds=[0,0,0];rlAct(B,u,i,t.uid,RL_QA.right);sum+=9e6-t.hp;n++}});return n?sum/n:1}
const rlCoRootDef=()=>{const K=CK(),u=rlMonUnit(K.art,K.el,K.lv);u.inert=1;return u};
// good gear breaks a root sooner, but only partly, so that nobody is done in two rounds or stands there forever
function rlCoRootHp(p){const r=rlCoRootDef(),own=rlCoHit(rlCoUnits(p),r),base=rlCoHit(rlCoUnits(p,true),r);return Math.round(CK().hits*Math.sqrt(own*Math.max(own*.5,Math.min(own*1.8,base))))}

/* ---------- getting together ---------- */
const rlCoCan=()=>!!RLLV.me&&!!P_()&&rlCoIds(P_()).length>0;
const rlCoBig=()=>RLCO.b==='g8'?'full':'full_'+RLCO.b;   // every boss has a big chest of his own each week
function rlCoWeek(p){const w=rlWeek();if(!p.co||p.co.w!==w)p.co={w,full:0,small:0};return p.co}
// what a win still brings this week, for the group's window
const rlCoChest=p=>{const W=rlCoWeek(p),n=3-W.small;return!W[rlCoBig()]?'This week’s big chest is waiting for you.':n>0?`You have this week’s big chest. A win brings a small one, ${n} left.`:'You have opened all of this week’s chests.'};
// from a classmate's card (id) or from a boss's den (k). With more than one boss to pick from, the invitation waits until one is chosen
function rlCoOpen(id,k){if(rlUI().b)return;RLCO.with=id||RLCO.with;if(!RLCO.lob){const M=rlCoMine(P_());RLCO.b=CO_B[k]?k:M[M.length-1]||'g8';if(!k&&M.length>1)id=null}if(!rlCoCan()){toast(RLLV.me?rlNoTeam():'You are not connected to your class right now');return}
  if(!RLCO.lob&&!rlCoKnows(P_(),RLCO.b)){toast('Beat '+CK().n+' alone first');return}
  RLCO.me=RLLV.me;if(!RLCO.lob)RLCO.lob={P:[RLLV.me],asked:[],no:{},wait:1};RLCO.lob.min=false;
  rlLvSay({k:'co',s:'ask',b:RLCO.b,t:rlCoTeam(),...id?{to:id}:{}});clearTimeout(RLCO.late);RLCO.late=setTimeout(()=>{if(RLCO.lob&&RLCO.lob.wait){RLCO.lob=null;rlCoDraw();toast('The class server did not answer. Try again in a moment.')}},5000);rlCoDraw()}
const rlCoAlone=()=>RLCO.lob.P.length<2&&!RLCO.lob.asked.length;
/* They meet at the boss: a group starts only when everyone stands at his den. Until then each has the marker in the world (rlNext),
   and the window makes room for a small bar, so that they can walk. */
const CO_NEAR=14,rlCoPlace=()=>CK().place;
function rlCoDen(){const n=RL_N[RLCO.b],w=RL3.f&&RL3.f.contentWindow;return w&&w.__w2?w.__w2(n.x,n.y):null}
// where a member is: at the den, how far away in the world (null in a labyrinth or on the island), in a battle
function rlCoSpot(id){const a=id===RLLV.me?RLLV.pos&&['',...RLLV.pos]:(RLLV.all.get(id)||{}).at,D=rlCoDen();if(!a||!D||a[1]!=='w')return{here:false,far:null};
  const d=Math.hypot(a[2]-D[0],a[3]-D[1]),f=id!==RLLV.me&&!!a[6];return{here:d<=CO_NEAR&&!f,far:Math.max(10,Math.round(d/10)*10),f}}
const rlCoBusy=o=>!!(o.at&&o.at[6]);   // a classmate who can't be invited, because they are in a battle
const rlCoWay=q=>q.here?'Arrived ✓':q.f?'In a battle':q.far==null?'On the way':`${q.far} m away`;
function rlCoStep(p){const L=RLCO.lob;if(!L||rlTut(p)||rlCoSpot(RLLV.me).here)return null;return{n:`Meet at ${rlCoPlace()}`,d:'Fight him together',at:RLCO.b,side:'co'}}
setInterval(()=>{const L=RLCO.lob;if(!L)return;const me=rlCoSpot(RLLV.me).here,on=!rlUI().b&&!rlMenuOn();
  if(me!==L.me){if(L.me!=null)L.min=!me;L.me=me;rl3dPush()}
  const k=JSON.stringify([L.P.map(rlCoSpot),on,[...RLLV.all.values()].filter(rlCoBusy).map(o=>o.id)]);if(k!==L.key){L.key=k;rlCoDraw()}},500);
function rlCoLeave(){if(!RLCO.lob)return;RLCO.lob=null;clearTimeout(RLCO.late);rlLvSay({k:'co',s:'out'});rlCoDraw();rl3dPush()}
function rlCoAnswer(yes){const v=RLCO.inv;if(!v)return;RLCO.inv=null;clearTimeout(v.t);if(yes&&!rlCoCan()){toast(rlNoTeam());yes=false}rlLvSay({k:'co',s:yes?'in':'no',id:v.id,...yes?{t:rlCoTeam()}:{}});rlCoDraw()}
// over a talk, which covers the whole screen, a message stands at the top, clear of the words
{const st=document.createElement('style');st.textContent='body:has(.rl-scene) #toast .toast{z-index:2147482000;left:50%;right:auto;top:14px;bottom:auto;transform:translateX(-50%);width:max-content;max-width:min(560px,calc(100vw - 28px))}';document.head.append(st)}
/* An invitation that comes while a talk covers the screen waits until the talk is over, and a line says that it is there. After 45 seconds the answer is no.
   RLHOLD: what waits, by kind ('co' here, 'pv' in realm-pvp.js): {id, me, go, t} */
const RLHOLD={},rlLoading=()=>typeof RlComic!=='undefined'&&RlComic.busy,rlTalking=()=>typeof RLSC!=='undefined'&&!!RLSC.on||rlLoading();   // the loading picture covers the screen too, but there is nothing to finish and no line to read
function rlHold(k,id,go,no){RLHOLD[k]={id,me:RLLV.me,go,load:rlLoading(),t:setTimeout(()=>{delete RLHOLD[k];no()},45e3)}}
function rlUnhold(k,id){const h=RLHOLD[k];if(!h||id!=null&&h.id!==id)return null;clearTimeout(h.t);delete RLHOLD[k];return h}
setInterval(()=>{for(const k in RLHOLD)if(RLHOLD[k].me!==RLLV.me)rlUnhold(k);else if(!rlTalking()){const t=document.getElementById('toast');if(t&&!RLHOLD[k].load)t.innerHTML='';rlUnhold(k).go()}},300);
function rlCoGot(m){const L=RLCO.lob;
  if(m.s==='ask'){const no=()=>rlLvSay({k:'co',s:'no',id:m.id}),K=CO_B[m.b||'g8'],who=rlCoFirst(rlCoName(m.by));if(rlUI().b||L||RLCO.inv||RLHOLD.co||!rlCoCan()||rlPaused())return no();
    if(!K||!rlCoKnows(P_(),m.b||'g8')){if(K)toast(`${who} wants to fight ${K.n} with you. Beat him alone first.`,0,5000);return rlLvSay({k:'co',s:'no',id:m.id,w:1})}
    if(rlTalking()){rlHold('co',m.id,()=>rlCoGot(m),no);RLHOLD.co.by=m.by;return rlLoading()?0:toast(`${who} invites you to fight ${K.n}. Finish reading first.`,0,5000)}RLCO.b=m.b||'g8';
    RLCO.inv={id:m.id,by:m.by,t:setTimeout(()=>rlCoAnswer(false),45e3)};if(typeof rlSfx==='function')rlSfx('warn');return rlCoDraw()}
  if(m.s==='un'){const h=rlUnhold('co',m.id),v=RLCO.inv&&RLCO.inv.id===m.id?RLCO.inv:null;if(v){clearTimeout(v.t);RLCO.inv=null;rlCoDraw()}if(v||h)rlTell(`${rlCoFirst(rlCoName((v||h).by))}’s group ${m.go?'started the fight without you':'is no longer waiting for you'}`);return}   // the group is gone, or has begun without them
  if(m.s==='lobby'){clearTimeout(RLCO.late);RLCO.b=m.b||'g8';const nm=L&&L.nm||{},lost=L&&!L.wait?L.P.filter(id=>!m.P.includes(id)):[];for(const id of m.P)nm[id]=rlCoName(id);if(lost.length)toast(`${rlCoList(lost.map(id=>rlCoFirst(nm[id])))} ${lost.length>1?'are':'is'} no longer in the group`,null,5000);
    RLCO.lob={...L||{no:{},min:!rlCoSpot(RLLV.me).here},wait:0,P:m.P,asked:m.asked,nm};if(!L)rl3dPush();return rlCoDraw()}
  if(m.s==='far')return toast(`Everyone has to stand at ${rlCoPlace()} first`);
  if(m.s==='shut'||m.s==='late'){RLCO.lob=null;toast(m.s==='late'?'That fight has already started or is full':'The group waited too long and broke up');rl3dPush();return rlCoDraw()}
  if(m.s==='no'||m.s==='busy'){if(L){L.no[m.id]=m.w?'new':m.s;rlCoDraw()}return}
  if(m.s==='go'){RLCO.lob=null;rlCoDraw();if(rlUI().b)return rlLvSay({k:'co',s:'out'});RLCO.b=m.b||'g8';return rlCoStart(m.P,m.nr)}
  const c=rlCoOn();if(!c)return;
  if(m.nr){if(m.nr<=c.nr)return;c.nr=m.nr}   // after a broken line the referee tells again what this page missed
  if(m.s==='none')return rlCoEnd(c,c.fin||{end:'lost'});
  const g=c.pals.find(q=>q.id===m.id);
  if(m.s==='gap'){if(g){const b=rlUI().b;g.away=!!m.on;g.back=performance.now()+CO.place*1000;if(!b.math&&b.phase!=='pick'&&!b.res)rlbPanel()}return}
  if(m.end&&!c.fin){c.fin=m;rlCoPay(c,m)}   // paid now. The boss still falls on the screen, and the page may be closed before he is down
  if(m.s==='hit'){c.heard=m.r;const q=rlUI().b.math;if(q&&!q.done)rlbAnswer(null)}   // the round is over: a question that is still open came too late
  if(m.s==='did'){c.did.add(m.id);if(g)g.no=m.no;rlCoMark();return rlCoNote()}
  if(m.s==='who'){if(g){rlCoClock(g);g.lost=m.w||0;rlCoMark()}c.who[m.id]=m.u;return rlCoSwap(m.id,m.u)}
  if(m.s==='q'){if(g){rlCoClock(g,true);if(m.b!=null){g.bk=m.b;rlCoMark()}}if(m.i!=null){c.call=c.call||{id:m.id,i:m.i};if(m.id===c.me)c.bad=!!m.g;const b=rlUI().b;if(b.phase==='pick'||b.math&&m.g&&m.id===c.me)rlbPanel()}return}
  if(m.s==='r'){c.did.clear();c.call=null;c.bad=false;c.pals.forEach(q=>{rlCoClock(q);q.bk=null})}
  // the rest is shown one thing after the other
  c.q=c.q.then(()=>rlCoOn()===c&&(m.s==='r'?rlCoRound(c,m):m.s==='hit'?rlCoPlay(c,m):m.s==='left'?rlCoLeft(c,m):0)).catch(e=>console.error('together',e))}
function rlCoDraw(){const L=RLCO.lob,v=RLCO.inv,p=P_();let b=document.getElementById('rl-co'),q=document.getElementById('rl-coask');
  if(!v)q?.remove();else{if(!q){q=document.createElement('section');q.id='rl-coask';q.setAttribute('role','alertdialog');document.body.append(q);q.onclick=e=>{const a=e.target.closest('[data-co]');if(a)rlCoAnswer(a.dataset.co==='yes')}}
    q.innerHTML=`<div class="pic">${rlMatePic((RLLV.all.get(v.by)||{}).look)}</div><p><b>${esc(rlCoName(v.by))}</b> wants to fight ${esc(CK().n)} with you. Meet at his den.</p><div class="row"><button type="button" class="btn pri" data-co="yes">Join</button><button type="button" class="btn" data-co="no">Not now</button></div>`}
  let w=document.getElementById('rl-comeet');const quiet=!L||!p||rlUI().b||rlMenuOn();
  if(quiet||!L.min)w?.remove();else{if(!w){w=document.createElement('section');w.id='rl-comeet';w.setAttribute('aria-label','Your group');document.body.append(w);w.onclick=e=>{const a=e.target.closest('[data-co]');if(!a)return;if(a.dataset.co==='x')rlCoLeave();else{RLCO.lob.min=false;rlCoDraw()}}}
    const h=`<div>${L.P.map(id=>`<p><b>${id===RLLV.me?'You':esc(rlCoFirst(rlCoName(id)))}</b> ${rlCoWay(rlCoSpot(id))}</p>`).join('')}</div><button type="button" class="btn sm" data-co="open">Group</button><button type="button" class="btn sm" data-co="x">Leave</button>`;if(w.dataset.h!==h){w.dataset.h=h;w.innerHTML=h}}
  if(quiet||L.min){b?.remove();return}
  if(!b){b=document.createElement('section');b.id='rl-co';b.setAttribute('role','dialog');b.setAttribute('aria-label',`Fight ${CK().n} together`);document.body.append(b);
    b.onclick=e=>{const a=e.target.closest('[data-co]');if(!a)return;const k=a.dataset.co;if(k==='x'){if(rlCoAlone())rlCoLeave();else{RLCO.lob.min=true;rlCoDraw()}}else if(k==='out')rlCoLeave();else if(k==='walk'){RLCO.lob.min=true;rlCoDraw();if(RL3.f)RL3.f.focus()}else if(k==='go')rlLvSay({k:'co',s:'go'});else if(k==='boss'){if(a.dataset.v!==RLCO.b){rlCoLeave();rlCoOpen(null,a.dataset.v)}}else if(k==='ask'){delete RLCO.lob.no[a.dataset.v];rlLvSay({k:'co',s:'ask',to:a.dataset.v})}}}
  b.setAttribute('aria-label',`Fight ${CK().n} together`);
  const me=RLLV.me,at=Object.fromEntries(L.P.map(id=>[id,rlCoSpot(id)])),late=L.P.filter(id=>!at[id].here),s=S(ui.sId),host=L.P[0]===me,free=[...RLLV.all.values()].filter(o=>!L.P.includes(o.id)).sort((x,y)=>(y.id===RLCO.with)-(x.id===RLCO.with)),M=rlCoMine(p),pick=host&&L.P.length<2&&!L.asked.length&&M.length>1,full=L.P.length>2;
  const who=id=>id===me?{n:'You',look:rlLvLook(s)}:RLLV.all.get(id)||{n:'A classmate'};
  b.innerHTML=`<header><h2>${esc(CK().title)}</h2><button type="button" class="x" data-co="x" aria-label="Close">✕</button></header>
  ${pick?`<div class="co-pick" role="group" aria-label="Which boss">${M.map(k=>`<button type="button" data-co="boss" data-v="${k}" aria-pressed="${k===RLCO.b}" aria-label="${esc(CO_B[k].title)}"><span>${esc(CO_B[k].title)}</span><i>${esc(CO_B[k].N.replace(/^The /,''))}</i></button>`).join('')}</div>`:''}
  <p>${CK().rule}</p><p class="co-m">${rlCoChest(p)}</p>
  <div class="co-team">${[0,1,2].map(i=>{const o=L.P[i]&&who(L.P[i]);return`<div class="${o?'':'none'}" style="--pc:${CO.c[L.P[i]===me?0:L.P.indexOf(me)<i?i:i+1]||''}"><div class="pic">${o?rlMatePic(o.look):'<span>+</span>'}</div>${o?`<b>${esc(o.n)}</b><span class="co-at${at[L.P[i]].here?' ok':''}">${rlCoWay(at[L.P[i]])}</span>`:''}</div>`}).join('')}</div>
  ${full?'':free.length?`<ul>${free.map(o=>`<li><b>${esc(o.n)}</b>${L.asked.includes(o.id)?'<span>Invited</span>':`${rlCoBusy(o)||L.no[o.id]?`<span>${rlCoBusy(o)?'In a battle':{busy:'In another group',new:'Has to beat him alone first'}[L.no[o.id]]||'Not right now'}</span>`:''}<button type="button" class="btn sm" data-co="ask" data-v="${esc(o.id)}"${rlCoBusy(o)?' disabled':''}>Invite</button>`}</li>`).join('')}</ul>`:L.P.length<2?'<p class="co-m">No classmates online</p>':''}
  <footer>${!at[me].here?`<button type="button" class="btn pri" data-co="walk">Walk to ${esc(rlCoPlace())}</button>`:host?`<button type="button" class="btn pri" data-co="go"${L.P.length>1&&!late.length?'':' disabled'}>${late.length?`Waiting for ${esc(rlCoList(late.map(id=>rlCoFirst(rlCoName(id)))))}`:'Start the fight'}</button>`:`<p><b>${esc(who(L.P[0]).n)} starts the fight.</b></p>`}${L.P.length>1?'<button type="button" class="btn" data-co="out">Leave the group</button>':''}</footer>`}

/* ---------- the battle ---------- */
// the boss at his own level. Alone, he is stronger for a student who has beaten the land beside his; here he is the same for all
function rlCoFoe(p){const was=p.clr;p.clr={};try{return rlEncounter(RLCO.b)}finally{p.clr=was}}
// the friends' champions take turns in the fight: all of their models are on their way before it starts, not when a turn comes
function rlCoAhead(U){fig3dLoad();const T=U.map(u=>[u.id,(u.stage??crStage(u.st))+1]),go=n=>{if(window.RlFig3d)RlFig3d.fetchTeam(T);else if(n)setTimeout(()=>go(n-1),250)};go(40)}
function rlCoStart(P,nr){const s=S(ui.sId),p=P_(),me=RLLV.me,R=rlUI();if(!s||!p||!P.some(q=>q.id===me))return;
  const defs=rlCoUnits(p),K=CK(),enc=rlCoFoe(p),bd=enc.waves[1].find(u=>u.boss),max=rlCoRootHp(p);
  const boss={...bd,rootHeal:0,shell:0,stats:{...bd.stats,atk:rlR1(bd.stats.atk/rlHardOf(RLCO.b,0)*K.atk)},...K.sea?{deep:{bell:true,n:0,under:0},sk:RL_LEVI_SK}:{},...K.law?{judge:{co:1,lens:true,n:0}}:{},...K.pages?{wipe:{co:1,lens:true,n:0,k:0}}:{},...K.tale?{tale:{co:1,page:true,ph:1,n:0,k:0,lines:0}}:{}},root=n=>({...rlCoRootDef(),name:n,stats:{...rlCoRootDef().stats,hp:max}});
  const others=P.filter(q=>q.id!==me),B=rlBattle(defs,[[...K.tale?K.leaf.map(l=>root(l.n)):[root('Your '+K.part),...others.map(q=>root(rlCoFirst(q.n)+'’s '+K.part))],boss]]);B.status='co';   // 'co': the engine never ends this one by itself
  const mine=B.side[0],foes=B.side[1],BS=foes[foes.length-1],roots=foes.slice(0,-1);BS.maxHp=BS.hp=max*3;
  mine.forEach((u,i)=>{u.co=['mine',i,mine.length]});BS.co=['boss'];roots.forEach((u,i)=>{u.co=['root',i];u.pc=K.tale?'#ffe9b8':CO.c[i]});
  // the pages belong to nobody: what a student has to do is kept beside them
  const part=i=>K.tale?{pc:CO.c[i],hp:max,maxHp:max,alive:true,fx:[],uid:-1-i}:roots[i];
  let uid=20;const pals=others.map((q,i)=>{const L=rlCoRead(q.t),U=(L.length?L:[defs[0]]).map(d=>{const u=rlBattle([d],[[rlCoRootDef()]]).side[0][0];u.uid=uid++;u.co=['pal',i];u.pc=CO.c[i+1];u.pal=1;return u});return{id:q.id,n:rlCoFirst(q.n),U,cur:0,root:part(i+1),L:[0,0,0],hp:1,st:0,out:false}});
  B.all=()=>[...mine,...pals.map(g=>g.U[g.cur]),...foes];
  const ctx={co:1,title:K.title,el:K.el,reg:RLCO.b[0],kind:'boss',lv:K.lv};
  const c={K,sh:K.shell||(K.sea?2:K.fire||K.law||K.pages?3:K.tale?4:0),me,B,mine,pals,boss:BS,root:part(0),L:[0,0,0],bk:null,trick:0,roots,r:0,turn:0,did:new Set(),who:{},st:0,last:!!K.sea,call:null,ph:K.sea?'up':K.fire||K.law||K.pages||K.tale?'cold':'',out:false,ok:0,tot:0,sent:null,shown:null,note:'',q:Promise.resolve(),line:me,nr:nr||0,heard:0,said:[]};
  R.b={B,ctx,co:c,team:defs.map(d=>d.id),phase:'go',actor:null,pick:null,speed:rlSpeedNow(),auto:false,math:null,res:null,kills:[],mons:[],log:[]};
  rlCoAhead(pals.flatMap(g=>g.U));rlCoAim(c);fx3Battle({B:{all:()=>[...mine,...pals.flatMap(g=>g.U),...foes]}});render();
  // the connection is this fight: without it there is no referee. A broken one has a while to come back (rlCoLine)
  const watch=setInterval(()=>{if(rlCoOn()!==c||c.done){clearInterval(watch);c.gap=0;return rlCoNoLine(c)}rlCoLine(c)},500);
  c.q=c.q.then(async()=>{await rlbDelay(60);for(let r;r!==rlbReady;){r=rlbReady;await Promise.race([r,new Promise(f=>setTimeout(f,15e3))])}if(rlCoOn()!==c)return;
    await rlCoSay(`${others.length===2?'Three':'Two'} students, ${others.length===2||K.tale?'three':'two'} ${K.parts}`,K.own||'Break yours, the golden one in the middle',2400);if(K.shell)await rlCoShell(c,true);if(K.pages)await rlCoWipe(c);rlCoReady(c)})}
/* The line broke: the fight stays on the screen and the student can go on with their question. On the new line the page says how much it has
   heard, gets the rest, and says again what it said in this round, because some of it may never have arrived. */
const rlCoTell=(c,o)=>{o={k:'co',...o};c.said=c.said.filter(q=>q.r==null||q.r>=o.r-1);c.said.push(o);rlLvSay(o)};
function rlCoLine(c){if(RLLV.me){if(c.line===RLLV.me)return;c.line=RLLV.me;c.gap=0;rlLvSay({k:'co',s:'back',id:c.me,nr:c.nr});for(const o of c.said)rlLvSay(o);rlCoNoLine(c);return rlCoLinePanel()}
  if(!c.gap){c.gap=performance.now();c.line='';rlCoNoLine(c);rlCoLinePanel()}
  if(!RLLV.key||RLLV.taken||performance.now()-c.gap>CO.back*1000)rlCoEnd(c,c.fin||{end:'lost'})}
// says that the line is gone, for as long as it is, also over a question
const rlCoLinePanel=()=>{const b=rlUI().b;if(b&&!b.math&&b.phase!=='pick'&&!b.res)rlbPanel()};   // the line broke or is back: the panel says other things
function rlCoNoLine(c){let e=document.getElementById('co-line');if(!c.gap||c.done)return e?.remove();if(!e){e=document.createElement('p');e.id='co-line';e.setAttribute('role','status');e.textContent='No connection. Trying to get you back in…';document.body.append(e)}}
const rlCoReady=c=>{c.note='Waiting for the others…';rlbPanel();if(!c.out)rlCoTell(c,{s:'rdy',r:c.r})};
// what the student's team can reach right now: their own root, then Thornback
const rlCoTgt=c=>c.last?c.boss:!c.root.alive?null:c.K.tale?c.roots[c.bk??rlCoLeafTip(c)]:c.root;
function rlCoAim(c){const t=rlCoTgt(c);c.B.side[0]=c.mine;c.B.side[1]=!t?[]:c.K.tale&&!c.last&&c.bk==null?c.roots.filter((_,i)=>c.L[i]<1):[t]}
// a line across the arena. Without movement a line doesn't fade out, so the next one takes its place
async function rlCoSay(t,note,ms=1600){const f=document.getElementById('rlb-floats');if(f){if(STILL)f.querySelectorAll('.co-say').forEach(e=>e.remove());const w=document.createElement('div');w.className='rlb-banner co-say';w.setAttribute('role','status');w.style.animationDuration=ms/Math.min(1.5,(rlUI().b||{}).speed||1)+'ms';w.innerHTML=`<div>${esc(t)}${note?`<small>${esc(note)}</small>`:''}</div>`;f.appendChild(w);setTimeout(()=>w.remove(),ms)}
  await rlbWait((STILL?ms*.6:ms*.85)/Math.min(1.5,(rlUI().b||{}).speed||1))}
// everything that a skill can change, to play it later than it was worked out
const rlCoSnap=B=>B.all().map(u=>[u,{...u,cds:u.cds.slice(),fx:u.fx.map(f=>({...f}))}]);
const rlCoBack=S=>{for(const[u,o]of S){for(const k in u)if(!(k in o))delete u[k];Object.assign(u,o,{cds:o.cds.slice(),fx:o.fx.map(f=>({...f}))})}};

async function rlCoRound(c,m){const b=rlUI().b;if(c.done)return;c.r=m.r;if(c.out)return rlCoNote();c.sent=null;if(c.heard>=m.r){c.mine_=null;return}   // this round ended while the line was gone
  c.mine_=null;c.note='';c.bk=null;rlCoAim(c);const t=rlCoTgt(c);
  // the champion whose turn it is: the next one who stands and can act
  let u=null;for(let k=0;k<c.mine.length&&!u;k++){const x=c.mine[(c.turn+k)%c.mine.length];if(!x.alive)continue;const st=rlTurnStart(c.B,x);x.atb=0;if(st.ev.length){b.actor=x.uid;await rlbPlay(st.ev)}if(rlCoOn()!==c)return;if(st.can){u=x;c.turn=(c.mine.indexOf(x)+1)%c.mine.length}}
  if(!u)u=c.mine.find(x=>x.alive);if(!u)return rlCoFell(c);
  b.actor=u.uid;rlCoTell(c,{s:'who',r:c.r,u:c.mine.indexOf(u),...c.K.pages?{w:rlCoLost(c).length}:{}});rlbSync();rlCoMark();
  if(!t){b.pick=null;return rlCoAsk({n:rlCoTwo(c.K)?'your next attack':'your last attack'},-1,null)}   // nothing to hit: a right answer is kept for the end
  b.phase='pick';b.pick=null;c.end=performance.now()+CO.skill*1000;rlbPanel();const r=c.r;
  setTimeout(()=>{if(rlCoOn()!==c||c.r!==r||b.phase!=='pick'||c.heard>=r)return;document.querySelectorAll('[id^="rlu-"]').forEach(x=>x.classList.remove('targetable'));const I=[0,1,2].filter(i=>rlCoHits(u.sk[i])&&rlUsable(u,i)),i=I.find(i=>!rlCoOff(c,u,i))??I[0]??0;b.phase='busy';rlbUse(i,rlCoWhom(c,u,i,t))},CO.skill*1000)}
// before the Arbiter: the classmate whose pick set this round's skill, and whether the skill i would make the champion u guilty (not if he can't use the one that was set)
const rlCoCaller=c=>c.K.law&&c.call&&c.call.id!==c.me?rlCoFirst(rlCoName(c.call.id)):'',rlCoOff=(c,u,i)=>!!rlCoCaller(c)&&i!==c.call.i&&rlUsable(u,c.call.i);
const _rlbUseCo=rlbUse;rlbUse=function(i,tid){const c=rlCoOn();if(!c)return _rlbUseCo(i,tid);if(c.K.tale&&!c.last&&c.root.alive){const k=c.roots.findIndex(r=>r.uid===tid);c.bk=c.L[k]<1?k:rlCoLeafTip(c);rlCoAim(c);if(tid==null||k>=0)tid=c.roots[c.bk].uid}rlCoAsk(rlUI().b.B.find(rlUI().b.actor).sk[i],i,tid)};
function rlCoAsk(sk,i,tid){const c=rlCoOn(),b=rlUI().b,lv=(C(S(ui.sId).classId)||{level:2}).level,q=genShortQuestion(lv);   // everybody has the same time, so no long ones
  let done;c.shown=new Promise(f=>done=f);b.math={q,sk,i,tid,secs:CO.ask,t0:Date.now(),done:false,go:()=>{b.math=null;b.phase='go';b.pick=null;rlCoNote();done()}};b.phase='math';rlbPanel();const u=c.B.find(b.actor);rlCoTell(c,{s:'q',r:c.r,...c.K.tale&&c.bk!=null?{b:c.bk}:{},...c.K.law&&i>=0?{i,o:rlCoCaller(c)&&!rlUsable(u,c.call.i)?1:0}:{}});
  const tick=()=>{const m=b.math;if(!m||m.done||rlUI().b!==b)return;const left=m.secs-(Date.now()-m.t0)/1000,el=document.getElementById('rlb-mt'),n=document.getElementById('rlb-ms');if(el)el.style.width=Math.max(0,left/m.secs*100)+'%';if(n){const t=String(Math.max(0,Math.ceil(left)));if(n.textContent!==t){n.textContent=t;n.closest('.rlb-mh').dataset.t=t<=5?'low':t<=10?'mid':''}}if(left<=0)rlbAnswer(null);else setTimeout(tick,100)};tick()}
const _rlbAnswerCo=rlbAnswer;rlbAnswer=function(i){const c=rlCoOn(),b=rlUI().b,m=b&&b.math;if(!c||!m||m.done)return _rlbAnswerCo(i);
  _rlbAnswerCo(i);const ok=i==null?null:m.q.choices[i]===m.q.answer?1:0,v=document.querySelector('.rlb-mh .rlb-verdict');
  if(v&&(ok==null||m.i<0))v.textContent=ok==null?'Out of time: no hit this round':ok?'Right! Power stored':'Wrong: nothing stored';
  rlCoSend(c,m,ok)};
// the skill is worked out now and shown when everybody has answered
function rlCoSend(c,m,ok){const b=rlUI().b,u=c.B.find(b.actor),t=rlCoTgt(c),miss=ok===0&&m.i>0,i=miss?0:m.i,tid=miss&&t?rlCoWhom(c,u,0,t):m.tid;let f=0;c.mine_={u,i,ok};   // miss: a wrong answer plays the first skill instead (realm-combo.js)
  if(ok!=null&&t&&m.i>=0){const before=rlCoSnap(c.B),h0=t.hp,ev=[];rlCoAim(c);
    // what still burns on the root counts for the student who lit it
    if(t===c.root){rlTurnStart(c.B,t).ev.forEach(e=>{if(e.k!=='die'&&e.k!=='skip')ev.push(e)});rlTick(t,ev);t.alive=true;t.hp=Math.max(1,t.hp)}
    const pw=ok?RL_QA.right+(rlBs(u,'archivist')?.1:0):RL_QA.weak;ev.push(...rlAct(c.B,u,i,tid,pw));{const max=rlCoTwo(c.K)?c.root.maxHp:t.maxHp;f=(h0-t.hp)/max;if(!rlCoHits(u.sk[i]))f+=rlCoHelp(c.K,ok)*c.root.maxHp/max}t.alive=true;
    c.mine_.ev=ev.filter(e=>!(e.k==='die'&&e.u===t.uid));c.mine_.post=rlCoSnap(c.B).filter(q=>q[0]===t||c.mine.includes(q[0]));rlCoBack(before)}
  rlCoTell(c,{s:'a',r:c.r,u:c.mine.indexOf(u),i,...c.K.tale&&c.bk!=null?{b:c.bk}:{},ok,f:Math.round(f*1e4)/1e4});c.did.add(c.me)}
function rlCoNote(){const c=rlCoOn();if(!c||c.done)return;const W=c.pals.filter(g=>!g.out&&!c.did.has(g.id)).map(g=>g.n);
  if(c.did.has(c.me)||c.out)c.note=c.out?'You are out of this fight. You can stay and watch, or leave.':W.length?`Waiting for ${rlCoList(W)}…`:'Everyone has answered!';c.hold=!!c.note&&!!W.length;if(!rlUI().b.math)rlbPanel()}
// how long a friend can still take: the time to choose a skill and the question, or only the question once it is open
const rlCoClock=(g,ask)=>{g.ask=!!ask;g.no=0;g.end=performance.now()+(CO.ask+(ask?0:CO.skill))*1000};
const rlCoEndOf=g=>g.away?Math.min(g.end,g.back):g.end,rlCoLeftOf=g=>Math.max(0,Math.ceil((rlCoEndOf(g)-performance.now())/1000));   // a broken line is waited for as long as its place is kept, or until the round is over
// without a line the page can't know what the others do, so it only says how things stand for this student
const rlCoOffline=(c,ms,kept)=>{const s=Math.ceil((ms-(performance.now()-c.gap))/1000);return`You are offline. ${kept?'Your answer is kept. ':''}${s>0?`Your place is kept for ${s}\u00a0s.`:'Still trying to get you back in…'}`};
const rlCoWaits=c=>c.gap&&!c.out?`<div class="co-waits"><p class="co-off-line" role="status">${esc(rlCoOffline(c,CO.place*1000,c.did.has(c.me)))}</p></div>`:`<div class="co-waits">${c.out?`<p>${esc(c.note)}</p>`:''}${c.pals.filter(g=>!g.out).map(g=>`<div class="co-wait" data-g="${esc(g.id)}" style="--pc:${g.root.pc}"><b>${esc(g.n)}</b><span></span><i><u></u></i><em class="num"></em></div>`).join('')}</div>`;
function rlCoWaitTick(){const c=rlCoOn(),L=document.querySelectorAll('.co-wait'),off=document.querySelector('.co-off-line');if(!c||!L.length&&!off)return;
  if(off){const t=rlCoOffline(c,CO.place*1000,c.did.has(c.me));if(c.gap&&off.textContent!==t)off.textContent=t}
  for(const e of L){const g=c.pals.find(q=>q.id===e.dataset.g);if(!g)continue;const did=c.did.has(g.id),n=rlCoLeftOf(g),put=(s,t)=>{const x=e.querySelector(s);if(x.textContent!==t)x.textContent=t};
    e.classList.toggle('did',did);e.dataset.t=did?'':n<=5?'low':'';put('span',g.away?'reconnecting…':did?g.no?'no answer':'answered':!n?'moving on…':g.ask?'on the question':n<CO.ask-1?'not responding':'choosing a skill');put('em',did?g.no?'–':'✓':n?n+' s':'');
    e.querySelector('u').style.width=did?'0':Math.min(100,(rlCoEndOf(g)-performance.now())/10/(CO.ask+CO.skill))+'%'}
  clearTimeout(c.waitT);c.waitT=setTimeout(rlCoWaitTick,200)}

/* ---------- a round, as the referee tells it ---------- */
const rlCoScale=(ev,t,v)=>{const H=ev.filter(e=>e.k==='hit'&&e.u===t.uid),sum=H.reduce((a,e)=>a+e.v,0);if(v<1)return ev.filter(e=>!H.includes(e));for(const e of H)e.v=Math.max(1,Math.round(e.v/sum*v));if(!H.length)ev.push({k:'hit',u:t.uid,v:Math.round(v),hp:0});return ev};
async function rlCoPlay(c,m){const b=rlUI().b,B=c.B,alive=()=>rlCoOn()===c;
  if(b.math&&!b.math.done){const M=b.math;M.done=true;M.go()}   // the round ended without this student
  if(b.phase==='pick'){b.phase='go';b.pick=null}
  if(c.shown)await c.shown;if(!alive())return;if(b.phase==='pick'){b.phase='go';b.pick=null;document.querySelectorAll('[id^="rlu-"]').forEach(x=>x.classList.remove('targetable'))}c.note='';c.hold=false;rlbPanel();rlCoMark();
  const mineH=m.H.find(h=>h.id===c.me),order=[mineH,...m.H.filter(h=>h.id!==c.me)].filter(Boolean);
  if(mineH){c.tot++;if(mineH.ok)c.ok++}
  let bossHp=c.bossHp==null?1:c.bossHp;
  for(const h of order){const mine=h.id===c.me,g=mine?null:c.pals.find(q=>q.id===h.id);if(!mine&&!g)continue;
    if(g&&h.ok!=null&&g.cur!==h.u)await rlCoSwap(g.id,h.u);if(!alive())return;
    const u=mine?c.mine_&&c.mine_.u||c.mine.find(x=>x.alive)||c.mine[0]:g.U[g.cur],root=mine?c.root:g.root,t=h.to==='boss'?c.boss:h.to==='root'?h.b!=null?c.roots[h.b]:root:null;
    if(h.ok==null){rlbFloat(u.uid,'No answer','debuff');await rlbDelay(700);continue}
    if(!t){rlbFloat(u.uid,h.ok?'Power stored':'Nothing stored',h.ok?'buff':'muted');if(h.ok){const p=rlbPt(u.uid);if(p)vfxAura(p.x,p.y,mine?CO.c[0]:g.root.pc,true)}await rlbDelay(700);continue}
    b.actor=u.uid;rlbPanel();let ev;
    if(mine){if(c.mine_.post)rlCoBack(c.mine_.post);ev=c.mine_.ev||[]}
    else{let s=u.sk[h.i];if(!s||s.pas)h.i=0;const keep=rlCoSnap(B).filter(q=>q[0]===t);u.cds=[0,0,0];u.fx=[];u.hp=u.maxHp;B.side[0]=[u];B.side[1]=[t];ev=rlAct(B,u,h.i,h.i>=0&&(u.sk[h.i].tg==='a1')?u.uid:t.uid,h.ok?RL_QA.right:RL_QA.weak).filter(e=>!(e.k==='die'&&e.u===t.uid));rlCoBack(keep);u.hp=u.maxHp;rlCoAim(c)}
    if(h.b!=null){const L=mine?c.L:g.L;h.d=Math.max(0,h.l-L[h.b])/rlCoPens(c).length;L[h.b]=h.l;if(g)g.bk=null}
    ev=rlCoScale(ev,t,h.d*t.maxHp);
    if(t===c.boss){bossHp=Math.max(0,bossHp-h.d);t.hp=Math.round(bossHp*t.maxHp)}else if(h.b!=null)t.hp=Math.round(rlCoGap(c,h.b)*t.maxHp);else t.hp=Math.round((h.hp+h.x)*t.maxHp);
    t.alive=true;if(h.d>0)t.hp=Math.max(1,t.hp);
    // a skill for friends: it plays first, then its light flies on to the part or the boss
    if(h.i>=0&&!rlCoHits(u.sk[h.i])){const H=ev.filter(e=>e.k==='hit'&&e.u===t.uid);await rlbPlay(ev.filter(e=>!H.includes(e)));if(!alive())return;const p=H.length&&rlbPt(u.uid),q=p&&rlbPt(t.uid);if(q)await vfxShot(p.x,p.y,q.x,q.y,u.el,false);if(!alive())return;ev=H}
    await rlbPlay(ev);if(!alive())return;await rlbSettle();if(!alive())return;
    if(h.b!=null)await rlCoLeaves(c,h,mine,g);else if(t!==c.boss&&h.hp+h.x<=0)await rlCoBroke(c,t,mine,g);if(mine&&h.ok&&(c.K.fire||c.K.tale))await rlCoThaw(c);if(c.K.law)await rlCoJudge(u,h.g,mine);if(c.K.pages&&h.ok)await rlCoWrite(c,g);if(!alive())return}
  if(m.all&&(!c.last||m.x>0))await rlCoAll(c,m,order);if(!alive())return;
  for(const h of m.H){const mine=h.id===c.me,g=mine?null:c.pals.find(q=>q.id===h.id),t=mine?c.root:g&&g.root;if(mine)c.st=h.st;else if(g)g.st=h.st;if(t&&t.alive&&h.hp<=0&&!c.K.tale)await rlCoBroke(c,t,mine,g)}
  c.bossHp=m.boss;c.boss.hp=Math.max(m.boss>0?1:0,Math.round(m.boss*c.boss.maxHp));rlbSync();rlCoMark();
  for(const id of m.out||[]){await rlCoQuiet(c,id,id===c.me?'You missed 3 rounds and are out':`${rlCoName(id)} missed 3 rounds and is out`)}
  if(m.wither!=null)await rlCoQuiet(c,m.wither,m.wither===c.me?'Your root withers':`${rlCoName(m.wither)}’s root withers`,'Everyone moves on',true);
  else if(m.late)await rlCoSay(`One root left`,(id=>`${id?rlCoName(id)+' has':'You have'} ${m.late} more round${m.late>1?'s':''} to break it`)((c.pals.find(g=>g.root.alive)||{}).id));
  if(!alive())return;
  if(m.end==='win'){b.actor=null;c.boss.hp=0;c.boss.alive=false;await rlbPlay([{k:'die',u:c.boss.uid}]);await rlCoSay(c.K.N+' falls!','',2200);return alive()&&rlCoEnd(c,m)}
  if(m.end)return rlCoEnd(c,m);
  if(c.K.shell)await rlCoPyre(c,m);else if(c.K.sea)await rlCoSea(c,m);else if(c.K.fire)await rlCoCold(c,m);else if(c.K.law)await rlCoTrial(c,m);else if(c.K.pages)await rlCoInk(c,m);else if(c.K.tale)await rlCoTale(c,m);else{if(m.last)await rlCoExposed(c);await rlCoBoss(c)}if(!alive())return;
  if(!c.out&&!c.mine.some(u=>u.alive))await rlCoFell(c);
  b.actor=null;rlbSync();rlCoMark();rlCoAim(c);rlCoReady(c);if(c.out)rlCoNote()}
async function rlCoBroke(c,t,mine,g){t.hp=0;t.alive=false;t.fx=[];if(rlCoTwo(c.K))rlbSync();else await rlbPlay([{k:'die',u:t.uid}]);rlCoMark();if(c.K.sea){rlCoRing();const q=rlbPt(t.uid);if(q)vfxAura(q.x,q.y,t.pc,true)}
  if(c.K.fire){rlCoFlare(t);if(typeof rlSfx==='function')rlSfx('hit',{kind:'fire',crit:1})}
  if(c.K.law){const q=rlbPt(t.uid);if(q)vfxAura(q.x,q.y,'#ffd76a',true);if(typeof rlSfx==='function')rlSfx('toll')}
  if(c.K.pages){const q=rlbPt(t.uid);if(q)vfxAura(q.x,q.y,'#b9a2ff',true);if(typeof rlSfx==='function')rlSfx('toll')}
  await rlCoSay(mine?c.K.mine||`You broke your ${c.K.part}!`:c.K.theirs?g.n+c.K.theirs:`${g.n} broke their ${c.K.part}!`,mine&&c.roots.some(r=>r.alive)?rlCoTwo(c.K)?'Right answers now store power for your next attack':'Right answers now store power for the last attack':'')}
async function rlCoQuiet(c,id,t,note,only){const mine=id===c.me,g=c.pals.find(q=>q.id===id),r=mine?c.root:g&&g.root;if(!only){if(mine)c.out=true;else if(g)g.out=true}if(r&&r.alive){r.quiet=true;r.hp=0;r.alive=false;r.fx=[];rlbSync()}rlCoMark();await rlCoSay(t,note||c.K.quiet,2200);if(c.K.tale&&!c.last)await rlCoLeaves(c)}
async function rlCoExposed(c){if(c.K.sea)return rlCoCalled(c,2);if(c.K.fire)return rlCoChoke(c,2);if(c.K.law)return rlCoHeard(c,2);if(c.K.pages)return rlCoReads(c,2);if(c.K.tale)return rlCoStory(c,2);c.last=true;if(c.K.shell)rlCoKneel(c);rlCoMark();await rlCoSay(c.K.open,c.K.shell?'He kneels. Hit him with everything you have!':c.K.N+' is exposed!',2000)}
async function rlCoLeft(c,m){const g=c.pals.find(q=>q.id===m.id);if(c.done)return;if(g){g.out=true;rlCoNote()}if(g)await rlCoQuiet(c,m.id,m.why==='down'?`${g.n}’s team has fallen`:m.why==='lost'?`${g.n} lost the connection`:`${g.n} left the fight`,g.root.alive?'':'The others go on');if(m.end)return rlCoEnd(c,m);if(m.last&&!c.last)await rlCoExposed(c);rlCoNote()}
async function rlCoFell(c){c.out=true;rlCoTell(c,{s:'down',r:c.r});c.root.quiet=c.root.alive;c.root.alive=false;rlbSync();rlCoMark();await rlCoSay('Your team has fallen','You can stay and watch',2200);rlCoNote()}
// everyone was right: one champion of each student strikes at the same moment, each with their first attack. A champion who has none (Aurelle) plays for herself, and her light flies at the target
async function rlCoAll(c,m,order){const b=rlUI().b,B=c.B,n=order.length,J=order.map(h=>{const mine=h.id===c.me,g=c.pals.find(q=>q.id===h.id),u=mine?c.mine_&&c.mine_.u&&c.mine_.u.alive?c.mine_.u:c.mine.find(x=>x.alive):g&&g.U[g.cur],r=mine?c.root:g&&g.root;return{u,t:c.last?c.boss:h.x>0?r:null,v:h.x,hp:h.hp}}).filter(j=>j.u&&j.t);if(!J.length)return;
  await rlCoSay(n===3?'All three right!':'Both right!','Combined attack',1500);if(rlCoOn()!==c)return;
  await Promise.all(J.map(async j=>{const at=j.u.sk.findIndex(rlCoHits),e={k:'act',u:j.u.uid,s:Math.max(0,at),t:[at<0?j.u.uid:j.t.uid],p:1};if(typeof rlSfxEvent==='function')rlSfxEvent(e,B);const s=rlbPt(e.u),p=rlbPt(j.t.uid);if((!(await rlArenaSkill(j.u,e,[]))||at<0)&&s&&p)await vfxShot(s.x,s.y,p.x,p.y,j.u.el,true)}));
  if(rlCoOn()!==c)return;rlbShake(true);const hit=(t,v)=>({k:'hit',u:t.uid,v:Math.max(1,Math.round(v*t.maxHp)),crit:1,now:1});
  if(c.last){c.boss.hp=Math.max(1,Math.round(m.boss*c.boss.maxHp));await rlbPlay([hit(c.boss,m.x)])}else{for(const j of J)j.t.hp=Math.max(1,Math.round(j.hp*j.t.maxHp));await rlbPlay(J.map(j=>hit(j.t,j.v)))}
  await rlbDelay(300);await rlbSettle()}
// Thornback's turn. Every page plays his blow against its own student's team; the blow for everybody also strikes the friends' champions, for the eye
async function rlCoBoss(c,will){const b=rlUI().b,B=c.B,X=c.boss,pals=c.pals.filter(g=>!g.out).map(g=>g.U[g.cur]);if(!c.mine.some(u=>u.alive)&&!pals.length)return;
  const hp=X.hp;b.actor=X.uid;rlbPanel();B.side[1]=[X];B.side[0]=c.out||!c.mine.some(u=>u.alive)?pals:c.mine;if(!B.side[0].length)return rlCoAim(c);b.actor=X.uid;rlbSync();
  const st=rlTurnStart(B,X);X.hp=hp;X.alive=true;if(st.ev.length)await rlbPlay(st.ev.filter(e=>e.k!=='hit'&&e.k!=='die'&&e.k!=='heal'));
  if(st.can&&rlCoOn()===c){const a=will?{i:will.i,tid:will.tid??(l=>{const g=l.filter(x=>rlHas(x,'guilty')),q=g.length?g:l;return q.length?rlRand(q).uid:null})(B.side[0].filter(x=>x.alive))}:rlAI(B,X);if(will)X.cds=[0,0,0];if(a.warn){if(typeof rlSfx==='function')rlSfx('warn');rlbBanner(X.uid,'Big move next!','','#ffb347');rlbSync();await rlbDelay(1100)}
    if(X.sk[a.i].tg==='eA'&&B.side[0]===c.mine)B.side[0]=[...c.mine,...pals];const ev=rlAct(B,X,a.i,a.tid,will&&will.power||1);X.hp=hp;X.alive=true;for(const u of pals){u.hp=u.maxHp;u.alive=true;u.fx=[];u.shield=0}
    await rlbPlay(ev.filter(e=>!(e.u===X.uid&&(e.k==='hit'||e.k==='die'||e.k==='heal'))&&!(e.k==='die'&&pals.some(u=>u.uid===e.u))));if(rlCoOn()!==c)return;await rlbSettle()}
  if(rlCoOn()===c)rlCoAim(c)}

/* ---------- the end ---------- */
// what the end brings the student's save p: {items, why, ok, tot}
function rlCoPrize(p,c,m){const won=m.end==='win',mine=m.P&&m.P.find(q=>q[0]===c.me),[ok,tot,out]=mine?[mine[1],mine[2],mine[3]]:[c.ok,c.tot,1],W=rlCoWeek(p);
  // the chest: from one's own answers. The big one once a week, and three small ones at most
  let items=[],why='';if(m.end==='lost')why='The connection to the class was lost, so the fight ended. It cost you nothing.';
  else if(!won)why=c.K.N+' was too strong this time. It cost you nothing, so you can try again right away.';
  else if(out)why='You were out before the end, so there is no chest this time.';else if(!ok)why='A chest needs at least one right answer of your own.';
  else if(ok*2>=tot&&!W[rlCoBig()]){W[rlCoBig()]=1;why='This week’s big chest, for your own right answers.';items=rlReward(p,{stones:1,gold:4000,tomes:2,sk4:1,core:[RLCO.b[0],2],find:[RLCO.b[0],12*Math.random()|0]})}
  else if(W.small<3){W.small++;why=W[rlCoBig()]?'You already opened this week’s big chest, so this is a small one.':'A small chest. Answer at least half of your questions right to win the big one this week.';items=rlReward(p,{gold:800})}
  else why='You have opened all of this week’s chests. Thank you for helping.';
  if(won&&!out)rlQ(p,'winAny',{});
  return{items,why,ok,tot}}
// once for each fight, as soon as the referee has said how it ended
function rlCoPay(c,m){if(!c.paid){c.won=rlOnce(p=>rlCoPrize(p,c,m));if(m.end==='win')c.paid=rlEarn(ui.sId,c.won);else{c.won.run(P_());c.paid=Promise.resolve()}}return c.paid}
async function rlCoEnd(c,m){if(c.done||!rlUI().b)return;c.done=true;rlCoNoLine(c);
  // stored before it is shown. On a bad line it is shown after a while anyway: it is stored as soon as the line is back
  await Promise.race([rlCoPay(c,m),wait(5000)]);const b=rlUI().b;if(!b||b.co!==c)return;
  const won=m.end==='win',{items,why,ok,tot}=c.won.out||{items:[],why:won?'Your connection is slow. Your reward comes as soon as it is back.':'',ok:c.ok,tot:c.tot};
  if(typeof rlSfxEnd==='function')rlSfxEnd(won);
  b.math=null;b.phase='go';b.actor=null;b.res={won,items,xp:{},ups:{},co:{P:m.P||[],why,ok,tot}};rlbSync();rlCoMark();rlbPanel();const q=document.querySelector('.rlb-top [data-a="rlbQuit"]');if(q)q.textContent='Leave'}
const _rlbResultCo=rlbResult;rlbResult=function(b){if(!b.co)return _rlbResultCo(b);const r=b.res,T=r.co.P.slice().sort((a,z)=>(z[0]===b.co.me)-(a[0]===b.co.me));
  let h=_rlbResultCo({...b,ctx:{...b.ctx,node:null,friend:null},res:r.won?r:{...r,arenaD:null}});
  const box=document.createElement('div');box.innerHTML=h;const o=box.querySelector('.rlb-res'),head=o.querySelector('h2');if(!r.won)o.querySelector('h2+p')?.remove();if(r.won&&!r.items.length)o.querySelector('.rl-ritems')?.remove();
  head.textContent=r.won?b.co.K.N+' is defeated':'Not this time';head.insertAdjacentHTML('afterend',`${T.length?`<ul class="co-score">${T.map(q=>`<li><b>${q[0]===b.co.me?'You':esc(q[4]||rlCoName(q[0]))}</b><span>${q[1]} of ${q[2]} right${q[3]?', out':''}</span></li>`).join('')}</ul>`:''}<p>${esc(r.co.why)}</p>`);return box.innerHTML};
const _rlbQuitCo=REALM_ACTIONS.rlbQuit;REALM_ACTIONS.rlbQuit=function(...a){const c=rlCoOn();if(!c||rlUI().b.res)return _rlbQuitCo(...a);if(c.fin)return void rlCoEnd(c,c.fin);   // it is over already: straight to the result
  confirmBox('Leave the fight?',(c.K.tale?'The':'Your '+c.K.part+' goes quiet and the')+' others go on without you. You get no chest from this fight.','Leave',()=>{if(rlCoOn()!==c)return;if(c.fin)return void rlCoEnd(c,c.fin);rlLvSay({k:'co',s:'out'});rlUI().b=null;render()})};
REALM_ACTIONS.rlCoOpen=d=>rlCoOpen(null,d&&d.v);

/* ---------- how it looks ---------- */
const _bhSpotsCo=bhSpots;bhSpots=function(B,u){if(!u.co)return _bhSpotsCo(B,u);const K=(rlCoOn()||{K:CK()}).K,L=bhTall()?K.tall:K.wide,[k,i]=u.co,S=bhStage(),near=bhTall()?1:Math.min(1,S.width/S.height/1.55);
  if(k==='mine'){const T=rlCoOn(),M=T?T.mine:B.side[0],s=_bhSpotsCo({side:[M,[]]},u),X=L.mine&&L.mine[M.length];return X?[X[M.indexOf(u)]*near,s[1]]:s}const q=k==='boss'?L.boss:L[k][i];return[q[0]*near,q[1]]};
const _rlUnitStyleCo=rlUnitStyle;rlUnitStyle=function(B,u){const h=_rlUnitStyleCo(B,u);return u.co&&u.co[0]==='root'?h.replace(/--s:([\d.]+)/,(m,v)=>'--s:'+(v*CK().big).toFixed(2)):h};
// another champion of the friend's team has their turn: they take the place beside the friend's root
async function rlCoSwap(id,k){const c=rlCoOn(),g=c&&c.pals.find(q=>q.id===id),box=document.getElementById('rlb-units');if(!g||!box||!g.U[k]||g.cur===k)return;const old=document.getElementById('rlu-'+g.U[g.cur].uid);g.cur=k;const u=g.U[k];if(!old)return;
  old.insertAdjacentHTML('afterend',rlbUnitEl(c.B,u,false));old.remove();const el=document.getElementById('rlu-'+u.uid),cv=el.querySelector('.rl-artcv');rlCoMark();rlbSync();
  if(cv&&typeof rlArtWaiting==='function'){el.classList.add('wait');for(let i=0;i<150&&el.isConnected&&rlArtWaiting(cv);i++)await new Promise(r=>setTimeout(r,40));el.classList.remove('wait')}}
// names, colors and who has answered
function rlCoMark(){const c=rlCoOn(),b=rlUI().b,box=document.getElementById('rlb');if(!c||!box)return;box.classList.add('co');box.classList.toggle('co-open',!!((c.K.shell||rlCoTwo(c.K))&&c.last));box.classList.toggle('co-nobells',!!c.K.sea&&c.ph!=='under');const E=u=>document.getElementById('rlu-'+u.uid),name=(u,t)=>{const n=E(u)&&E(u).querySelector('.rlb-nm b');if(n&&n.textContent!==t)n.textContent=t};
  if(c.K.tale)rlCoLeafMark(c,E,name);
  else for(const r of c.roots){const e=E(r);if(!e)continue;e.classList.add('co-root');e.classList.toggle('own',r===c.root);e.classList.toggle('co-quiet',!!(rlCoTwo(c.K)&&r.quiet));if(c.K.sea)Object.assign(e.dataset,{prop:c.K.art,up:c.ph==='under'?1:0,ring:!r.alive&&!r.quiet?1:0});if(c.K.fire)Object.assign(e.dataset,{prop:c.K.art,heat:r.quiet?0:r.alive?((1-r.hp/r.maxHp)*.6).toFixed(2):c.ph==='open'&&c.sh<2?.7:1});if(c.K.law)Object.assign(e.dataset,{prop:c.K.art,weight:r.quiet?0:r.alive?(1-r.hp/r.maxHp).toFixed(2):1});if(c.K.pages)Object.assign(e.dataset,{prop:c.K.art,ink:r.quiet?0:r.alive?(1-r.hp/r.maxHp).toFixed(2):1});e.style.setProperty('--pc',r.pc);const g=c.pals.find(q=>q.root===r),n=g?g.n+'’s '+c.K.part:'Your '+c.K.part;name(r,r.alive?n:n+(r.quiet?': quiet':': '+(c.K.done||'broken')))}
  for(const g of c.pals){const u=g.U[g.cur],e=E(u);if(!e)continue;e.classList.add('co-pal');e.classList.toggle('co-out',g.out);if(c.K.pages){const t=e.querySelector('.rlb-tag'),n=!g.out&&!b.res&&g.lost||0;e.classList.toggle('co-lost',n>0);if(t)t.dataset.lost=n>1?n+' skills wiped out':'1 skill wiped out'}if(c.K.tale){const t=e.querySelector('.rlb-tag'),on=!g.out&&!b.res&&!c.last&&g.bk!=null;e.classList.toggle('co-lost',on);if(t&&on)t.dataset.lost='Writes on '+c.K.leaf[g.bk].n}e.style.setProperty('--pc',g.root.pc);name(u,g.n+(g.out?' (out)':b.res||c.note==='Waiting for the others…'?'':c.did.has(g.id)?' ✓':''))}
  for(const r of c.roots){const e=E(r),A=BH_AZ[r.uid];if(e)e.classList.toggle('co-mid',!!A&&Math.abs(A.x)<1)}
  const e=E(c.boss);if(e){e.classList.toggle('co-lock',!c.last);e.classList.toggle('co-tell',rlCoTwo(c.K)&&!b.res);e.classList.toggle('co-belly',c.ph==='open'&&!c.done);e.classList.toggle('co-act',b.actor===c.boss.uid);e.classList.toggle('co-kneel',!!(c.K.shell&&c.last&&!c.done));const g=e.querySelector('.rlb-tag');if(g)g.dataset.lock=c.K.sea?rlCoSeaTell(c):c.K.fire?rlCoColdTell(c):c.K.law?rlCoLawTell(c):c.K.pages?rlCoPageTell(c):c.K.tale?rlCoTaleTell(c):c.K.shell&&c.r?c.sh===1?'Mountainfall this round':`Mountainfall in ${c.sh} rounds`:c.K.lock}
  const w=document.getElementById('rlb-wave');if(w)w.textContent=c.r?` · Round ${c.r}`:''}
// a page: its lines, one for each student in their color, on the sheet and as bars above it
function rlCoLeafMark(c,E,name){c.roots.forEach((r,i)=>{const e=E(r);if(!e)return;const l=c.K.leaf[i],W=rlCoPens(c),P=[c,...c.pals],next=!c.last&&(c.sh<2?i===2:i===c.trick);e.classList.add('co-root','co-leaf');e.classList.toggle('co-next',next&&r.alive);e.style.setProperty('--pc',r.pc);
    Object.assign(e.dataset,{prop:c.K.art,lines:P.map(g=>W.includes(g)?g.L[i]:0).join(),inks:P.map((_,k)=>CO.ink[k]).join(),full:r.alive?0:1});name(r,l.n);
    const tag=e.querySelector('.rlb-tag');if(!tag)return;tag.dataset.lock=r.alive?(i===2?'halves ':'stops ')+l.t:'✓ full';let d=tag.querySelector('.co-pens');if(!d){d=document.createElement('div');d.className='co-pens';tag.append(d)}
    const h=W.map(g=>`<i style="--pc:${CO.c[P.indexOf(g)]}"><u style="width:${g.L[i]*100}%"></u></i>`).join('');if(d.dataset.h!==h){d.dataset.h=h;d.innerHTML=h;d.setAttribute('aria-label',W.map(g=>`${g===c?'You':g.n}: ${g.L[i]<=0?'nothing yet':g.L[i]<1?'half a line':'written'}`).join(', '))}})}
const _rlbSyncCo=rlbSync;rlbSync=function(){_rlbSyncCo();if(rlCoOn())rlCoMark()};
const _rlbPanelCo=rlbPanel;rlbPanel=function(){_rlbPanelCo();const c=rlCoOn(),b=rlUI().b;if(!c||b.res)return;const el=document.getElementById('rlb-panel');if(!el)return;
  if(b.math){const n=document.querySelector('.rlb-note');if(n&&!n.dataset.co){n.dataset.co=1;n.innerHTML=b.math.i<0?'<b class="good">Right:</b> your last attack gets stronger. Take your time: everyone answers their own question.':`<b class="good">Right:</b> ${Math.round((RL_QA.right-1)*100)}% stronger. <b class="bad">Wrong:</b> ${b.math.i>0?'only the first skill, and weaker':'only your own hit gets weaker'}. <b>No answer:</b> no hit.`;const L=rlCoShort(c);if(L.length)n.insertAdjacentHTML('afterbegin',`<b class="good">Right:</b> ${esc(rlCoList(L))} ${L.length>1?'get skills':'gets a skill'} back. `)}
    if(c.bad&&n&&!n.dataset.bad){n.dataset.bad=1;n.insertAdjacentHTML('afterbegin',`<b class="bad">Guilty:</b> ${esc(rlCoCaller(c)||'a classmate')} picked another skill first. `)}}
  else if(b.phase==='pick'){const left=Math.max(0,c.end-performance.now());el.insertAdjacentHTML('afterbegin',`<div class="co-time" role="timer" aria-label="15 seconds to choose a skill"><i style="animation-delay:${(left/1000-CO.skill).toFixed(2)}s;animation-duration:${CO.skill}s"></i></div>`);const h=document.getElementById('rlb-hint');el.querySelectorAll('.rlb-sk:not([disabled]):not(.pas) .st').forEach(x=>x.textContent='⚡ Question');if(h&&b.pick==null)h.textContent=c.ph==='up'?'Choose a skill. His scales stop most of it.':c.last?c.K.sea?'His belly is open! Choose a skill.':c.K.fire?'He is choking! Choose a skill.':c.K.law?rlCoCaller(c)?`He is listening! Pick the same skill as ${rlCoCaller(c)}.`:'He is listening! The first pick sets the skill.':c.K.N+' is exposed! Choose a skill.':c.K.sea?'Choose a skill to ring your bell.':c.K.fire?'Choose a skill to light your fire.':c.K.law?rlCoCaller(c)?`Pick the same skill as ${rlCoCaller(c)}.`:'The first pick sets the skill for everyone.':`Choose a skill for your ${c.K.part}.`;
    if(c.K.pages&&h&&b.pick==null)h.textContent=rlCoPageHint(c);if(c.K.tale&&h&&(b.pick==null||!c.last&&(b.leaf||c.B.find(b.actor).sk[b.pick].tg==='e1')))h.textContent=rlCoTaleHint(c);
    // the Arbiter's law: the skill that a classmate has set shines and carries their name, the others carry the Guilty sign
    if(c.K.law){const who=rlCoCaller(c),u=c.B.find(b.actor);if(who&&u)for(const i of[0,1,2]){const x=el.querySelector(`.rlb-sk[data-v="${i}"]:not([disabled]):not(.pas)`),t=x&&x.querySelector('.st'),off=rlCoOff(c,u,i);if(!x||!off&&i!==c.call.i)continue;x.classList.add(off?'co-off':'co-set');
        if(t)t.innerHTML=off?`<span class="rlb-fx dn" style="--fc:${RL_FX.guilty.c}">${rlbFxIcon('guilty')}</span>Guilty`:`⚡ ${esc(who)}’s pick`;x.setAttribute('aria-label',x.getAttribute('aria-label')+(off?'. Would make this champion guilty':`. ${who} picked this one, so it is safe`))}
      if(h&&u&&b.pick!=null&&rlCoOff(c,u,b.pick))h.textContent=`${who} picked another skill first. You would be guilty. Match it, or tap the target anyway.`}}
  else{const a=b.actor!=null&&c.B.find(b.actor),h=el.querySelector('.rlb-hint span');if((c.hold||c.gap&&!c.out&&c.note==='Waiting for the others…')&&b.phase!=='pick'){el.innerHTML=rlCoWaits(c);rlCoWaitTick()}else if(h)h.textContent=c.note==='Waiting for the others…'&&c.pals.some(g=>g.away&&!g.out)?`Waiting for ${rlCoList(c.pals.filter(g=>g.away&&!g.out).map(g=>g.n))} to reconnect…`:c.note||(a&&a.pal?`${rlCoName((c.pals.find(g=>g.U.includes(a))||{}).id)}’s ${a.name} is acting…`:a?`${a.name} is acting…`:'…')}};
// the Colossus: what happens after everyone has struck. The referee says when the shell breaks, when the mountain comes down and when the shell is back
async function rlCoPyre(c,m){const on=()=>rlCoOn()===c;c.sh=m.sh||0;
  if(m.fall){rlCoMark();await rlCoSay('Mountainfall!',c.root.alive&&!c.out?'Your plate still stood: the full weight hits your team':'You broke your plate, so your team finds shelter',2000);if(!on())return;
    await rlCoBoss(c,{i:2,power:c.root.alive?1:.5});if(!on())return;
    for(const r of c.roots)if(r.alive){r.hp=0;r.alive=false;r.fx=[];await rlbPlay([{k:'die',u:r.uid}])}if(!on())return;
    c.last=true;rlCoKneel(c,1);await rlCoSay('His own shell burst','Hit him now, before it is back!',2000);return}
  if(m.last){c.last=true;rlCoKneel(c);await rlCoSay(c.K.open,'He falls to his knees. Hit him!',2000);return}
  if(m.raise){await rlCoShell(c);return}
  if(c.last){const z=c.boss.fx.find(f=>f.k==='stun');if(z)z.t=m.op||1;return rlbSync()}
  await rlCoBoss(c,{i:0});if(on()&&m.sh===1){if(typeof rlSfx==='function')rlSfx('warn');rlbBanner(c.boss.uid,'Mountainfall next!','','#ffb347');await rlbDelay(1200)}}
const rlCoKneel=(c,n=2)=>{if(window.RlFig3d)RlFig3d.kneel(c.boss.uid);c.boss.fx=[{k:'stun',t:n}];rlbSync();rlCoMark();setTimeout(()=>rlbShake(true),520)};   // the ground shakes as his knees land
// he pulls the plates up again, one for everybody who is still in
async function rlCoShell(c,first){const b=rlUI().b,X=c.boss;c.last=false;c.sh=c.K.shell;X.fx=[];if(!first&&window.RlFig3d)RlFig3d.rise(X.uid);b.actor=X.uid;const on=c.roots.filter((r,i)=>i?!c.pals[i-1].out:!c.out);
  if(!first){rlCoMark();rlbSync();await rlCoSay('The shell is back','A new plate for each of you',1700);if(rlCoOn()!==c)return}
  for(const r of on){r.alive=true;r.quiet=false;r.hp=r.maxHp;r.fx=[]}rlbSync();rlCoMark();
  for(const r of on){const e=document.getElementById('rlu-'+r.uid),s=e&&e.querySelector('.rlb-spr');if(s&&!STILL)s.animate([{translate:'0 34%',opacity:0,filter:'brightness(3)'},{translate:'0 -6%',opacity:1,filter:'brightness(1.7)',offset:.7},{translate:'0 0',opacity:1,filter:'none'}],{duration:620,easing:'cubic-bezier(.2,.8,.3,1)'});const p=rlbPt(r.uid);if(p)vfxAura(p.x,p.y,'#ff8a2a',true);await rlbDelay(180)}
  await rlbDelay(500);b.actor=null;rlbSync()}
// the Colossus's plates: drawn from a model made in code
RL_MON.plate={n:'Molten plate',m:[1.5,.1,.9,50],sk:[rlSk('Glow',{m:0})]};
CR_CACHE.plate={box:[62,42,178,228],top:[120,44],art:'<g class="rl-root"><image class="on" href="models/realm/plate-living.webp" x="13.500" y="21" width="213" height="230"/><image class="off" href="models/realm/plate-broken.webp" x="13.500" y="21" width="213" height="230"/></g>'};
// the Leviathan: on top of the water, below it, belly up. The referee says what comes now (m.ph) and for how many rounds (m.n)
const rlCoRounds=n=>n===1?'this round':`in ${n} rounds`;
const rlCoSeaTell=c=>c.ph==='up'?'Dives '+rlCoRounds(c.sh):c.ph==='open'?'Belly open: '+(c.sh===1?'last round':c.sh+' rounds'):'Comes up '+rlCoRounds(c.sh);
const rlCoRing=()=>{if(typeof rlSfx==='function')rlSfx('toll')};
async function rlCoSea(c,m){const on=()=>rlCoOn()===c,X=c.boss,D=X.deep,fresh=m.was&&m.was!==m.ph;
  if(m.ph==='open'&&fresh)return rlCoCalled(c,m.n);
  const silent=c.root.alive&&!c.out;
  // no stun stops the dive: for the referee he is under water now, on every screen
  if(m.ph==='under'&&fresh){D.open=0;X.fx=[];await rlCoBoss(c,{i:1});if(!on())return;X.fx=[];c.last=false;c.ph='under';c.sh=m.n;rlCoBells(c);for(const r of c.roots){const q=r.alive&&fxSpot(r.uid);if(q)kaiSplash(q,1.3,q.m*1.2,9)}
    return rlCoSay('He dives!','Ring your bell to call him up',2000)}
  if(m.fall){await rlCoSay('He comes up by himself!',silent?'Your bell was silent: the full tide hits your team':c.out?'':'Your bell warned your team: half the damage',2000);if(!on())return;
    D.under=0;D.up=1;await rlCoBoss(c,{i:2,power:silent?1:.5});if(!on())return;X.fx=[]}
  else if(m.ph==='up'&&fresh){X.fx=[];D.open=0;rlCoRest(X);rlbSync();await rlCoSay('He rolls over','His scales close again',1500);if(!on())return}
  c.ph=m.ph;c.sh=m.n;c.last=m.ph!=='under';if(m.ph==='up'){rlCoBells(c);if(!m.fall)await rlCoBoss(c,{i:0})}
  else if(m.ph==='under'&&m.n===1){if(typeof rlSfx==='function')rlSfx('warn');rlbBanner(X.uid,'Rising Tide next!','','#58b8d8');await rlbDelay(1200)}
  else if(m.ph==='open'){const z=X.fx.find(f=>f.k==='defBreak');if(z)z.t=m.n;rlbSync()}
  if(on())rlCoMark()}
// every bell rang: he has to come up, belly first. Only a small wave comes with him
async function rlCoCalled(c,n){const X=c.boss;c.last=true;c.ph='open';c.sh=n;rlCoMark();rlCoRing();await rlCoSay(c.K.open,'His belly is open. Hit him!',2000);if(rlCoOn()!==c)return;
  X.deep.under=0;X.deep.up=1;X.deep.open=1;await rlCoBoss(c,{i:2,power:.25});if(rlCoOn()!==c)return;X.fx=[{k:'defBreak',t:n}];rlCoRest(X);rlbSync();rlCoMark()}
// how he waits from now on (his belly open, listening, or as always)
const rlCoRest=X=>{if(window.RlFig3d&&!STILL)RlFig3d.stance(X.uid,rlMonRest(X))};
// the bells hang still again, one for everybody who is still in
function rlCoBells(c){c.roots.forEach((r,i)=>{if(i?c.pals[i-1].out:c.out)return;r.alive=true;r.quiet=false;r.hp=r.maxHp;r.fx=[]});rlbSync();rlCoMark()}
// the bells: drawn from a model made in code
RL_MON.seabell={n:'Harbor bell',m:[1.5,.1,.9,50],sk:[rlSk('Hum',{m:0})]};
CR_CACHE.seabell={box:[62,42,178,228],top:[120,44],art:'<g class="rl-root"><image class="on" href="models/realm/seabell-still.webp?2" x="13.500" y="21" width="213" height="230"/><image class="off" href="models/realm/seabell-ringing.webp?2" x="13.500" y="21" width="213" height="230"/></g>'};
// Frostfang: the fires are cold, or he chokes on their smoke. The referee says what comes now (m.ph) and for how many rounds (m.n)
const rlCoColdTell=c=>c.ph==='open'?'Choking: '+(c.sh===1?'last round':c.sh+' rounds'):'Avalanche '+rlCoRounds(c.sh);
// a fire catches: it flares up out of the bowl
function rlCoFlare(r){const q=typeof fxSpot==='function'&&fxSpot(r.uid);if(q&&typeof renBurst==='function')renBurst({x:q.x,y:q.y-1.3*q.m},q.m*.42,false)}
// one's own right answer warms one's own team
async function rlCoThaw(c){const ev=[],f=c.mine.find(x=>x.alive&&rlHas(x,'freeze'));if(f){f.fx=f.fx.filter(x=>x.k!=='freeze');ev.push({k:'fxgone',u:f.uid})}
  // before the Blank it also brings back a forgotten skill, if nobody had to be thawed out
  const l=c.K.tale&&!f&&rlCoLost(c)[0];if(l){const q=l.fx.find(x=>x.k==='erased');l.fx=l.fx.filter(x=>x!==q);rlbFloat(l.uid,l.sk[q.i].n+' is back','buff');ev.push({k:'fxgone',u:l.uid})}
  for(const x of c.mine)if(x.alive&&x!==f)rlIceOff(x,ev);if(ev.length)await rlbPlay(ev)}
async function rlCoCold(c,m){const on=()=>rlCoOn()===c,X=c.boss,fresh=m.was&&m.was!==m.ph;
  if(m.ph==='open'){if(fresh)return rlCoChoke(c,m.n);c.sh=m.n;const z=X.fx.find(f=>f.k==='defBreak');if(z)z.t=m.n;rlbSync();rlCoMark();
    if(m.keep){for(const r of c.roots)if(!r.alive&&!r.quiet)rlCoFlare(r);await rlCoSay('The fires blaze up','He chokes one round longer',1700)}return}
  const cold=c.root.alive&&!c.out,again=()=>{c.last=false;c.ph='cold';c.sh=m.n;rlCoBells(c)};
  if(m.fall){await rlCoSay('Avalanche!',c.out?'':cold?'Your fire was cold: all of it hits your team':'Your fire shelters your team: half the damage',2000);if(!on())return;
    await rlCoBoss(c,{i:2,power:cold?1:.5});if(!on())return;again();return rlCoSay('The snow buries the fires','Light yours again',1700)}
  if(fresh){X.fx=[];c.last=false;rlbSync();if(window.RlFig3d)RlFig3d.rise(X.uid);await rlCoSay('He catches his breath','',1300);if(!on())return;
    c.ph='cold';for(const r of c.roots)r.quiet=true;rlCoMark();   // his breath puts them out first, then it reaches the team
    await rlCoBoss(c,{i:1});if(!on())return;again();return rlCoSay('The fires are out','Light yours again',1700)}
  c.sh=m.n;rlCoMark();await rlCoBoss(c,{i:c.r%2?0:1});
  if(on()&&m.n===1){if(typeof rlSfx==='function')rlSfx('warn');rlbBanner(X.uid,'Avalanche next!','','#bfe6ff');await rlbDelay(1200)}}
// every fire burns: he breathes in to blow them out, and gets nothing but smoke
// the smoke: it rises out of every burning bowl, drifts to him and hangs round his shoulders, clear of his name and his health, and he coughs some of it out again. As long as he chokes
function rlCoSmoke(c){if(typeof fx3Draw!=='function'||STILL)return;const X=c.boss;let n=0;
  const on=()=>rlCoOn()===c&&c.ph==='open'&&!c.done&&X.alive,
  puff=(p,to,s,L,a)=>{const d=vR(0,1)<.5?-1:1,r=vR(-.5,.5);fxAdd(L,0,(g,u)=>{const k=1-(1-u)**1.6;fx3Draw(g,'puff-soot',.12+.86*u,{x:p.x+(to.x-p.x)*k,y:p.y+(to.y-p.y)*k-.25*s*Math.sin(u*3.1)},s*(.45+.75*k),{a,d,r:r+u*.5})})},
  go=()=>{if(!on())return;const B=fxSpot(X.uid);if(B){const m=B.m,h={x:B.x,y:B.y-.55*m},R=c.roots.filter(r=>!r.alive&&!r.quiet),r=R[n%R.length],q=r&&fxSpot(r.uid);
    if(q)puff({x:q.x,y:q.y-1.35*q.m},{x:h.x+(vR(0,1)<.5?-1:1)*vR(.25,.7)*m,y:h.y+vR(-.1,.35)*m},vR(.32,.44)*m,vR(1.7,2.2),.75);
    if(n%2)puff({x:h.x+vR(-.7,.7)*m,y:h.y+vR(-.1,.4)*m},{x:h.x+(vR(0,1)<.5?-1:1)*vR(.7,1.1)*m,y:h.y-vR(0,.3)*m},vR(.32,.46)*m,vR(1.4,2),.55);
    if(++n%9===4){const f=fxHand(X.uid,fxDir(X),true);if(f)for(const s of[-1,0,1])puff(f,{x:f.x+s*.6*m,y:f.y+vR(.05,.35)*m},.3*m,.8,.95)}}
    fxLater(.24,()=>setTimeout(go))};go()}   // after this picture, never within it: at triple speed a picture that takes over 80 ms is longer than the wait, and the smoke would start itself again without end
async function rlCoChoke(c,n){const X=c.boss;c.sh=n;rlCoMark();await rlCoSay(c.K.open,'The smoke gets him. Hit him!',2000);if(rlCoOn()!==c)return;
  X.fx=[{k:'burn',t:2}];await rlCoBoss(c,{i:1,power:.4});if(rlCoOn()!==c)return;c.last=true;c.ph='open';X.fx=[{k:'defBreak',t:n}];if(window.RlFig3d)RlFig3d.kneel(X.uid);rlCoSmoke(c);setTimeout(()=>rlbShake(true),520);rlbSync();rlCoMark();await rlbDelay(900)}
// the fires: iron bowls from the Glacier Vault
RL_MON.firebowl={n:'Fire bowl',m:[1.5,.1,.9,50],sk:[rlSk('Glow',{m:0})]};
CR_CACHE.firebowl={box:[62,42,178,228],top:[120,44],art:'<g class="rl-root"><image class="on" href="models/realm/firebowl-cold.webp" x="13.500" y="21" width="213" height="230"/><image class="off" href="models/realm/firebowl-lit.webp" x="13.500" y="21" width="213" height="230"/></g>'};
// the Gilded Arbiter: the court sits, or he listens. The referee says what comes now (m.ph) and for how many rounds (m.n)
const rlCoLawTell=c=>c.ph==='open'?'Listening: '+(c.sh===1?'last round':c.sh+' rounds'):'Verdict '+rlCoRounds(c.sh);
// another skill than the one that was set makes the champion guilty; the same one clears them
async function rlCoJudge(u,g,mine){const had=rlHas(u,'guilty');if(g)rlbFloat(u.uid,'Guilty','debuff');if(!mine){if(g)await rlbDelay(500);return}
  if(g&&!had&&!rlHas(u,'immune')){u.fx.push({k:'guilty',t:99});await rlbPlay([{k:'fx',u:u.uid,f:'guilty'}])}else if(!g&&had){u.fx=u.fx.filter(f=>f.k!=='guilty');await rlbPlay([{k:'fxgone',u:u.uid}])}}
async function rlCoTrial(c,m){const on=()=>rlCoOn()===c,X=c.boss,J=X.judge,fresh=m.was&&m.was!==m.ph;
  if(m.ph==='open'){if(fresh)return rlCoHeard(c,m.n);c.sh=m.n;const z=X.fx.find(f=>f.k==='defBreak');if(z)z.t=m.n;rlbSync();rlCoMark();
    if(m.keep)await rlCoSay('He wants to hear more','All right, and nobody guilty: he listens one round longer',1900);return}
  if(m.fall||fresh){const still=c.root.alive&&!c.out,n=c.mine.filter(x=>x.alive&&rlHas(x,'guilty')).length;
    J.open=0;J.due=1;X.fx=[];c.last=false;c.ph='cold';c.sh=1;rlCoRest(X);rlbSync();rlCoMark();
    await rlCoSay('The Verdict!',c.out?'':m.fall?still?'Your scale never tipped: all of it hits your team':'Your scale speaks for your team: half the damage':n?`${n} of yours ${n>1?'are':'is'} guilty, and will feel it`:'Nobody in your team is guilty, so it is light',2000);if(!on())return;
    await rlCoBoss(c,{i:2,power:m.fall?still?1:.5:.35});if(!on())return;J.due=0;X.fx=[];rlCoRest(X);
    c.sh=m.n;rlCoBells(c);return rlCoSay('The scales swing back','Tip yours again',1700)}
  c.sh=m.n;J.due=m.n===1?1:0;rlCoRest(X);rlCoMark();await rlCoBoss(c,{i:0});
  if(on()&&m.n===1){if(typeof rlSfx==='function')rlSfx('warn');rlbBanner(X.uid,'Verdict next!','','#ffd76a');await rlbDelay(1200)}}
// every scale has tipped: he lowers his scythe and listens
async function rlCoHeard(c,n){const X=c.boss;c.sh=n;rlCoMark();await rlCoSay(c.K.open,'He lowers his guard and listens. Hit him!',2000);if(rlCoOn()!==c)return;
  X.judge.due=0;X.judge.open=1;X.fx=[{k:'defBreak',t:n}];c.last=true;c.ph='open';rlCoRest(X);rlbSync();rlCoMark();await rlbDelay(700)}
// the scales: from the Pearl Vault, gilded
RL_MON.judgescale={n:'Golden scale',m:[1.5,.1,.9,50],sk:[rlSk('Glow',{m:0})]};
CR_CACHE.judgescale={box:[62,42,178,228],top:[120,44],art:'<g class="rl-root"><image class="on" href="models/realm/judgescale-still.webp" x="13.500" y="21" width="213" height="230"/><image class="off" href="models/realm/judgescale-tipped.webp" x="13.500" y="21" width="213" height="230"/></g>'};
// the Eraser Wraith: the pages are blank, or he reads them. The referee says what comes now (m.ph) and for how many rounds (m.n).
// In every round with blank pages he wipes one strong skill off each student's team, and only a classmate's right answer writes it back
const rlCoPageTell=c=>c.ph==='open'?'Reading: '+(c.sh===1?'last round':c.sh+' rounds'):'Blank Page '+rlCoRounds(c.sh);
// one's own champions without a skill, the one whose turn comes first in front; and the friends who miss one
const rlCoNext=c=>c.mine.map((_,k)=>c.mine[(c.turn+k)%c.mine.length]);
const rlCoLost=c=>rlCoNext(c).filter(u=>u.alive&&rlHas(u,'erased'));
const rlCoShort=c=>c.K.pages?c.pals.filter(g=>!g.out&&g.lost>0).map(g=>g.n):[];
function rlCoPageHint(c){const u=c.B.find(rlUI().b.actor),f=u&&u.fx.find(x=>x.k==='erased'),W=c.pals.filter(g=>!g.out).map(g=>g.n),S=rlCoShort(c);
  return f&&W.length?`${u.sk[f.i].n} is wiped out. Only ${W.join(' or ')} can write it back.`:S.length?`${rlCoList(S)} lost a skill. Your right answer writes it back.`:c.last?'He is reading! Choose a skill.':'Choose a skill to write your page.'}
// he takes the skill of a champion who isn't next, so there is one round to bring it back in time
async function rlCoWipe(c){const X=c.boss,N=rlCoNext(c),strong=u=>u.sk.map((_,i)=>i).filter(i=>i&&!u.sk[i].pas).sort((a,b)=>u.cds[a]-u.cds[b]||b-a),
    t=[...N.slice(1),N[0]].find(u=>u.alive&&!rlHas(u,'erased')&&!rlHas(u,'immune')&&!rlHas(u,'veil')&&strong(u).length);
  if(c.out||!t)return rlCoBoss(c,{i:0});X.wipe.i=strong(t)[0];await rlCoBoss(c,{i:1,tid:t.uid});if(rlCoOn()!==c||!rlHas(t,'erased'))return;
  if(!c.told){c.told=1;await rlCoSay(`${t.sk[X.wipe.i].n} is wiped out`,'Only a classmate’s right answer writes it back',2400)}}
// somebody was right: everyone else gets a skill back. g: the friend who was, or nobody if it was the student
async function rlCoWrite(c,g){for(const q of c.pals)if(q!==g&&!q.out&&q.lost>0){q.lost--;rlbFloat(q.U[q.cur].uid,'Skill written back','buff');rlCoMark()}
  const u=g&&!c.out&&rlCoLost(c)[0];if(!u)return;const f=u.fx.find(x=>x.k==='erased'),p=rlbPt(u.uid);u.fx=u.fx.filter(x=>x!==f);if(p)vfxAura(p.x,p.y,g.root.pc,true);
  rlbFloat(u.uid,`${g.n} wrote ${u.sk[f.i].n} back`,'buff');await rlbPlay([{k:'fxgone',u:u.uid}]);await rlbDelay(500)}
async function rlCoInk(c,m){const on=()=>rlCoOn()===c,X=c.boss,J=X.wipe,fresh=m.was&&m.was!==m.ph;
  if(m.ph==='open'){if(fresh)return rlCoReads(c,m.n);c.sh=m.n;const z=X.fx.find(f=>f.k==='defBreak');if(z)z.t=m.n;rlbSync();rlCoMark();
    if(m.keep)await rlCoSay('He turns the page','All right, so he reads one round longer',1900);return}
  if(m.fall||fresh){const blank=c.root.alive&&!c.out,n=c.out?0:rlCoLost(c).length;
    J.read=0;J.due=1;X.fx=[];c.last=false;c.ph='cold';c.sh=1;rlbSync();rlCoMark();
    await rlCoSay('Blank Page!',c.out?'':(m.fall?blank?'Your page was not full: all of it hits your team':'Your page protects your team: half the damage':'He has read enough')+(n?`. ${n} missing skill${n>1?'s make':' makes'} it worse`:''),2200);if(!on())return;
    await rlCoBoss(c,{i:2,power:m.fall?blank?1:.5:.35});if(!on())return;J.due=0;X.fx=[];
    c.sh=m.n;rlCoBells(c);if(window.RlFig3d&&!STILL)RlFig3d.stance(X.uid,rlMonRest(X));return rlCoSay('The pages are blank again','Write yours again',1700)}
  c.sh=m.n;J.due=m.n===1?1:0;rlCoMark();await rlCoWipe(c);
  if(on()&&m.n===1){if(typeof rlSfx==='function')rlSfx('warn');rlbBanner(X.uid,'Blank Page next!','','#cbb8ff');await rlbDelay(1200)}}
// every page is full: he can't help it, he has to read them
async function rlCoReads(c,n){const X=c.boss;c.ph='open';c.sh=n;rlCoMark();await rlCoSay(c.K.open,'He stops to read them. Hit him!',2000);if(rlCoOn()!==c)return;
  X.wipe.due=0;X.wipe.read=1;X.fx=[{k:'defBreak',t:n}];c.last=true;if(window.RlFig3d&&!STILL)RlFig3d.stance(X.uid,rlMonRest(X));rlbSync();rlCoMark();await rlbDelay(700)}
// the pages: from the Night Archive
RL_MON.namepage={n:'Page',m:[1.5,.1,.9,50],sk:[rlSk('Glow',{m:0})]};
CR_CACHE.namepage={box:[62,42,178,228],top:[120,44],art:'<g class="rl-root"><image class="on" href="models/realm/namepage-blank.webp" x="13.500" y="21" width="213" height="230"/><image class="off" href="models/realm/namepage-full.webp" x="13.500" y="21" width="213" height="230"/></g>'};
// the Blank: the story has holes, or he reads it. The referee says what comes now (m.ph) and for how many rounds (m.n).
// He shows his next trick a round ahead. A page that everyone has written on stops the trick it stands against, and right answers undo what he did to one's own team
const RL_TALE_ACT=[1,2];   // his skills for the first two pages: Forget, Cold Silence
const rlCoTaleTell=c=>c.ph==='open'?'Reading: '+(c.sh===1?'last round':c.sh+' rounds'):`Next: ${c.sh<2?'The Last Page':c.K.leaf[c.trick].t}`+(c.sh<2?'':`\nThe Last Page ${rlCoRounds(c.sh)}`);
// who still writes, how much of a page is missing (0 to 1), and the page to go for: the one against his next trick, if one's own line is missing there
const rlCoPens=c=>[...c.out?[]:[c],...c.pals.filter(g=>!g.out)];
const rlCoGap=(c,i)=>{const W=rlCoPens(c);return W.length?W.reduce((a,g)=>a+1-g.L[i],0)/W.length:1};
const rlCoLeafTip=c=>{const w=c.sh<2?2:c.trick;return c.L[w]<1?w:Math.max(0,c.L.findIndex(v=>v<1))};
// after somebody has written, or has left: which pages are full now, and who has done their part
async function rlCoLeaves(c,h,mine,g){const full=[];c.roots.forEach((r,i)=>{const v=rlCoGap(c,i),was=r.alive;r.alive=v>0;r.hp=v>0?Math.max(1,Math.round(v*r.maxHp)):0;if(was&&!r.alive)full.push(i)});
  for(const q of rlCoPens(c)){const P=q===c?c.root:q.root;P.alive=q.L.some(v=>v<1)}rlbSync();rlCoMark();
  for(const i of full){const r=c.roots[i],q=rlbPt(r.uid);if(q)vfxAura(q.x,q.y,'#ffd98a',true);if(typeof rlSfx==='function')rlSfx('toll');await rlCoSay(`${c.K.leaf[i].n} is full!`,c.roots.some(x=>x.alive)?c.K.leaf[i].d:'',1700);if(rlCoOn()!==c)return}
  if(mine&&!c.root.alive&&c.roots.some(r=>r.alive))await rlCoSay('Your lines are all written','Right answers now store power for your next attack',1900)}
function rlCoTaleHint(c){const u=c.B.find(rlUI().b.actor),L=c.K.leaf,k=rlCoLeafTip(c),w=c.sh<2?2:c.trick,f=u&&u.fx.find(x=>x.k==='erased');if(c.last)return'He is reading! Choose a skill.';
  if(rlUI().b.pick!=null)return k===w?`Tap a page. ${L[w].n} ${w===2?'halves':'stops'} ${L[w].t}, his next trick.`:'Tap a page to write your line on it.';
  return f?`${u.sk[f.i].n} is forgotten. A right answer brings it back.`:'Choose a skill, then the page to write on.'}
// he makes a champion who isn't next forget a strong skill
async function rlCoForget(c){const N=rlCoNext(c),strong=u=>u.sk.map((_,i)=>i).filter(i=>i&&!u.sk[i].pas).sort((a,b)=>u.cds[a]-u.cds[b]||b-a),
    t=[...N.slice(1),N[0]].find(u=>u&&u.alive&&!rlHas(u,'erased')&&!rlHas(u,'immune')&&!rlHas(u,'veil')&&strong(u).length);
  if(c.out||!t)return rlCoBoss(c,{i:0});c.boss.tale.i=strong(t)[0];await rlCoBoss(c,{i:1,tid:t.uid})}
async function rlCoTale(c,m){const on=()=>rlCoOn()===c,X=c.boss,J=X.tale,fresh=m.was&&m.was!==m.ph,rest=()=>{if(window.RlFig3d&&!STILL)RlFig3d.stance(X.uid,rlMonRest(X))};
  if(m.ph==='open'){if(fresh)return rlCoStory(c,m.n);c.sh=m.n;const z=X.fx.find(f=>f.k==='defBreak');if(z)z.t=m.n;rlbSync();rlCoMark();
    if(m.keep)await rlCoSay('He turns back to the start','All right, so he reads one round longer',1900);return}
  if(m.fall||fresh){const gone=c.out?0:c.L.filter(v=>v<1).length,half=!c.roots[2].alive;
    J.read=0;X.fx=[];c.last=false;c.ph='cold';c.sh=1;rest();rlbSync();rlCoMark();
    await rlCoSay('The Last Page!',c.out?'':!m.fall?'He has read enough':(gone?`${gone} of your lines ${gone>1?'are':'is'} missing`:'Your lines are all there, so it is weaker')+(half?'. The Ending holds half of it back':''),2200);if(!on())return;
    await rlCoBoss(c,{i:3,power:m.fall?(.4+.2*gone)*(half?.5:1):.35});if(!on())return;X.fx=[];c.sh=m.n;
    if(!m.fall){for(const g of[c,...c.pals])g.L=[0,0,0];for(const g of rlCoPens(c)){const P=g===c?c.root:g.root;P.alive=true;P.quiet=false}for(const r of c.roots)r.quiet=false}
    await rlCoLeaves(c);if(!on())return;return m.fall?rlCoSay('What you wrote is still there','Fill the rest',1800):rlCoSay('He wipes the pages clean','Write them again',1800)}
  c.sh=m.n;const k=c.trick,L=c.K.leaf[k];
  if(c.roots[k].alive){rlCoMark();await(k?rlCoBoss(c,{i:RL_TALE_ACT[k]}):rlCoForget(c))}
  else{const q=rlbPt(c.roots[k].uid);if(q)vfxAura(q.x,q.y,'#ffd98a',true);if(typeof rlSfx==='function')rlSfx('toll');await rlCoSay(`${L.n} stops ${L.t}!`,c.out?'':'All he can do is hit one of you',1700);if(!on())return;await rlCoBoss(c,{i:0})}
  if(!on())return;c.trick=1-k;rlCoMark();
  if(m.n===1){if(typeof rlSfx==='function')rlSfx('warn');rlbBanner(X.uid,'The Last Page next!','','#e8c88a');await rlbDelay(1200)}}
// the story is whole: he picks it up and reads
async function rlCoStory(c,n){const X=c.boss;c.ph='open';c.sh=n;rlCoMark();await rlCoSay(c.K.open,'He has to read it. Hit him!',2000);if(rlCoOn()!==c)return;
  X.tale.read=1;X.fx=[{k:'defBreak',t:n}];c.last=true;if(window.RlFig3d&&!STILL)RlFig3d.stance(X.uid,rlMonRest(X));rlbSync();rlCoMark();await rlbDelay(700)}
// an area skill also asks which page the line goes on, as long as there is a choice
const _rlbSkillCo=REALM_ACTIONS.rlbSkill;REALM_ACTIONS.rlbSkill=function(d){const c=rlCoOn(),b=rlUI().b,i=+d.v,u=c&&b.phase==='pick'&&c.B.find(b.actor);if(!u||!c.K.tale||c.last||c.B.side[1].length<2||!u.sk[i]||u.sk[i].tg==='e1'||!rlUsable(u,i))return _rlbSkillCo(d);
  window.rlPressTap&&rlPressTap('skill');b.pick=i;b.leaf=1;rlbPanel();document.querySelectorAll('[id^="rlu-"]').forEach(x=>x.classList.remove('targetable'));for(const r of c.B.side[1]){const e=document.getElementById('rlu-'+r.uid);if(e)e.classList.add('targetable')}};
const _rlbTargetCo=REALM_ACTIONS.rlbTarget;REALM_ACTIONS.rlbTarget=function(d){const c=rlCoOn(),b=rlUI().b,r=c&&c.K.tale&&!c.last&&b.phase==='pick'&&b.pick!=null&&c.B.side[1].find(x=>x.uid===+d.v);if(!r)return _rlbTargetCo(d);
  window.rlPressTap&&rlPressTap('target');document.querySelectorAll('[id^="rlu-"]').forEach(x=>x.classList.remove('targetable'));const i=b.pick;b.phase='busy';rlbUse(i,r.uid)};
// the pages: scrolls from the Unwritten Wing
RL_MON.storypage={n:'Page',m:[1.5,.1,.9,50],sk:[rlSk('Glow',{m:0})]};
CR_CACHE.storypage={box:[62,42,178,228],top:[120,44],art:'<g class="rl-root"><image class="on" href="models/realm/storypage-blank.webp" x="13.500" y="21" width="213" height="230"/><image class="off" href="models/realm/storypage-full.webp" x="13.500" y="21" width="213" height="230"/></g>'};
// the ways in: Thornback's den, and a classmate's card (realm-mate.js)
const _rlNodePanelCo=rlNodePanel;rlNodePanel=function(s,p,n){const h=_rlNodePanelCo(s,p,n);if(!h||!CO_B[n.id]||!RLLV.me||!rlCoKnows(p,n.id))return h;
  // inside the card, in one block with its main button
  const b=`<button class="btn" data-a="rlCoOpen" data-v="${n.id}">Fight with classmates</button>`,i=h.lastIndexOf('<button class="btn pri"'),e=h.lastIndexOf('</div>');return h.slice(0,i<0?e:i)+`<div class="co-den">${i<0?'':h.slice(i,e)}${b}</div>`+h.slice(e)};
const _rlMenuKeyCo=rlMenuKey;rlMenuKey=function(k){if(k==='Escape'&&(RLCO.lob||RLCO.inv)){if(RLCO.inv)rlCoAnswer(false);else if(RLCO.lob.min)return _rlMenuKeyCo(k);else if(rlCoAlone())rlCoLeave();else{RLCO.lob.min=true;rlCoDraw()}return true}return _rlMenuKeyCo(k)};
// without the connection, or outside the Realm, there is no group
const _rl3dSyncCo=rl3dSync;rl3dSync=function(){_rl3dSyncCo();if(RLCO.lob&&(!RLLV.me||ui.mode!=='student'||ui.sTab!=='realm')){if(RLLV.me)rlCoLeave();else{RLCO.lob=null;rlCoDraw()}}if(RLCO.inv&&(!RLLV.me||rlUI().b||ui.sTab!=='realm'))rlCoAnswer(false)};
// a group that hasn't begun goes on without a student whose line broke. They hear of it when they are back, after the line that says so
RLLV.also=()=>{const L=RLCO.lob;if(L){if(!RLLV.me){RLCO.cut=L.P.length>1;RLCO.lob=null}rlCoDraw()}
  if(RLLV.me&&RLCO.cut){RLCO.cut=false;setTimeout(()=>{if(!RLCO.lob&&!rlUI().b)rlTell('Your connection broke, so you are out of the group. Ask your classmates to invite you again.')},3200)}};

(function(){const st=document.createElement('style');st.textContent=`
.rlb-u .rl-root .off{display:none}.rlb-u.dead .rl-root .on{display:none}.rlb-u.dead .rl-root .off{display:inline}
.rlb-u.dead .rlb-spr:has(.rl-root){opacity:1;filter:none;transform:none}.rlb-u .rlb-spr:has(.rl-root){animation:none}.rlb-u.hit .rlb-spr:has(.rl-root){animation:rlHitB .32s!important}
.rlb.co .rlb-order,.rlb.co [data-a="rlbAuto"]{display:none}
.co-root .rlb-nm,.co-pal .rlb-nm{opacity:1!important}.co-root .rlb-nm b,.co-pal .rlb-nm b,.rlb.co .rlboss .rlb-nm b{max-width:none;overflow:visible;color:var(--pc,#fff);font-size:15px}.co .rlb-nm{width:max-content;align-self:center}.rlb.co .rlb-nm .num,.co-root .rl-elc,.co-pal .rl-elc{display:none!important}
.co-root .rlb-hp .hp{background:var(--pc)!important}.co-pal .rlb-hp,.co-pal .rlb-chips{display:none}.co-root.dead .rlb-tag{opacity:1}.co-root.dead .rlb-hp,.co-root.dead .rlb-chips{display:none}
.co-lock .rlb-hp .hp{background:#8d9a8d!important}.co-lock .rlb-tag::before,.co-tell .rlb-tag::before{content:attr(data-lock);font-size:13px;font-weight:700;color:#e4eee2;text-shadow:0 1px 3px #000;white-space:nowrap;align-self:center}
.co-pal .rlb-tag{width:max-content}.co-pal .rlb-tag.away{opacity:0}
.co-pal .rlb-tag::after{content:'Current champion';font-size:13px;font-weight:700;line-height:1;color:#fff;text-shadow:0 1px 3px #000,0 0 6px rgba(0,0,0,.6);white-space:nowrap;align-self:center}.co-pal.co-lost .rlb-tag::after{content:attr(data-lost);color:#d6c6ff}.co-pal.saying .rlb-tag::after,.co-pal.co-out .rlb-tag::after{visibility:hidden}
.co-leaf .rlb-tag{width:max-content;min-width:78px;opacity:1}.co-leaf .rlb-hp,.co-leaf .rlb-chips{display:none}.co-leaf .rlb-tag::after{content:attr(data-lock);order:2;font-size:13px;font-weight:700;line-height:1.1;color:#e9dfc6;text-shadow:0 1px 3px #000,0 0 6px rgba(0,0,0,.7);white-space:nowrap;align-self:center}.co-leaf.dead .rlb-tag::after{color:#8be39a}.co-leaf.co-next .rlb-tag::after{color:#ffb38a}
.co-pens{display:flex;gap:3px;height:8px;order:1}.co-pens i{flex:1;border-radius:4px;background:rgba(0,0,0,.55);border:1px solid color-mix(in srgb,var(--pc) 60%,transparent);overflow:hidden}.co-pens u{display:block;height:100%;background:var(--pc);transition:width .4s}
/* a dark backing: white letters alone are hard to read on grass, snow and pale stone */
.co-lock .rlb-tag[data-lock]:not([data-lock=""])::before,.co-tell .rlb-tag[data-lock]:not([data-lock=""])::before,.co-pal .rlb-tag::after,.co-leaf .rlb-tag[data-lock]::after,.rlb.co .rlb-say small{padding:2px 7px;border-radius:9px;background:#0c0912a6}
.rlb.co .rlb-say small{margin-top:3px}
/* the big words stand beside the boss, or on an upright phone above him, not on his name, bar and face */
.rlb.co .rlb-ult span{font-size:clamp(26px,2.9vw,40px);background:linear-gradient(90deg,transparent,color-mix(in srgb,var(--uc) 45%,#0c0912) 22% 78%,transparent)}
@media(min-width:701px) and (min-height:501px){.rlb.co .rlb-ult{top:56px;left:auto;right:0}.rlb.co .rlb-ult.foe{left:0;right:auto}.rlb.co .rlb-ult span{padding:5px 22px 5px 56px;background:linear-gradient(270deg,color-mix(in srgb,var(--uc) 45%,#0c0912) 70%,transparent)}.rlb.co .rlb-ult.foe span{padding:5px 56px 5px 22px;background:linear-gradient(90deg,color-mix(in srgb,var(--uc) 45%,#0c0912) 70%,transparent)}}
@media(max-width:700px) and (min-height:501px){.rlb.co .rlb-ult{top:84px}.rlb.co .rlb-ult span{font-size:24px}}
@media(max-height:500px){.rlb.co .rlb-ult span{font-size:24px}}
.co-tell .rlb-tag::before{white-space:pre!important;text-align:center;line-height:1.25;text-shadow:0 1px 3px #000,0 0 5px #000,0 0 9px rgba(0,0,0,.8)!important}
@media(max-width:500px){.rlb:has(.co-root) .rlb-top>div:first-child{white-space:nowrap;font-size:.85em}}@media(max-width:380px){.rlb:has(.co-root) .rlb-top>div:first-child b{font-size:14.5px}}
.co-lock.co-act .rlb-tag::before,.co-tell.co-act .rlb-tag::before{visibility:hidden}
.rlb-sk.co-off{opacity:.62;border-color:#ffffff24!important}.rlb-sk.co-set{border-color:#ffd76a!important;box-shadow:0 0 14px #ffcf5a80}.rlb-sk.co-set .st{color:#ffe08a!important}.rlb-sk.co-off .st{color:#ffcf6b!important;display:flex;align-items:center;gap:5px;white-space:nowrap}.rlb-sk.co-off .st .rlb-fx{--c:18px;flex:none;position:relative;inset:auto}
.rlb.co-open .co-root .rlb-tag{opacity:0}
.rlb.co .co-root{transition:opacity .35s}.rlb.co-nobells .co-root{opacity:0!important;pointer-events:none}.rlb.co:not(.co-nobells) .co-root .rl-root{animation:coBellUp .7s cubic-bezier(.2,1.3,.4,1)}@keyframes coBellUp{from{transform:translateY(60%)}to{transform:none}}
.co-belly .rlb-tag::before{color:#ffd23f!important;font-size:1.3em!important;animation:coBelly .7s ease-in-out infinite alternate}@keyframes coBelly{from{opacity:.75}to{opacity:1}}
.rlb-u.co-quiet .rl-root .on{display:inline}.rlb-u.co-quiet .rl-root .off{display:none}.rlb-u.co-quiet.dead .rlb-spr:has(.rl-root){opacity:.45;filter:grayscale(.8)}
.co-pal.co-out .rlb-spr{opacity:.35;filter:grayscale(1)}
.rlb-banner.co-say{font-size:clamp(25px,3.4vw,46px);text-align:center;align-items:end;padding:0 10px max(11vh,102px)}@media(max-height:500px){.rlb-banner.co-say{padding-bottom:11vh}}.co-say>div{background:rgba(16,14,28,.84);border-radius:14px;padding:8px 18px 10px;line-height:1.1;text-wrap:balance}.co-say small{display:block;font:700 clamp(16px,2vw,23px)/1.3 var(--body);color:#ffe9b0;margin-top:4px;text-shadow:0 1px 6px #000}
.co-waits{flex:1;width:100%;display:grid;gap:8px;max-width:520px;margin:0 auto;align-content:center}.co-waits p{margin:0;font-size:14px;text-align:center}
.co-wait{display:grid;grid-template-columns:minmax(48px,auto) 116px 1fr 42px;gap:10px;align-items:center;font-size:15px;line-height:1.2}.co-wait b{color:var(--pc);white-space:nowrap}.co-wait span{color:var(--muted);font-size:14px}.co-wait em{font-style:normal;font-weight:800;text-align:right;white-space:nowrap}
.co-wait i{height:7px;border-radius:4px;background:rgba(255,255,255,.14);overflow:hidden}.co-wait u{display:block;height:100%;border-radius:4px;background:var(--pc);transition:width .2s linear}.co-wait[data-t=low] em{color:#ff8d7d}.co-wait.did em{color:#7be08a}
#co-line{position:fixed;z-index:1001;top:max(8px,env(safe-area-inset-top));left:50%;transform:translateX(-50%);width:max-content;max-width:calc(100% - 24px);margin:0;padding:8px 14px;border-radius:12px;background:#4a1d1a;color:#ffe3dc;border:1px solid #ff8d7d;font-size:15px;font-weight:700;line-height:1.3;text-align:center;pointer-events:none}@media(max-height:500px){#co-line{top:4px;padding:4px 12px;font-size:14px}}
/* upright phones: one line, as high as the title, so that the buttons under it stay free */
@media(max-width:600px) and (min-height:501px){#co-line{top:max(5px,env(safe-area-inset-top));padding:3px 11px;font-size:13px;white-space:nowrap}}
.co-time{position:absolute;left:0;right:0;top:0;height:5px;background:rgba(255,255,255,.14);overflow:hidden}.co-time i{display:block;height:100%;background:#ffc845;transform-origin:0 50%;animation:coTime linear both}@keyframes coTime{to{transform:scaleX(0)}}
.rlb.co .rlb-res h2{font-size:clamp(26px,5vw,44px);line-height:1.1}.co-score{list-style:none;margin:6px auto 10px;padding:0;display:grid;gap:5px;max-width:380px}.co-score li{display:flex;justify-content:space-between;gap:14px;padding:7px 12px;border-radius:10px;background:rgba(255,255,255,.08)}
.co-den{display:grid;gap:8px;flex:none}.co-den .btn{min-width:0}
/* a sideways phone: both buttons side by side, and they stay in sight while the card scrolls */
@media(max-height:500px) and (min-width:560px){.co-den{grid-template-columns:2fr 3fr;position:sticky;bottom:0;z-index:1;background:#191622;box-shadow:0 8px 0 4px #191622,0 0 0 4px #191622}.co-den .btn{padding-left:6px;padding-right:6px}}
/* where the group's window would lie over the boss's card, only the window shows */
@media(max-width:1350px){body:has(#rl-co) .rl3d-panel{visibility:hidden}}
.co-pick{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0}.co-pick button{flex:1;min-width:150px;min-height:44px;padding:8px 12px;border-radius:12px;border:2px solid rgba(255,255,255,.18);background:rgba(255,255,255,.06);color:inherit;font:700 15px var(--body);cursor:pointer}.co-pick i{display:none;font-style:normal}.co-pick button[aria-pressed=true]{border-color:#ffc845;background:rgba(255,200,69,.14)}
#rl-co,#rl-coask{position:fixed;z-index:47;box-sizing:border-box;background:#17141f;color:#f4f1fa;border:1px solid rgba(255,255,255,.16);border-radius:18px;box-shadow:0 24px 60px rgba(0,0,0,.6);font-size:15px;line-height:1.45}#rl-co *,#rl-coask *{box-sizing:border-box}#rl-co p,#rl-co h2,#rl-co h3,#rl-coask p{margin:0}
#rl-co{left:50%;top:50%;transform:translate(-50%,-50%);width:min(520px,calc(100vw - 20px));max-height:calc(100dvh - 20px);overflow:auto;padding:18px}
#rl-co header{display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:8px}#rl-co h2{font-size:23px;line-height:1.15}#rl-co .x{flex:none;width:40px;height:40px;border:0;border-radius:11px;background:rgba(255,255,255,.1);color:inherit;font:700 16px system-ui,sans-serif;cursor:pointer}
.co-team{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin:14px 0}.co-team>div{text-align:center;padding:10px 6px;border-radius:14px;background:rgba(255,255,255,.07);border:2px solid var(--pc)}.co-team>.none{border:2px dashed rgba(255,255,255,.22);color:#b9b2c9}.co-team b{display:block;margin-top:6px;font-size:14px;overflow-wrap:anywhere}
#rl-co .pic,#rl-coask .pic{width:72px;height:79px;margin:auto;border-radius:12px;overflow:hidden;background:radial-gradient(circle at 50% 35%,#4c4370,#241f38)}#rl-co .none{display:grid;align-items:center}#rl-co .none .pic{display:grid;place-items:center;background:rgba(255,255,255,.05);font-size:30px}.pic svg{display:block;width:100%;height:100%}
#rl-co ul{list-style:none;margin:0;padding:0;display:grid;gap:6px;max-height:190px;overflow:auto}#rl-co li{display:flex;align-items:center;gap:10px;padding:6px 8px 6px 12px;min-height:46px;border-radius:12px;background:rgba(255,255,255,.07)}#rl-co li b{flex:1;overflow-wrap:anywhere}#rl-co li span,.co-m{color:#cfc8de;font-size:13.5px}
#rl-co footer{margin-top:14px;text-align:center}#rl-co footer .btn{width:100%;min-height:46px}#rl-co footer .btn+.btn{margin-top:8px}#rl-co footer .co-m{margin-top:7px}
#rl-comeet{position:fixed;z-index:44;left:50%;bottom:18px;transform:translateX(-50%);display:flex;align-items:center;gap:10px;max-width:calc(100vw - 20px);box-sizing:border-box;padding:10px 12px 10px 16px;background:#17141f;color:#f4f1fa;border:1px solid rgba(255,200,69,.55);border-radius:16px;box-shadow:0 12px 30px rgba(0,0,0,.5);font-size:14px;line-height:1.4}@media(max-width:700px){#rl-comeet{bottom:auto;top:150px;left:12px;transform:none;padding:8px 10px;gap:7px}}#rl-comeet p{margin:0;white-space:nowrap}#rl-co .co-at{display:block;font-size:13px;color:#cfc8de}#rl-co .co-at.ok{color:#7be08a}
#rl-coask{left:50%;bottom:22px;transform:translateX(-50%);width:min(460px,calc(100vw - 20px));padding:14px;display:flex;align-items:center;flex-wrap:wrap;gap:12px}#rl-coask .pic{margin:0;width:54px;height:59px}#rl-coask p{flex:1;min-width:150px}#rl-coask .row{flex-wrap:nowrap}
@media(max-width:700px){#rl-co{padding:14px}.co-root .rlb-nm b,.co-pal .rlb-nm b,.rlb.co .rlboss .rlb-nm b{font-size:12.5px}.co-lock .rlb-tag::before,.co-leaf .rlb-tag::after{font-size:12px}.co-pal .rlb-tag::after{font-size:11px}}
@media(prefers-reduced-motion:reduce){.co-time i{animation-timing-function:steps(15)}}
/* the end on a phone (the card itself: realm-battle.js): everybody's score and the whole chest without scrolling, side by side when it is held sideways */
@media(max-width:700px),(max-height:500px){.rlb.co .rlb-res{gap:8px}.rlb.co .rlb-res h2{font-size:26px}.rlb.co .co-score{margin:0;gap:4px;width:100%;min-width:0;grid-template-columns:minmax(0,1fr)}.rlb.co .co-score li{padding:5px 12px}.rlb.co .co-score b{text-align:left;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.rlb.co .co-score span{white-space:nowrap}}
@media(max-height:500px) and (min-width:560px){.rlb.co .rlb-res:has(.rl-ritems){display:grid;grid-template:"h h" auto "s i" auto "w i" 1fr "b b" auto/minmax(0,5fr) minmax(0,7fr);gap:8px 14px}.rlb.co .rlb-res:has(.rl-ritems)>h2{grid-area:h}.rlb.co .rlb-res:has(.rl-ritems)>.co-score{grid-area:s}.rlb.co .rlb-res:has(.rl-ritems)>p{grid-area:w}.rlb.co .rlb-res:has(.rl-ritems)>.row:last-child{grid-area:b}
.rlb.co .rlb-res>.rl-ritems{grid-area:i;align-content:start}.rlb.co .rlb-res>.rl-ritems>.rl-ritem{width:calc((100% - 6px)/2)}}
/* the group's window on a sideways phone: its buttons stay in sight */
/* a low upright phone: short names too, and the buttons stay at the lower edge */
@media(max-width:600px) and (min-height:501px) and (max-height:740px){#rl-co .co-pick{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}#rl-co .co-pick button{min-width:0;padding:4px;font-size:13px}.co-pick span{display:none}.co-pick i{display:inline}#rl-co .co-team{margin:10px 0}
#rl-co{padding-bottom:0}#rl-co footer{position:sticky;bottom:0;z-index:2;margin:10px -14px 0;padding:8px 14px 12px;background:#17141f}}
/* a sideways phone: short boss names in two rows and the classmates right below, so that Invite is in sight without scrolling */
@media(max-height:500px){#rl-co:has(.co-pick){display:flex;flex-direction:column}#rl-co:has(.co-pick)>*{flex:none}.co-pick{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin:0 0 8px}.co-pick button{min-width:0;min-height:40px;padding:4px;font-size:14px}.co-pick span{display:none}.co-pick i{display:inline}#rl-co .co-pick~ul{order:1;margin-top:8px}#rl-co .co-pick~.co-team{order:2}#rl-co .co-pick~footer{order:3}
#rl-co{padding:12px 16px 0;width:min(640px,calc(100vw - 20px))}#rl-co footer{position:sticky;bottom:0;z-index:2;display:flex;gap:8px;margin:8px -16px 0;padding:8px 16px 12px;background:#17141f}#rl-co footer>*{flex:1}#rl-co footer .btn+.btn{margin:0}#rl-co .co-team{margin:8px 0}#rl-co .co-team>div{padding:6px}#rl-co .co-team .pic{zoom:.6}}
@media(max-height:500px){.rlb.co .co-mid .rlb-tag{bottom:-4px}.co-say>div{padding:4px 16px 6px}.rlb.co .rlboss .rlb-nm{display:none}.rlb.co .rlboss .rlb-tag{translate:0 14px}}`;document.head.append(st)})();
