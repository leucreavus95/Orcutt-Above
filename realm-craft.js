/* ================================================================
   REALM CRAFTING — materials, recipes and the workbench
   Every region gives its own wood, ore and plant, and those make only
   that region's battle gear set. Enemies add parts. A region's boss
   leaves its own material, which raises a finished piece to epic and
   legendary. Trees, rocks and bushes hand materials over with
   rlGather(p, key, n); the workbench opens with rlBench(), only from the bench in a smithy.
   p.mat is what the student carries, p.store what the benches keep
   for them (every town's bench has the same store).
   ================================================================ */
/* ---------- materials ---------- */
// n: name, c: colour
const RL_MAT={
 greenwood:{t:'wood',reg:'g',n:'Greenwood',c:'#b98a4e'},copper:{t:'ore',reg:'g',n:'Copper',c:'#e08a52'},fiber:{t:'plant',reg:'g',n:'Wild fiber',c:'#8ccf5a'},
 charwood:{t:'wood',reg:'e',n:'Charwood',c:'#6b5a58'},iron:{t:'ore',reg:'e',n:'Iron',c:'#c3a79a'},obsidian:{t:'ore',reg:'e',n:'Obsidian',c:'#8a5a9e'},ashpetal:{t:'plant',reg:'e',n:'Ash petal',pl:'ash petals',c:'#ff7a52'},
 driftwood:{t:'wood',reg:'t',n:'Driftwood',c:'#c9b592'},silver:{t:'ore',reg:'t',n:'Silver',c:'#d3dde6'},seagrass:{t:'plant',reg:'t',n:'Sea grass',c:'#4fc9b0'},
 sunwood:{t:'wood',reg:'l',n:'Sunwood',c:'#e8bb55'},gold:{t:'ore',reg:'l',n:'Gold ore',c:'#ffd040'},lightthread:{t:'plant',reg:'l',n:'Light thread',pl:'light threads',c:'#fff0b0'},
 gloomwood:{t:'wood',reg:'d',n:'Gloomwood',c:'#7a6398'},cobalt:{t:'ore',reg:'d',n:'Cobalt',c:'#5a74ff'},sporesilk:{t:'plant',reg:'d',n:'Spore silk',c:'#c08cf0'},
 icewood:{t:'wood',reg:'s',n:'Icewood',c:'#a8cbe0'},platinum:{t:'ore',reg:'s',n:'Platinum',c:'#dff2f7'},snowwool:{t:'plant',reg:'s',n:'Snow wool',c:'#f4f8ff'},
 oldoak:{t:'wood',reg:'a',n:'Old oak',c:'#96643c'},star:{t:'ore',reg:'a',n:'Star metal',c:'#9fe8ff'},lostpage:{t:'plant',reg:'a',n:'Lost page',pl:'lost pages',c:'#f0e2bd'},
 hide:{t:'part',n:'Hide',pl:'hides',c:'#c08a5c',from:'wolves, owls, drakes and crabs'},stone:{t:'part',n:'Stone heart',pl:'stone hearts',c:'#a9b0ad',from:'golems, treants and paper golems'},goo:{t:'part',n:'Goo',c:'#6fd06a',from:'slimes and inklings'},dust:{t:'part',n:'Spirit dust',c:'#b9a6ff',from:'wisps, specters and imps'},
 shard:{t:'shard',n:'Crystal shard',pl:'crystal shards',c:'#7fd4ff'},   // from the big crystals in Lumen Spires and Frostfall
 pstone:{t:'made',n:'Protection stone',pl:'protection stones',c:'#7fd4ff'}   // made from shards at a workbench (RL_STONE)
};
const RL_BOSSMAT={g:'Elder heartwood',e:'Colossus ember',t:'Leviathan scale',l:'Gilded feather',d:'Wraith ink',s:'Everfrost fang',a:'Unwritten page'};
for(const r in RL_REG)RL_MAT['core_'+r]={t:'core',reg:r,n:RL_BOSSMAT[r],c:RL_SETS[rlRegSet(r)].c};
const RL_PART={wolf:'hide',owl:'hide',drake:'hide',leviathan:'hide',frostfang:'hide',crab:'hide',golem:'stone',treant:'stone',slime:'goo',inkling:'goo',wisp:'dust',specter:'dust',arbiter:'dust',wraith:'dust',imp:'dust',papergolem:'stone'};
// the part a region's hard pieces (weapon, helm, chest) and soft pieces take, from monsters that live there
const RL_REGPART={g:['stone','goo'],e:['hide','dust'],t:['hide','dust'],l:['hide','dust'],d:['dust','goo'],s:['hide','dust'],a:['stone','dust']};
const RL_BAG=100;
const rlRegMat=(reg,t)=>Object.keys(RL_MAT).find(k=>RL_MAT[k].reg===reg&&RL_MAT[k].t===t);
const rlRaw=k=>['wood','ore','plant'].includes(RL_MAT[k].t);   // these fill the bag; parts and boss materials don't
const rlBagUsed=p=>Object.keys(p.mat).reduce((a,k)=>a+(RL_MAT[k]&&rlRaw(k)?p.mat[k]:0),0);
// puts materials in the bag and says how many fit
function rlGather(p,k,n){if(!RL_MAT[k])return 0;const fit=rlRaw(k)?Math.max(0,Math.min(n,RL_BAG-rlBagUsed(p))):n;if(fit)p.mat[k]=(p.mat[k]||0)+fit;return fit}
// the bench takes the wood, ore and plants the student carries, so the bag is empty again
function rlStow(p){let n=0;for(const k in p.mat)if(RL_MAT[k]&&rlRaw(k)&&p.mat[k]){n+=p.mat[k];p.store[k]=(p.store[k]||0)+p.mat[k];delete p.mat[k]}return n}
// any land's wood, ore or plant, for furniture (which kind goes first: ANY in realm-plots.js)
const RL_ANY={wood:{n:'Any wood',c:'#b98a4e',pic:'greenwood',from:'Chop trees in any land'},ore:{n:'Any ore',c:'#e08a52',pic:'copper',from:'Mine rocks in any land'},plant:{n:'Any plant',c:'#8ccf5a',pic:'fiber',from:'Pick bushes in any land'}};
const rlMatHave=(p,k)=>RL_ANY[k]?Object.keys(RL_MAT).reduce((a,m)=>a+(RL_MAT[m].t===k?rlMatHave(p,m):0),0):(p.mat[k]||0)+(p.store[k]||0);
function rlMatSpend(p,k,n){const a=Math.min(n,p.store[k]||0);if(a)p.store[k]-=a;if(n-a)p.mat[k]-=n-a}
// three in four defeated enemies leave their part
function rlParts(p,ids){const got={};for(const id of ids||[]){const k=RL_PART[id];if(k&&Math.random()<.75)got[k]=(got[k]||0)+1}
  return Object.keys(got).map(k=>({k:'mat',m:k,v:rlGather(p,k,got[k])}))}

/* ---------- recipes ---------- */
// wood, ore and plant for each piece; a full set takes 90 of each
const RL_RECIPE={6:[27,18,0],7:[0,30,15],8:[15,30,0],9:[0,12,33],10:[18,0,27],11:[30,0,15]};
// jewelry is mostly metal around a gem, a belt is mostly cloth with a buckle. They work out at about the same as a battle piece
const RL_JRECIPE={3:[0,30,15],1:[0,12,33],0:[0,36,0],2:[0,36,0]};
const RL_CRAFT_GOLD={g:400,e:1200,t:1200,l:2500,d:2500,s:3500,a:5000};
function rlRecipe(reg,slot){const[w,o,l]=RL_RECIPE[slot]||RL_JRECIPE[slot],out=[],add=(k,n)=>{if(n)out.push({k,n})};
  add(rlRegMat(reg,'wood'),w);add(reg==='e'&&(slot===6||slot===9)?'obsidian':rlRegMat(reg,'ore'),o);add(rlRegMat(reg,'plant'),l);
  add(slot===1?'hide':slot<6?reg==='g'?'stone':'dust':RL_REGPART[reg][slot===6||slot===7||slot===8?0:1],3);return out}
const rlCanPay=(p,list)=>list.every(x=>rlMatHave(p,x.k)>=x.n);
const rlCanCraft=(p,reg,slot)=>!p.bench&&rlRegOpen(p,reg)&&p.gold>=RL_CRAFT_GOLD[reg]&&rlCanPay(p,rlRecipe(reg,slot));
// takes the materials and leaves the piece on the bench until the question is answered, so closing the page can't lose it
function rlCraftStart(p,reg,slot,main,set){if(!rlCanCraft(p,reg,slot)||!rlMains(slot).includes(main)||(slot<6?RL_JEWEL[set]!==reg:set))return false;
  rlRecipe(reg,slot).forEach(x=>rlMatSpend(p,x.k,x.n));p.gold-=RL_CRAFT_GOLD[reg];p.bench={reg,s:slot,m:main,...set&&{set}};return true}
const rlPinned=(p,x)=>!!p.pin&&p.pin.reg===x.reg&&p.pin.s===x.s&&(p.pin.set||'')===(x.set||'');
// a right answer makes the piece rare, a wrong one common. Three clean hits at the bench (p.bench.hits) start it at +1
// protection stones are the student's as soon as the crafting starts, so closing the page during the scene can't lose one
const rlStoneMax=p=>Math.min(Math.floor(p.gold/RL_STONE.gold),...RL_STONE.need.map(x=>Math.floor(rlMatHave(p,x.k)/x.n)));   // how many the student can make now
function rlStone(p,n){if(!(n>=1)||n>rlStoneMax(p))return false;RL_STONE.need.forEach(x=>rlMatSpend(p,x.k,x.n*n));p.gold-=RL_STONE.gold*n;rlGather(p,'pstone',n);return true}
// ten Skill Tomes of one color and gold make one of the next color (Albert, Dec 23, 2026). The gold it costs, by the color that is made.
// Dearer than what the merchant pays for the new tome, so crafting to sell never pays
const RL_BINDN=10,RL_BINDGOLD=[0,0,2000,6000,20000,60000],RL_BINDC=['','#e4e4ec','#4bc465','#3d93f5','#a766ee','#ff9022'];
const rlBindMax=(p,r)=>RL_BINDGOLD[r]?Math.min(Math.floor(p.gold/RL_BINDGOLD[r]),Math.floor(rlSktHave(p,r-1)/RL_BINDN)):0;
function rlBind(p,r,n){if(!Number.isInteger(n)||n<1||n>rlBindMax(p,r))return false;p.gold-=RL_BINDGOLD[r]*n;rlSktGive(p,r-1,-RL_BINDN*n);rlSktGive(p,r,n);return true}
function rlCraftDone(p,ok){const b=p.bench;if(!b)return null;p.bench=null;p.made=(p.made||0)+1;
  const g=rlGearNew(p,{set:rlMakeSet(b),slot:rlSlotFor(b.s,b.m),main:b.m,r:ok?'rare':'common'});if(b.hits>=3)g.lv=1;
  if(rlPinned(p,b))p.pin=null;rlQ(p,'craft',{});return g}
// raising a piece one step: common to rare with more of the region's metal, then epic and legendary with its boss's material
function rlRaiseCost(g){const r=RL_SETS[g.set].reg,i=RL_GRAR.indexOf(g.r);return!r||i>2?null:i===0?[{k:rlRegMat(r,'ore'),n:9}]:[{k:'core_'+r,n:1}]}
const rlCanRaise=(p,g)=>{const c=rlRaiseCost(g);return!!c&&rlCanPay(p,c)};
// it keeps its level and bonus stats, and gets one more; a piece that already has four gets a better one
function rlRaise(p,g){if(!rlCanRaise(p,g))return false;rlRaiseCost(g).forEach(x=>rlMatSpend(p,x.k,x.n));g.r=RL_GRAR[RL_GRAR.indexOf(g.r)+1];const bg=RL_SLOTS[g.s].bg;
  if(g.sub.length<4){const k=rlRand(RL_SUBKEYS.filter(k=>k!==g.m&&!g.sub.some(q=>q[0]===k)));g.sub.push([k,rlRollSub(k,bg)])}else{const q=rlRand(g.sub);q[1]+=rlRollSub(q[0],bg)}
  rlQ(p,'raise',{});return true}

/* ---------- old gear ---------- */
// crafted: a third of what the piece takes to make, never its boss material. Starter gear: a few of its region's own materials.
// Trinkets from labyrinths: spirit dust
function rlSalvageGives(g){const S=RL_SETS[g.set],q=RL_GRAR.indexOf(g.r);if(S.reg)return rlRecipe(S.reg,g.s).map(x=>({k:x.k,n:Math.floor(x.n/3)})).filter(x=>x.n);
  if(!S.find)return[{k:'dust',n:q+1}];const M=t=>rlRegMat(S.find,t),n=q?3:2,one=(t,k=1)=>({k:M(t),n:n*k});
  return{6:[one('wood'),one('ore')],7:[one('ore'),one('plant')],8:[one('ore'),one('wood')],9:[one('plant',2)],10:[one('plant'),one('wood')],11:[one('plant'),one('wood')],1:[one('plant',2)]}[g.s]||[one('ore',2)]}
function rlSalvage(p,g){if(rlOwner(p,g.i))return null;const out=rlSalvageGives(g);out.forEach(x=>{const b=rlRaw(x.k)?p.store:p.mat;b[x.k]=(b[x.k]||0)+x.n});p.gear=p.gear.filter(y=>y!==g);return out}
const rlRerollCost=g=>{const r=RL_SETS[g.set].reg;return['wood','ore','plant'].map(t=>({k:rlRegMat(r,t),n:3}))};
const rlCanReroll=(p,g)=>!!RL_SETS[g.set].reg&&rlCanPay(p,rlRerollCost(g));
// a different bonus stat, rolled as many times as the old one had been, so an upgraded bonus keeps its upgrades
function rlReroll(p,g,i){const q=g.sub[i];if(!q||!rlCanReroll(p,g))return false;rlRerollCost(g).forEach(x=>rlMatSpend(p,x.k,x.n));
  const r=RL_GSTAT[q[0]].sub,n=Math.max(1,Math.min(5,Math.round(q[1]/Math.max(1,(r[0]+r[1])/2*RL_BGK))));
  const k=rlRand(RL_SUBKEYS.filter(k=>k!==g.m&&!g.sub.some(x=>x[0]===k)));let v=0;for(let j=0;j<n;j++)v+=rlRollSub(k,true);g.sub[i]=[k,v];return true}

/* ---------- pictures ---------- */
const RL_MATART={
 wood:'<path class="g2" d="M8 30 31 12l9 8-23 19z"/><path class="g3" d="M17 39l23-19v6L17 45z"/><path class="g1" d="M12 31.500 32 15.500l2 1.800L14 33.3zM17 35.500l19-15.400 1.500 1.400-19 15.400z"/><ellipse class="g4" cx="12.500" cy="35" rx="5.200" ry="6.800" transform="rotate(-35 12.500 35)"/><ellipse class="g1" cx="12.500" cy="35" rx="2.600" ry="3.600" transform="rotate(-35 12.500 35)"/>',
 ore:'<path class="g4" d="M7 34 11 19l12-9 13 5 6 13-4 11H12z"/><path class="g5" d="M11 19l12-9 2 11-9 5zM36 15l6 13-9-1-8-6-2-11z"/><path class="g2" d="M16 26l5-5 5 4-2 6-6 1zM29 30l5-3 4 4-3 5-5-1zM26 14l5 1-1 5-4-1z"/><path class="g1" d="M16 26l5-5 1 4zM29 30l5-3-1 4zM26 14l5 1-3 2z"/>',
 plant:'<path class="g3" d="M23 43c0-14 2-22 8-31l2 1c-5 9-7 17-7 30z"/><path class="g2" d="M25 27C14 28 8 22 7 12c11 0 18 5 18 15zM27 32c1-9 7-13 15-12 0 9-6 14-15 12z"/><path class="g1" d="M7 12c8 3 13 8 18 15C20 18 15 14 7 12zM42 20c-7 2-11 6-15 12 6-4 10-8 15-12z"/>',
 part_hide:'<path class="g2" d="M12 8l7 4h10l7-4 5 6-5 6v10l5 6-6 5-6-4H19l-6 4-6-5 5-6V20l-5-6z"/><path class="g1" d="M19 12h10l3-1.700-3 6H19l-3-6zM17 20h14v2H17z"/><path class="g3" d="M19 37h10l-2-4h-6z"/>',
 part_stone:'<path class="g2" d="M24 42 8 25c-4-6 0-15 7-15 4 0 7 2 9 6 2-4 5-6 9-6 7 0 11 9 7 15z"/><path class="g1" d="M15 10c4 0 7 2 9 6l-6 6-9-6c1-4 3-6 6-6z"/><path class="g3" d="M24 42l3-12-5-6 6-8 2 9 7 2z"/>',
 part_goo:'<path class="g2" d="M7 34c0-6 5-8 7-14s5-11 10-11 8 5 10 11 7 8 7 14-7 7-17 7-17-1-17-7z"/><path class="g1" d="M17 21c1-5 3-8 6-8 1 2-3 5-3 10s-4 3-3-2z"/><circle class="g3" cx="31" cy="32" r="2.500"/><circle class="g3" cx="20" cy="35" r="1.800"/>',
 part_dust:'<path class="g3" d="M15 18h18l5 16c1 5-2 8-6 8H16c-4 0-7-3-6-8z"/><path class="g2" d="M12 30c6-4 12 4 24 0l2 6c0 4-3 6-6 6H16c-4 0-6-3-6-6z"/><path class="g1" d="M16 14h16v4H16zM24 3l1.500 3.500L29 8l-3.500 1.500L24 13l-1.500-3.500L19 8l3.500-1.500zM19 33h2v2h-2zM28 36h2v2h-2z"/>',
 // one picture for each boss's material
 core_g:'<path class="g3" d="M24 43C10 33 5 26 5 18 5 10 11 6 16 6c4 0 7 2 8 6 1-4 4-6 8-6 5 0 11 4 11 12 0 8-5 15-19 25z"/><path class="g2" d="M24 37C13 29 9 24 9 18c0-5 4-8 7-8 5 0 7 4 8 9 1-5 3-9 8-9 3 0 7 3 7 8 0 6-4 11-15 19z"/><path class="g1" d="M24 31c-6-5-9-9-9-12 0-2 1-3 2-3 3 0 6 5 7 9 1-4 4-9 7-9 1 0 2 1 2 3 0 3-3 7-9 12zM22 38l2-9 2 9z"/>',
 core_e:'<path class="g3" d="M25 3c2 9 14 14 14 27 0 9-7 15-15 15S9 39 9 30c0-7 4-10 6-15 2 3 3 5 5 6 1-7 2-12 5-18z"/><path class="g2" d="M25 12c2 7 9 11 9 19 0 7-5 10-10 10s-10-3-10-10c0-4 2-6 3-9 2 3 3 4 5 5 1-6 1-10 3-15z"/><path class="g1" d="M25 24c1 4 5 6 5 10s-3 6-6 6-6-2-6-6c0-3 1-4 2-5 1 1 2 2 3 2 1-3 1-5 2-7z"/>',
 core_t:'<path class="g3" d="M24 4c10 4 17 10 17 18 0 10-9 17-17 23C16 39 7 32 7 22 7 14 14 8 24 4z"/><path class="g2" d="M24 9c8 3 13 8 13 14 0 7-7 13-13 17-6-4-13-10-13-17 0-6 5-11 13-14z"/><path class="g1" d="M24 9c3 6 3 24 0 31-3-7-3-25 0-31zM15 18c3 5 5 11 6 17-4-5-7-11-6-17zM33 18c1 6-2 12-6 17 1-6 3-12 6-17z"/>',
 core_l:'<path class="g3" d="M8 45l5-12L38 5l-22 30-6 11z"/><path class="g2" d="M14 34C10 20 20 6 42 3c0 20-10 32-26 32z"/><path class="g1" d="M42 3L15 35l-1-2C18 20 27 9 42 3zM20 33l14-6-5 5zM28 28l11-8-3 6z"/>',
 core_d:'<path class="g3" d="M24 3c6 11 14 18 14 28 0 8-6 14-14 14s-14-6-14-14C10 21 18 14 24 3z"/><path class="g2" d="M24 11c4 8 10 13 10 20 0 6-4 10-10 10s-10-4-10-10c0-7 6-12 10-20z"/><path class="g1" d="M18 28c-1 4 0 8 4 10-5 0-7-6-4-10zM30 26a2.500 2.500 0 1 1-.1 0zM23 25a2.500 2.500 0 1 1-.1 0z"/>',
 core_s:'<path class="g3" d="M10 7c9-4 20-3 27 2 2 14-4 28-16 36 3-10 0-18-5-25-3-4-5-8-6-13z"/><path class="g2" d="M14 9c7-2 14-2 19 2 1 10-2 19-8 26 1-7-1-13-5-19-3-3-5-6-6-9z"/><path class="g1" d="M14 9c4-1 8-1 11 0 3 9 3 18 0 27 1-7-1-13-5-18-3-3-5-6-6-9zM8 8l3-3h26l3 4-4 2H12z"/>',
 core_a:'<path class="g3" d="M9 5h23l8 8v30H9z"/><path class="g1" d="M12 8h18v7h7v25H12z"/><path class="g2" d="M30 8l7 7h-7zM16 34c4-6 9-11 17-15-3 7-8 12-14 14l-2 4zM15 14h9v2h-9zM15 19h7v2h-7z"/>'};
function rlMatIcon(k){if(RL_ANY[k])return rlItemPic(RL_ANY[k].pic).replace('<img',`<img data-it="any|${k}"`);const M=RL_MAT[k];if(RL_ITEMPIC.has(k))return rlItemPic(k);return`<svg viewBox="0 0 48 48" class="rl-mi" style="--sc:${M.c}" aria-hidden="true">${RL_MATART[M.art?M.art:M.t==='part'?'part_'+k:M.t==='core'?k:M.t]}</svg>`}
const rlMatFrom=k=>{if(RL_ANY[k])return RL_ANY[k].from;const M=RL_MAT[k];if(M.t==='part')return'From '+M.from;if(M.t==='shard')return'Mine crystals in Lumen Spires and Frostfall';if(M.t==='made')return'Make it at the workbench in a smithy';if(M.t==='core')return'Beat '+RL_NODES.find(n=>n.reg===M.reg&&n.t==='boss').boss[2];
  return(M.t==='wood'?'Chop trees':M.t==='ore'?(k==='obsidian'?'Mine volcanic rocks':`Mine ${M.n.toLowerCase().replace(' ore','')} rocks`):'Pick bushes and plants')+' in '+RL_REG[M.reg].n};

/* ---------- the piece in 3D on the crafting screen ---------- */
// <rl-piece o="...">: shows its flat picture until the 3D one is ready, and keeps it where there is no 3D
customElements.define('rl-piece',class extends HTMLElement{connectedCallback(){import('./realm-bench3d.js?v=202612262221').then(m=>this.isConnected&&m.showPiece(this,JSON.parse(this.getAttribute('o')))).catch(()=>{})}});

/* ---------- the workbench ---------- */
const rlSt1=(k,v)=>`${RL_STAT[k].n} +${v}${RL_STAT[k].p?'%':''}`;
const rlWearN=(p,id,set)=>p.heroes[id].g.reduce((a,i)=>a+(i&&(p.gear.find(x=>x.i===i)||{}).set===set?1:0),0);
// the part of the 3D world that plays the crafting scene (realm-forge.js), or null
function rlForge(){try{return rl3dOn()&&RL3.wrap.style.display!=='none'?RL3.f.contentWindow.__rl3.gather.forge:null}catch(e){return null}}
// opens on the region the student is in. A piece that was left on the bench comes first
function rlBench(){const p=P_(),R=rlUI(),n=rlStow(p),reg=rlRegOpen(p,p.pos[0])?p.pos[0]:'g';if(n)rlSave(ui.sId);
  if(p.bench){const F=rlForge();if(F&&!F.on)F.start(rlForgeOpt({kind:'craft',reg:p.bench.reg,s:p.bench.s,set:p.bench.set,resume:true}));rlAsk();return}
  const M={t:'craft',tab:'craft',reg,s:6,m:RL_SLOTS[6].main[0],g:null,note:n?`${n} material${n===1?'':'s'} stored here. Your bag is empty again.`:''};
  const door=RL_DOOR[reg];if(!p.pin&&door&&rlHasKey(p,door)&&rlDoorShut(p,door)){M.s=rlDoorPiece(p,reg);M.m=rlMains(M.s)[0]}   // the piece the marker leads to
  if(p.pin&&rlRegOpen(p,p.pin.reg))Object.assign(M,{reg:p.pin.reg,s:p.pin.s,set:p.pin.set,tab:p.pin.set?'jewel':'craft',m:rlMains(p.pin.s)[0]});R.modal=M;render()}
// what the scene needs to know: the piece, its set's colour and the colours of what goes into it
function rlForgeOpt(o){const M=t=>RL_MAT[rlRegMat(o.reg,t)].c;return{...o,wood:M('wood'),metal:o.reg==='e'&&o.s===6?RL_MAT.obsidian.c:M('ore'),sew:o.s>=9||o.s===1,c:RL_SETS[rlMakeSet(o)].c,fast:(P_().made||0)>0,mats:o.kind==='raise'?o.cost.map(x=>RL_MAT[x.k].c):rlRecipe(o.reg,o.s).map(x=>RL_MAT[x.k].c)}}
// the question of what lies on the bench or in the pot (job), unless the teacher has questions turned off. It stays with the job, so loading the page again doesn't bring an easier one
function rlBenchQ(job){if(!rlCfg().mathSkills)return null;if(job.q)return job.q;const s=S(ui.sId);job.q=genQuestion((C(s.classId)||{level:2}).level);rlSave(ui.sId);return job.q}
function rlAsk(){const q=rlBenchQ(P_().bench);if(q){rlUI().modal={t:'ask',q,pick:null};render()}else(function go(){rlMade(null,rlLift).then(ok=>{const wait=()=>{const p=P_();if(!p||!p.bench||ui.sTab!=='realm'||rlUI().b)return;if(rlMkCut())return void setTimeout(wait,1000);go()};if(!ok)setTimeout(wait,1000)})})()}
// the answer is in (null: there was no question): the piece is finished, stored and only then shown, and the student lifts it off the bench
function rlMade(ok,then){return rlStep(p=>{const h=p.bench&&p.bench.hits;if(ok!=null&&p.bench){p.math.tot++;if(ok){p.math.ok++;rlQ(p,'math',{})}}const g=rlCraftDone(p,ok!==false);return g&&{g:g.i,ok,hits:h>=3}},x=>{rlUI().fresh=x;then()})}
function rlLift(){const R=rlUI(),p=P_(),g=R.fresh&&p.gear.find(x=>x.i===R.fresh.g),F=rlForge();if(!g)return;R.modal=null;
  if(F&&F.on)F.finish(RL_GRAR.indexOf(g.r));else R.modal={t:'who',g:g.i,fresh:true};render()}
// back to the workbench with the new stones or Skill Tomes. R.stoned: the tab to open and what was made
function rlStoned(){const R=rlUI(),x=R.stoned;R.stoned=null;R.modal=null;rlBench();if(R.modal&&R.modal.t==='craft'){R.modal.tab=x.tab;R.modal.note=`You made ${x.n}!`;render()}}
const rlTomes=(r,n)=>`${n===1?r===5?'an':'a':n} ${RL_SKTN[r].toLowerCase()} Skill Tome${n===1?'':'s'}`;
function rlNeedRow(p,x){const h=rlMatHave(p,x.k),ok=h>=x.n;return rlLine(rlMatIcon(x.k),esc(RL_MAT[x.k].n),`${h}/${x.n}`,{ok,pct:h/x.n,w:x.n,v:x.k,act:rlCanSeek(p,x.k)?'rlSeek':''})}
function rlBenchHTML(s,p){
  const M=rlUI().modal,set=rlMakeSet(M),S1=RL_SETS[set],up=p.gear.filter(g=>rlRaiseCost(g)),can1=up.filter(g=>rlCanRaise(p,g)).length,can2=[2,3,4,5].filter(r=>rlBindMax(p,r)).length;
  const head=`<div class="rl-bhead"><h3>Workbench</h3><div class="rl-btabs" role="group" aria-label="What to do"><button class="pill" data-a="rlBenchTab" data-v="craft" aria-pressed="${M.tab==='craft'}">Craft gear</button><button class="pill" data-a="rlBenchTab" data-v="jewel" aria-pressed="${M.tab==='jewel'}">Jewelry</button><button class="pill" data-a="rlBenchTab" data-v="raise" aria-pressed="${M.tab==='raise'}">Raise${can1?` <b class="num">${can1}</b>`:''}</button><button class="pill" data-a="rlBenchTab" data-v="roll" aria-pressed="${M.tab==='roll'}">Re-roll</button><button class="pill" data-a="rlBenchTab" data-v="stone" aria-pressed="${M.tab==='stone'}">Protection</button><button class="pill" data-a="rlBenchTab" data-v="tome" aria-pressed="${M.tab==='tome'}">Skill Tomes${can2?` <b class="num">${can2}</b>`:''}</button><button class="pill" data-a="rlBenchTab" data-v="old" aria-pressed="${M.tab==='old'}">Spare gear</button></div><button class="btn sm" data-a="rlModalX">Close</button></div>${M.note?`<p class="good">${esc(M.note)}</p>`:''}`+(rlAdOn()?rlAdBench(p):'');
  if(M.tab==='raise')return head+rlRaiseHTML(p,up);if(M.tab==='roll')return head+rlRollHTML(p);if(M.tab==='old')return head+rlOldHTML(p);if(M.tab==='stone')return head+rlStoneHTML(p);if(M.tab==='tome')return head+rlBindHTML(p);
  return head+rlSimHTML(p,M,set,S1)}
/* the crafting screen: the piece in 3D in the middle, its materials around it, and what it would do for a champion.
   M.at: the material the student tapped. M.who: the champion it is tried on */
// how a champion's stats change with this piece at rare quality, before its bonus stats, which are only known once it is made
function rlTryOn(p,id,reg,slot,main,set){const g={i:-1,set:set||rlRegSet(reg),s:rlSlotFor(slot,main),m:main,r:'rare',lv:0,sub:[]},h=p.heroes[id],keep=h.g,at=rlPlaceFor(p,id,g),was=p.gear.find(x=>x.i===keep[at]),a=rlHeroStats(p,id);
  p.gear.push(g);h.g=[...keep];h.g[at]=-1;const b=rlHeroStats(p,id);h.g=keep;p.gear.pop();return{was,a,b,n:b.cnt[g.set]||0,power:rlPower(b)-rlPower(a)}}
const rlSimTeam=p=>p.team.filter(id=>p.heroes[id]&&RL_H[id]);
function rlSimHTML(p,M,set,S1){
  const gold=RL_CRAFT_GOLD[M.reg],can=rlCanCraft(p,M.reg,M.s),open=rlRegOpen(p,M.reg),pin=rlPinned(p,M),own=q=>p.gear.filter(g=>g.set===set&&rlType(g.s)===q).length,O=rlForgeOpt({kind:'craft',reg:M.reg,s:M.s,set:M.set}),mains=rlMains(M.s);
  const need=[...rlRecipe(M.reg,M.s).map(x=>({k:x.k,nm:RL_MAT[x.k].n,c:RL_MAT[x.k].c,ic:rlMatIcon(x.k),h:rlMatHave(p,x.k),n:x.n,from:rlMatFrom(x.k)})),{k:'coins',nm:'Gold',c:'#ffd040',ic:`<span class="rl-mi rl-mgold">${RL_ICON.gold}</span>`,h:p.gold,n:gold,from:'Fight monsters'}],miss=need.filter(x=>x.h<x.n),at=need.find(x=>x.k===M.at)||miss[0];
  const socket=(x,i)=>`<button class="rl-sock s${i}${x.h>=x.n?' ok':''}${at===x?' sel':''}" data-a="rlBenchMat" data-v="${x.k}" style="--sc:${x.c};--f:${Math.min(1,x.h/x.n)}" aria-label="${esc(x.nm)}: ${x.h} of ${x.n}"><i>${x.ic}</i><b class="num">${rlNum(x.h)} / ${rlNum(x.n)}</b><span>${esc(x.nm)}</span></button>`;
  const team=rlSimTeam(p),T=Object.fromEntries(team.map(id=>[id,rlTryOn(p,id,M.reg,M.s,M.m,M.set)])),who=team.includes(M.who)?M.who:[...team].sort((a,b)=>T[b].power-T[a].power)[0],W=T[who],num=(k,v)=>rlNum(Math.round(v*10)/10)+(RL_STAT[k].p?'%':'');
  const rows=W?['hp','atk','def','spd','cr','cd','acc','res'].filter(k=>Math.abs(W.b[k]-W.a[k])>.04):[],up=v=>v>0?'up':v<0?'down':'',
    plus=(v,k)=>`<b class="num ${up(v)}">${v>0?'+':v<0?'−':''}${k?num(k,Math.abs(v)):rlNum(Math.abs(v))}</b>`;   // how much better or worse, in green or red
  return`<div class="rl-bregs">${(M.set?Object.keys(RL_JEWEL):RL_BSETS).map(k=>{const r=RL_JEWEL[k]||RL_SETS[k].reg,on=rlRegOpen(p,r);return`<button class="pill" data-a="rlBenchReg" data-v="${r}" data-w="${M.set?k:''}" aria-pressed="${set===k}" style="--sc:${RL_SETS[k].c}" title="${esc(RL_REG[r].n)}${on?'':' is still sealed'}">${RL_SETS[k].n}${on?'':' 🔒'}</button>`}).join('')}</div>
  <div class="rl-sim" style="--sc:${S1.c}"><div class="rl-bpieces" role="group" aria-label="Which piece">${(M.set?RL_JKINDS:RL_BATTLE).map(q=>`<button class="rl-bpiece${M.s===q?' sel':''}" data-a="rlBenchSlot" data-v="${q}" aria-pressed="${M.s===q}"><span class="rl-gtile rl-btile">${rlGearIcon(q,set)}${rlCanCraft(p,M.reg,q)?'<i class="rl-gdot"></i>':''}${own(q)?`<i class="rl-bown num">${own(q)}</i>`:''}</span><b>${M.set?RL_SLOTS[q].n:RL_PIECES[set][q]}</b></button>`).join('')}</div>
   <div class="rl-stage${can?' ready':''}"><div class="rl-plate"><svg class="rl-wires" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${need.map((x,i)=>`<path class="${x.h>=x.n?'ok':''}" style="--sc:${x.c}" d="M${i%2?86:14} ${i<2?25:75}Q${i%2?66:34} ${i<2?25:75} 50 50"/>`).join('')}</svg><rl-piece o="${esc(JSON.stringify({s:M.s,reg:M.reg,set:M.set,sew:O.sew,c:O.c,wood:O.wood,metal:O.metal}))}">${rlGearIcon(M.s,set)}</rl-piece>${need.map(socket).join('')}</div>
    <h3>${esc(rlPieceName(set,M.s))}</h3>
    <p class="rl-from">${!open?`Sealed. First beat ${RL_REG[M.reg].req.map(x=>esc(RL_N[x].boss[2])).join(' and ')}.`:at?at.h>=at.n?`${esc(at.nm)} ✓`:rlCanSeek(p,at.k)?`<button class="btn sm rl-find" data-a="rlSeek" data-v="${at.k}" data-w="${at.n}">${RL_ARROW}${esc(at.from)}</button>`:esc(at.from):'Ready to craft'}</p>
    ${mains.length>1?`<div class="row rl-main"><span class="muted">Main stat</span>${mains.map(k=>`<button class="pill" data-a="rlBenchMain" data-v="${k}" aria-pressed="${M.m===k}">${rlSt1(k,rlGearVal({m:k,s:M.s,set:rlMakeSet(M),lv:0}))}</button>`).join('')}</div>`:''}
    <div class="rl-go"><button class="btn" data-a="rlPin" data-v="${M.reg}${M.s}${M.set||''}" aria-pressed="${!!pin}">${pin?'Stop tracking':'Track'}</button><button class="btn pri" data-a="rlBenchGo" ${can?'':'disabled'}>Craft</button></div></div>
   <div class="rl-try">${W?`<div class="rl-tw" role="group" aria-label="Try it on">${team.map(id=>`<button class="rl-tb" data-a="rlBenchWho" data-v="${id}" aria-pressed="${id===who}" title="${esc(crName(id,p.heroes[id].st))}"><span class="rl-pframe r${RL_H[id].r}">${rlHeroSVG(id,{motes:false})}</span><b class="num ${up(T[id].power)}">${T[id].power>0?'+':''}${rlNum(T[id].power)}</b></button>`).join('')}</div>
     <div class="rl-tr big"><span>Power</span><span class="num">${rlNum(rlPower(W.b))}</span>${plus(W.power)}</div>
     ${rows.map(k=>`<div class="rl-tr"><span>${RL_STAT[k].n}</span><span class="num">${num(k,W.b[k])}</span>${plus(W.b[k]-W.a[k],k)}</div>`).join('')}`:''}${rlSetBonus(set,W?W.n:0)}</div></div>`}
// the stone that protects an upgrade
function rlStoneHTML(p){const n=rlMatHave(p,'pstone'),max=rlStoneMax(p),go=k=>`<button class="btn${k===1?' pri':''}" data-a="rlStoneGo" data-v="${k}" ${max?'':'disabled'}>Craft ${k}</button>`;
  return`<div class="panel stack rl-bdet rl-stone"><div class="rl-stoneh"><span>${rlMatIcon('pstone')}<b class="num">${n}</b></span><div><h3>Protection stone</h3><p class="muted">A failed upgrade never drops a level.</p></div></div>
   <div class="rl-lns">${RL_STONE.need.map(x=>rlNeedRow(p,x).replace(esc(RL_MAT[x.k].n),m=>`${m} ×${x.n}`)).join('')}${rlLine(`<span class="rl-mi rl-mgold">${RL_ICON.gold}</span>`,`${RL_STONE.gold} gold`,`${rlNum(p.gold)}/${rlNum(RL_STONE.gold)}`,{ok:p.gold>=RL_STONE.gold,pct:p.gold/RL_STONE.gold})}</div>
   ${rlMatHave(p,'shard')<10&&!rlCanSeek(p,'shard')?`<p class="muted">Crystal shards: ${rlMatFrom('shard')[0].toLowerCase()+rlMatFrom('shard').slice(1)}.</p>`:''}
   <div class="rl-stonego">${go(1)}${max>1?go(max):''}</div></div>`}
// ten Skill Tomes into one of the next color
// The slider runs from 0 to the most that can be made now, so its place shows the share: 1 of 2 is the middle. M.bind: the number chosen, by color
const rlBindN=(p,r)=>{const max=rlBindMax(p,r),v=(rlUI().modal.bind||{})[r];return Math.min(max,v==null?1:v)};
const rlBindBtn=(p,r,n)=>`<b>Craft${n?' '+n:''}</b><span class="num${p.gold<RL_BINDGOLD[r]?' bad':''}">${RL_ICON.gold} ${rlNum(RL_BINDGOLD[r]*Math.max(1,n))}</span>`;
// while it is dragged only its own row changes; a full redraw would take the slider out of the student's hand
function rlBindSet(el){const p=P_(),M=rlUI().modal,r=+el.dataset.v,n=+el.value,row=el.closest('.rl-bdr'),b=row.querySelector('.btn');(M.bind=M.bind||{})[r]=n;
  el.style.setProperty('--f',n/(+el.max||1));el.setAttribute('aria-valuetext',`${n} of ${el.max}`);row.querySelector('.need').textContent=RL_BINDN*Math.max(1,n);row.querySelector('.plus').textContent='+'+Math.max(1,n);b.dataset.n=n;b.disabled=!n;b.classList.toggle('pri',n>0);b.innerHTML=rlBindBtn(p,r,n)}
function rlBindHTML(p){const pic=(r,t,ok)=>`<span class="rl-bdp">${rlItemPic('skt'+r)}<b class="num${ok?' ok':''}">${t}</b></span>`;
  return`<div class="panel stack rl-bdet rl-bind"><div class="rl-bdh"><b>Combine ${RL_BINDN} tomes into 1 higher tier tome</b><span class="rl-pill" title="Your gold">${RL_ICON.gold}<b class="num">${rlNum(p.gold)}</b></span></div>
   ${[2,3,4,5].map(r=>{const h=rlSktHave(p,r-1),max=rlBindMax(p,r),n=rlBindN(p,r);
    return`<div class="rl-bdr">${pic(r-1,`${rlNum(h)}/<span class="need">${RL_BINDN*Math.max(1,n)}</span>`,h>=RL_BINDN)}<i aria-hidden="true">→</i>${pic(r,`<span class="plus">+${Math.max(1,n)}</span>`,1)}<div class="rl-bdn"><b>${RL_SKTN[r]} Skill Tome</b><span class="muted">For ${RL_SKTFOR[r]} champions</span><span class="muted">You have ${rlNum(rlSktHave(p,r))}</span></div>
     <div class="rl-bdgo"><label class="rl-bds"><input type="range" min="0" max="${max||1}" step="1" value="${n}" data-v="${r}" style="--f:${max?n/max:0}" ${max?'':'disabled'} aria-label="How many ${RL_SKTN[r].toLowerCase()} Skill Tomes to craft" aria-valuetext="${n} of ${max}" oninput="rlBindSet(this)"><span class="num"><i>0</i><i>${max}</i></span></label><button class="btn${n?' pri':''}" data-a="rlBindGo" data-v="${r}" data-n="${n}" ${n?'':'disabled'}>${rlBindBtn(p,r,n)}</button></div></div>`}).join('')}</div>`}
// raising a piece to the next quality
function rlRaiseHTML(p,up){
  const M=rlUI().modal;if(!up.length)return`<p class="muted">Craft a weapon or armor first, then raise it here. Jewelry can’t be raised.</p>`;
  const list=[...up].sort((a,b)=>rlCanRaise(p,b)-rlCanRaise(p,a)||!!rlOwner(p,b.i)-!!rlOwner(p,a.i)||RL_GRAR.indexOf(b.r)-RL_GRAR.indexOf(a.r)||b.lv-a.lv),g=up.find(x=>x.i===M.g)||list[0],nx=RL_GRAR[RL_GRAR.indexOf(g.r)+1],own=rlOwner(p,g.i);M.g=g.i;
  return`<div class="rl-raise"><div class="rl-rlist">${list.map(x=>{const o=rlOwner(p,x.i);return`<button class="rl-bpiece${x.i===g.i?' sel':''}" data-a="rlRaiseSel" data-v="${x.i}" aria-pressed="${x.i===g.i}"><span class="rl-rtile">${rlGearTile(x)}${rlCanRaise(p,x)?'<i class="rl-gdot"></i>':''}</span><b>${RL_PIECES[x.set][x.s]}</b><span class="muted">${o?esc(crName(o,p.heroes[o].st)):'Spare'}</span></button>`}).join('')}</div>
   <div class="panel stack rl-bdet"><h3>${esc(rlGearName(g))} +${g.lv}</h3><div class="rl-rto"><span class="rar ${g.r}">${g.r}</span><i>→</i><span class="rar ${nx}">${nx}</span></div><div class="rl-lns">${rlRaiseCost(g).map(x=>rlNeedRow(p,x)).join('')}</div>
    <p class="muted">${g.sub.length<4?'+1 new bonus stat':'A better bonus stat'}</p>
    <button class="btn pri" data-a="rlRaiseGo" data-v="${g.i}" ${rlCanRaise(p,g)?'':'disabled'}>Raise to ${nx}</button></div></div>`}
// one bonus stat swapped for another
function rlRollHTML(p){const M=rlUI().modal,list=p.gear.filter(g=>RL_SETS[g.set].reg&&g.sub.length).sort((a,b)=>!!rlOwner(p,b.i)-!!rlOwner(p,a.i)||RL_GRAR.indexOf(b.r)-RL_GRAR.indexOf(a.r)||b.lv-a.lv);if(!list.length)return'<p class="muted">Craft a weapon or armor first. Then you can swap its bonus stats here.</p>';
  const g=list.find(x=>x.i===M.g)||list[0],can=rlCanReroll(p,g);M.g=g.i;
  return`<div class="rl-raise"><div class="rl-rlist">${list.map(x=>{const o=rlOwner(p,x.i);return`<button class="rl-bpiece${x===g?' sel':''}" data-a="rlRaiseSel" data-v="${x.i}" aria-pressed="${x===g}"><span class="rl-rtile">${rlGearTile(x)}</span><b>${RL_PIECES[x.set][x.s]}</b><span class="muted">${o?esc(crName(o,p.heroes[o].st)):'Spare'}</span></button>`}).join('')}</div>
   <div class="panel stack rl-bdet"><h3>${esc(rlGearName(g))} +${g.lv}</h3><p class="muted">Swap one bonus for a random new one.</p>${g.sub.map((q,i)=>`<p class="rl-sub">${rlSt1(q[0],q[1])}<button class="btn sm" data-a="rlReroll" data-v="${g.i}" data-i="${i}" ${can?'':'disabled'} aria-label="Re-roll ${rlSt1(q[0],q[1])}">Re-roll</button></p>`).join('')}
    <div class="rl-lns">${rlRerollCost(g).map(x=>rlNeedRow(p,x).replace(esc(RL_MAT[x.k].n),m=>`${m} ×${x.n}`)).join('')}</div></div></div>`}
// spare pieces turned into gold or materials: tap the ones to go, then choose. M.old: the marked ones. The trading stand shows the same page, for gold only
const rlSpare=p=>p.gear.filter(g=>!rlOwner(p,g.i)),rlOldSum=L=>{const n={};for(const g of L)for(const x of rlSalvageGives(g))n[x.k]=(n[x.k]||0)+x.n;return Object.keys(n).map(k=>({k,n:n[k]}))};
// extra starter pieces: spares that the student has the same or a better one of
const rlOldPick=p=>rlSpare(p).filter(g=>RL_SETS[g.set].find&&!g.lv&&p.gear.some(x=>x!==g&&x.set===g.set&&x.s===g.s&&(x.r===g.r?x.lv>0||x.i<g.i:RL_GRAR.indexOf(x.r)>RL_GRAR.indexOf(g.r))));
function rlOldHTML(p){const M=rlUI().modal,shop=M.t==='market',all=rlSpare(p).sort((a,b)=>!!RL_SETS[b.set].find-!!RL_SETS[a.set].find||RL_GRAR.indexOf(a.r)-RL_GRAR.indexOf(b.r)||a.lv-b.lv||a.set.localeCompare(b.set)),L=all.filter(g=>(M.old||[]).includes(g.i)),pk=rlOldPick(p).length;
  if(!all.length)return'<p class="muted">No spare gear. Worn gear never shows here.</p>';
  return`<div class="rl-raise"><div><div class="row rl-oldh"><span class="muted">${shop?'Pick pieces to sell':'Pick pieces to remove'}</span>${pk?`<button class="btn sm" data-a="rlOldAuto">Pick ${pk} extra${pk===1?'':'s'}</button>`:''}${L.length?'<button class="btn sm" data-a="rlOldNone">Clear</button>':''}</div>
   <div class="rl-rlist rl-oldl">${all.map(g=>{const on=L.includes(g);return`<button class="rl-bpiece${on?' sel':''}" data-a="rlOldSel" data-v="${g.i}" aria-pressed="${on}" title="${esc(rlGearName(g))}"><span class="rl-rtile">${rlGearTile(g)}</span><b>${esc(rlGearName(g))}</b></button>`}).join('')}</div></div>
   <div class="panel stack rl-bdet"><h3>${L.length?`${L.length} picked`:'None picked'}</h3>
    ${L.length&&shop?'':L.length?`<div class="rl-oldg">${rlOldSum(L).map(x=>`<span>${rlMatIcon(x.k)}<b class="num">${x.n}</b>${esc(RL_MAT[x.k].n)}</span>`).join('')}</div>`:`<p class="muted">${shop?'The merchant pays gold for spare gear.':'Break down for materials, or sell for gold.'}</p>`}
    ${shop?'':`<button class="btn pri" data-a="rlOldGo" data-v="mat" ${L.length?'':'disabled'}>Break down</button>`}<button class="btn${shop?' pri':''}" data-a="rlOldGo" data-v="gold" ${L.length?'':'disabled'}>Sell${L.length?` for ${RL_ICON.gold}${rlNum(L.reduce((a,g)=>a+rlSellVal(g),0))}`:''}</button></div></div>`}
function rlAskHTML(p){const M=rlUI().modal,b=p.bench,ok=M.pick!=null&&M.q.choices[M.pick]===M.q.answer,nm=b?rlPieceName(rlMakeSet(b),b.s):M.nm;M.nm=nm;
  return`<div class="rl-made"><p class="rl-kicker">Masterwork question</p><p class="${M.pick==null?'muted':ok?'good':'muted'}">${M.pick==null?`Right: <b class="rl-rc">rare</b> · Wrong: common`:ok?'Correct! It’s rare.':'Not quite. It’s common.'}</p><div class="q"><small>${esc(M.q.topic)}</small>${mathHTML(M.q.q)}</div><rl-pad fold k="${esc(M.q.q)}"></rl-pad><div class="choices">${M.q.choices.map((c,i)=>`<button class="choice${M.pick==null?'':c===M.q.answer?' right':i===M.pick?' wrong':''}" data-a="rlBenchAns" data-v="${i}" ${M.pick==null?'':'disabled'}><span>${mathHTML(esc(c))}</span></button>`).join('')}</div></div>`}

/* ---------- who wears it: every champion's gear side by side ---------- */
// top row: battle gear. Bottom row: necklace, belt, both earrings, both rings
// where a piece goes on a champion: its own place, or for earrings and rings the empty or weaker one
function rlPlaceFor(p,id,g){const fit=RL_SLOTS.map((s,i)=>i).filter(i=>RL_SLOTS[i].fit.includes(g.s)),h=p.heroes[id],w=i=>{const o=p.gear.find(x=>x.i===h.g[i]);return o?1+RL_GRAR.indexOf(o.r)*20+o.lv:0};return fit.find(i=>h.g[i]===g.i)??fit.sort((a,b)=>w(a)-w(b))[0]}
// a champion's power if they wore the piece, against now. at: the place it goes to, if the student chose one
function rlGain(p,id,g,at){const h=p.heroes[id],keep=h.g,a=rlPower(rlHeroStats(p,id));h.g=[...keep];h.g[at==null?rlPlaceFor(p,id,g):at]=g.i;const b=rlPower(rlHeroStats(p,id));h.g=keep;return Math.round(b-a)}
// the best spare gear for a champion. Pieces others wear stay with them; finishing a set's 4 or 6 counts as extra power,
// and a whole set of a later land counts more (up to RL_BEST6): upgrades on an old set show more power, but the new one wins more fights
const RL_BEST6=.2;
function rlBestFor(p,id){const h=p.heroes[id],keep=h.g,G=new Map(p.gear.map(g=>[g.i,g])),pool=p.gear.filter(g=>{const o=rlOwner(p,g.i);return!o||o===id});
  const score=()=>{const n={};for(const i of h.g){const g=G.get(i);if(g&&RL_SETS[g.set].reg)n[g.set]=(n[g.set]||0)+1}let k=1;for(const s in n)k+=n[s]>=6?.12+RL_BEST6*(RL_CRAFT_GOLD[RL_SETS[s].reg]||0)/5000:n[s]>=4?.05:0;return rlPower(rlHeroStats(p,id))*k};
  h.g=[...keep];let best=score();
  for(let turn=0;turn<4;turn++){let better=false;for(let i=0;i<RL_SLOTS.length;i++)for(const g of pool){if(!RL_SLOTS[i].fit.includes(g.s)||h.g.includes(g.i))continue;const was=h.g[i];h.g[i]=g.i;const v=score();if(v>best+.01){best=v;better=true}else h.g[i]=was}if(!better)break}
  // whole sets, which one swap at a time can miss
  for(const set of RL_BSETS){const was=h.g;h.g=[...was];for(const i of RL_BATTLE){const c=pool.filter(g=>g.set===set&&g.s===i);let b=score(),q=h.g[i];if(c.length){q=c.sort((x,y)=>RL_GRAR.indexOf(y.r)*4+y.lv-RL_GRAR.indexOf(x.r)*4-x.lv)[0].i}h.g[i]=q}const v=score();if(v>best+.01)best=v;else h.g=was}
  const out=h.g;h.g=keep;return out.some((x,i)=>x!==keep[i])?out:null}
// how far the student is with this land's set: the six pieces, the one just made lit up, and what the next bonus is
function rlSetPips(p,g,now){const S1=RL_SETS[g.set];if(!S1.reg||!RL_BATTLE.includes(g.s))return'';const have=RL_BATTLE.filter(i=>p.gear.some(x=>x.set===g.set&&x.s===i)),n=have.length,up=[[2,S1.d],[4,S1.d4],[6,S1.d6]].find(x=>x[0]>=n&&x[1]);
  return`<div class="rl-pips"><b>${esc(S1.n)} set ${n}/6</b><span class="rl-pipr">${RL_BATTLE.map(i=>`<i class="${have.includes(i)?'on':''}${i===g.s&&now?' new':''}" style="--sc:${S1.c}" title="${RL_SLOTS[i].n}"></i>`).join('')}</span><span class="muted">${n>=6?'Set complete!':up?`Wear ${up[0]}: ${up[1]}`:''}</span></div>`}
function rlWhoHTML(p){
  const M=rlUI().modal,g=p.gear.find(x=>x.i===M.g);if(!g)return'';const F=M.fresh&&rlUI().fresh,S1=RL_SETS[g.set],own=rlOwner(p,g.i);
  const ids=[...p.team.filter(id=>p.heroes[id]&&RL_H[id]),...Object.keys(p.heroes).filter(id=>RL_H[id]&&!p.team.includes(id)).sort((a,b)=>p.heroes[b].lv-p.heroes[a].lv)],gain=Object.fromEntries(ids.map(id=>[id,rlGain(p,id,g)])),top=own?null:p.team.reduce((a,id)=>gain[id]>(a?gain[a]:0)?id:a,null);
  const mini=(id,i)=>{const w=p.gear.find(x=>x.i===p.heroes[id].g[i]);return`<span class="rl-wt${i===rlPlaceFor(p,id,g)?' here':''}" title="${RL_SLOTS[i].at||RL_SLOTS[i].n}: ${w?`${w.r} ${rlGearName(w)} +${w.lv}`:'empty'}">${rlGearTile(w,i)}</span>`};
  const row=id=>{const h=p.heroes[id],at=rlPlaceFor(p,id,g),w=p.gear.find(x=>x.i===h.g[at]),has=own===id,n=rlWearN(p,id,g.set)-(w&&w.set===g.set?1:0)+1,v=gain[id];
    return`<div class="rl-wrow${has?' has':''}"><div class="rl-pframe r${RL_H[id].r}">${rlHeroSVG(id,{motes:false})}</div><div class="rl-wname"><b>${esc(crName(id,h.st))}</b><span class="muted">Lv ${h.lv}${p.team.includes(id)?' · Team':''}</span></div>
     <div class="rl-wgear"><div>${RL_BATTLE.map(i=>mini(id,i)).join('')}</div><div>${[3,1,0,5,4,2].map(i=>mini(id,i)).join('')}</div></div>
     <div class="rl-wact">${has?`<span class="good">✓ Wearing</span>`:`<span class="${v>0?'good':'muted'} num">${v>0?'▲ +'+rlNum(v):v<0?'▼ '+rlNum(-v):'Same'} power</span><button class="btn sm${id===top?' pri':''}" data-a="rlWho" data-v="${id}">${w?'Swap':'Equip'}</button>`}<span class="muted">${S1.reg||S1.find?`${S1.n} ${n}/${S1.find?4:6}`:''}</span></div></div>`};
  // the finished piece shines once, when the window opens; a later redraw must not play it again
  const now=F&&Date.now()-(F.at=F.at||Date.now())<1500;
  return`<div class="rl-whead${F?` rl-won r-${g.r}`:''}${now?' now':''}"><span class="rl-wtile">${rlGearTile(g)}</span><div><p class="${F&&F.ok===false?'muted':'good'}">${!F?'':F.up?`Raised! ${F.up==='new'?'New bonus':'Better bonus'}: ${rlSt1(F.k,F.v)}`:F.ok==null?'Finished!':F.ok?'Correct: rare!':'Common'}${F&&F.hits?' Clean hits: +1':''}</p><h3>${esc(rlGearName(g))} +${g.lv}</h3><p><span class="rar ${g.r}">${g.r}</span> <b>${rlSt1(g.m,rlGearVal(g))}</b>${g.sub.map(q=>' · '+rlSt1(q[0],q[1])).join('')}</p></div><button class="btn sm"${F?' data-space':''} data-a="rlModalX">${own||!F?'Close':'Keep'}</button></div>${F?rlSetPips(p,g,now):''}
  <p class="rl-wq"><b>${own?`${esc(crName(own,p.heroes[own].st))} wears it`:`Who gets the ${RL_SLOTS[g.s].n.toLowerCase()}?`}</b></p>
  <div class="rl-wlist">${ids.map(row).join('')}</div>${F?`<div class="row" style="justify-content:flex-end"><button class="btn${own?' pri':''}" data-a="rlBenchMore">Workbench</button></div>`:''}`}

const rlCostText=a=>a.map(x=>`${x.n} ${RL_MAT[x.k].n}`).join(', ');

const _rlCraftModal=rlModal;
rlModal=function(s,p){const M=rlUI().modal,box=(c,l,h)=>`<div class="scrim ${c}-s" data-a="rlModalClose"><div class="modal ${c}" role="dialog" aria-modal="true" aria-label="${l}">${h}</div></div>`;
  return!M?'':M.t==='craft'?box('rl-bmodal','Workbench',rlBenchHTML(s,p)):M.t==='ask'?box('rl-amodal','Masterwork question',rlAskHTML(p)).replace(' data-a="rlModalClose"',''):M.t==='who'?box('rl-wmodal','Who wears it',rlWhoHTML(p)):_rlCraftModal(s,p)};
Object.assign(REALM_ACTIONS,{
  rlBenchMat(d){rlUI().modal.at=d.v;render()},
  rlBenchWho(d){rlUI().modal.who=d.v;render()},
  rlBenchTab(d){const M=rlUI().modal,j=d.v==='jewel';M.tab=d.v;M.note='';if((j||d.v==='craft')&&j!==!!M.set){M.set=j?Object.keys(RL_JEWEL).find(k=>RL_JEWEL[k]===M.reg):undefined;M.s=j?3:6;M.m=rlMains(M.s)[0];M.at=''}render()},
  rlBenchReg(d){const M=rlUI().modal;M.reg=d.v;if(M.set)M.set=d.w||Object.keys(RL_JEWEL).find(k=>RL_JEWEL[k]===d.v);M.note=M.at='';render()},
  rlBenchSlot(d){const M=rlUI().modal;M.s=+d.v;M.m=rlMains(M.s)[0];M.note=M.at='';render()},
  rlBenchMain(d){rlUI().modal.m=d.v;render()},
  rlPin(d){const p=P_(),s=parseInt(d.v.slice(1),10),set=d.v.slice(1).replace(/^\d+/,''),x={reg:d.v[0],s,...set&&{set}};p.pin=rlPinned(p,x)?null:x;rlSave(ui.sId);render()},
  rlBenchGo(){const R=rlUI(),M=R.modal,o=rlForgeOpt({kind:'craft',reg:M.reg,s:M.s,set:M.set});return rlStep(p=>rlCraftStart(p,M.reg,M.s,M.m,M.set),()=>{
    if(R.b)return;const F=rlForge();if(F&&F.start(o)){R.modal=null;render()}else rlAsk()})},
  rlBenchAns(d){const p=P_(),M=rlUI().modal;if(M.t!=='ask'||M.pick!=null||!p.bench)return;const ok=M.q.choices[+d.v]===M.q.answer;
    return rlMade(ok,()=>{M.pick=+d.v;render();setTimeout(()=>{if(rlUI().modal===M)rlLift()},ok?800:1800)})},
  rlRaiseSel(d){rlUI().modal.g=+d.v;render()},
  rlRaiseGo(d){const R=rlUI(),g=P_().gear.find(x=>x.i===+d.v);if(!g)return;const o=rlForgeOpt({kind:'raise',reg:RL_SETS[g.set].reg,s:g.s,cost:rlRaiseCost(g)||[]});return rlStep(p=>{const g=p.gear.find(x=>x.i===+d.v),was=g&&g.sub.map(q=>q[1]);if(!g||!rlRaise(p,g))return null;
    const i=g.sub.findIndex((q,j)=>q[1]!==was[j]);return{to:RL_GRAR.indexOf(g.r),fresh:{g:g.i,up:i>=was.length?'new':'more',k:g.sub[i][0],v:g.sub[i][1]}}},x=>{R.fresh=x.fresh;if(R.b)return;
    const F=rlForge();if(F&&F.start({...o,to:x.to}))R.modal=null;else R.modal={t:'who',g:x.fresh.g,fresh:true};render()})},
  rlStoneGo(d){const R=rlUI(),n=+d.v;return rlStep(p=>rlStone(p,n),()=>{const p=P_(),F=rlForge();if(R.b)return;R.stoned={tab:'stone',n:n===1?'a protection stone':n+' protection stones'};
    if(F&&F.start({kind:'raise',stone:1,s:12,c:RL_MAT.pstone.c,mats:RL_STONE.need.map(x=>RL_MAT[x.k].c),fast:(p.made||0)>0,to:1})){R.modal=null;render()}else rlStoned()})},
  rlBindGo(d){const r=+d.v,n=+d.n,R=rlUI(),M=R.modal,go=()=>{R.modal=M;return rlStep(p=>rlBind(p,r,n),()=>{const p=P_(),F=rlForge();if(R.b)return;R.stoned={tab:'tome',n:rlTomes(r,n)};
      if(F&&F.start({kind:'raise',stone:1,tome:r,sew:true,s:12,c:RL_BINDC[r],mats:[RL_BINDC[r-1]],say:RL_SKTN[r]+' Skill Tome!',fast:(p.made||0)>0,to:Math.max(0,r-2)})){R.modal=null;render()}else rlStoned()})};
    if(r<5)return go();confirmBox(`Craft ${rlTomes(r,n)}?`,`You give ${RL_BINDN*n} purple tomes and ${rlNum(RL_BINDGOLD[r]*n)} gold. Keep the purple ones that your epic champions still need.`,'Craft',go)},
  rlBenchMore(){rlUI().modal=null;rlBench()},
  rlWhoOpen(d){rlUI().modal={t:'who',g:+d.v};render()},
  rlWho(d){const p=P_(),g=p.gear.find(x=>x.i===rlUI().modal.g);if(!g)return;rlEquip(p,d.v,g.i,rlPlaceFor(p,d.v,g));rlQ(p,'equip',{});rlSave(ui.sId);render()},
  rlBest(d){const p=P_(),out=rlBestFor(p,d.v);if(!out)return;const a=rlPower(rlHeroStats(p,d.v));p.heroes[d.v].g=out;rlQ(p,'equip',{});rlUI().flash=`Power ${rlNum(a)} → ${rlNum(rlPower(rlHeroStats(p,d.v)))}`;rlSave(ui.sId);render()},
  rlOldSel(d){const M=rlUI().modal,o=M.old||(M.old=[]),i=o.indexOf(+d.v);i<0?o.push(+d.v):o.splice(i,1);M.note='';render()},
  rlOldAuto(){const M=rlUI().modal;M.old=rlOldPick(P_()).map(g=>g.i);M.note='';render()},
  rlOldNone(){rlUI().modal.old=[];render()},
  rlOldGo(d){const p=P_(),M=rlUI().modal,sell=d.v==='gold',L=rlSpare(p).filter(g=>(M.old||[]).includes(g.i));if(!L.length)return;const v=L.reduce((a,g)=>a+rlSellVal(g),0),out=rlOldSum(L);
    const ids=L.map(g=>g.i),go=()=>{const from=P_().gold;rlUI().modal=M;
      return rlStep(p=>{const O=rlSpare(p).filter(g=>ids.includes(g.i));if(O.length<ids.length)return null;for(const g of O)if(!sell)rlSalvage(p,g);if(sell){p.gear=p.gear.filter(g=>!ids.includes(g.i));p.gold+=v}return true},()=>{
        M.old=[];M.bad=false;if(M.give&&M.give.k==='gear'&&ids.includes(M.give.g.i))M.give=null;M.note=sell?`Sold for ${rlNum(v)} gold.`:`You got ${rlCostText(out)}.`;render();rlReceipt(sell?{word:'Sold!',icon:rlGearTile(L[0]),name:L.length===1?rlGearName(L[0]):`${L.length} pieces of gear`,gold:v,from}:{word:'Done!',name:M.note})})},good=L.filter(g=>!RL_SETS[g.set].find&&g.r!=='common'||g.lv>0).length;
    good?confirmBox(`${sell?'Sell':'Break down'} ${L.length} piece${L.length===1?'':'s'}?`,`${good} of them ${good===1?'is':'are'} upgraded, or good crafted or labyrinth gear. ${L.length===1?'It is':'They are'} gone for good.`,sell?'Sell':'Break down',go):go()},
  rlReroll(d){const p=P_(),M=rlUI().modal,g=p.gear.find(x=>x.i===+d.v),i=+d.i,q=g&&g.sub[i];if(!q||!rlCanReroll(p,g))return;
    confirmBox(`Re-roll ${rlSt1(q[0],q[1])}?`,`It becomes a different, random bonus. This costs ${rlCostText(rlRerollCost(g))}.`,'Re-roll',()=>{rlUI().modal=M;render();rlStep(p=>{const g=p.gear.find(x=>x.i===+d.v);return g&&rlReroll(p,g,i)&&g.sub[i]},b=>{M.note=`New bonus: ${rlSt1(b[0],b[1])}`;render()})})}
});

/* ---------- gathering in the 3D world (realm-gather.js) ---------- */
// p.cut: trees, rocks and plants that are cut down, id -> when. They grow back 30 minutes later, once out of view.
const RL_REGROW=30*60*1000;
function rlCutClean(p){const now=Date.now();for(const id in p.cut)if(now-p.cut[id]>RL_REGROW||p.cut[id]>now+6e4)delete p.cut[id];return p.cut}
// Bram's old tools, from the miller's side quest, are the axe, pick and basket. Anyone past Greenhollow has them too.
const rlHasTools=p=>!!(rlSt(p).flags.tools||p.clr.g8);
const _rlDataG=rl3dData;
rl3dData=function(){const d=_rlDataG(),p=P_(),reg={},names={};for(const r in RL_REG)reg[r]={wood:rlRegMat(r,'wood'),plant:rlRegMat(r,'plant')};for(const k in RL_MAT)names[k]=RL_MAT[k].n;
  d.gather={cut:{...rlCutClean(p)},used:rlBagUsed(p),bag:RL_BAG,tools:rlHasTools(p),ready:!!(p.pin&&rlCanCraft(p,p.pin.reg,p.pin.s)),reg,names};return d};
const _rlBridgeG=rl3dBridge;
rl3dBridge=function(){_rlBridgeG();Object.assign(window.__rlWorld,{
  // hands over raw materials and says how many fit. The world saves with gathered() when the student stops
  gather(k,n){const p=P_(),got=p&&RL_MAT[k]&&(rlRaw(k)||['food','shard'].includes(RL_MAT[k].t))?rlGather(p,k,Math.max(0,Math.min(5,n|0))):0;if(got)rlTrackGot(k,got);return{n:got,have:p&&RL_MAT[k]?rlMatHave(p,k):0,used:p?rlBagUsed(p):0}},
  // The box in the corner counts what a step still needs, and the marker goes on to the next one, so the world has to hear of it
  gathered(id){const p=P_();if(!p)return;if(id)rlCutClean(p)[id]=Date.now();rlSave(ui.sId);setTimeout(rl3dPush,0)},
  bench(){rlBench()},
  // what a classmate makes, from the few letters they send (telling() in realm-gather.js): what their scene here needs to know, or null
  mateWork(key){const[t,r,s,x]=String(key).split('_'),n=+s;
    if(t==='s')return{kind:'raise',stone:1,s:12,c:RL_MAT.pstone.c,mats:RL_STONE.need.map(x=>RL_MAT[x.k].c),to:1};
    if(t==='t')return RL_BINDC[+r]&&RL_BINDC[r-1]?{kind:'raise',stone:1,tome:+r,sew:true,s:12,c:RL_BINDC[+r],mats:[RL_BINDC[r-1]],to:Math.max(0,r-2)}:null;
    if(t!=='c'&&t!=='r'||!Object.hasOwn(RL_REG,r)||!Object.hasOwn(RL_SLOTS,n))return null;
    return t==='c'?!x||Object.hasOwn(RL_JEWEL,x)?rlForgeOpt({kind:'craft',reg:r,s:n,set:x||undefined}):null:rlForgeOpt({kind:'raise',reg:r,s:n,cost:rlRecipe(r,n),to:Math.min(3,+x||0)})},
  // the crafting scene (realm-forge.js): all three hits are done, and later the student has the finished piece in hand
  forged(hits){const p=P_();if(!p||!p.bench)return;if(hits!=null)p.bench.hits=hits;rlSave(ui.sId);rlAsk()},
  lifted(){const R=rlUI(),p=P_();if(R.stoned)return rlStoned();if(!R.fresh||!p.gear.some(g=>g.i===R.fresh.g))return;R.modal={t:'who',g:R.fresh.g,fresh:true};render()}})};

/* ---------- styles ---------- */
(function(){const st=document.createElement('style');st.textContent=`
.rl-mi{width:36px;height:36px;flex:none;display:block}.rl-mi .g1{fill:color-mix(in srgb,var(--sc) 62%,#fff)}.rl-mi .g2{fill:var(--sc)}.rl-mi .g3{fill:color-mix(in srgb,var(--sc) 62%,#120d1c)}.rl-mi .g4{fill:#4c4957}.rl-mi .g5{fill:#6d6a7a}
.rl-mgold{display:grid;place-items:center}.rl-mgold .rl-gold{width:92%;height:92%;margin:0}
.rl-stone{width:min(460px,100%);margin:0 auto;box-sizing:border-box}.rl-stoneh{display:flex;align-items:center;gap:16px}.rl-stoneh>span{position:relative}.rl-stoneh .rl-mi{width:92px;height:92px}.rl-stoneh>span b{position:absolute;right:-4px;bottom:-2px;padding:1px 9px;border-radius:99px;background:#17141d;font-size:16px}.rl-stoneh p{margin:4px 0 0}.rl-stonego{display:flex;gap:10px}.rl-stonego .btn{flex:1}
.rl-bind{width:min(760px,100%);margin:0 auto;box-sizing:border-box}.rl-bdh{display:flex;justify-content:space-between;align-items:center;gap:12px}.rl-bdh>b{font-size:18px}
.rl-bdr{display:grid;grid-template-columns:62px 18px 62px minmax(0,1fr) auto;gap:10px;align-items:center;padding:10px 0;border-top:1px solid rgba(255,255,255,.1)}.rl-bdr>i{font-style:normal;text-align:center;opacity:.6}
.rl-bdp{display:flex;flex-direction:column;align-items:center;gap:2px;font-size:14px}.rl-bdp .rl-mi{width:52px;height:52px}.rl-bdp b{color:#ff9aa8}.rl-bdp b.ok{color:inherit}.rl-bdn{display:flex;flex-direction:column;line-height:1.3}
.rl-bdgo{display:flex;align-items:center;gap:14px}.rl-bds{width:170px;display:block}.rl-bds>span{display:flex;justify-content:space-between;font-size:13px;color:var(--muted);padding:0 4px}.rl-bds i{font-style:normal}
.rl-bds input{display:block;width:100%;height:28px;margin:0;background:none;-webkit-appearance:none;appearance:none;cursor:pointer}.rl-bds input:disabled{opacity:.4;cursor:default}
.rl-bds input::-webkit-slider-runnable-track{height:10px;border-radius:5px;background:linear-gradient(90deg,#ffd23f calc(11px + (100% - 22px)*var(--f)),rgba(255,255,255,.16) 0)}.rl-bds input::-moz-range-track{height:10px;border-radius:5px;background:linear-gradient(90deg,#ffd23f calc(11px + (100% - 22px)*var(--f)),rgba(255,255,255,.16) 0)}
.rl-bds input::-webkit-slider-thumb{-webkit-appearance:none;width:22px;height:22px;margin-top:-6px;border:0;border-radius:50%;background:#fff;box-shadow:0 2px 6px rgba(0,0,0,.5)}.rl-bds input::-moz-range-thumb{width:22px;height:22px;border:0;border-radius:50%;background:#fff;box-shadow:0 2px 6px rgba(0,0,0,.5)}.rl-bdgo .btn{display:flex;flex-direction:column;align-items:center;gap:1px;min-width:96px;padding:6px 12px;line-height:1.25}.rl-bdgo .btn span{font-size:13px;white-space:nowrap}.rl-bdgo .bad{color:#ff9aa8}
.modal.rl-bmodal{width:min(1000px,100%);display:flex;flex-direction:column;gap:12px}
.rl-bregs{display:flex;flex-wrap:wrap;gap:6px}.rl-bregs .pill[aria-pressed=true]{background:var(--sc);color:#14101c;border-color:var(--sc)}
.rl-sim{display:grid;grid-template-columns:176px minmax(0,1fr) 258px;gap:18px;align-items:start}
.rl-bpieces{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.rl-bpiece{display:flex;flex-direction:column;align-items:center;gap:3px;padding:8px 4px;border-radius:12px;border:2px solid rgba(255,255,255,.1);background:rgba(255,255,255,.03);color:inherit;font-size:13px;line-height:1.2}
.rl-bpiece:hover{border-color:rgba(255,255,255,.3)}.rl-bpiece.sel{border-color:#ffd60a;background:rgba(255,214,10,.08)}
.rl-btile{width:60px;border-color:var(--sc);background:radial-gradient(circle at 50% 40%,color-mix(in srgb,var(--sc) 38%,#1a1626),#15111f)}
/* the stage: the piece in the middle, a socket for each material at its corners */
.rl-stage{display:flex;flex-direction:column;align-items:center;gap:8px;text-align:center;min-width:0}.rl-stage p{margin:0;max-width:44ch}.rl-from{min-height:36px;display:grid;place-items:center}.rl-find{display:inline-flex;gap:8px;align-items:center;text-transform:none}
.rl-plate{position:relative;width:100%;height:min(340px,44vh);min-height:270px;border-radius:16px;overflow:hidden;background:radial-gradient(circle at 50% 52%,color-mix(in srgb,var(--sc) 34%,#16121f) 0,#16121f 62%)}
.rl-stage.ready .rl-plate{box-shadow:inset 0 0 0 2px var(--sc)}
.rl-wires{position:absolute;inset:0;width:100%;height:100%}.rl-wires path{fill:none;stroke:rgba(255,255,255,.16);stroke-width:2;vector-effect:non-scaling-stroke;stroke-dasharray:4 5}.rl-wires .ok{stroke:var(--sc);stroke-dasharray:none}
rl-piece{position:absolute;left:18%;right:18%;top:4%;bottom:4%;display:grid;place-items:center;touch-action:pan-y;cursor:grab}rl-piece .rl-gi{width:46%;max-width:150px}rl-piece canvas{width:100%;height:100%;display:block}
.rl-sock{position:absolute;width:92px;display:flex;flex-direction:column;align-items:center;gap:1px;background:none;border:0;color:inherit;font-size:13px;line-height:1.2;padding:0;cursor:pointer}
.rl-sock>i{width:62px;height:62px;border-radius:50%;display:grid;place-items:center;background:radial-gradient(circle,#1d182a 0 25px,transparent 26px),conic-gradient(var(--sc) calc(var(--f)*360deg),rgba(255,255,255,.14) 0)}.rl-sock.sel>i{box-shadow:0 0 0 2px #fff}
.rl-sock b{color:#ff9aa8}.rl-sock.ok b{color:#5fe0b0}.rl-sock.s0,.rl-sock.s2{left:8px}.rl-sock.s1,.rl-sock.s3{right:8px}.rl-sock.s0,.rl-sock.s1{top:12px}.rl-sock.s2,.rl-sock.s3{bottom:12px}
.rl-main{justify-content:center}.rl-go{display:flex;gap:8px;width:100%}.rl-go .btn{flex:1}.rl-go .pri{flex:2}
.rl-try{display:flex;flex-direction:column;gap:7px;min-width:0}.rl-try p,.rl-try h4{margin:0}.rl-tw{display:flex;gap:8px;flex-wrap:wrap}
.rl-tb{width:54px;padding:3px;display:flex;flex-direction:column;align-items:center;gap:2px;background:none;border:0;border-bottom:3px solid transparent;color:inherit;font-size:13px;cursor:pointer}.rl-tb[aria-pressed=true]{border-color:#fff}.rl-tb[aria-pressed=false]{opacity:.6}.rl-tb:hover{opacity:1}.rl-tb .rl-pframe{width:44px;border-radius:9px}
.rl-tr{display:grid;grid-template-columns:minmax(0,1fr) auto minmax(46px,auto);gap:6px;align-items:baseline}.rl-tr b{text-align:right}.rl-tr.big{font-size:18px}.rl-try .up{color:#5fe0b0}.rl-try .down{color:#ff9aa8}
.rl-btile{position:relative}.rl-bown{position:absolute;right:-6px;bottom:-6px;min-width:20px;padding:1px 5px;border-radius:10px;background:#f4efe7;color:#1c1604;font-style:normal;font-weight:700;font-size:12px}
.rl-made{display:flex;flex-direction:column;align-items:center;text-align:center;gap:10px;padding:8px 0}.rl-made .q{font-size:26px;font-weight:700}.rl-made .q small{display:block;font-size:13px;color:var(--muted);font-weight:500}.rl-made .choices{width:min(560px,100%)}
.rl-rc{color:#6fb6ff}
.rl-bhead{display:flex;align-items:center;gap:12px;flex-wrap:wrap}.rl-bhead h3{margin-right:4px}.rl-btabs{display:flex;gap:6px;margin-right:auto}.rl-btabs .pill[aria-pressed=true]{background:#ffd23f;color:#1c1604;border-color:#ffd23f}
.modal.rl-bmodal,.modal.rl-amodal,.modal.rl-wmodal{background:rgba(18,16,30,.96);border:1px solid rgba(255,255,255,.14);border-radius:14px}
.rl-raise{display:grid;grid-template-columns:minmax(0,1fr) 340px;gap:14px;align-items:start}.rl-rlist{display:grid;grid-template-columns:repeat(auto-fill,minmax(96px,1fr));gap:8px}.rl-rtile{position:relative;width:60px}.rl-rtile .rl-gtile{width:100%}.rl-rto{display:flex;align-items:center;gap:10px;font-size:18px}
.scrim.rl-amodal-s{background:none;-webkit-backdrop-filter:none;backdrop-filter:none;align-items:end;place-items:end center;pointer-events:none}.modal.rl-amodal{pointer-events:auto;width:min(620px,100%);background:rgba(18,16,30,.93);margin:auto auto 0}@media(min-width:1000px){.scrim.rl-amodal-s{place-items:center end;padding-right:4vw}.modal.rl-amodal{width:430px;margin:0}}
.modal.rl-wmodal{width:min(880px,100%);display:flex;flex-direction:column;gap:10px}
.rl-whead{display:flex;align-items:center;gap:16px}.rl-whead>div{flex:1;min-width:0}.rl-whead p{margin:2px 0}.rl-whead>.btn{align-self:flex-start}.rl-wtile{width:84px;flex:none}.rl-wtile .rl-gtile{width:100%}.rl-wq{margin:0}
.rl-won{--rc:#e8e8ee}.rl-won.r-rare{--rc:#4aa8ff}.rl-won.r-epic{--rc:#b970ff}.rl-won.r-legendary{--rc:#ff8a1f}
.rl-won .rl-wtile{position:relative;isolation:isolate}.rl-won .rl-wtile::before{content:'';position:absolute;inset:-34%;z-index:-1;border-radius:50%;background:radial-gradient(circle,var(--rc),transparent 68%);opacity:.45}
.rl-won.now .rl-wtile{animation:rlwpop .7s cubic-bezier(.2,1.5,.4,1) both}.rl-won.now .rl-wtile::before{animation:rlwglow 1.3s ease-out both}.rl-won.now h3{animation:rlwline 1.1s ease-out both}
@keyframes rlwpop{0%{transform:scale(.4)}60%{transform:scale(1.14)}100%{transform:none}}@keyframes rlwglow{0%{opacity:0;transform:scale(.3)}30%{opacity:1;transform:scale(1.5)}100%{opacity:.45;transform:none}}@keyframes rlwline{0%{text-shadow:0 0 0 transparent}30%{text-shadow:0 0 22px var(--rc)}100%{text-shadow:0 0 0 transparent}}
.rl-pips{display:flex;align-items:center;gap:6px 12px;flex-wrap:wrap}.rl-pipr{display:inline-flex;gap:5px}.rl-pipr i{width:26px;height:9px;border-radius:5px;background:rgba(255,255,255,.14)}.rl-pipr i.on{background:var(--sc)}.rl-pipr i.new{animation:rlpip 1s .35s ease-out both}
@keyframes rlpip{0%{transform:scaleX(0);transform-origin:left;filter:brightness(2.4)}55%{transform:scaleX(1);transform-origin:left;filter:brightness(2.4)}100%{transform:none;filter:none}}
@media(prefers-reduced-motion:reduce){.rl-won.now *,.rl-won.now .rl-wtile::before,.rl-pipr i.new{animation:none}}
.rl-wlist{display:flex;flex-direction:column;gap:6px;overflow:auto;max-height:min(56vh,520px)}
.rl-wrow{display:grid;grid-template-columns:54px 116px minmax(0,1fr) 128px;gap:12px;align-items:center;padding:8px 12px;border-radius:12px;background:rgba(255,255,255,.05);border:1px solid transparent}.rl-wrow.has{border-color:#38d39f}
.rl-wrow .rl-pframe{width:54px;border-radius:10px}.rl-wname{display:flex;flex-direction:column;line-height:1.25;min-width:0}
.rl-wgear{display:flex;flex-direction:column;gap:5px}.rl-wgear>div{display:grid;grid-template-columns:repeat(6,minmax(0,50px));gap:5px}.rl-wt .rl-gtile{width:100%}.rl-wgear>div+div .rl-gtile{opacity:.8}.rl-wt.here{border-radius:12px;box-shadow:0 0 0 2px #ffd23f}.rl-wt.here .rl-gtile{opacity:1}.rl-wt .rl-gst{font-size:7px}.rl-wt .rl-glv{font-size:10px}
.rl-wact{display:flex;flex-direction:column;align-items:center;gap:4px;text-align:center;font-size:13px;line-height:1.25}.rl-wact .btn{width:100%}
@media(max-width:700px){.rl-raise{grid-template-columns:minmax(0,1fr)}.rl-whead{gap:10px;align-items:flex-start}.rl-whead h3{font-size:20px}.rl-wtile{width:60px}.rl-whead>.btn{order:-1;position:absolute;right:14px;top:14px}.modal.rl-wmodal{position:relative;padding-top:52px}.rl-wlist{max-height:none}.rl-wrow{grid-template-columns:44px minmax(0,1fr) 116px}.rl-wrow .rl-pframe{width:44px}.rl-wgear{grid-column:1/-1;grid-row:2}}
.rl-ritem .rl-mi{margin:0 auto}
.rl-oldh{margin-bottom:8px}.rl-oldh .muted{flex:1;min-width:180px}.rl-oldl{max-height:min(54vh,480px);overflow:auto;padding:2px}.rl-oldg{display:flex;flex-direction:column;gap:4px}.rl-oldg span{display:flex;align-items:center;gap:8px}
.rl-gi .gm{fill:color-mix(in srgb,var(--sc) 30%,#fff);stroke:#17121f;stroke-width:1.2;paint-order:stroke}.rl-gi .gm .k{fill:#17121f;stroke:none}
.rl-sub{display:flex;justify-content:space-between;align-items:center;gap:8px}
/* an upright phone: the picked piece and its buttons stay at the lower edge, and the list moves above them */
@media(max-width:700px) and (min-height:501px){.rl-raise>.rl-bdet{position:sticky;bottom:-20px;z-index:2;gap:7px;border-radius:14px 14px 0 0;padding:12px 14px;margin-bottom:-20px;background:#1d1a2b;box-shadow:0 -14px 18px -6px #12101e}.rl-raise .rl-bdet p{margin:0;line-height:1.25}.rl-raise .rl-bdet .rl-lns>*{min-height:32px;padding:3px 10px 5px}.rl-raise .rl-bdet h3{font-size:19px}.rl-raise .rl-oldl{max-height:none;overflow:visible}
.rl-raise .rl-oldg{display:grid;grid-template-columns:1fr 1fr;gap:4px 10px;max-height:104px;overflow:auto;font-size:14px}.rl-raise .rl-sub{min-height:40px}.rl-raise .rl-sub .btn{min-height:38px}}
@media(max-width:900px){.rl-sim{grid-template-columns:minmax(0,1fr);gap:12px}.rl-bpieces{grid-template-columns:repeat(6,minmax(0,1fr));gap:5px}.rl-sim .rl-bpiece{padding:5px 2px;font-size:11px}.rl-sim .rl-btile{width:min(44px,90%)}.rl-plate{height:280px}.rl-go{position:sticky;bottom:0}}
/* narrow phones: three pieces in a row, so that names never run into each other; the four kinds of jewelry stay in one row */
@media(max-width:560px) and (min-height:501px){.rl-bpieces{grid-template-columns:repeat(3,minmax(0,1fr))}.rl-bpieces:not(:has(>:nth-child(5))){grid-template-columns:repeat(4,minmax(0,1fr))}.rl-sim .rl-bpiece{flex-direction:column;justify-content:flex-start;gap:3px;text-align:center}.rl-sim .rl-bpieces .rl-btile{width:36px}}
/* an upright screen: Track and Craft stay at the lower edge, and nothing shows through or below them */
@media(max-width:900px) and (min-height:501px){.rl-go{bottom:-20px;z-index:2;padding:8px 0 20px;background:#13111f}}
@media(max-width:380px){.rl-wrow{grid-template-columns:40px minmax(0,1fr) 92px;gap:8px}.rl-wrow .rl-pframe{width:40px}.rl-wname b{font-size:15px}}
@media(max-width:600px){.rl-bmodal{position:relative}.rl-bhead h3{width:100%}.rl-bhead>.btn{position:absolute;right:14px;top:14px}.rl-btabs{width:100%;flex-wrap:wrap}.rl-btabs .pill{flex:1 0 30%;padding-inline:4px;font-size:12px;justify-content:center;text-align:center;white-space:nowrap}}
@media(max-width:600px){.rl-bdr{grid-template-columns:56px 14px 56px minmax(0,1fr);gap:8px}.rl-bdgo{grid-column:1/-1}.rl-bds{flex:1;width:auto}.rl-bdgo .btn{min-width:112px}.rl-bregs{flex-wrap:nowrap;overflow-x:auto;padding-bottom:4px;flex:none}.rl-bregs .pill{flex:none}}
`;document.head.appendChild(st)})();
