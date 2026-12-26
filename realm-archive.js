"use strict";
/* ================================================================
   REALM STORY, LAST REGION: The Grand Archive. Its people, camps,
   quests, the Unwritten Wing, Jory's two chapters, the Blank and the
   three endings. The machinery is in realm-story.js; this file adds to
   its lists. realm-campart.js, realm-shelves.js and realm-mazewing.js
   draw the places.
   ================================================================ */

/* ---------- who is who ---------- */
Object.assign(RL_CAST,{
  ansel:{n:'Ansel',r:'Doorkeeper of the Archive',g:'m',old:1},
  thea:{n:'Thea',r:'Scribe of the Scriptorium',g:'f'},
  beatrix:{n:'Beatrix',r:'Keeper of the records',g:'f'},
  lorenz:{n:'Lorenz',r:'Clerk of the index',g:'m'},
  philippa:{n:'Philippa',r:'Bookbinder',g:'f'}});
// the ending the student picked colours Dot from then on
const RL_ENDINGS={
  read:{el:'light',ti:'ti-endread',tn:'The One Who Read On',b:'Somebody read it',line:'… and every evening, somebody came, sat down, and read it out loud.',dot:'I’m gold! Look at me! I’m the color of a reading lamp!'},
  write:{el:'water',ti:'ti-endwrite',tn:'Pen in Hand',b:'It wrote on by itself',line:'… and then it picked up the pen, and wrote the next line all by itself.',dot:'I’m blue! Like fresh ink! It wrote me a second sentence, do you want to hear it?'},
  open:{el:'wind',ti:'ti-endopen',tn:'To Be Continued',b:'Leave the last page open',line:'… and nobody can tell you how it ends, because it is still going on.',dot:'I’m green! Like something that is still growing! That means I can be in ALL the next parts.'}};

Object.assign(RL_TALK,{
 archsteps:[['ansel','Mind the shelves! They move. They never used to, but nobody has told them where to stand for a long time.'],['ansel','Every region began as a book in here. When the Blank wiped the books, bits of them fell out. That is why you broke through a hayrick, a ship and a hedge to get to me.'],['dot','Did a girl come by? Purple hood, very fast, only one mitten?'],['ansel','She asked me the way to the Blank. I said nobody goes there. She said, “That’s sort of the point.”'],['ansel','Talk to Thea in the Scriptorium. She writes down everybody who comes in.']],
 thea:[['thea','Name, please. … Dot. That is a lovely short name. And you are the Keeper. I have you down for today. I had you down for yesterday as well, but you were late.'],['dot','Is Jory in your book?'],['thea','She is. But look at the ink. It was black this morning. Now it is grey.'],['thea','She is losing her story a letter at a time, and she is still walking toward the thing that takes them. Hurry.'],['thea','Beatrix keeps the records of every book. If anything in here can tell you what the Blank is, she can. They have locked her into her own hall.']],
 records:[['beatrix','You want the file on the Blank? There isn’t one. I have looked for it for thirty years. There is only a gap on the shelf.'],['beatrix','It is exactly one book wide. Not a thick one. Somebody started a story, put it there, and never came back.'],['dot','How far did they get?'],['beatrix','The label says, “One sentence.”'],['dot','… Oh.'],['beatrix','Lorenz has the index. He knows where the first page went. Go through the corridors, and don’t step on anything white.']],
 index:[['lorenz','Index of beginnings, letter O. “Once.” Four hundred thousand entries! Everybody starts with “once”.'],['lorenz','Here. “Once there was a dot.” One page. Location: the Unwritten Wing.'],['dot','That’s me. That is my sentence.'],['lorenz','Then you know what comes after it?'],['dot','Nothing comes after it. That’s the whole problem.'],['lorenz','The Wing is where stories go that never got written. The rooms in there forget you as soon as you turn your back. Philippa has bound a key for it. The Sentinel keeps her at the very top.']],
 sentinel:[['philippa','Thirty years I have mended books, and that thing up there guards them from being read. Have you ever heard anything so silly?'],['philippa','Here is the key to the Unwritten Wing. Bring me the first page, and I will sew it back into its cover.'],['jory','You made it. Good. I wanted to say it to somebody.'],['dot','Jory! You are all see-through!'],['jory','Only at the edges. Listen, I went inside. I couldn’t get past the third room. It forgot me. But you don’t forget things, do you?'],['jory','Get the page. I’ll keep it company until then. It is not as scary as you think. It’s just very, very quiet.']],
 wing:[['dot','“Once there was a dot.” It’s my handwriting! I mean, it is me. I am the handwriting.'],['philippa','Quick, look down there! In front of the Blank! Is that your friend?'],['jory','Hello. I brought you something. Two whole chapters. They are the best things I have. … They are the only things I have.'],['jory','They stop a little early, just like you. I thought, if we put them together …'],['dot','It’s reading them. It’s really reading them! Jory, it … Jory? Why is it turning the page so fast?'],['odette','Because there is no next page. Keeper, look away.'],['dot','Who were we just talking to?'],['dot','There is a mitten on the floor. Why does it make me so sad?']],
 mended:[['jory','… three times, and then once more. That’s the knock. I remember the knock!'],['dot','JORY! I forgot you! I’m so sorry, I forgot you for a whole ten minutes!'],['jory','You remembered me out loud. Nobody ever did that for me. That’s how it works, isn’t it? That’s all a Keeper is.'],['jory','It didn’t want to hurt me. It ran out of story, and then it held on to me and I ran out, too.'],['jory','Do for it what you did for me. Take the first page. Every right answer writes it one more line.']],
 blank:[['dot','It’s stopped. It’s just standing there. Look, there is writing on it! Those are our lines!'],['odette','The seventh chapter was here the whole time. It was never lost. It was never finished.'],['jory','It is only missing the last line.'],['odette','That isn’t my job, and it isn’t Jory’s. Go to it, Keeper. Take your time.']],
 bookstart:[['thea','Six books are overdue. By about a hundred years. When the Blank wiped the shelves, they fell out, and each of them belongs to one of the lands.'],['thea','The covers are blank. I can only read you one line out of each. But you have been everywhere. You will know which land it is about.'],['thea','There is a book stand in every village now. Put the right book on it. If it is the wrong one, the stand will spit it out. They have manners, but not many.']],
 booksall:[['thea','Orcutt Village, stamped. Smolder Camp, stamped. The Docks, a bit wet, stamped. All six!'],['thea','Do you know what the fine is on six books after a hundred years? No? Neither do I. The number ran off the page.'],['thea','Let us say you paid it. And let us say that the Archive owes you something out of its glass case.']],
 pagestart:[['jory','There is something I can’t get back. I remember all of you. But I don’t remember what I did here, before I met it.'],['jory','I wrote it down, on four pages, and I hid them so the Blank wouldn’t get them. I hid them really well.'],['dot','Where?'],['jory','I don’t know, Dot. That’s what I am saying. All I have is the first clue: “Look where the Archive gives you something once, and never asks for it back.”']],
 pageall:[['jory','“If somebody finds this: I had a team, too. I was going to be the last Keeper, and I was going to do it alone, so that nobody could be taken away from me again.”'],['jory','I wrote that? That is the silliest thing I have ever read.'],['jory','I am staying here with Odette and Thea, to look after the shelves. Somebody needs to walk with one of my champions, though. They are too good to sit in a book.']]});

/* ---------- monster camps ----------
   The walls are pieces of the books the lands came from. Inside, tall shelves stand on rails.
   slides: [x,z, x,z, length, how it lies (0: along x, 1: along z), wheel]: a shelf that travels between two places, by itself every few seconds, or
   only when somebody turns the wheel. Shelves are solid; nobody can look through them, and no watch lamp shines through them.
   wheels: where the wheels stand. voids: [x,z, x,z, radius, speed]: a white patch that wanders between two places and wipes whoever steps on it back to
   the gate. beams: see realm-camps.js. */
Object.assign(RL_CAMPS,{
 a0:{r:13,cost:4,goal:'Free Ansel, the doorkeeper',who:'ansel',tower:0,slides:[[-4.2,4.2,4.2,4.2,3.6,0,0],[-2.8,-2.6,-2.8,2.2,3.4,1,0],[7.6,-1.4,3.4,-1.4,3.2,0,0]],packs:[
   {n:'Gate guards',at:[0,1.4],face:0,lv:34,m:[['wolf','wind'],['papergolem','light'],['owl','wind']]},
   {n:'Campfire crew',at:[7.2,-4.6],face:-70,lv:35,lead:0,m:[['drake','fire'],['golem','fire'],['wisp','fire']]},
   {n:'Page pickers',at:[-7.4,-1.6],face:70,lv:35,m:[['inkling','dark'],['wolf','dark'],['wisp','water']]}]},
 a1:{r:13.5,cost:4,goal:'Free Beatrix, who keeps the records',who:'beatrix',tower:0,wheels:[[4.6,7.6]],slides:[[-3.4,5,1.2,5,4,0,1],[4.4,-3.4,4.4,1.8,4,1,1],[-4.6,-4.6,-4.6,-.4,3.6,1,1]],beams:[{at:[0,-1.4],a:0,sw:70,sp:.5}],packs:[
   {n:'Gate guards',at:[-5.4,3],face:40,lv:36,m:[['owl','light'],['papergolem','light'],['owl','light']]},
   {n:'Campfire crew',at:[7.8,-1.8],face:-120,lv:36,m:[['drake','water'],['wisp','water'],['specter','light'],['wolf','water']]},
   {n:'The captain',at:[-1.4,-6.6],face:0,lv:37,cap:'Overdue',m:[['golem','light'],['owl','wind'],['wisp','light']]}]},
 a4:{r:14,cost:4,goal:'Free Lorenz, the clerk of the index',who:'lorenz',tower:0,slides:[[-6.6,5.4,-1.8,5.4,3.8,0,0],[3.2,5.6,3.2,.4,3.6,1,0],[-3.4,-3.8,2.6,-3.8,4,0,0]],voids:[[-7.6,.8,1.2,.8,1.25,1.25],[8.6,4.8,8.6,-3.6,1.15,1.1]],packs:[
   {n:'Gate guards',at:[-3.4,8],face:60,lv:38,m:[['inkling','dark'],['imp','dark'],['wolf','dark']]},
   {n:'Campfire crew',at:[6.2,-6.4],face:-30,lv:38,m:[['golem','wind'],['drake','fire'],['treant','wind'],['owl','wind']]},
   {n:'The captain',at:[-6.6,-5.7],face:35,lv:39,cap:'The Bookworm',m:[['drake','dark'],['specter','light'],['wisp','water']]}]},
 a7:{r:14.5,cost:6,goal:'Free Philippa and take her key',who:'philippa',tower:0,last:0,wheels:[[-3.8,8.4],[7.6,-4.8]],slides:[[-2.8,4,2.8,4,4.2,0,1],[-6.2,-2.6,-6.2,2.6,3.8,1,1],[5.2,3.4,5.2,-1.4,3.8,1,1]],beams:[{at:[0,-2],a:0,sw:0,sp:.42}],voids:[[-3.4,-8.2,4,-8.2,1.2,1.15]],packs:[
   {n:'Gate guards',at:[4.2,7],face:-40,lv:40,m:[['papergolem','dark'],['owl','dark'],['wolf','light']]},
   {n:'Campfire crew',at:[9.4,1],face:-90,lv:40,m:[['drake','fire'],['wolf','fire'],['wisp','fire'],['specter','dark']]},
   {n:'The night shift',at:[-9.2,-.6],face:90,lv:41,lead:0,m:[['wolf','water'],['specter','light'],['drake','water']]},
   {n:'The captain',at:[0,-4.25],face:0,lv:42,cap:'The Sentinel',m:[['golem','light'],['owl','light'],['specter','dark']]}]}});

/* ---------- the Unwritten Wing ----------
   The fading sentence: a path of tiles over white paper. It is there while the student stands at the lectern, and then it fades. RL_WINGPATH makes a new
   one for every visit: 7 wide, 8 deep, at least 15 steps, and it never touches itself.
   Nine rooms on one floor (RL_NINE): the one the student leaves is wiped, and only the three left last stay white. ways: which rooms have a way between
   them. The four pieces of the line lie in [parts] and have to be picked up in order; the way out is [end]. The shortest way takes 20 steps, and
   somebody who walks about at random gets there in 1 of 60 tries.
   The shelf store (RL_STORE): eleven shelves on rails on a floor of 7 by 7. [lies along x, row or column, length, first square]. The student pushes
   one by walking against its end and pulls it with F, a square at a time. In at the left of row 3, out at the right of row 4. The shortest way
   takes 20 moves (found by trying all 942 states), and every push can be taken back, so nobody gets stuck. */
const RL_NINE={ways:['14','58','47','34','12','03','01','78','67','36','45'],start:2,end:6,parts:[8,1,5,0],keep:3},RL_NINESAY=['Once there was a dot,','and it waited','for somebody','to come and read on.'];
const RL_STORE={n:7,start:3,end:4,shelves:[[0,3,3,1],[1,2,3,0],[0,5,3,3],[0,1,2,0],[0,6,2,1],[1,6,2,2],[0,5,2,1],[1,6,2,5],[0,2,2,4],[1,0,3,4],[0,1,2,3]]};
function rlWingPath(){for(;;){const W=7,H=8,P=[[3,7]],has=(x,y)=>P.some(q=>q[0]===x&&q[1]===y);for(let i=0;i<40;i++){const[x,y]=P[P.length-1];if(!y)break;
      const M=[[1,0],[-1,0],[0,-1],[0,-1],[0,1]].map(([a,b])=>[x+a,y+b]).filter(([a,b])=>a>=0&&b>=0&&a<W&&b<H&&!has(a,b)&&[[1,0],[-1,0],[0,1],[0,-1]].filter(([u,v])=>has(a+u,b+v)).length===1);if(!M.length)break;P.push(M[Math.floor(Math.random()*M.length)])}
    if(P[P.length-1][1]===0&&P.length>=15&&P.length<=20)return P}}
// Dot's tip: how the sentence really begins, counted from its first tile in the middle
const rlWingTip=P=>rlDotSays('I say it to myself. Start in the middle, then '+P.slice(1,5).map(([x,y],i)=>x<P[i][0]?'left':x>P[i][0]?'right':y<P[i][1]?'up':'down').join(', ')+' …',1);
function rlWingNew(o){return{v:2,k:{},hp:{},seen:{in:1},page:0,path:rlWingPath(),...o}}
const RL_WINGRIDDLE=[['The gate is a sentence with holes in it: “Once there was a …”',['dot','dragon','king'],0],['“… and it waited for somebody to come and …”',['fight it','read on','lock the door'],1],['“But nobody ever wrote the …”',['next line','title','price'],0]];
RL_DUNGEON.a9={el:'light',sets:['archivist','focus','blade']};
RL_MAZE.a9={n:'The Unwritten Wing',todo:z=>z.open?'Find the first page':!z.page?'Find the four sentence pieces':!z.shelf?'Get through the shelf store':z.shut&&Object.keys(z.k).length<z.shut?'Win a fight or rest, then try the gate again':'Answer the gate’s questions',cost:6,lv:42,key:'key7',locked:'Philippa, top of the Archive',make:rlWingNew,
  notes:()=>['A page forgets you when you turn your back. It takes three more pages before it remembers.','Take hold of a shelf by its end. It goes forward or back, and it never turns.','Once there was a dot. The rest of the page is white.'],
  rooms:{in:{c:1,r:0,n:'The last written door'},hush:{c:1,r:1,n:'The fading sentence'},guard:{c:1,r:2,n:'Guard room'},ink:{c:0,r:2,n:'The floor that forgets'},chest:{c:0,r:1,n:'Treasure'},red:{c:2,r:0,n:'The copy desks'},fire:{c:3,r:0,n:'A warm corner'},
    blue:{c:3,r:1,n:'The rejected drafts'},green:{c:2,r:1,n:'The shelf store'},cut:{c:2,r:2,n:'The critics'},store:{c:4,r:1,n:'The unread'},gate:{c:3,r:2,n:'Gate keepers'},warden:{c:3,r:3,n:'The first page'},nook:{c:2,r:9,n:'Secret: the footnote'},under:{c:4,r:9,n:'Secret: between the lines'}},
  links:[['in','hush'],['hush','guard'],['guard','ink','pk_guard'],['ink','chest','ask'],['in','red','page'],['red','fire'],['fire','blue'],['red','green'],['green','cut'],['blue','store'],['store','under'],['cut','nook','crack'],['cut','gate','lock'],['gate','warden','pk_gate']],
  packs:{store:{n:'Sleeping drafts',lv:41,sleep:1,m:[['golem','wind'],['drake','fire'],['wisp','water']]},guard:{n:'The margin guards',lv:41,m:[['papergolem','light'],['owl','light'],['wisp','light']]},
    blue:{n:'The rejected drafts',lv:42,who:'rejected drafts',m:[['drake','fire'],['specter','dark'],['drake','water']]},cut:{n:'The critics',lv:42,who:'critics',m:[['owl','dark'],['inkling','dark'],['owl','wind']]},
    gate:{n:'Gate keepers',lv:43,m:[['papergolem','dark'],['treant','wind'],['drake','fire']]},warden:{n:'The Unfinished',lv:44,boss:1,m:[['specter','light'],['wisp','water'],['wolf','dark']]}},
  act(p,z,act,arg,done){const hurt=v=>{for(const h of p.team)z.hp[h]=Math.max(.1,(z.hp[h]==null?1:z.hp[h])-v)},quiet=msg=>{rlSave(ui.sId);rl3dPush();return{ok:true,msg}};
    if(act==='verse'){z['v'+arg]=1;return{...quiet('“'+RL_MAZE.a9.notes(z)[arg]+'”'),ms:7000}}
    if(act==='slip'){z.slips=(z.slips||0)+1;hurt(.03);return quiet(z.slips===1?'White paper. It lets you sink in, and puts you back where you started.':z.slips===4?rlWingTip(z.path):'Not there. Back to the lectern.')}
    if(act==='crossed'){if(z.cross)return{ok:false};z.cross=1;return done('The last word! The whole sentence turns black, and this time it stays.')}
    if(act==='nine'){if(z.page)return{ok:false};z.page=1;return done('“'+RL_NINESAY.join(' ')+'” The floor remembers itself. Far off, near the entrance, bars rise.')}
    if(act==='lost'){z.lost=(z.lost||0)+1;return quiet(z.lost===1?'Every page around you is white. The floor turns over, and you are back at the first one.':z.lost===4?rlDotSays('A page comes back after you leave three more. Go round in a circle, and it is there again.',1):'Nowhere left to go. Back to the first page.')}
    if(act==='store'){if(z.shelf)return{ok:false};z.shelf=1;return done('You squeeze out at the other side. Behind you, every shelf sinks into the floor, as if nothing had happened.')}
    if(act==='lock'){if(z.open)return{ok:false};if(!z.page||!z.shelf)return{ok:false,msg:'The gate is a sentence with three holes in it. You haven’t read enough yet to fill them in.'};
      if(z.shut&&Object.keys(z.k).length<z.shut)return{ok:false,msg:'The ink on the gate is still wet. It will let you try again after your next win, or after a rest at the fire.'};
      const ask=i=>{const[q,o]=RL_WINGRIDDLE[i];rlScene({quiz:1,talk:[['dot',q]],opts:o.map((t,k)=>[t,()=>{z.said=(z.said||[]).slice(0,i).concat(k);if(i<2)ask(i+1);else{if(z.said.every((v,n)=>v===RL_WINGRIDDLE[n][2])){z.open=1;rlSave(ui.sId);rl3dPush();rl3dSay('The holes fill with ink, and the gate reads itself out loud. It is open.')}else{z.shut=Object.keys(z.k).length+1;hurt(.06);rlSave(ui.sId);rl3dPush();rl3dSay('The gate reads it, and shakes itself. That was not the sentence.')}}rlSceneShow()}])})};
      ask(0);rlSceneShow();return{ok:true}}
    // a rest dries the ink on the gate, also when the team has nothing left to rest from
    if(act==='fire'){const n=Object.keys(z.k).length,wet=z.shut&&n<z.shut;z.shut=0;return wet&&z.fire&&z.rest===n?done('The ink on the gate dries in the warmth of the fire. You can try the gate again.'):null}
    if(act==='crack'){if(z.crack)return{ok:false};z.crack=1;return done('The row of books swings back like a door. A secret room!')}
    if(act==='loot'&&(arg==='nook'||arg==='under'||arg==='chest')){const k='loot_'+arg,t=z.tier||0,first=z.tier==null;if(z[k])return{ok:false};z[k]=1;
      const rw=arg==='chest'?{gold:4000*(t+1),find:['a',3]}:arg==='nook'?{gems:first?70:10,tomes:3}:{core:['a',1],gems:first?60:10};
      rlScene({card:1,t:arg==='chest'?'Treasure room':arg==='nook'?'The footnote':'Between the lines',d:arg==='nook'?'In very small letters at the bottom of the wall: “The one who started this did not forget it. They only ran out of day.”':arg==='under'?'Somebody drew a door in pencil here, and wrote under it: “For later.”':'',got:rlReward(p,rw)});rlSave(ui.sId);rl3dPush();rlSceneShow();return{ok:true}}
    return null}};

/* ---------- the main quest ---------- */
const RL_SCRIPT={thea:[1156,672],jory:[1154,728]};   // where they stand in the Scriptorium
const RL_MITTEN=()=>rlOff('a9',[-1,6]),RL_LASTLINE=()=>rlOff('a8',[-.6,4.8]);   // the scroll at the side of the Blank's court: in front of it, it would stand between the camera and the student
RL_MAIN.push(
 {id:'archsteps',node:'a0',n:'Seven Books, One House',d:'The Grand Archive is open, and Jory went in alone. The doorkeeper is held on the Archive Steps. The shelves in there move, so wait for a gap.',rw:{xp:130,gold:11500,gems:60},pick:'a1',scene:'archsteps'},
 {id:'thea',talk:'thea',at:'a2',xy:RL_SCRIPT.thea,n:'Everybody Who Comes In',d:'Thea in the Scriptorium writes down everybody who comes in. Ask her about Jory.',rw:{xp:70,gems:50,tomes:5},scene:'thea'},
 {id:'records',node:'a1',n:'One Book Wide',d:'Beatrix keeps the records in the Hall of Records, and they have locked her in. Turn the wheel to push the shelves in front of the lamp.',rw:{xp:150,gold:13000,tomes:5,find:['a',8]},scene:'records'},
 {id:'index',node:'a4',n:'Letter O, for Once',d:'Lorenz knows where the Blank’s first page went. He is held in the Index Corridors. Don’t step on anything white.',rw:{xp:170,gold:14000,gems:50},pick:'a2',scene:'index'},
 {id:'sentinel',node:'a7',n:'The Key She Bound',d:'Philippa has the key to the Unwritten Wing. The Sentinel keeps her at the top of the Archive.',rw:{xp:180,gems:120,tomes:5},flag:'key7',item:'Key to the Unwritten Wing',scene:'sentinel'},
 {id:'wing',node:'a9',n:'The Unwritten Wing',d:'The first page of the Blank lies deep in the Wing. Without it, no line you write will stay.',rw:{xp:220,gems:120,core:['a',1],find:['a',7]},flag:'page1',item:'The first page: “Once there was a dot.”',scene:'wing'},
 {id:'mitten',talk:'mitten',at:'a9',xy:rlOff('a9',[-1,6]),n:'Somebody Is Missing',d:'There is a mitten on the ground outside the Unwritten Wing. Whose is it? Try to remember.',rw:{xp:110,gems:80,tomes:6},scene:'mended'},
 {id:'blank',node:'a8',n:'The Story Nobody Finished',d:'The Blank uses every trick you have met on the way here. Every right answer writes one line of its story back.',rw:{xp:170,gems:300,gold:29000,core:['a',2]},pick:'a3',flag:'ch7',item:'Lost chapter 7: The Story Nobody Finished',scene:'blank'},
 {id:'lastline',talk:'lastline',at:'a8',xy:RL_LASTLINE(),n:'The Last Line',d:'The Blank stands still and waits. Walk up to it and choose how its story ends.',rw:{xp:60,gems:200},scene:'epilogue'});
RL_TALK.epilogue=[['odette','Seven chapters. I never thought I would see them on one shelf.'],['odette','I told you that you were the last Keeper. I was wrong about that. Everybody who reads is one.']];
RL_STORYITEMS.push(['key7','Key to the Unwritten Wing','Opens the labyrinth in the Unwritten Wing.'],['page1','The first page of the Blank','Makes the lines you write stay.'],['ch7','Lost chapter 7 of 7','A torn page from the missing book.']);
Object.assign(RL_PICKS,{a1:{r:'rare',o:[[11,'spd','scribe'],[9,'cr','scribe'],[7,'hp','scribe']]},a2:{r:'epic',o:[[3,'cr','scribe'],[8,'def','scribe'],[1,'spd','scribe']]},a3:{r:'epic',o:[[6,'atk','scribe'],[10,'hpP','scribe'],[0,'res','scribe']]},
  books:{r:'legendary',o:[[3,'cr','scribe'],[5,'hpP','scribe'],[2,'atkP','scribe']]}});

/* Remembering Jory: four things that happened on the way here. Each right one brings a bit of her back; a wrong one only makes Dot unsure, and the same
   question comes again. */
// the last entry: the side quest that tells the answer. A student who hasn't done it isn't asked
const RL_JORYQ=[
  ['It’s purple wool. Somebody lost it … in a camp? Who was in the cage at Bramble Thicket, and was cross about it?',['A girl who said the key was hers','A shepherd who counted sheep','A captain with a horn'],0,'Yes! “I’m a Keeper, too. A faster one.” Who SAYS that?'],
  ['She owed us something. What did she do in Smolder Camp to settle it?',['She mended the forge','She fought us, three against three','She gave us forty-two coals'],1,'And she lost, and she said it was a draw. I can almost see her face.','duel'],
  ['She had two chapters of her own, and there was something wrong with both of them.',['They were upside down','They were written in crab','They stopped one line too early'],2,'Just like the Blank. That is why she went.'],
  ['And there was a woman at the north door in Hearthfrost. What did she say to the empty road?',['“Keep warm”','“Knock three times, and then once more”','“Never come back”'],1,'Knock, knock, knock … and once more. Listen! Somebody is knocking back!','words']];
RL_TOUCH.mitten=(p,st)=>{const M=rlMainNow(st);if(!M||M.talk!=='mitten')return{ok:false};
  const ask=i=>{while(i<RL_JORYQ.length&&RL_JORYQ[i][4]&&!(st.side[RL_JORYQ[i][4]]||{}).done)i++;
    if(i>=RL_JORYQ.length){st.flags.met_mitten=1;rlStoryTick(p);rlSave(ui.sId);rl3dPush();rlSceneShow();return}
    const[q,o,a,yes]=RL_JORYQ[i],r=rlSeed('jory'+i+(ui.sId||'')+(st.jq||0)),L=o.map((t,k)=>[r(),k]).sort((x,y)=>x[0]-y[0]).map(x=>x[1]);
    rlScene({quiz:1,talk:[['dot',q]],opts:L.map(k=>[o[k],()=>{if(k===a){rlScene({talk:[['dot',yes]],end:()=>ask(i+1)})}else{st.jq=(st.jq||0)+1;rlScene({talk:[['dot','No … that doesn’t feel right. The mitten got a bit paler. Let me think again.']],end:()=>ask(i)})}rlSceneShow()}])})};
  ask(0);rlSceneShow();return{ok:true}};

/* ---------- the three endings ---------- */
function rlEnding(p,k){const st=rlSt(p),E=RL_ENDINGS[k],s=S(ui.sId);st.flags.end=k;
  if(s&&ITEM[E.ti]){if(!s.owned.includes(E.ti))s.owned.push(E.ti);s.equip.title=E.ti;save()}
  rlScene({card:1,t:'The last line',d:E.line});
  rlScene({talk:[['dot',E.dot],['jory','And you? What do they call somebody who finishes a story like that?'],['odette','The class will see it next to your name: “'+E.tn+'”.']],end:()=>{st.flags.met_lastline=1;rlStoryTick(p);rlSave(ui.sId);rl3dPush();rlSceneShow()}});
  rlSave(ui.sId);rl3dPush();rlSceneShow()}
RL_TOUCH.lastline=(p,st)=>{const M=rlMainNow(st);if(!M||M.talk!=='lastline'){if(!st.flags.end)return{ok:false};rlScene({talk:[['dot','It says: “'+RL_ENDINGS[st.flags.end].line+'” I read it every time we come past.']]});rlSceneShow();return{ok:true}}
  rlScene({quiz:1,talk:[['dot','All our lines are here. It even kept the crossed-out ones. And then there is this gap at the bottom.'],['dot','What do we write, Keeper? There is only room for one line.']],opts:Object.keys(RL_ENDINGS).map(k=>[RL_ENDINGS[k].b,()=>rlEnding(p,k)])});rlSceneShow();return{ok:true}};

// the boss's window stays shut while the story waits for its last line
const _rlNodePanelA=rlNodePanel;
rlNodePanel=function(s,p,n){const M=n.id==='a8'&&p.pos==='a8'&&rlMainNow(rlSt(p));return M&&M.talk==='lastline'?'':_rlNodePanelA(s,p,n)};

/* ---------- side quests ----------
   Overdue Books: six books without titles, one for each earlier land. The student knows from the way here which line belongs where.
   Jory's Page: four hidden pages, each with a riddle for the place of the next one. There is no marker. */
const RL_BOOKS=[   // node, where the stand is, the line
  {at:'g0',xy:[-5,6.5],t:'“The miller swore he had never held an axe in his life. The footprints said something else.”'},
  {at:'e2',xy:[6.5,-5],t:'“It made a promise, forgot what it had promised, and kept it all the same.”'},
  {at:'t1',xy:[6,6],t:'“She rang once for every ship that came home, and then the sea took her voice.”'},
  {at:'l2',xy:[-6,6],t:'“The judge had an answer for everybody. Nobody had asked a question.”'},
  {at:'d1',xy:[9,-2.2],t:'“Six flames, one match, and a man who walked the road alone every night.”'},
  {at:'s2',xy:[-6,-6],t:'“‘Good morning,’ she said, and it broke on the ground in four pieces.”'}];
const RL_PAGESPOTS=[
  {at:()=>rlOff('a3',[4.5,4]),say:'“I took what was in the chest, and then I put it back. It was for somebody who needs it more.” Next clue: “Where hurt feet go, and tired hearts.”'},
  {at:()=>rlOff('a5',[5,1.2]),say:'“I sat here for a whole day. I nearly turned round.” Next clue: “It goes up and up, and has no last step.”'},
  {at:()=>rlOff('a6',[5,4]),say:'“From up there you can see the road to Hearthfrost. I looked at it until it got dark.” Next clue: “The first thing you walk on, and the last thing you look back at.”'},
  {at:()=>rlOff('a0',[6,10]),say:'“If somebody finds this …” The rest is folded over, and there is a name on the outside: Jory.'}];
Object.assign(RL_SIDE,{
 books:{n:'Overdue Books',d:['Thea in the Scriptorium has six books that should have gone home a hundred years ago.','Six books, six villages. Find the book stand in each one and put the right book on it.','All six are home. Go back to Thea in the Scriptorium.'],at:'a2',rw:{xp:140,gems:150,core:['a',1]},pick:'books',open:(p,st)=>!!p.clr.a1&&!!st.flags.met_thea},
 page:{n:'Jory’s Page',d:['Jory is in the Scriptorium. There is something she can’t remember.','Four pages, hidden somewhere in the Archive. The last clue says where the next one is.','You have all four pages. Bring them to Jory in the Scriptorium.'],at:'a2',rw:{xp:140,gems:100},open:(p,st)=>!!st.flags.met_mitten}});
const RL_PAGECLUE=['“Look where the Archive gives you something once, and never asks for it back.”','“Where hurt feet go, and tired hearts.”','“It goes up and up, and has no last step.”','“The first thing you walk on, and the last thing you look back at.”'];
// the clue so far, in the journal and in the corner
const _rlTideCluesA=rlTideClues;
rlTideClues=function(p){_rlTideCluesA(p);const G=rlSt(p).side.page;
  const D=RL_SIDE.duel,at=rlJoryAt(p,rlSt(p))||'e2';D.at=at;D.d[0]=`Jory is waiting in ${at==='a2'?'the Scriptorium':'Smolder Camp'} to settle a debt. Three champions against three, all equally strong.`;
  if(G&&G.s&&G.n<4)RL_SIDE.page.d[1]=`Find Jory’s four pages in the Archive. Page ${G.n+1}: ${RL_PAGECLUE[G.n]}`};
const RL_SIDEXY_A={books:(p,st)=>{const B=st.side.books||{},i=B.s?B.b.findIndex(v=>!v):-1;return i<0?RL_SCRIPT.thea:rlOff(RL_BOOKS[i].at,RL_BOOKS[i].xy)},page:(p,st)=>{const G=st.side.page||{};return G.s&&G.n<4?false:RL_SCRIPT.jory}};
RL_SPOTS.push((p,st,add)=>{const N=k=>({who:rlFolk(k),label:RL_CAST[k].n}),B=st.side.books||{},G=st.side.page||{},M=rlMainNow(st);
  if(rlSideOpen(p,'books')&&B.s)RL_BOOKS.forEach((q,i)=>add('book'+i,rlOff(q.at,q.xy),'book',B.b[i]?{on:1}:{use:'Put a book on the stand'}));
  if(!rlRegOpen(p,'a'))return;
  add('thea',RL_SCRIPT.thea,'npc',{...N('thea'),mark:rlMark(M&&M.talk==='thea'||rlSideOpen(p,'books')&&B.s&&B.b.every(Boolean),rlSideOpen(p,'books')&&!B.s)});
  if(st.flags.met_mitten)add('jory7',RL_SCRIPT.jory,'npc',{...N('jory'),mark:rlMark(rlSideOpen(p,'page')&&G.s&&G.n>3,rlSideOpen(p,'page')&&!G.s||rlSideOpen(p,'duel'))});
  if(M&&M.talk==='mitten')add('mitten',M.xy,'mitten',{use:'Pick up the mitten',hot:true});
  if(M&&M.talk==='lastline'||st.flags.end)add('lastline',RL_LASTLINE(),'lastline',M&&M.talk==='lastline'?{use:'Write the last line',hot:true}:{use:'Read the last line',el:RL_ENDINGS[st.flags.end].el});
  if(rlSideOpen(p,'page')&&G.s&&G.n<4)add('jpage'+G.n,RL_PAGESPOTS[G.n].at(),'sheet',{use:'Pick up the page'})});
RL_SAYS.thea=(p,st)=>{const B=st.side.books||{};return !p.clr.a0?'You walked past Ansel? I hope he is all right. He is held on the steps.':st.flags.end?'I had to start a new book this morning. The old one was full of people who came back.':rlSideOpen(p,'books')?B.b.filter(Boolean).length+' of 6 books are home. The stands are in the villages.':rlNext(p).d};
RL_TOUCH.thea=(p,st)=>{const M=rlMainNow(st),B=st.side.books||(st.side.books={});
  if(M&&M.talk==='thea'){st.flags.met_thea=1;rlStoryTick(p)}
  else if(rlSideOpen(p,'books')&&!B.s){B.s=1;B.b=[0,0,0,0,0,0];rlScene('bookstart')}
  else if(rlSideOpen(p,'books')&&B.b.every(Boolean)){B.done=1;rlScene('booksall');rlSidePay(p,'books')}
  else rlSays(p,'thea','thea');
  rlSave(ui.sId);rl3dPush();rlSceneShow();return{ok:true}};
RL_BOOKS.forEach((q,i)=>RL_TOUCH['book'+i]=(p,st)=>{const B=st.side.books;if(!B||!B.s||B.b[i])return{ok:false};const w=B.w||(B.w={}),left=Math.ceil(((w[i]||0)-Date.now())/1000);
  if(left>0)return{ok:false,msg:'The stand is still sulking. Try again in '+left+' seconds.'};
  const r=rlSeed('books'+i+(ui.sId||'')+(B.m||0)),L=RL_BOOKS.map((_,k)=>k).filter(k=>!B.b[k]).map(k=>[r(),k]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);
  rlScene({quiz:1,talk:[['dot','A book stand! Which of the books is about '+RL_N[q.at].n+' and the land around it?']],opts:[...L.map(k=>[RL_BOOKS[k].t,()=>{
      if(k===i){B.b[i]=1;const n=B.b.filter(Boolean).length;rlScene({talk:[['dot','It fits! The title is coming back.'+(n<6?' That makes '+n+' of 6.':' That was the last one! Thea will be so pleased.')]]})}
      else{B.m=(B.m||0)+1;w[i]=Date.now()+20000;rlScene({talk:[['dot','Ow! It threw it at me. That book is about somewhere else.']]})}rlSave(ui.sId);rl3dPush();rlSceneShow()}]),['Not now',()=>{}]]});rlSceneShow();return{ok:true}});
RL_SAYS.jory7=(p,st)=>{const G=st.side.page||{};return rlSideOpen(p,'page')?'The last clue I have is: '+RL_PAGECLUE[G.n]:st.flags.end?'I went home on Sunday. I knocked three times, and then once more. … It was a good Sunday.':'I’m all right. Really. Go and read it a story.'};
RL_TOUCH.jory7=(p,st)=>{const G=st.side.page||(st.side.page={});
  if(st.follow==='duel'&&rlSideOpen(p,'duel'))rlDuelAsk(p);   // she has two quests: the one the student came for goes first
  else if(rlSideOpen(p,'page')&&!G.s){G.s=1;G.n=0;rlScene('pagestart')}
  else if(rlSideOpen(p,'page')&&G.n>3){rlScene('pageall',{end:()=>rlJoryGift(p)})}
  else if(rlSideOpen(p,'duel'))rlDuelAsk(p);
  else rlSays(p,'jory7','jory');
  rlSave(ui.sId);rl3dPush();rlSceneShow();return{ok:true}};
RL_PAGESPOTS.forEach((q,i)=>RL_TOUCH['jpage'+i]=(p,st)=>{const G=st.side.page;if(!G||!G.s||G.n!==i)return{ok:false};G.n=i+1;rlScene({talk:[['dot','Found one! It says: '+q.say],...(i===3?[['dot','That is all four. She should open the last one herself.']]:[])]});rlSave(ui.sId);rl3dPush();rlSceneShow();return{ok:true}});
// one of Jory's champions, of those the student doesn't have yet. They come trained nearly as far as the team is.
// The quest is done once the choice is made: a student who closes the page before that finds Jory waiting to be talked to again.
function rlJoryGift(p){const pay=()=>{rlSt(p).side.page.done=1;rlSidePay(p,'page');rlSave(ui.sId);rl3dPush();rlSceneShow()},L=['bell','thun','ice','moth','ram','mole','wick','beav','crab'].filter(h=>RL_H[h]&&RL_CARD3D.has(h)&&!p.heroes[h]).sort((a,b)=>RL_H[b].r-RL_H[a].r).slice(0,3);
  if(!L.length){rlScene({talk:[['jory','You have already read every one of mine into the world. Then take these. I was saving them for a rainy day.']],end:()=>{p.gems+=300;rlScene({card:1,t:'From Jory',s:'',got:[{k:'gems',v:300}]});pay()}});rlSceneShow();return}
  rlScene({talk:[['jory','Who do you want to take with you?']],opts:L.map(h=>[crName(h,1)+', '+RL_ROLE[RL_H[h].role].toLowerCase(),()=>{rlAddHero(p,h);const q=p.heroes[h];q.lv=Math.min(rlMaxLv(h),Math.max(30,rlTeamLv(p)-4));q.xp=0;rlScene({card:1,t:'A champion joins you',s:'Jory’s old partner',heroes:[h]});pay()}])});rlSceneShow()}

/* ---------- the Blank ----------
   Three pages, each with a trick the student has met before. Page one: it wipes out strong skills, like the Eraser Wraith. Page two: its cold leaves ice on
   the team, like Frostfang's. Page three: it turns over the Last Page, a blow against everybody that it shows a turn ahead, like the Colossus.
   Every right answer undoes one of its marks and writes a line. Lines stay only with the first page in hand. Every fourth line makes it stop and
   read for a turn, and every line takes some force out of the Last Page. tale.co: the group fight (realm-coop.js), which has its own lines. */
RL_FX.lines={n:'Lines',c:'#e8c88a',g:'✎',d:'Its story is coming back. Every line makes the Last Page weaker, and every fourth one makes it stop and read'};
if(typeof RL_FXG!=='undefined')RL_FXG.lines='<path d="M4 6h16M4 11h16M4 16h10"/>';
const RL_BL_SK=[rlSk('White Out',{m:2.6}),rlSk('Forget',{cd:0,m:1.3}),rlSk('Cold Silence',{cd:0,tg:'eA',m:.85}),rlSk('The Last Page',{cd:0,tg:'eA',m:1.9})],RL_BL={hp:.6,atk:1.1,line:.06,least:.4,stop:4};
const _rlEncA=rlEncounter;
rlEncounter=function(id,o){if(id!=='a8')return _rlEncA(id,o);const p=typeof P_==='function'?P_():null,enc=_rlEncA(id,o);
  const boss=enc.waves[1].find(u=>u.boss);boss.tale={page:!p||!!rlSt(p).flags.page1,ph:1,n:0,k:0,lines:0};boss.sk=RL_BL_SK;boss.stats={...boss.stats,hp:Math.round(boss.stats.hp*RL_BL.hp),atk:rlR1(boss.stats.atk*RL_BL.atk)};
  const small=(id,el,d)=>rlMonUnit(id,el,enc.lv-d);enc.waves=[[small('specter','dark',4),small('golem','light',5),small('drake','fire',4)],[small('wisp','water',7),boss,small('owl','light',7)]];return rlHardBoss(id,enc)};
const rlTalePh=u=>u.hp/u.maxHp>.66?1:u.hp/u.maxHp>.33?2:3;
const _rlAIA=rlAI;
rlAI=function(B,u){const J=u.tale;if(!J)return _rlAIA(B,u);const foes=B.side[1-u.side].filter(x=>x.alive&&!rlHas(x,'veil')),low=foes.slice().sort((a,b)=>a.hp/a.maxHp-b.hp/b.maxHp)[0],hit={i:0,tid:low&&low.uid};
  if(rlHas(u,'windup')){J.k=0;u.fx=u.fx.filter(f=>f.k!=='windup');return{i:3}}
  const ph=rlTalePh(u);if(ph!==J.ph){J.ph=ph;J.n=0}J.n++;
  const wipe=()=>{const W=rlWipeable(B);if(!W.length)return null;const w=W[Math.floor(Math.random()*W.length)];J.i=w.i;return{i:1,tid:w.x.uid}};
  if(ph===1)return J.n%2&&wipe()||hit;
  if(ph===2)return J.n%2?{i:2}:hit;
  J.k++;if(J.k>1){u.fx.push({k:'windup',t:9});return{...hit,warn:'The Last Page'}}return wipe()||hit};
const _rlActA=rlAct;
rlAct=function(B,u,i,tid,power){const J=u.tale,ev=_rlActA(B,u,i,tid,J&&i===3&&!J.co?Math.max(RL_BL.least,1-RL_BL.line*J.lines):power);if(!J||!u.alive)return ev;
  if(i===1){const t=B.side[1-u.side].find(x=>x.uid===tid);if(t&&t.alive&&!rlHas(t,'immune')){t.fx.push({k:'erased',t:RL_WR.t,i:J.i,o:B.turn*10+J.n});ev.push({k:'fx',u:t.uid,f:'erased'})}}
  if(i===2)for(const x of B.side[1-u.side])if(x.alive)rlIceOn(B,x,ev);
  return ev};
const _rlAnswerFxA=rlAnswerFx;
rlAnswerFx=function(B,u,ok){const ev=_rlAnswerFxA(B,u,ok);if(ok!==true||!u||u.side!==0||B.status!=='go')return ev;const w=B.side[1].find(x=>x.tale&&x.alive);if(!w)return ev;const J=w.tale;
  const e=rlErased(B)[0],f=rlIcy(B)[0];if(f){f.fx=f.fx.filter(x=>x.k!=='freeze');ev.push({k:'fxgone',u:f.uid})}else if(e){e.u.fx=e.u.fx.filter(q=>q!==e.f);ev.push({k:'fxgone',u:e.u.uid})}
  for(const x of B.side[0])if(x.alive&&x!==f)rlIceOff(x,ev);
  if(!J.page)return ev;J.lines++;if(!rlHas(w,'lines')){w.fx.push({k:'lines',t:99});ev.push({k:'fx',u:w.uid,f:'lines'})}
  if(J.lines%RL_BL.stop===0&&!rlHas(w,'stun')){w.fx.push({k:'stun',t:1});ev.push({k:'fx',u:w.uid,f:'stun'})}return ev};
RL_HINTS.a8=st=>st.flags.page1?'Right answers undo its marks and write its story.':'Get the first page from the Unwritten Wing.';
RL_HINTS.fight_a8=B=>{const u=B.side[1].find(x=>x.tale&&x.alive);if(!u)return'';const J=u.tale,E=rlErased(B),I=rlIcy(B),n=J.lines,L=J.page?(n?'Lines written: '+n+'. ':''):'';
  return rlHas(u,'windup')?L+'The Last Page comes next!'+(J.page?' Every line makes it weaker, so answer right.':' Get ready to heal.'):rlHas(u,'stun')?L+'It has stopped to read. Hit it now!':I.length?L+I.map(x=>x.name).join(' and ')+(I.length>1?' are':' is')+' frozen. A right answer thaws one out.':E.length?L+'Forgotten: '+E.map(({u,f})=>u.name+'’s '+u.sk[f.i].n).join(' and ')+'. A right answer writes one back.':J.page&&n?L+(4-n%4===1?'One more and it stops to read.':(4-n%4)+' more and it stops to read.'):''};
