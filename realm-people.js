"use strict";
/* ================================================================
   REALM PEOPLE: how the villagers, quest givers and everyone else in
   the story look. They are the same 3D figures as the students, with
   hair, faces and clothes from the Locker, drawn by lot from their
   name: random, but always the same for the same person.
   In a cast entry g says f or m, old:1 gives grey or white hair.
   realm-folk.js puts them in the 3D world, rlCastSVG in the talks.
   Loaded after student.js and before realm-story.js.
   ================================================================ */
const RL_FOLK_NOT=['wings','butterfly','dragonwings','jetpack','skateboard','guitar','headphones','neckphones','foxtail','bearpack','shellpack','cat','santa','crown','bikeshorts','sportleggings','bunny'];   // too modern or too much of a costume for the Realm
const RL_FOLK={};
function rlFolkEq(who){
  if(RL_FOLK[who])return RL_FOLK[who];
  const r=rlSeed('folk '+who),one=a=>a[r()*a.length|0],C=RL_CAST[who]||{g:one('fm')},f=C.g==='f';   // someone without a part in the story, like a merchant, needs only a name
  const wear=(slot,skirt)=>one(WEAR.filter(i=>i.slot===slot&&i.d.m&&!RL_FOLK_NOT.includes(i.d.m)&&!(skirt===false&&/aline|skirt|midi|plaid|pleated|ruffle/.test(i.d.m))&&!(!f&&/blouse|flats|maryjanes|^bow$|flowers|pearls/.test(i.d.m)))).id;
  const eq={a:{skin:r()*SKIN3.length|0,hair:one(f?GIRL_HAIR:BOY_HAIR),hairc:C.old?one([5,10]):one([0,1,2,3,4,9,11,13]),eyes:one('ABCDEFGHIKL'),eyec:r()*EYEC.length|0,brows:one(f?'AACDFHKL':'ABBCFGIL'),nose:one('ABCDEFGHIJKL'),mouth:one('AAACEFGHILN'),
    marks:r()<.7?'':one('ABCDE'),beard:!f&&r()<(C.old?.8:.35)?one('ABCD'):''},top:wear('top'),bottom:wear('bottom',f),shoes:wear('shoes')};
  if(r()<.4)eq.hat=wear('hat');if(r()<.25)eq.eyewear=wear('eyewear');if(r()<.4)eq.extra=wear('extra');
  return RL_FOLK[who]=eq}
// what the 3D world needs to put someone there: their look, or for Dot the inkling that Dot is
function rlFolk(who){return who==='dot'?{mon:{id:'inkling',el:rlDotEl()}}:{look:lookOf(rlFolkEq(who))}}
// the four who stroll about a village, and a fifth who comes along to help against a roaming boss (realm-helpers.js), three who work out in the land and two who travel (realm-workers.js): nobody in the same top, hair or trousers as a neighbour, and warm clothes in the snow
const RL_THIN=/^(tank|tee|jersey|polo|blouse|vest|shorts|aline|denimskirt|midi|plaid|pleated|ruffle|sandals|slides|flats|maryjanes)$/;
function rlVillagers(town,many=10){const out=[],kind=id=>(WEAR.find(i=>i.id===id)||{d:{}}).d.m,used=new Set();
  // where the closet runs out, only the top has to be their own
  for(let i=1;i<900&&out.length<many;i++){const who='villager '+town+' '+i,q=rlFolkEq(who),own=['t'+kind(q.top),'b'+kind(q.bottom),'h'+q.a.hair];
    if(own.some((k,n)=>used.has(k)&&!(i>300&&n))||town[0]==='s'&&[q.top,q.bottom,q.shoes].some(id=>RL_THIN.test(kind(id))))continue;own.forEach(k=>used.add(k));out.push(rlFolk(who))}
  return out}
// Dot takes the colour of the ending the student picked
function rlDotEl(){const p=typeof P_==='function'&&P_(),E=p&&typeof RL_ENDINGS!=='undefined'&&RL_ENDINGS[((p.st||{}).flags||{}).end];return E?E.el:'dark'}
const rlCastSVG=who=>who==='dot'?rlMonSVG('inkling',rlDotEl(),false,{reg:'a'}):avatarSVG(rlFolkEq(who),true);
