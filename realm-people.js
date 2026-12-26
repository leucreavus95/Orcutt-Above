"use strict";
/* ================================================================
   REALM PEOPLE: how the villagers, quest givers and everyone else in
   the story look. They are the same 3D figures as the students, with
   hair, faces and clothes from the Locker. Faces are drawn by lot
   from the name: random, but always the same for the same person.
   Clothes fit the job and the weather and come from RL_DRESS.
   Whoever is not in there gets clothes by lot, too.
   In a cast entry g says f or m, old:1 gives grey or white hair.
   realm-folk.js puts them in the 3D world, rlCastSVG in the talks.
   Loaded after student.js and before realm-story.js.
   ================================================================ */
const RL_FOLK_NOT=['wings','butterfly','dragonwings','jetpack','skateboard','guitar','headphones','neckphones','foxtail','bearpack','shellpack','cat','santa','crown','bikeshorts','sportleggings','bunny'];   // too modern or too much of a costume for the Realm
// top, bottom, shoes, hat, eyewear, extra ('-' = none), then a hair style and colour if the lot would give two people the same.
// No two people here wear the same top or have the same hair in the same colour: keep it that way for new ones
const RL_DRESS={
  odette:'cardigan-forest midi-rust loafers-brown - round-gold pearls-white',
  miller:'flannel-red jeans-light kneeboots-brown bucket-khaki - -',
  jory:'denimjacket-dark cargos-olive hightops-red - - cape-red W 0',
  farmer:'flannel-green jeans-dark rainboots-green bucket-moss - scarf-gold',
  rose:'tee-coral denimskirt-blue rainboots-yellow flowers-pink - -',
  basil:'tee-forest jeans-light sandals-brown bucket-khaki round-black satchel-green A 10',
  flora:'polo-white denimskirt-dark rainboots-lilac flowers-white - scarf-green K 13',
  otto:'hoodie-cream cargos-olive loafers-brown - - bandana-blue P 9',
  boone:'jersey-red cargos-storm kneeboots-brown - - medal-gold G 10',
  marta:'tank-black cargos-khaki kneeboots-black - goggles-orange bandana-red',
  tobi:'tee-red cargos-black hightops-black capback-black - bandana-sun',
  driver:'denimjacket-blue jeans-black kneeboots-brown cap-red - scarf-red',
  smith:'tee-black cargos-olive kneeboots-black - goggles-ice -',
  edda:'tank-sun wideleg-black kneeboots-ruby - - bandana-black',
  hale:'hoodie-ember jeans-dark hightops-black beanie-black - -',
  nerys:'academy-navy academy-ivory kneeboots-black cap-navy - medal-gold',
  pip:'tee-sky shorts-khaki sandals-brown beanie-red - bandana-blue',
  oona:'turtleneck-teal leggings-black rainboots-lilac - goggles-ice necklace-sapphire',
  cook:'tee-white academy-charcoal loafers-black tophat-white - scarf-red',
  ivo:'academy-onyx academy-ivory kneeboots-black tophat-black - cape-blue A 2',
  silas:'sweater-ocean jeans-blue rainboots-yellow beanie-mustard - - B 5',
  tilly:'tank-blue shorts-navy sneakers-white capback-blue - -',
  rolf:'sweater-pine cargos-khaki rainboots-green beanie-blue - -',
  mara:'denimjacket-light jeans-dark kneeboots-brown - - scarf-blue',
  finn:'varsity-navy cargos-storm loafers-brown - - satchel-brown F 3',
  odil:'blouse-white midi-navy flats-black - round-black satchel-red',
  remy:'academy-ivory academy-khaki academy-tan - - scarf-gold',
  ilse:'blouse-star pleated-navy academy-gold - round-gold necklace-sapphire',
  wren:'tank-mint wideleg-sand sandals-brown - goggles-orange -',
  corin:'academy-plum academy-charcoal loafers-black - square-black bowtie-navy',
  maud:'cardigan-navy midi-gold flats-black bucket-lilac - pearls-black D 10',
  fenn:'turtleneck-black wideleg-cream loafers-wine - square-tortoise -',
  lioba:'blouse-sky ruffle-aurora flats-cream flowers-white - -',
  anton:'sweater-honey academy-brown academy-brown - - bowtie-wine B 3',
  jonna:'varsity-green jeans-light hightops-sky pom-teal - -',
  aldo:'flannel-sunset cargos-khaki academy-brown cap-green - - F 10',
  brice:'polo-navy wideleg-sage sneakers-blue - - backpack-leather G 3',
  tam:'denimjacket-black jeans-black rainboots-yellow beanie-mustard - scarf-gold',
  nessa:'blouse-rose midi-green maryjanes-wine - - necklace-ruby',
  orrin:'hoodie-moss cargos-olive rainboots-green bucket-moss - -',
  pell:'academy-emerald shorts-navy hightops-black cap-black - satchel-brown',
  vesper:'turtleneck-plum wideleg-black maryjanes-black wizard-midnight round-black -',
  guest1:'cardigan-lilac aline-black flats-rose - - scarf-green',
  guest2:'baseball-grape jeans-dark kneeboots-brown - - - G 0',
  guest3:'blouse-lilac pleated-wine academy-red - - -',
  marlo:'baseball-night cargos-black runners-grey - - backpack-black',
  greta:'cardigan-rose midi-royal loafers-wine pom-red square-blue - C 10',
  ode:'tee-lilac joggers-uv furboots-grey - square-tortoise -',
  silvan:'hoodie-royal joggers-black sneakers-night - round-red - W 1',
  petra:'sweater-berry cargos-storm kneeboots-cream - goggles-ice - E 5',
  halla:'puffer-blue leggings-navy furboots-grey beanie-blue - scarf-red',
  sanna:'sweater-snow midi-rust furboots-tan - - bandana-red C 4',
  kaspar:'puffer-frost jeans-blue furboots-grey beanie-black goggles-ice - S 2',
  bruni:'puffer-orange cargos-khaki furboots-tan - goggles-orange backpack-leather S3 2',
  ylva:'puffer-comet leggings-plum furboots-frost pom-candy - -',
  oda:'puffer-pink leggings-black furboots-pink pom-teal - -',
  tove:'turtleneck-cream leggings-forest kneeboots-cream - - scarf-green',
  emil:'hoodie-caution joggers-grey furboots-tan pom-red - -',
  rasmus:'puffer-black cargos-black furboots-grey beanie-mustard - medal-silver',
  sven:'sweater-brick jeans-dark furboots-tan beanie-red - - B 0',
  runa:'hoodie-rose leggings-navy furboots-frost pom-red - - D 11',
  eskil:'hoodie-black cargos-olive furboots-grey - shades-black scarf-green G 2',
  liv:'flannel-candy leggings-plum furboots-pink beanie-blue - scarf-gold E 4',
  torv:'flannel-blue jeans-light kneeboots-brown beanie-black - scarf-blue',
  ansel:'academy-burgundy academy-charcoal academy-black tophat-black - cape-night',
  thea:'polo-pink pleated-black maryjanes-navy - round-red -',
  beatrix:'academy-crown plaid-red academy-red - square-black medal-gold',
  lorenz:'polo-green academy-khaki loafers-brown - square-tortoise bowtie-wine S 3',
  philippa:'tee-sun midi-navy flats-ruby - - satchel-green',
  nils:'baseball-navy academy-navy sneakers-red - - satchel-red',
  cleo:'tank-coral cargos-khaki hightops-champ bucket-khaki - backpack-blue',
  hugo:'baseball-red academy-navy sneakers-black - round-gold bowtie-navy',
  selma:'tee-mint plaid-green maryjanes-mint bow-sky - - U 0',
  abel:'hoodie-ghost joggers-blue furboots-tan beanie-black - - A 5',
  'merchant g0':'vest-forest cargos-khaki kneeboots-brown cap-green - satchel-brown S1 1',
  'merchant e2':'vest-red jeans-black kneeboots-black - shades-black satchel-brown',
  'merchant t1':'vest-navy cargos-khaki sandals-brown bucket-khaki - satchel-green L 1',
  'merchant l2':'cardigan-oat wideleg-cream academy-gold tophat-white - satchel-red',
  'merchant d1':'vest-lilac wideleg-black rainboots-lilac wizard-purple - satchel-green',
  'merchant s2':'hoodie-uv joggers-grey furboots-frost pom-candy - backpack-leather H 1',
  'merchant a2':'baseball-forest academy-brown academy-forest tophat-black - cape-green H 2',
  'race keeper g':'jersey-green shorts-khaki runners-blue capback-black goggles-orange -',
  'race keeper e':'varsity-red shorts-black runners-grey cap-red shades-black -',
  'race keeper t':'varsity-teal shorts-teal runners-blue cap-navy goggles-ice - M 1',
  'race keeper l':'varsity-champ joggers-gold runners-comet cap-uv shades-gold - E 3',
  'race keeper d':'varsity-violet joggers-uv runners-comet cap-black goggles-orange -',
  'race keeper s':'jersey-navy joggers-blue furboots-grey beanie-red goggles-ice - L 0',
  'race keeper a':'jersey-gold academy-brown runners-pink cap-green shades-white -'};
// where they live, so that no villager of that land wears the same top. Jory turns up in every land; merchants and race keepers carry their place in their name
const RL_HOME={g:'odette miller farmer rose basil flora otto boone',e:'marta tobi driver smith edda hale',t:'nerys pip oona cook ivo silas tilly rolf mara finn odil',
  l:'remy ilse wren corin maud fenn lioba anton jonna aldo brice',d:'tam nessa orrin pell vesper guest1 guest2 guest3 marlo greta ode silvan petra',
  s:'halla sanna kaspar bruni ylva oda tove emil rasmus sven runa eskil liv torv',a:'ansel thea beatrix lorenz philippa nils cleo hugo selma abel'};
const rlLivesIn=(who,land)=>who==='jory'||RL_HOME[land].split(' ').includes(who)||/^(merchant|race keeper) /.test(who)&&who.split(' ').pop()[0]===land;
// villagers by lot who came out too much like somebody else in the Realm wear this instead (top, and a hat if that was the same as well)
const RL_CHANGED={'villager s2 28':'flannel-red pom-red','villager s2 67':'hoodie-ember','villager g0 3':'academy-burgundy','villager d1 3':'hoodie-black beanie-blue',
  'villager t1 23':'tee-mint','villager a2 3':'denimjacket-blue bucket-khaki','villager l2 13':'tee-sky','villager a2 21':'flannel-candy'};
const RL_FOLK={};
function rlFolkEq(who){
  if(RL_FOLK[who])return RL_FOLK[who];
  const r=rlSeed('folk '+who),one=a=>a[r()*a.length|0],C=RL_CAST[who]||{g:one('fm')},f=C.g==='f';   // someone without a part in the story, like a merchant, needs only a name
  const wear=(slot,skirt)=>one(WEAR.filter(i=>i.slot===slot&&i.d.m&&!RL_FOLK_NOT.includes(i.d.m)&&!(skirt===false&&/aline|skirt|midi|plaid|pleated|ruffle/.test(i.d.m))&&!(!f&&/blouse|flats|maryjanes|^bow$|flowers|pearls/.test(i.d.m)))).id;
  const eq={a:{skin:r()*SKIN3.length|0,hair:one(f?GIRL_HAIR:BOY_HAIR),hairc:C.old?one([5,10]):one([0,1,2,3,4,9,11,13]),eyes:one('ABCDEFGHIKL'),eyec:r()*EYEC.length|0,brows:one(f?'AACDFHKL':'ABBCFGIL'),nose:one('ABCDEFGHIJKL'),mouth:one('AAACEFGHILN'),
    marks:r()<.7?'':one('ABCDE'),beard:!f&&r()<(C.old?.8:.35)?one('ABCD'):''},top:wear('top'),bottom:wear('bottom',f),shoes:wear('shoes')};
  if(r()<.4)eq.hat=wear('hat');if(r()<.25)eq.eyewear=wear('eyewear');if(r()<.4)eq.extra=wear('extra');
  const D=(RL_DRESS[who]||'').split(' ');
  if(D.length>5){['top','bottom','shoes','hat','eyewear','extra'].forEach((slot,i)=>{if(D[i]==='-')delete eq[slot];else eq[slot]=slot+'-'+D[i]});if(D[6]){eq.a.hair=D[6];eq.a.hairc=+D[7]}}
  const N=(RL_CHANGED[who]||'').split(' ');if(N[0])eq.top='top-'+N[0];if(N[1])eq.hat='hat-'+N[1];
  return RL_FOLK[who]=eq}
// what the 3D world needs to put someone there: their look, or for Dot her own model (models/dot.glb)
function rlFolk(who){return who==='dot'?{mon:{id:'dot',el:rlDotEl()}}:{look:lookOf(rlFolkEq(who))}}
// the four who stroll about a village, and a fifth who comes along to help against a roaming boss (realm-helpers.js), three who work out in the land (realm-workers.js) and those who travel between the towns: nobody in the same top, hair or trousers as a neighbour, and warm clothes in the snow
const RL_THIN=/^(tank|tee|jersey|polo|blouse|vest|shorts|aline|denimskirt|midi|plaid|pleated|ruffle|sandals|slides|flats|maryjanes)$/;
const RL_TRAVELERS={g:5,e:6,t:5,l:8,d:9,s:6,a:5};   // how many people of each land walk from town to town (realm-caravan.js): two take turns on every lane
function rlVillagers(town,many=8+RL_TRAVELERS[town[0]]){const out=[],kind=id=>(WEAR.find(i=>i.id===id)||{d:{}}).d.m,used=new Set();
  // not the top of someone who lives in this land, nor the top and hair of someone with a part in the story
  const cast=Object.keys(RL_DRESS),near=new Set(cast.filter(k=>rlLivesIn(k,town[0])).map(k=>rlFolkEq(k).top)),both=q=>q.top+q.a.hair,twins=new Set(cast.map(k=>both(rlFolkEq(k))));
  // where the closet runs out, only the kind of top has to be their own, and in the end only its colour
  for(let i=1;i<900&&out.length<many;i++){const who='villager '+town+' '+i,q=rlFolkEq(who),own=['t'+kind(q.top),'b'+kind(q.bottom),'h'+q.a.hair];
    if(near.has(q.top)||twins.has(both(q))||(i>600?used.has(q.top):own.some((k,n)=>used.has(k)&&!(i>300&&n)))||town[0]==='s'&&[q.top,q.bottom,q.shoes].some(id=>RL_THIN.test(kind(id))))continue;[...own,q.top].forEach(k=>used.add(k));out.push(rlFolk(who))}
  return out}
// Dot takes the colour of the ending the student picked
function rlDotEl(){const p=typeof P_==='function'&&P_(),E=p&&typeof RL_ENDINGS!=='undefined'&&RL_ENDINGS[((p.st||{}).flags||{}).end];return E?E.el:'dark'}
const rlCastSVG=who=>typeof RL_LAMPFOLK==='object'&&RL_LAMPFOLK[who]?rlLampFace(who):who==='dot'?rlMonSVG('dot',rlDotEl(),false,{reg:rlDotEl(),name:'Dot'}):avatarSVG(rlFolkEq(who),true);
