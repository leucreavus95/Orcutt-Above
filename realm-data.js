"use strict";
/* ================================================================
   REALM DATA. Everything here is plain data, so heroes, monsters,
   map nodes, quests and gear sets can be added or edited in one place.
   ================================================================ */

/* ---------- elements: fire > wind > water > fire, light <> dark ---------- */
const RL_EL={
  fire:{n:'Fire',c:'#ff6a3d',d:'#7a1f0c',l:'#ffb36b',beats:'wind'},
  water:{n:'Water',c:'#3da5ff',d:'#0c3a7a',l:'#9fd6ff',beats:'fire'},
  wind:{n:'Wind',c:'#4fd17a',d:'#0f5a2a',l:'#b5f5c4',beats:'water'},
  light:{n:'Light',c:'#ffd96a',d:'#8a6a00',l:'#fff6c9',beats:'dark'},
  dark:{n:'Dark',c:'#a46bff',d:'#2e0f66',l:'#d9c2ff',beats:'light'}
};
const RL_ELS=['fire','water','wind','light','dark'];
const RL_ROLE={atk:'Attack',def:'Defense',sup:'Support',hp:'Vitality'};

/* ---------- stats ---------- */
const RL_STAT={
  hp:{n:'HP'},atk:{n:'ATK'},def:{n:'DEF'},spd:{n:'SPD'},
  cr:{n:'Crit Rate',p:1},cd:{n:'Crit Dmg',p:1},acc:{n:'Accuracy',p:1},res:{n:'Resist',p:1},
  hpP:{n:'HP',p:1},atkP:{n:'ATK',p:1},defP:{n:'DEF',p:1}
};

/* ---------- status effects ---------- */
const RL_FX={
  windup:{n:'Big move next',buff:1,c:'#ffb347',g:'!!',d:'Its strongest move comes next turn. Shield, heal or finish it.'},
  atkUp:{n:'ATK Up',buff:1,c:'#ff8a3d',g:'A↑',d:'+50% ATK'},
  defUp:{n:'DEF Up',buff:1,c:'#3da5ff',g:'D↑',d:'+50% DEF'},
  spdUp:{n:'SPD Up',buff:1,c:'#4fd17a',g:'S↑',d:'+30% SPD'},
  critUp:{n:'Crit Up',buff:1,c:'#ffd96a',g:'C↑',d:'+30% Crit Rate'},
  shield:{n:'Shield',buff:1,c:'#9fd6ff',g:'◈',d:'Absorbs damage'},
  immune:{n:'Immunity',buff:1,c:'#fff6c9',g:'✦',d:'Blocks every debuff: none can be applied'},
  regen:{n:'Regen',buff:1,c:'#38d39f',g:'✚',d:'Heals 12% HP each turn'},
  defBreak:{n:'DEF Break',c:'#ff4d6d',g:'D↓',d:'-50% DEF'},
  atkBreak:{n:'ATK Break',c:'#ff4d6d',g:'A↓',d:'-40% ATK'},
  slow:{n:'Slow',c:'#8a9bb5',g:'S↓',d:'-30% SPD'},
  stun:{n:'Stun',c:'#ffd60a',g:'✶',d:'Skips its next turn'},
  burn:{n:'Burn',c:'#ff6a3d',g:'≈',d:'Takes 6% max HP each turn'},
  seal:{n:'Seal',c:'#a46bff',g:'⊘',d:'Can only use its first skill'},
  mark:{n:'Mark',c:'#ff7eb6',g:'◎',d:'Takes 25% more damage'},
  poison:{n:'Poison',c:'#8bc43a',g:'☠',d:'Stacks up to 5: loses 4% max HP per stack each turn'},
  sigil:{n:'Sigil',c:'#a98bff',g:'✧',d:'Stacks up to 3: Aster\'s Rift Sweep detonates every Sigil for bonus damage'},
  static:{n:'Static',c:'#ffd23a',g:'ϟ',d:'Charged: chain lightning hits harder, and Tempest Drive or Stormstep discharges it for big damage'},
  soak:{n:'Soaked',c:'#5cc4f0',g:'≋',d:'Drenched: Thalos\'s blades cut deeper and his Deep Current drags it further back'},
  blind:{n:'Blinded',c:'#9a6a3a',g:'◌',d:'It can hardly see: its attacks have a 40% chance to miss'},
  drowsy:{n:'Drowsy',c:'#d9b98a',g:'z',d:'35% chance to doze off and lose its turn'},
  chill:{n:'Chill',c:'#7cc4ff',g:'❄',d:'Stacks up to 3: at 3 Chill it freezes solid and skips a turn'},
  rime:{n:'Rune Ward',buff:1,c:'#7cc4ff',g:'❖',d:'Enemies that hit it get Chilled'},
  daze:{n:'Dazed',c:'#7fe3ef',g:'♪',d:'Ringing ears: Chime\'s shards hit harder, and her Resonance Burst stuns it'},
  seed:{n:'Seeded',c:'#a8dc5a',g:'❦',d:'Loses 5% HP each turn; the healing goes to the enemy team'},
  bulwark:{n:'Bulwark',buff:1,c:'#d98a4a',g:'▣',d:'Takes 25% less damage from hits'},
  guard:{n:'Guarded',buff:1,c:'#6fe0f5',g:'⛨',d:'A guardian takes 30% of the damage for it'},
  ward:{n:'Flame Ward',buff:1,c:'#ff9a3d',g:'♨',d:'Enemies that hit it may catch fire'},
  snare:{n:'Snared',c:'#c9a26a',g:'➰',d:'Noosed: cannot gain buffs, and the rope burns it each time it acts'},
  freeze:{n:'Frozen',c:'#9fd8ff',g:'❄',d:'Encased in ice: skips its turns until it thaws'},
  taunt:{n:'Taunted',c:'#e0a83a',g:'⚑',d:'Must aim its single-target attacks at the one who taunted it'},
  veil:{n:'Veiled',buff:1,c:'#b9a3e0',g:'◐',d:'Phased out: enemies can\'t target or hit it while a teammate is still in sight'}
};

/* ---------- heroes ----------
   lk = look: [skin, hair, hairColor, expression, faceShape, eyeShape, eyeColor, brows, nose, details]
   o = outfit, hg = headgear, it = held item. Skills: tg target (e1 one enemy, eA all enemies,
   a1 one ally, aA all allies, self), m multiplier, h hits, sc stat the damage scales from,
   fx effects [name, turns or %, chance %]. A fx starting with 'self' or 'team' applies to the user's side. */
const rlSk=(n,o)=>Object.assign({n,cd:0,tg:'e1',m:0,h:1,sc:'atk',fx:[]},o);
const RL_HEROES=[
 // FIRE
 {id:'ember',n:'Ember',el:'fire',r:3,role:'atk',spd:101,it:'staff',o:'cloak',hg:'',lk:[3,1,2,1,2,0,0,0,1,1],
  sk:[rlSk('Spark Bolt',{m:3.5,fx:[['burn',2,25]]}),rlSk('Kindle Burst',{cd:3,m:2.2,h:2,fx:[['defBreak',2,40]]}),rlSk('Flare',{cd:4,tg:'eA',m:1.8,fx:[['burn',1,30]]})]},
 {id:'cinder',n:'Cinder Page',el:'fire',r:3,role:'sup',spd:103,it:'book',o:'robe',hg:'circlet',lk:[6,8,0,0,0,3,0,0,0,0],
  sk:[rlSk('Ash Flick',{m:3.2,fx:[['atkBreak',1,25]]}),rlSk('Warm Glow',{cd:3,tg:'aA',fx:[['heal',15]]}),rlSk('Rally Flame',{cd:4,tg:'aA',fx:[['atkUp',2]]})]},
 {id:'brandt',n:'Brandt',el:'fire',r:3,role:'def',spd:96,it:'shield',o:'armor',hg:'helm',lk:[4,9,1,4,1,2,1,1,3,4],
  sk:[rlSk('Shield Bash',{m:3.6,sc:'def',fx:[['stun',1,15]]}),rlSk('Hold the Line',{cd:4,tg:'aA',fx:[['defUp',2]]}),rlSk('Ember Wall',{cd:5,tg:'aA',fx:[['shield',12,2]]})]},
 {id:'ashling',n:'Ashling',el:'fire',r:3,role:'hp',spd:98,it:'lantern',o:'tunic',hg:'',lk:[1,11,9,1,4,1,3,2,0,1],
  sk:[rlSk('Lantern Swing',{m:.16,sc:'hp'}),rlSk('Hearth Light',{cd:3,tg:'a1',fx:[['healT',30],['cleanse']]}),rlSk('Glow Ward',{cd:4,tg:'aA',fx:[['regen',2]]})]},
 {id:'pyra',n:'Pyra Vale',el:'fire',r:4,role:'atk',spd:104,it:'orb',o:'coat',hg:'feather',lk:[2,4,4,2,2,3,2,3,1,0],ld:{s:'atk',v:15},
  sk:[rlSk('Searflare',{m:3.7,fx:[['burn',2,40]]}),rlSk('Firestorm',{cd:4,tg:'eA',m:2.6,fx:[['burn',2,50]]}),rlSk('Inferno Script',{cd:5,m:6.2,ign:.3,vsBurn:.5})]},
 {id:'solenne',n:'Solenne',el:'fire',r:4,role:'sup',spd:110,it:'banner',o:'robe',hg:'tiara',lk:[5,4,3,1,0,0,2,3,2,0],ld:{s:'spd',v:10},
  sk:[rlSk('Sunlit Spark',{m:3.2,fx:[['slow',1,30]]}),rlSk('War Anthem',{cd:4,tg:'aA',fx:[['atkUp',2],['atb',20]]}),rlSk('Phoenix Vow',{cd:5,tg:'aA',fx:[['healT',25],['immune',1]]})]},
 {id:'ignatius',n:'Ignatius',el:'fire',r:5,role:'atk',spd:106,it:'quill',o:'coat',hg:'',lk:[7,12,0,4,1,0,1,1,3,0],ld:{s:'atk',v:20},
  sk:[rlSk('Searing Quill',{m:3.9,fx:[['burn',2,50]]}),rlSk('Combustion',{cd:3,tg:'eA',m:2.4,fx:[['burn',2,60],['defBreak',2,40]]}),rlSk('Supernova Thesis',{cd:5,m:7.4,ign:.5,fx:[['self','atb',30]]})]},
 // WATER
 {id:'ripple',n:'Ripple',el:'water',r:3,role:'atk',spd:102,it:'orb',o:'cloak',hg:'',lk:[2,0,1,0,0,0,4,0,0,0],
  sk:[rlSk('Splash',{m:3.5,fx:[['slow',1,25]]}),rlSk('Undertow',{cd:3,m:2.1,h:2,fx:[['atbDown',25,60]]}),rlSk('Torrent',{cd:4,tg:'eA',m:1.8})]},
 {id:'marin',n:'Marin',el:'water',r:3,role:'hp',spd:97,it:'lute',o:'tunic',hg:'',lk:[8,13,0,1,4,1,1,0,2,0],
  sk:[rlSk('Tide Strum',{m:.15,sc:'hp'}),rlSk('Soothing Song',{cd:3,tg:'aA',fx:[['heal',14]]}),rlSk('Sea Breeze',{cd:4,tg:'aA',fx:[['cleanse'],['regen',1]]})]},
 {id:'coral',n:'Coral Knight',el:'water',r:3,role:'def',spd:95,it:'shield',o:'armor',hg:'helm',lk:[3,0,5,4,1,4,4,4,1,0],
  sk:[rlSk('Reef Strike',{m:3.5,sc:'def',fx:[['defBreak',1,25]]}),rlSk('Barnacle Guard',{cd:4,tg:'aA',fx:[['defUp',2]]}),rlSk('Coral Bulwark',{cd:5,tg:'self',fx:[['shield',30,2],['immune',2]]})]},
 {id:'tide',n:'Tide Lyric',el:'water',r:4,role:'sup',spd:108,it:'book',o:'robe',hg:'circlet',lk:[0,11,10,1,0,3,4,2,0,3],ld:{s:'hp',v:15},
  sk:[rlSk('Wave Verse',{m:3.3,fx:[['atkBreak',1,35]]}),rlSk('Healing Tide',{cd:3,tg:'aA',fx:[['heal',22],['cleanse']]}),rlSk('Tidal Ward',{cd:5,tg:'aA',fx:[['shield',18,2]]})]},
 {id:'frostine',n:'Frostine',el:'water',r:4,role:'atk',spd:105,it:'staff',o:'cloak',hg:'hood',lk:[0,4,5,5,2,3,4,4,0,0],ld:{s:'acc',v:20},
  sk:[rlSk('Frost Needle',{m:3.6,fx:[['slow',2,40]]}),rlSk('Glacial Lance',{cd:4,m:4.8,fx:[['stun',1,40]]}),rlSk('Blizzard',{cd:5,tg:'eA',m:2.5,fx:[['slow',2,60],['atbDown',30,60]]})]},
 {id:'nerissa',n:'Nerissa',el:'water',r:5,role:'sup',spd:109,it:'lantern',o:'robe',hg:'tiara',lk:[9,4,0,0,4,0,2,0,0,0],ld:{s:'hp',v:20},
  sk:[rlSk('Moonbeam',{m:3.4,fx:[['seal',1,30]]}),rlSk('Tidal Blessing',{cd:3,tg:'aA',fx:[['heal',28],['regen',2]]}),rlSk('Moontide Renewal',{cd:6,tg:'aA',fx:[['revive',35],['shield',15,2]]})]},
 // WIND
 {id:'gale',n:'Gale',el:'wind',r:3,role:'atk',spd:108,it:'quill',o:'vest',hg:'feather',lk:[1,12,2,3,2,3,3,0,0,1],
  sk:[rlSk('Gust Dart',{m:3.4,fx:[['self','atb',10]]}),rlSk('Cyclone',{cd:3,m:1.5,h:3}),rlSk('Tailwind',{cd:4,tg:'aA',fx:[['spdUp',2]]})]},
 {id:'thistle',n:'Thistle',el:'wind',r:3,role:'sup',spd:106,it:'banner',o:'tunic',hg:'',lk:[4,8,3,2,4,0,2,3,0,1],
  sk:[rlSk('Burr Toss',{m:3.2,fx:[['slow',1,30]]}),rlSk('Quickstep',{cd:4,tg:'aA',fx:[['atb',25]]}),rlSk('Bloom',{cd:4,tg:'aA',fx:[['heal',12]]})]},
 {id:'bramble',n:'Bramblewood',el:'wind',r:3,role:'hp',spd:94,it:'staff',o:'vest',hg:'antlers',lk:[6,0,1,4,1,2,3,1,2,4],
  sk:[rlSk('Root Lash',{m:.16,sc:'hp',fx:[['slow',1,20]]}),rlSk('Sap Mend',{cd:3,tg:'a1',fx:[['healT',35]]}),rlSk('Thornhide',{cd:5,tg:'aA',fx:[['defUp',2],['regen',2]]})]},
 {id:'pip',n:'Pip Thatch',el:'wind',r:3,role:'def',spd:99,it:'shield',o:'armor',hg:'',lk:[2,9,1,1,4,1,0,1,3,1],
  sk:[rlSk('Hay Bale Bash',{m:3.5,sc:'def'}),rlSk('Haystack Fort',{cd:4,tg:'aA',fx:[['shield',12,2]]}),rlSk('Stubborn',{pas:'counter',v:30})]},
 {id:'zephyra',n:'Zephyra',el:'wind',r:4,role:'atk',spd:112,it:'orb',o:'cloak',hg:'hood',lk:[5,1,8,2,2,3,3,3,0,0],ld:{s:'cr',v:10},
  sk:[rlSk('Razor Wind',{m:1.4,h:3}),rlSk('Gale Lance',{cd:3,m:4.6,fx:[['defBreak',2,50]]}),rlSk('Skyfall',{cd:5,tg:'eA',m:2.6,fx:[['self','atb',40]]})]},
 {id:'oakhart',n:'Oakhart',el:'wind',r:4,role:'def',spd:97,it:'shield',o:'armor',hg:'helm',lk:[7,9,0,4,1,2,0,1,3,4],ld:{s:'def',v:20},
  sk:[rlSk('Bark Slam',{m:3.8,sc:'def',fx:[['stun',1,20]]}),rlSk('Ironbark',{cd:4,tg:'aA',fx:[['defUp',2],['shield',10,2]]}),rlSk('Rootbind',{cd:5,tg:'eA',m:2.4,sc:'def',fx:[['slow',2,50],['atkBreak',2,40]]})]},
 {id:'aeris',n:'Aeris Quill',el:'wind',r:5,role:'sup',spd:118,it:'quill',o:'robe',hg:'circlet',lk:[1,1,11,1,0,3,3,3,0,0],ld:{s:'spd',v:15},
  sk:[rlSk('Feather Dart',{m:3.4,fx:[['atbDown',15,50]]}),rlSk('Jetstream',{cd:4,tg:'aA',fx:[['spdUp',2],['atb',30]]}),rlSk('Eye of the Storm',{cd:5,tg:'eA',m:2.2,fx:[['slow',2,70],['atbDown',40,70]]})]},
 // LIGHT
 {id:'lumi',n:'Lumi',el:'light',r:3,role:'sup',spd:104,it:'lantern',o:'robe',hg:'circlet',lk:[0,11,11,1,0,1,5,0,0,3],
  sk:[rlSk('Glimmer',{m:3.2}),rlSk('Soft Light',{cd:3,tg:'aA',fx:[['heal',15]]}),rlSk('Halo',{cd:5,tg:'a1',fx:[['immune',2],['healT',20]]})]},
 {id:'halo',n:'Halo Wren',el:'light',r:3,role:'atk',spd:103,it:'staff',o:'coat',hg:'',lk:[3,8,3,3,0,0,1,2,1,1],
  sk:[rlSk('Radiant Bolt',{m:3.6}),rlSk('Prism Lance',{cd:3,m:4.2,fx:[['mark',2,40]]}),rlSk('Dazzle',{cd:4,tg:'eA',m:1.6,fx:[['atkBreak',1,40]]})]},
 {id:'solk',n:'Sol Kade',el:'light',r:4,role:'atk',spd:103,it:'orb',o:'coat',hg:'feather',lk:[6,9,3,4,1,1,2,4,3,4],ld:{s:'atk',v:15},
  sk:[rlSk('Sunstrike',{m:3.8,fx:[['mark',1,30]]}),rlSk('Solar Flare',{cd:4,tg:'eA',m:2.4,fx:[['atkBreak',2,45]]}),rlSk('Zenith',{cd:5,m:6.8,fx:[['self','critUp',2]]})]},
 {id:'seraphine',n:'Seraphine',el:'light',r:4,role:'hp',spd:100,it:'book',o:'robe',hg:'tiara',lk:[2,4,3,0,3,1,5,3,0,0],ld:{s:'res',v:25},
  sk:[rlSk('Hymn Strike',{m:.14,sc:'hp',fx:[['team','heal',5]]}),rlSk('Sanctuary',{cd:4,tg:'aA',fx:[['regen',2],['cleanse']]}),rlSk('Grace',{cd:5,tg:'aA',fx:[['healT',30],['immune',1]]})]},
 {id:'aurelius',n:'Aurelius',el:'light',r:5,role:'def',spd:100,it:'shield',o:'armor',hg:'helm',lk:[5,0,5,4,1,2,1,4,3,0],ld:{s:'def',v:25},
  sk:[rlSk('Judgment Slam',{m:4.0,sc:'def',fx:[['stun',1,25]]}),rlSk('Aegis',{cd:4,tg:'aA',fx:[['shield',20,2],['defUp',2]]}),rlSk('Divine Bastion',{cd:6,tg:'aA',fx:[['immune',2],['healT',25],['atb',20]]})]},
 // DARK
 {id:'umbra',n:'Umbra',el:'dark',r:3,role:'atk',spd:105,it:'orb',o:'cloak',hg:'hood',lk:[7,1,0,4,2,4,1,4,0,0],
  sk:[rlSk('Shade Bolt',{m:3.6}),rlSk('Night Pulse',{cd:3,m:2.2,h:2,fx:[['atkBreak',2,35]]}),rlSk('Quick Shadow',{pas:'firstStrike'})]},
 {id:'grim',n:'Grim Ink',el:'dark',r:3,role:'hp',spd:96,it:'quill',o:'tunic',hg:'',lk:[9,6,0,4,0,2,1,1,2,0],
  sk:[rlSk('Ink Splatter',{m:.15,sc:'hp',fx:[['slow',1,25]]}),rlSk('Blot',{cd:3,m:.2,sc:'hp',fx:[['seal',1,40]]}),rlSk('Inkwell Mend',{cd:4,tg:'aA',fx:[['heal',13]]})]},
 {id:'nyx',n:'Nyx Script',el:'dark',r:4,role:'sup',spd:111,it:'book',o:'robe',hg:'witch',lk:[3,4,6,5,2,4,5,4,0,2],ld:{s:'acc',v:25},
  sk:[rlSk('Hex Mark',{m:3.3,fx:[['mark',2,40]]}),rlSk('Unravel',{cd:3,m:3.0,fx:[['strip',2],['seal',2,50]]}),rlSk('Night Veil',{cd:5,tg:'eA',m:1.8,fx:[['atkBreak',2,55],['slow',2,55]]})]},
 {id:'morrow',n:'Morrow',el:'dark',r:4,role:'atk',spd:102,it:'lantern',o:'coat',hg:'',lk:[0,12,10,4,1,0,5,1,1,0],ld:{s:'cd',v:20},
  sk:[rlSk('Soul Lantern',{m:3.8}),rlSk('Dusk Toll',{cd:4,tg:'eA',m:2.4,fx:[['defBreak',2,45]]}),rlSk('Night Feast',{pas:'lifesteal',v:30})]},
 {id:'vesper',n:'Vesper',el:'dark',r:5,role:'atk',spd:107,it:'staff',o:'cloak',hg:'hood',lk:[1,4,0,4,2,3,5,4,3,0],ld:{s:'cr',v:15},
  sk:[rlSk('Shadow Lance',{m:3.8,fx:[['mark',2,50]]}),rlSk('Umbral Rend',{cd:3,m:2.0,h:3,fx:[['defBreak',2,50]]}),rlSk('Eclipse',{cd:5,tg:'eA',m:3.4,fx:[['stun',1,35]]})]},
];
const RL_H=Object.fromEntries(RL_HEROES.map(h=>[h.id,h]));
const RL_STARTERS=['pyra','tide','zephyra'],RL_FREE=['brandt','lumi','bramble'];

/* ---------- monsters ---------- */
const RL_MON={
 slime:{n:'Slime',m:[1.1,.9,1,95],sk:[rlSk('Gloop',{m:3.0,fx:[['slow',1,20]]}),rlSk('Split Splash',{cd:4,tg:'eA',m:1.4})]},
 wolf:{n:'Wolf',m:[.9,1.15,.85,112],sk:[rlSk('Pounce',{m:3.4}),rlSk('Howl',{cd:4,tg:'aA',fx:[['atkUp',2]]})]},
 treant:{n:'Treant',m:[1.4,.8,1.2,88],sk:[rlSk('Branch Swat',{m:3.2}),rlSk('Timber',{cd:4,tg:'eA',m:1.3})]},
 owl:{n:'Owl',m:[.9,1,.9,115],sk:[rlSk('Feather Storm',{m:1.3,h:3}),rlSk('Cyclone',{cd:4,tg:'eA',m:1.2,fx:[['atbDown',20,50]]})]},
 imp:{n:'Imp',m:[.85,1.2,.8,108],sk:[rlSk('Firebolt',{m:3.4,fx:[['burn',2,25]]}),rlSk('Snatch',{cd:4,m:2,fx:[['defBreak',2,40]]})]},
 drake:{n:'Drake',m:[1.2,1.15,1,100],sk:[rlSk('Tail Whip',{m:3.6}),rlSk('Breath',{cd:4,tg:'eA',m:1.9,fx:[['slow',1,30]]})]},
 // only the boss of Tidecrest; his fight has its own rules (realm-tide.js)
 leviathan:{n:'Leviathan',m:[1.2,1.15,1,100],sk:[rlSk('Riptide Bite',{m:3.3,fx:[['soak',2,40]]}),rlSk('Dive',{cd:4,tg:'self',fx:[]})]},
 // only the boss of Frostfall Heights; his fight and his skills are in realm-frost.js
 frostfang:{n:'Frostfang',m:[1.2,1.15,1,100],sk:[rlSk('Ice Claw',{m:2.6}),rlSk('Frost Breath',{cd:4,tg:'eA',m:.9})]},
 // only the boss of Lumen Spires; his fight and his skills are in realm-lumen.js
 arbiter:{n:'Arbiter',m:[1,1.1,.9,106],sk:[rlSk('Sentence',{m:3.4}),rlSk('Order in Court',{cd:4,tg:'self',fx:[]})]},
 // only the boss of Hollowmere; his fight and his skills are in realm-mere.js
 wraith:{n:'Wraith',m:[1,1.1,.9,106],sk:[rlSk('Cold Quill',{m:3.4}),rlSk('Wipe Out',{cd:4,m:1.5})]},
 golem:{n:'Golem',m:[1.5,.9,1.4,85],sk:[rlSk('Slam',{m:3.4,sc:'def',fx:[['stun',1,15]]}),rlSk('Harden',{cd:4,tg:'self',fx:[['defUp',2],['shield',20,2]]})]},
 crab:{n:'Crab',m:[1.2,1,1.3,92],sk:[rlSk('Pinch',{m:3.3,fx:[['defBreak',1,25]]}),rlSk('Shell Up',{cd:4,tg:'self',fx:[['shield',20,2]]})]},
 wisp:{n:'Wisp',m:[.8,1.05,.8,116],sk:[rlSk('Flicker',{m:3.2}),rlSk('Glow',{cd:4,tg:'aA',fx:[['heal',12]]})]},
 specter:{n:'Specter',m:[1,1.1,.9,106],sk:[rlSk('Chill Touch',{m:3.4,fx:[['seal',1,20]]}),rlSk('Grave Grasp',{cd:4,tg:'eA',m:1.5,fx:[['atkBreak',2,30]]})]},
 // Boone's practice fight (realm-drill.js), in no land and no list. Its third skill comes with a warning, as a boss's does
 dummy:{n:'Practice dummy',m:[1,1,1,90],sk:[rlSk('Stone Swat',{m:3}),{n:'Wobble',pas:'none',fx:[]},rlSk('Whirl',{cd:5,tg:'eA',m:3})]},
 inkling:{n:'Inkling',m:[.95,1.1,.9,104],sk:[rlSk('Ink Spit',{m:3.4,fx:[['slow',1,30]]}),rlSk('Blot Out',{cd:4,m:2.4,fx:[['seal',1,40]]})]},
 papergolem:{n:'Paper Golem',m:[1.6,1,1.2,90],sk:[rlSk('Page Slam',{m:3.5}),rlSk('Reshuffle',{cd:4,tg:'self',fx:[['shield',20,2],['regen',2]]})]},
};
const RL_BOSS_SK=el=>rlSk('Cataclysm',{cd:5,tg:'eA',m:2.6,fx:[[{fire:'burn',water:'slow',wind:'atbDown',light:'atkBreak',dark:'stun'}[el],el==='wind'?40:el==='dark'?1:2,el==='dark'?30:50]]});

/* ---------- world ----------
   regions unlock when every boss listed in `req` has been beaten.
   node types: town, battle, elite, boss, chest, shrine, dungeon, tower */
const RL_REG={
 g:{n:'Greenhollow Fields',el:'wind',lv:'1–8',req:[],pool:[['slime','wind'],['wolf','wind'],['treant','wind'],['owl','wind'],['slime','water'],['wolf','fire'],['golem','wind']],tint:'#2f6b3a',d:'Rolling meadows where the first pages of the Archive fell.'},
 e:{n:'Emberpeak Crags',el:'fire',lv:'9–13',req:['g8'],pool:[['imp','fire'],['drake','fire'],['golem','fire'],['slime','fire'],['wolf','fire'],['imp','wind']],tint:'#7a2a14',d:'Volcanic ridges glowing with molten ink.'},
 t:{n:'Tidecrest Coast',el:'water',lv:'9–13',req:['g8'],pool:[['crab','water'],['slime','water'],['wisp','water'],['specter','water'],['drake','water'],['crab','fire']],tint:'#14507a',d:'Reefs and sunken ruins along a stormy shore.'},
 l:{n:'Lumen Spires',el:'light',lv:'19–24',req:['e8','t8'],pool:[['wisp','light'],['owl','light'],['golem','light'],['specter','light'],['drake','light']],tint:'#8a7420',d:'Crystal towers that bend sunlight into song.'},
 d:{n:'Hollowmere',el:'dark',lv:'19–24',req:['e8','t8'],pool:[['specter','dark'],['inkling','dark'],['wolf','dark'],['imp','dark'],['owl','dark']],tint:'#3a1f6b',d:'A misty bog where the Blank first seeped in.'},
 s:{n:'Frostfall Heights',el:'water',lv:'28–34',req:['l8','d8'],pool:[['golem','water'],['wolf','water'],['owl','light'],['drake','water'],['specter','light'],['wisp','water']],tint:'#8fb0c8',d:'Snowfields so quiet that lost words freeze in the air.'},
 a:{n:'The Grand Archive',el:'light',lv:'34–45',req:['s8'],pool:[['papergolem','light'],['papergolem','dark'],['inkling','dark'],['drake','fire'],['wisp','water'],['golem','wind'],['specter','light']],tint:'#5a4a3a',d:'The great library at the heart of the Realm.'}
};
const rlNode=(id,n,x,y,t,o)=>Object.assign({id,n,x,y,t,reg:id[0]},o||{});
const RL_NODES=[
 rlNode('g0','Orcutt Village',190,1250,'town'),rlNode('g1','Meadow Path',310,1175,'battle',{lv:1}),rlNode('g2','Whispering Brook',440,1265,'battle',{lv:2}),
 rlNode('g3','Old Windmill',330,1050,'chest',{loot:{stones:1,gold:1500,gear:'rare'}}),rlNode('g4','Sprout Grove',580,1168,'battle',{lv:4}),
 rlNode('g5','Hilltop Shrine',470,1010,'shrine',{buff:['hpP',4]}),rlNode('g6','Gale Hollow',640,1030,'dungeon'),rlNode('g7','Bramble Thicket',699,1216,'elite',{lv:7}),
 rlNode('g8','Thornback Den',788,1061,'boss',{lv:8,boss:['treant','wind','Thornback the Elder']}),
 rlNode('e0','Cinder Gate',960,1160,'battle',{lv:9}),rlNode('e1','Ashfall Road',1110,1260,'battle',{lv:10}),rlNode('e2','Smolder Camp',1180,1100,'town'),
 rlNode('e3','Lava Steps',1310,1250,'battle',{lv:11}),rlNode('e4','Obsidian Cache',1250,975,'chest',{loot:{stones:1,gold:4000,gear:'epic'}}),
 rlNode('e5','Flame Shrine',1430,1100,'shrine',{buff:['atkP',4]}),rlNode('e6','Magma Forge',1530,1265,'dungeon'),rlNode('e7','Scorchwing Roost',1610,1060,'elite',{lv:12}),
 rlNode('e8','Pyre Colossus',1772,1125,'boss',{lv:13,boss:['golem','fire','The Pyre Colossus']}),
 rlNode('t0','Shoreline Trail',430,870,'battle',{lv:9}),rlNode('t1','Saltwind Docks',250,790,'town'),rlNode('t2','Coral Shallows',430,705,'battle',{lv:10}),
 rlNode('t3','Sunken Bell',220,620,'chest',{loot:{stones:1,gold:4000,gear:'epic'}}),rlNode('t4','Kelp Maze',580,620,'battle',{lv:11}),
 rlNode('t5','Tide Shrine',380,540,'shrine',{buff:['defP',4]}),rlNode('t6','Abyss Grotto',660,770,'dungeon'),rlNode('t7','Stormcaller Reef',620,470,'elite',{lv:12}),
 rlNode('t8',"Leviathan's Maw",528,363,'boss',{lv:13,boss:['leviathan','water','The Leviathan']}),
 rlNode('l0','Dawn Stair',1647,782,'battle',{lv:19}),rlNode('l1','Radiant Terrace',1500,700,'battle',{lv:20}),rlNode('l2','Sunspire',1720,620,'town'),
 rlNode('l3','Prism Garden',1340,610,'chest',{loot:{stones:1,gold:9000,gear:'legendary'}}),rlNode('l4','Choir of Glass',1560,500,'battle',{lv:21}),
 rlNode('l5','Light Shrine',1800,450,'shrine',{buff:['spd',3]}),rlNode('l6','Gleaming Vault',1380,420,'dungeon'),rlNode('l7',"Seraph's Watch",1640,300,'elite',{lv:23}),
 rlNode('l8','The Gilded Arbiter',1443,147,'boss',{lv:24,boss:['arbiter','light','The Gilded Arbiter']}),
 rlNode('d0','Gloomwood Edge',480,330,'battle',{lv:19}),rlNode('d1','Lantern Hamlet',290,300,'town'),rlNode('d2','Whisper Bog',630,255,'battle',{lv:20}),
 rlNode('d3','Forgotten Crypt',170,180,'chest',{loot:{stones:1,gold:9000,gear:'legendary'}}),rlNode('d4','Moonless Path',420,170,'battle',{lv:21}),
 rlNode('d5','Shadow Shrine',650,110,'shrine',{buff:['cr',3]}),rlNode('d6','Night Archive',290,75,'dungeon'),rlNode('d7',"Hollow Knight's Rest",774,208,'elite',{lv:23}),
 rlNode('d8','The Eraser Wraith',527,10,'boss',{lv:24,boss:['wraith','dark','The Eraser Wraith']}),
 rlNode('s0','Frostgate Pass',900,70,'battle',{lv:28}),rlNode('s1','Icicle Hollow',1060,60,'battle',{lv:29}),rlNode('s2','Hearthfrost',980,-60,'town'),
 rlNode('s3','Frozen Cache',1200,60,'chest',{loot:{stones:2,gold:14000,gear:'legendary'}}),rlNode('s4','Snowdrift Trail',1132,-67,'battle',{lv:30}),
 rlNode('s5','Aurora Shrine',850,-110,'shrine',{buff:['defP',3]}),rlNode('s6','Glacier Vault',1000,-210,'dungeon'),rlNode('s7','Howling Ridge',1217,-167,'elite',{lv:32}),
 rlNode('s8','Frostfang the Snowbound',1122,-220,'boss',{lv:34,boss:['frostfang','water','Frostfang the Snowbound']}),
 rlNode('a0','Archive Steps',1000,830,'battle',{lv:34}),rlNode('a1','Hall of Records',875,710,'battle',{lv:36}),rlNode('a2','Scriptorium',1110,700,'town'),
 rlNode('a3','Vault of Lost Pages',1000,600,'chest',{loot:{stones:2,gold:20000,gear:'legendary'}}),rlNode('a4','Index Corridors',880,520,'battle',{lv:38}),
 rlNode('a5','Great Shrine',1120,520,'shrine',{buff:['hpP',3]}),rlNode('a6','Tower of Trials',1012,420,'tower'),rlNode('a7',"Librarian's Sentinel",900,340,'elite',{lv:41}),
 rlNode('a8','The Blank',1154,313,'boss',{lv:45,boss:['papergolem','dark','The Blank']}),rlNode('a9','The Unwritten Wing',1230,440,'dungeon'),
];
const RL_N=Object.fromEntries(RL_NODES.map(n=>[n.id,n]));
// the roads: from, to, and the points a road bends at on the way (map units), where it has to go around a camp
// Every land's boss lives at the end of a short path of its own: the roads meet a little before its shrine (the last point) and lead on from there
const RL_EDGES=[
 ['g0','g1'],['g1','g2'],['g1','g3'],['g3','g5'],['g2','g4'],['g4','g5'],['g5','g6'],['g4','g7'],['g4','g8',[800,1120]],['g7','g8',[800,1120]],['g6','g8',[800,1120]],
 ['g8','e0',[800,1120]],['g5','t0'],
 ['e0','e1'],['e0','e2'],['e1','e2'],['e2','e3'],['e2','e4'],['e3','e5'],['e4','e5'],['e5','e6'],['e5','e7'],['e3','e6'],['e6','e8',[1760,1180]],['e7','e8',[1760,1180]],
 ['t0','t1'],['t0','t2'],['t1','t3'],['t2','t3'],['t2','t4'],['t3','t5'],['t4','t5'],['t4','t6'],['t4','t7'],['t5','t8',[450,420]],['t7','t8',[450,420]],
 ['e7','l0'],['t8','d0',[450,420]],
 ['l0','l1'],['l0','l2'],['l1','l3'],['l1','l4'],['l2','l4'],['l2','l5'],['l3','l6'],['l4','l6'],['l4','l7'],['l5','l7'],['l7','l8',[1460,200]],['l6','l8',[1460,200]],
 ['d0','d1'],['d0','d2'],['d1','d3'],['d1','d4'],['d2','d4'],['d2','d7',[685,215]],['d4','d5'],['d3','d6'],['d4','d6'],['d5','d8',[560,55]],['d5','d7'],['d7','d8',[560,55]],
 ['s0','s1'],['s0','s2'],['s0','s5'],['s1','s2'],['s1','s3'],['s1','s4'],['s2','s5'],['s2','s6'],['s4','s6'],['s4','s7'],['s6','s8',[1130,-290]],['s7','s8',[1130,-290]],
 ['d7','s0'],['l8','s3',[1460,200]],
 ['l3','a2'],['d7','a1',[803,277]],
 ['a0','a1'],['a0','a2'],['a1','a3'],['a2','a3'],['a3','a4'],['a3','a5'],['a4','a7'],['a3','a6'],['a6','a8',[1090,320]],['a7','a8',[961,375],[1025,375],[1090,320]],['a5','a8',[1090,320]],['a5','a9'],['a9','a8',[1090,320]],
];
const RL_DUNGEON={g6:{el:'wind',sets:['swift','focus','vigor']},e6:{el:'fire',sets:['fury','blade','vampire']},t6:{el:'water',sets:['guard','endure','vigor']},l6:{el:'light',sets:['swift','blade','guard']},d6:{el:'dark',sets:['vampire','fury','focus']},s6:{el:'water',sets:['endure','focus','blade']}};
const RL_DUNGEON_TIERS=[{n:'Floor I',lv:6},{n:'Floor II',lv:14},{n:'Floor III',lv:22},{n:'Floor IV',lv:32},{n:'Floor V',lv:42}];

/* ---------- quests ---------- */
const RL_QUESTS=[
 {id:'q16',at:'a2',n:'Climb the Tower',d:'Reach floor 10 of the Tower of Trials.',goal:{t:'tower',n:10},rw:{stones:3,find:['a',6]}},
];
const RL_DAILY=[
 {id:'dw',n:'Win 3 battles',goal:{t:'winAny',n:3},rw:{tomes:1}},
 {id:'dm',n:'Answer 5 questions right',goal:{t:'math',n:5},rw:{stones:1}},
 {id:'da',n:'Win an arena battle',goal:{t:'arena',n:1},rw:{tomes:1}},
 {id:'ds',n:'Summon a champion',goal:{t:'summon',n:1},rw:{gold:2000}},
 {id:'du',n:'Upgrade gear twice',goal:{t:'upgrade',n:2},rw:{tomes:1}},
 {id:'dd',n:'Clear a labyrinth',goal:{t:'dungeon',n:1},rw:{tomes:2}},
 {id:'dk',n:'Defeat 15 monsters',goal:{t:'killAny',n:15},rw:{gold:3000}},
];

/* ---------- gear ---------- */
// 12 places on a creature. 0-5 are trinkets, 6-11 are battle gear. A saved piece keeps the number of the slot it dropped as (g.s);
// the two earring places take either kind of earring, and the two ring places either kind of ring.
const RL_SLOTS=[
 {n:'Earring',at:'Earring 1',fit:[0,5],main:['atk']},{n:'Belt',fit:[1],main:['spd','hpP','atkP','defP']},{n:'Ring',at:'Ring 2',fit:[2,4],main:['def']},
 {n:'Necklace',fit:[3],main:['cr','cd','hpP','atkP','defP']},{n:'Ring',at:'Ring 1',fit:[2,4],main:['hp']},{n:'Earring',at:'Earring 2',fit:[0,5],main:['acc','res','hpP','atkP','defP']},
 {n:'Weapon',bg:1,fit:[6],main:['atk']},{n:'Helm',bg:1,fit:[7],main:['hp']},{n:'Chest',bg:1,fit:[8],main:['def']},
 {n:'Gloves',bg:1,fit:[9],main:['cr','acc']},{n:'Legs',bg:1,fit:[10],main:['hpP','defP']},{n:'Boots',bg:1,fit:[11],main:['spd']}
];
const RL_BATTLE=[6,7,8,9,10,11],RL_TRINKET=[3,0,4,1,5,2]; // the order they show in
const RL_BGK=.25; // battle gear starts like a trinket, but its upgrades and bonus stats add a quarter as much: its strength is in the set bonuses
const RL_GSTAT={hp:{main:[9,4.5],sub:[4,12]},atk:{main:[1,.45],sub:[1,2]},def:{main:[1,.45],sub:[1,2]},hpP:{main:[5,1.8],sub:[3,7]},atkP:{main:[5,1.8],sub:[3,7]},defP:{main:[5,1.8],sub:[3,7]},spd:{main:[4,1.3],sub:[2,5]},cr:{main:[4,1.3],sub:[2,5]},cd:{main:[6,2.2],sub:[3,6]},acc:{main:[5,1.8],sub:[3,7]},res:{main:[5,1.8],sub:[3,7]}};
const RL_SUBKEYS=['hp','atk','def','hpP','atkP','defP','spd','cr','cd','acc','res'];
const RL_SETS={
 swift:{n:'Swift',pcs:4,b:{spdP:25},d:'+25% SPD',c:'#4fd17a'},fury:{n:'Fury',pcs:4,b:{cd:40},d:'+40% Crit Dmg',c:'#ff6a3d'},
 vampire:{n:'Vampire',pcs:4,b:{steal:25},d:'Heal 25% of damage dealt',c:'#c23a5a'},vigor:{n:'Vigor',pcs:2,b:{hpP:15},d:'+15% HP',c:'#38d39f'},
 guard:{n:'Guard',pcs:2,b:{defP:15},d:'+15% DEF',c:'#3da5ff'},blade:{n:'Blade',pcs:2,b:{cr:12},d:'+12% Crit Rate',c:'#ffd96a'},
 focus:{n:'Focus',pcs:2,b:{acc:20},d:'+20% Accuracy',c:'#b970ff'},endure:{n:'Endure',pcs:2,b:{res:20},d:'+20% Resist',c:'#9fd6ff'},
 // battle gear: one set per region (reg). b is the 2-piece stat; the 4 and 6-piece bonuses (d4, d6) are rules in realm-core.js
 thornwood:{n:'Thornwood',reg:'g',pcs:2,b:{hpP:10},d:'+10% HP',d4:'Starts each battle with Regen for 2 turns',d6:'Enemies that hit the wearer have a 25% chance to be Seeded, which heals your team',c:'#7fc45a',for:'Tanks and beginners'},
 emberforged:{n:'Emberforged',reg:'e',pcs:2,b:{atkP:10},d:'+10% ATK',d4:'Attacks have a 20% chance to Burn',d6:'+25% damage to Burning enemies',c:'#ff7a3a',for:'Attackers'},
 tidecaller:{n:'Tidecaller',reg:'t',pcs:2,b:{res:10},d:'+10% Resist',d4:'Healing is 15% stronger',d6:'Your team gets a small Shield at the start of every wave',c:'#4ab4f0',for:'Healers'},
 sunspire:{n:'Sunspire',reg:'l',pcs:2,b:{cr:8},d:'+8% Crit Rate',d4:'A critical hit moves the wearer\u2019s next turn 15% closer (once per skill)',d6:'Starts each battle with Immunity for 2 turns',c:'#ffd96a',for:'Crit attackers'},
 duskweave:{n:'Duskweave',reg:'d',pcs:2,b:{spdP:8},d:'+8% SPD',d4:'Starts each battle Veiled until its first turn ends',d6:'The first hit of each battle always crits, for 30% more damage',c:'#a98bff',for:'Fast attackers'},
 frostbound:{n:'Frostbound',reg:'s',pcs:2,b:{defP:12},d:'+12% DEF',d4:'Enemies that hit the wearer have a 30% chance to be Chilled',d6:'Once per battle, survives a knockout with 1 HP and Freezes the attacker',c:'#a8dcff',for:'Defenders'},
 archivist:{n:'Archivist',reg:'a',pcs:2,b:{acc:10},d:'+10% Accuracy',d4:'Strong skills after a right answer get 10% stronger',d6:'Three strong skills without a wrong answer make every skill of the wearer ready',c:'#e8c88a',for:'Any creature'}
};
// starter gear: one named set per region (find), left by that region's monsters and given for its quests. Weaker than crafted gear:
// common or rare only, up to +6, and small bonuses for 2 (b) and 4 (b4) pieces. n: names by slot, drop: which monster leaves which slots
const RL_FOUND={
 wayfarer:{n:'Wayfarer',find:'g',b:{hpP:4},d:'+4% HP',b4:{defP:4},d4:'+4% DEF',c:'#c2a878',drop:{slime:[3,2],wolf:[6,11],treant:[8,1],owl:[7,0],golem:[9,10]},names:{6:'Cudgel',7:'Hood',8:'Vest',9:'Mitts',10:'Trousers',11:'Boots',3:'Charm',1:'Rope Belt',0:'Earring',2:'Ring'}},
 cinderhide:{n:'Cinderhide',find:'e',b:{atkP:4},d:'+4% ATK',b4:{cd:6},d4:'+6% Crit Dmg',c:'#b5654a',drop:{imp:[6,0],drake:[8,3],golem:[7,10],slime:[9,2],wolf:[11,1]},names:{6:'Cleaver',7:'Cap',8:'Jerkin',9:'Grips',10:'Leggings',11:'Treads',3:'Fang Necklace',1:'Belt',0:'Stud',2:'Band'}},
 saltworn:{n:'Saltworn',find:'t',b:{res:4},d:'+4% Resist',b4:{hpP:4},d4:'+4% HP',c:'#6d9fae',drop:{crab:[8,9],slime:[11,1],wisp:[0,3],specter:[7,10],drake:[6,2],leviathan:[6,2]},names:{6:'Cutlass',7:'Bandana',8:'Coat',9:'Gloves',10:'Breeches',11:'Waders',3:'Shell Necklace',1:'Sash',0:'Hoop',2:'Ring'}},
 pilgrim:{n:'Pilgrim',find:'l',b:{acc:4},d:'+4% Accuracy',b4:{cr:3},d4:'+3% Crit Rate',c:'#d8cfa6',drop:{wisp:[0,3],owl:[7,9],golem:[8,10],specter:[6,1],arbiter:[6,1],drake:[11,2]},names:{6:'Staff',7:'Circlet',8:'Robe',9:'Wraps',10:'Leggings',11:'Sandals',3:'Pendant',1:'Sash',0:'Bell Earring',2:'Band'}},
 mistwalker:{n:'Mistwalker',find:'d',b:{spdP:3},d:'+3% SPD',b4:{cr:3},d4:'+3% Crit Rate',c:'#8b83a8',drop:{specter:[8,0],wraith:[8,0],inkling:[9,3],wolf:[11,10],imp:[6,2],owl:[7,1]},names:{6:'Knife',7:'Cowl',8:'Cloak',9:'Wraps',10:'Leggings',11:'Soft Boots',3:'Amulet',1:'Cord',0:'Drop Earring',2:'Ring'}},
 trapper:{n:'Trapper',find:'s',b:{defP:4},d:'+4% DEF',b4:{hpP:4},d4:'+4% HP',c:'#a3b3bd',drop:{golem:[8],wolf:[11,9],owl:[7,0],drake:[6,1],frostfang:[6,1],specter:[10,2],wisp:[3]},names:{6:'Hatchet',7:'Fur Hat',8:'Parka',9:'Mittens',10:'Snow Trousers',11:'Snow Boots',3:'Tooth Necklace',1:'Belt',0:'Earring',2:'Ring'}},
 scribe:{n:'Scribe',find:'a',b:{acc:4},d:'+4% Accuracy',b4:{atkP:4},d4:'+4% ATK',c:'#b59c78',drop:{papergolem:[8,10],inkling:[6,3],drake:[11],wisp:[0,9],golem:[1],specter:[7,2]},names:{6:'Letter Opener',7:'Cap',8:'Gown',9:'Gloves',10:'Trousers',11:'Slippers',3:'Seal',1:'Satchel Belt',0:'Ink-drop Earring',2:'Signet'}}
};
for(const k in RL_FOUND)RL_SETS[k]={...RL_FOUND[k],pcs:2};
const RL_FSETS=Object.keys(RL_FOUND),rlFindSet=reg=>RL_FSETS.find(k=>RL_FOUND[k].find===reg);
const RL_FTYPES=[6,7,8,9,10,11,3,1,0,2],rlType=s=>s===5?0:s===4?2:s; // both kinds of earring share a name, and both kinds of ring
// what each region's crafted pieces are called
const RL_PIECES={
 thornwood:{6:'Spear',7:'Antler Helm',8:'Barkplate',9:'Vine Gloves',10:'Root Greaves',11:'Moss Boots'},
 emberforged:{6:'Greataxe',7:'Horned Helm',8:'Chestplate',9:'Gauntlets',10:'Greaves',11:'Sabatons'},
 tidecaller:{6:'Trident',7:'Coral Crown',8:'Scale Vest',9:'Pearl Gloves',10:'Wave Leggings',11:'Tide Boots'},
 sunspire:{6:'Scepter',7:'Halo Helm',8:'Sunplate',9:'Radiant Gloves',10:'Gilded Leggings',11:'Dawn Boots'},
 duskweave:{6:'Sickle',7:'Cowl',8:'Shroud',9:'Shadow Wraps',10:'Night Leggings',11:'Silent Boots'},
 frostbound:{6:'Warhammer',7:'Ice Crown',8:'Glacier Plate',9:'Frost Fists',10:'Icicle Greaves',11:'Snow Treads'},
 archivist:{6:'Quill Lance',7:'Laurel',8:'Page Mantle',9:'Ink Gloves',10:'Folio Leggings',11:'Library Boots'}};
const rlPieceName=(set,s)=>{const S=RL_SETS[set],N=S.find?S.names:RL_PIECES[set];return`${S.n} ${N&&N[rlType(s)]||RL_SLOTS[s].n}`},rlGearName=g=>rlPieceName(g.set,g.s);
const RL_TSETS=Object.keys(RL_SETS).filter(k=>!RL_SETS[k].reg&&!RL_SETS[k].find),RL_BSETS=Object.keys(RL_SETS).filter(k=>RL_SETS[k].reg);
const rlRegSet=reg=>RL_BSETS.find(k=>RL_SETS[k].reg===reg);
// the land whose materials make each labyrinth set's jewelry and belt. A piece to craft is {reg, s, set}: set only for these, and s is its kind (rlType)
const RL_JEWEL={vigor:'g',blade:'e',guard:'t',swift:'l',vampire:'d',endure:'s',fury:'a',focus:'a'},RL_JKINDS=[3,1,0,2],rlMakeSet=x=>x.set||rlRegSet(x.reg);
// what its main stat can be, and the place that goes with it: the two kinds of earring and of ring are one piece at the bench
const rlMains=s=>s===0?[...RL_SLOTS[0].main,...RL_SLOTS[5].main]:s===2?[...RL_SLOTS[2].main,...RL_SLOTS[4].main]:RL_SLOTS[s].main,rlSlotFor=(s,m)=>s===0&&!RL_SLOTS[0].main.includes(m)?5:s===2&&!RL_SLOTS[2].main.includes(m)?4:s;
const RL_GRAR=['common','rare','epic','legendary'];
