"use strict";
/* ================================================================
   SKILL ICONS: a white glyph on the hero's colour, one per skill.
   Glyphs are drawn on a 24×24 grid. RL_SKICON maps skill names to
   glyphs; anything unlisted falls back to a glyph picked from what
   the skill does.
   ================================================================ */
const RL_GLYPH={
  sword:'<path d="M19.5 4.5l-.8 3.6-8.6 8.6-2.8-2.8 8.6-8.6z"/><path d="M5.6 13.2l5.2 5.2M4 20l3.2-3.2"/>',
  fireball:'<circle cx="15" cy="9" r="4.5"/><path d="M11.8 12.2L4 20M10.5 8.5L5 11M15.5 13.5L13 19"/>',
  shield:'<path d="M12 3l7 2.8v5.4c0 4.6-3 7.9-7 9.8-4-1.9-7-5.2-7-9.8V5.8z"/>',
  shieldflame:'<path d="M12 3l7 2.8v5.4c0 4.6-3 7.9-7 9.8-4-1.9-7-5.2-7-9.8V5.8z"/><path d="M12 8c.5 2 2.5 3 2.5 5a2.5 2.5 0 0 1-5 0c0-1 .5-1.6 1-2.2.2.8.7 1.2 1.2 1.2 0-1.4-.4-2.4.3-4z"/>',
  shieldrune:'<path d="M12 3l7 2.8v5.4c0 4.6-3 7.9-7 9.8-4-1.9-7-5.2-7-9.8V5.8z"/><path d="M12 8v8M8.8 10l6.4 4M8.8 14l6.4-4"/>',
  guard:'<path d="M12 3l7 2.8v5.4c0 4.6-3 7.9-7 9.8-4-1.9-7-5.2-7-9.8V5.8z"/><path d="M12 8.5v7M8.5 12h7"/>',
  wall:'<path d="M3 20h18V8H3zM3 14h18M8 8v6M16 8v6M12 14v6M3 8l2-4h14l2 4"/>',
  thrust:'<path d="M3.5 20.5L14.5 9.5"/><path d="M14.5 9.5l1.2-4.6 4.6-1.2-1.2 4.6z"/><path d="M11 9.5l3.5 3.5"/>',
  wave:'<path d="M2.5 15c2.5-4 5.5-4 8 0s5.5 4 8 0c1-1.6 2-2.4 3-2.6"/><path d="M2.5 9.5c2.5-4 5.5-4 8 0s5.5 4 8 0"/>',
  swirl:'<path d="M12 12a2 2 0 1 1 2 2 4 4 0 1 1-4-4 6 6 0 1 1-6 6"/><path d="M20.5 9.5A9 9 0 0 0 9 3.2"/>',
  quake:'<path d="M2.5 19.5h19"/><path d="M12 19.5l-1.5-4 2.5-2.5-2-4 1.5-4.5M6 19.5l-1-3M18 19.5l1-3"/><path d="M5 9l-2-1.5M19 9l2-1.5M7 5.5L6 3.5M17 5.5l1-2"/>',
  crystal:'<path d="M12 2.5l5 6-5 13-5-13z"/><path d="M7 8.5h10M12 2.5v19"/>',
  shards:'<path d="M6 4l2.5 4L6 13 3.5 8z"/><path d="M14 3l3 5-3 6-3-6z"/><path d="M11 13l3 4.5-3 4-3-4z"/>',
  dash:'<path d="M2.5 8h7M2.5 12h10M2.5 16h7"/><path d="M14 5.5L20.5 12 14 18.5"/>',
  blades:'<path d="M3 11l5-5 1.5 1.5L5 12z"/><path d="M9.5 14.5l5-5 1.5 1.5-4.5 4.5z"/><path d="M16 18l5-5"/><path d="M3 11l-0.5 1.5M9.5 14.5L9 16M16 18l-.5 1.5"/>',
  moon:'<path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/><path d="M17 3.5v3M15.5 5h3"/>',
  vine:'<path d="M5 20C5 11 10.5 5.5 20 4c-1.5 9.5-7 15-15 16z"/><path d="M5 20l9.5-9.5M9 14.5H12.5M11.5 12V9"/>',
  spore:'<circle cx="8" cy="14" r="3.5"/><circle cx="15.5" cy="11.5" r="4.5"/><circle cx="6" cy="6" r="1.2"/><circle cx="12" cy="4" r="1"/><circle cx="19" cy="4.5" r="1.2"/><circle cx="18" cy="19" r="1.2"/>',
  bloom:'<circle cx="12" cy="10" r="1.8"/><circle cx="12" cy="5.6" r="2.4"/><circle cx="16.2" cy="8.6" r="2.4"/><circle cx="14.6" cy="13.4" r="2.4"/><circle cx="9.4" cy="13.4" r="2.4"/><circle cx="7.8" cy="8.6" r="2.4"/><path d="M12 16v5M12 19.5c1.4-1.6 3-2 4.5-1.6"/>',
  gear:'<circle cx="12" cy="12" r="3"/><path d="M12 3v2.5M12 18.5V21M3 12h2.5M18.5 12H21M5.6 5.6l1.8 1.8M16.6 16.6l1.8 1.8M5.6 18.4l1.8-1.8M16.6 7.4l1.8-1.8"/><circle cx="12" cy="12" r="6.5"/>',
  ricochet:'<path d="M3 17l5-9 5 8 4-7"/><path d="M13.5 8.5l3.5.5.5-3.5"/><circle cx="8" cy="8" r="1"/><circle cx="13" cy="16" r="1"/>',
  burst:'<path d="M12 2.5l1.8 5.4 5.4-2-3.2 4.8 5 2.8-5.7.6.8 5.6L12 15.8l-4.1 3.9.8-5.6-5.7-.6 5-2.8-3.2-4.8 5.4 2z"/>',
  soundwave:'<path d="M4 9.5v5"/><path d="M8 7a7 7 0 0 1 0 10M12 4.5a11 11 0 0 1 0 15M16 2.5a14 14 0 0 1 0 19"/>',
  ring:'<circle cx="12" cy="12" r="2.2"/><circle cx="12" cy="12" r="5.6"/><path d="M3.5 8.5a9.5 9.5 0 0 1 3-4M20.5 8.5a9.5 9.5 0 0 0-3-4M3.5 15.5a9.5 9.5 0 0 0 3 4M20.5 15.5a9.5 9.5 0 0 1-3 4"/>',
  bell:'<path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l2 2H4z"/><path d="M10 21h4M12 3v2"/>',
  snow:'<path d="M12 2.5v19M3.8 7.2l16.4 9.6M3.8 16.8l16.4-9.6"/><path d="M9.5 4l2.5 2 2.5-2M9.5 20l2.5-2 2.5 2"/>',
  icicle:'<path d="M5 4h14l-7 17z"/><path d="M9 4l3 8 3-8"/>',
  note:'<path d="M9 18V5.5l11-2V16"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/><path d="M9 9.5l11-2"/>',
  drum:'<ellipse cx="12" cy="9" rx="8" ry="3"/><path d="M4 9v7c0 1.7 3.6 3 8 3s8-1.3 8-3V9"/><path d="M4 9l16 7M20 9L4 16"/><path d="M15 2.5l3 4M9 2.5l-3 4"/>',
  arrow:'<path d="M5 19L19 5"/><path d="M12.5 5H19v6.5"/><path d="M3.5 15.5l5 5M6 13.5l4.5 4.5"/>',
  arrows3:'<path d="M3 15L13 5M7 19L17 9M11 21l9-9"/><path d="M9 5h4v4M13 9h4v4M16 12h4v4"/>',
  rain:'<path d="M6 3v12M12 5v14M18 3v12"/><path d="M3.5 12.5L6 15l2.5-2.5M9.5 16.5L12 19l2.5-2.5M15.5 12.5L18 15l2.5-2.5"/>',
  sweep:'<path d="M4 16a9 9 0 0 1 15-8"/><path d="M14.5 4.5l4.5 3.5-3.5 4.5"/><path d="M3 20h18"/>',
  rock:'<path d="M4 16.5c-1-3.5 1-7.5 4.5-9 3-1.3 7-.6 9.5 1.8 2.3 2.2 2.8 5.5 1.5 8.2-1 .8-2.5 1-4.5 1H7c-1.4 0-2.5-.8-3-2z"/><path d="M10 7.8l1.5 3.4-2 2.8M11.5 11.2l3.5 1.3"/><circle cx="20" cy="5" r="1.2"/><circle cx="16" cy="3.5" r=".9"/>',
  shovel:'<path d="M14 10L20 4M17.5 2.5l4 4"/><path d="M14 10l-1.5-1.5-7 7 0 4.5 4.5 0 7-7z"/>',
  drop:'<path d="M12 3s6.5 7.2 6.5 11.5a6.5 6.5 0 0 1-13 0C5.5 10.2 12 3 12 3z"/><path d="M9 14.5a3 3 0 0 0 3 3"/>',
  flame:'<path d="M12 2.5c1 4.3 6.5 6.2 6.5 11.5a6.5 6.5 0 0 1-13 0c0-3.4 2-4.6 3.2-6.6.2 2.2 1.3 3.3 2.5 3.3 0-3.4-1-5.5.8-8.2z"/>',
  bolt:'<path d="M13.5 2L5 13.5h6.5L10 22l9-12.5h-6.5z"/>',
  tornado:'<path d="M3 4h18M5 8h14M8 12h10M10 16h6M11 20h3"/>',
  star:'<path d="M12 2.8l2.8 6 6.4.7-4.8 4.4 1.4 6.4L12 17l-5.8 3.3 1.4-6.4-4.8-4.4 6.4-.7z"/>',
  sigil:'<circle cx="12" cy="12" r="9"/><path d="M12 5l2 5.2 5.5.4-4.2 3.4 1.4 5.3L12 16.3l-4.7 3 1.4-5.3-4.2-3.4 5.5-.4z"/>',
  rift:'<ellipse cx="12" cy="12" rx="4.5" ry="9"/><path d="M12 7.5c2 1.5 2 7.5 0 9M2.5 12h3M18.5 12h3M4 5.5l2.5 2M20 18.5l-2.5-2"/>',
  feather:'<path d="M20 4C10.5 4 5 10.5 5 19c8.5 0 15-5.5 15-15z"/><path d="M5 19L16 8M9 11.5h4.5M7.5 15H12"/>',
  fang:'<path d="M3.5 5.5h17"/><path d="M6.5 5.5l2 11 2-11M13.5 5.5l2 11 2-11"/>',
  crescents:'<path d="M5 20c8-1 13.5-7 14-15.5"/><path d="M5 20c5.5-2.5 9-7.5 9.5-13"/><path d="M3 13c5-1.2 8.5-4.8 9-10"/>',
  poison:'<path d="M12 3s6 6.7 6 10.7a6 6 0 0 1-12 0C6 9.7 12 3 12 3z"/><circle cx="10" cy="13.5" r="1.4"/><circle cx="14" cy="15.5" r="1"/><circle cx="19.5" cy="5" r="1.3"/><circle cx="4.5" cy="6.5" r="1"/>',
  heal:'<path d="M12 20.5s-8-4.8-8-11a4.4 4.4 0 0 1 8-2.6 4.4 4.4 0 0 1 8 2.6c0 6.2-8 11-8 11z"/><path d="M12 9.5v6M9 12.5h6"/>',
  dew:'<path d="M8 3s4 4.5 4 7.2a4 4 0 0 1-8 0C4 7.5 8 3 8 3z"/><path d="M17 9s3.5 4 3.5 6.3a3.5 3.5 0 0 1-7 0C13.5 13 17 9 17 9z"/><path d="M9 16.5s2 2.3 2 3.6a2 2 0 0 1-4 0c0-1.3 2-3.6 2-3.6z"/>',
  sunrise:'<path d="M2.5 18.5h19"/><path d="M6.5 18.5a5.5 5.5 0 0 1 11 0"/><path d="M12 4v4M4.5 8.5l2.5 2.5M19.5 8.5L17 11"/><path d="M9.5 21.5h5"/>',
  rally:'<path d="M12 20.5s-8-4.8-8-11a4.4 4.4 0 0 1 8-2.6 4.4 4.4 0 0 1 8 2.6c0 6.2-8 11-8 11z"/><path d="M12 16V9M9 11.5l3-3 3 3"/>',
  lantern:'<path d="M8 7h8l1 10H7z"/><path d="M10 7V4.5h4V7M9.5 3h5M6.5 17h11M12 10.5c.8 1 1.5 1.6 1.5 2.6a1.5 1.5 0 0 1-3 0c0-1 .7-1.6 1.5-2.6z"/>',
  bash:'<path d="M10 3l6 2.4v4.6c0 4-2.6 6.8-6 8.4-3.4-1.6-6-4.4-6-8.4V5.4z"/><path d="M17.5 8.5l3-1.5M18 12h3M17.5 15.5l3 1.5"/>',
  roar:'<path d="M4 9.5v5"/><path d="M7.5 7.5a6 6 0 0 1 0 9M11 5a9.5 9.5 0 0 1 0 14"/><path d="M15 8l3-3 3 3M18 5v8"/><path d="M15 19h6"/>',
  veil:'<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.8"/><path d="M4 20L20 4"/>'
};
// Pictures of materials (art/items/<key>.webp) and battle effects (art/items/fx-<key in small letters>.webp).
// Anything not listed here keeps its drawing.
const RL_ITEMPIC=new Set(('greenwood charwood driftwood sunwood gloomwood icewood oldoak copper iron obsidian silver gold cobalt platinum star '+
  'fiber ashpetal seagrass lightthread sporesilk snowwool lostpage hide stone goo dust shard pstone core_g core_e core_t core_l core_d core_s core_a '+
  'berry pepper kelp honey glowcap snowberry sweetleaf').split(' '));
const RL_FXPIC=new Set(('windup atkUp defUp spdUp critUp shield immune regen defBreak atkBreak slow stun burn poison sigil static soak blind chill freeze '+
  'rime daze seed bulwark guard ward veil seal mark drowsy snare taunt lines guilty erased mist dive').split(' '));
const rlItemPic=k=>`<img src="art/items/${k}.webp" class="rl-mi" alt="" decoding="sync">`;   // sync: the page is drawn again after a click, and a picture that comes a moment later flashes
const RL_SKICON={
  'Ember Slash':'sword','Foxfire Bolt':'fireball','Flame Ward':'shieldflame',
  'Tidal Thrust':'thrust','Shellspin Wave':'wave','Guardian Current':'guard',
  'Seismic Strike':'quake','Crystal Burst':'crystal','Earthen Bulwark':'wall',
  'Dusk Dash':'dash','Wingblade Volley':'blades','Nightfall Burst':'moon',
  'Root Snare':'vine','Seedburst':'spore','Rejuvenation Bloom':'bloom',
  'Gear-Shot':'gear','Ricochet Volley':'ricochet','Cogblast':'burst',
  'Soundwave':'soundwave','Ringing Shards':'shards','Resonance Burst':'bell',
  'Frost Cleave':'snow','Ice-Lance Burst':'icicle','Rune Ward':'shieldrune',
  'Rapid Lunge':'dash','Sonic Note Volley':'note','Rhythm Burst':'drum',
  'Charged Shot':'arrow','Triple-Shot':'arrows3','Stone Rain':'rain',
  'Quillshot':'feather','Binding Script':'sigil','Blackwing Sigils':'moon','Cinder Bolt':'fireball','Scorching Arc':'sweep','Ignition Burst':'flame','Jade Tailbreaker':'quake','Rain of Scales':'rain',
  'Scalding Steam':'swirl','Blossom Breeze':'bloom','Renewing Draught':'heal','Cap Wallop':'bash','Spore Puff':'spore','Spore Burst':'burst',
  'Shovel Jab':'shovel','Dirt-Clod Toss':'rock','Burrow Burst':'quake',
  'Wax Glob':'drop','Ember Spit':'fireball','Flame Flick':'flame',
  'Coral-Lance Thrust':'thrust','Water-Blade Volley':'blades','Deep Current':'swirl',
  'Lightning Cleave':'bolt','Chain-Bolt Volley':'ricochet','Tempest Drive':'tornado',
  'Astral Lance':'star','Sigil-Bolt Volley':'sigil','Rift Sweep':'rift',
  'Sunflare Arrow':'arrow','Feather Volley':'feather','Phoenix Rain':'rain',
  'Venom Fang':'fang','Twin Toxin Crescents':'crescents','Caustic Mireburst':'poison',
  'Moonwell Mend':'heal','Dewfall Blessing':'dew','Sanctuary Bloom':'sunrise',
  'Kindled Swing':'lantern','Hearthlight Rally':'rally','Second Dawn':'sunrise',
  'Emerald Quake':'quake','Quickstep Cut':'dash','Twin Crescent':'crescents','Veilstep Attack':'veil',
  'Antler Charge':'bash','Pitchfork Thrust':'thrust','Haymaker':'sweep','Bale Toss':'rock','Totem Ward':'shieldrune','Ancestral Tempest':'swirl',
  'Glacial Talon':'crescents','Shardstorm':'shards','Permafrost Ring':'snow',
  'Shield Bash':'bash','Horn Ram':'bash','Shell Spin':'swirl','Bastion Drop':'quake'
};
function rlGlyphFor(s){if(RL_SKICON[s.n])return RL_SKICON[s.n];const f=s.fx.map(x=>x[0]==='self'||x[0]==='team'?x[1]:x[0]);
  if(f.includes('revive')||s.res)return'sunrise';if(f.some(k=>k==='heal'||k==='healT'))return'heal';if(f.includes('shield'))return'shield';
  if(f.includes('burn'))return'flame';if(f.includes('poison'))return'poison';if(f.includes('chill'))return'snow';if(s.tg==='eA')return'burst';return(s.h||1)>1?'blades':'sword'}
/* the icon tile: glyph on the hero's colour. dim: greyed (on cooldown) */
// drawn in 3D by code, see-through, on a tile in the champion's colour (tools: project files, icons-3d)
const RL_ICON_3D=new Set('fox turtle ram moth lynx ice phx crane thun tree mole bell wick beav crab glass tort bug bas shroom herb stag lance med pan sal raven star frowl jack flag deer marsh otter badger cham chain boar sab ray drum bow panda'.split(' '));
function rlSkIcon(id,lv,i){const H=RL_H[id],s=H&&H.sk[i];if(!s||s.pas)return'';
  const E=RL_EL[H.el]||{c:'#888',d:'#222',l:'#fff'};
  if(RL_ICON_3D.has(id))return`<span class="rl-skic d3" style="--ic:${E.c};--icd:${E.d}"><img src="art/icons/${id}-${i+1}.webp" alt="" decoding="sync">${i===2?'<i class="ult"></i>':''}</span>`;
  const g=RL_GLYPH[rlGlyphFor(s)]||RL_GLYPH.sword;
  return`<span class="rl-skic" style="--ic:${E.c};--icd:${E.d};--icl:${E.l}"><svg viewBox="0 0 24 24" aria-hidden="true"><g class="sh">${g}</g><g>${g}</g></svg>${i===2?'<i class="ult"></i>':''}</span>`}
(function(){const st=document.createElement('style');st.textContent=`
.rl-skic{position:relative;display:grid;place-items:center;width:46px;height:46px;border-radius:11px;flex:0 0 auto;
  background:radial-gradient(120% 90% at 30% 20%,color-mix(in srgb,var(--icl) 35%,var(--ic)),var(--ic) 45%,var(--icd));
  box-shadow:inset 0 1px 0 rgba(255,255,255,.35),inset 0 0 0 1px rgba(255,255,255,.18),inset 0 -6px 10px -6px rgba(0,0,0,.45),0 3px 8px -3px #000}
.rl-skic.d3{background:radial-gradient(75% 75% at 50% 38%,color-mix(in srgb,var(--ic) 62%,var(--icd)),var(--icd))}.rl-skic.d3 img{width:100%;height:100%;display:block}
.rl-skic svg{width:64%;height:64%;overflow:visible;fill:none;stroke:#fff;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.rl-skic svg .sh{stroke:rgba(0,0,0,.4);stroke-width:3.6;transform:translate(.4px,.9px)}
.rl-skic .ult{position:absolute;inset:-1px;border-radius:12px;box-shadow:inset 0 0 0 2px #ffd60a;opacity:.85;pointer-events:none}`;document.head.appendChild(st)})();

/* ================================================================
   GEAR ICONS on a 48×48 grid, one per gear type. Four tones come from
   CSS: g1 light, g2 middle, g3 dark, g4 trim, so the same drawing works
   as a faded outline (empty place) or in its set's colour (worn).
   ================================================================ */
const RL_GEARART={
  Weapon:'<path class="g2" d="M38 5l5 0 0 5L20.500 32.500l-5-5z"/><path class="g1" d="M38 5l5 0L18 30l-2.500-2.500z"/><path class="g4" d="M9.500 24.500l3-3 14 14-3 3-4.500-3-6.500-6.500z"/><path class="g3" d="M14.500 29.500l4 4-7.500 7.500-4-4z"/><circle class="g4" cx="8" cy="40" r="3.800"/>',
  Helm:'<path class="g2" d="M24 5c-10 0-16 7-16 17v12l7 8h4V29l-6-4v-4l11 3 11-3v4l-6 4v13h4l7-8V22C40 12 34 5 24 5z"/><path class="g1" d="M24 5C14 5 8 12 8 22v12l3 3.400V23c0-9 5-15 13-16z"/><path class="g4" d="M22 3h4v22l-2 5-2-5z"/><path class="g3" d="M13 21l9 2.400V27l-3 2-6-4zM35 21l-9 2.400V27l3 2 6-4z"/>',
  Chest:'<path class="g2" d="M15 6l4 4c3 2.500 7 2.500 10 0l4-4 9 5-2 11-5 1v16c-6 5-16 5-22 0V23l-5-1L6 11z"/><path class="g1" d="M15 6L6 11l2 11 5 1v16c2 1.700 5 2.900 8 3.400V24c-4-3-6-8-6-18z"/><path class="g3" d="M23 14h2v28.500h-2zM14 31h20v2.500H14z"/><path class="g4" d="M15 6l4 4c3 2.500 7 2.500 10 0l4-4 2.500 1.400-4.500 5c-4 3.400-10 3.400-14 0l-4.500-5z"/>',
  Gloves:'<path class="g2" d="M12 20c0-4 3-5 5-3l1-8c.4-3 4.600-3 5 0l.4 5 .6-7c.4-3 4.600-3 5 0l.4 8 1.200-6c.8-3 4.800-2 4.600 1L34 24l-3 7H16z"/><path class="g1" d="M12 20c0-4 3-5 5-3l1-8c.2-1.500 1.400-2.300 2.600-2.200L20 22l1 9h-5z"/><path class="g3" d="M18 21h14l-.6 2.400H18.400z"/><path class="g4" d="M14 31h19v3.500H14z"/><path class="g2" d="M15 34.500h17l3 9c-6 2.500-17 2.500-23 0z"/><path class="g1" d="M15 34.500h5l-2 10c-2.200-.2-4.300-.6-6-1z"/>',
  Legs:'<path class="g2" d="M12 6h24l3 34-10 3-3.500-22h-3L19 43 9 40z"/><path class="g1" d="M12 6h6l-3 36L9 40z"/><path class="g4" d="M12 5h24l.6 5.500H11.400z"/><path class="g3" d="M10.600 24l9.800 1-.6 4.500-9.600-1zM37.400 24l-9.800 1 .6 4.500 9.600-1zM22.500 5h3v5.500h-3z"/>',
  Boots:'<path class="g2" d="M13 5h15l-1 19c1 4 13 5 15 12v5H12c-1-12 2-20 1-36z"/><path class="g1" d="M13 5h5c0 14-3 22-2 33h-4c-1-10 2-17 1-33z"/><path class="g4" d="M12 4h17l-.4 6H12.600z"/><path class="g3" d="M11.500 39H42v5H11.500zM14 19l13 .5-.2 2.500-13-.5z"/>',
  Necklace:'<path class="g2" d="M6 5c2 13 8 20 18 22 10-2 16-9 18-22l-3.500-.5C36.600 15.500 32 21.500 24 23.500 16 21.500 11.400 15.500 9.500 4.500z"/><path class="g4" d="M24 22l10 9-10 14-10-14z"/><path class="g1" d="M24 25.500L30 31h-12z"/><path class="g3" d="M18 31h12l-6 9.500z"/><path class="g1" d="M18 31h6v9.500z" opacity=".5"/>',
  Belt:'<path class="g2" d="M3 18c14 4 28 4 42 0v13c-14 4-28 4-42 0z"/><path class="g1" d="M3 18c14 4 28 4 42 0v3.500c-14 4-28 4-42 0z"/><path class="g3" d="M8 26a1.600 1.600 0 1 0 .1 0zM40 26a1.600 1.600 0 1 0 .1 0z"/><path class="g4" d="M15 14h18v22H15z"/><path class="g3" d="M19 18.500h10v13H19z"/><path class="g1" d="M22.500 23.500H34v3H22.500z"/>',
  Earring:'<path class="g2" d="M24 3a8 8 0 0 0-7.500 11l3-1A5 5 0 1 1 25.500 16v3h-3v-3h-1.500v6h6v-3.600A8 8 0 0 0 24 3z"/><path class="g4" d="M18 21h12l3 5H15z"/><path class="g2" d="M15 26h18c3 9-3 19-9 19s-12-10-9-19z"/><path class="g1" d="M15 26h8c-3 6-2.500 13 0 18.800C17.500 44 12.200 34.400 15 26z"/><path class="g3" d="M28 30c1.600 3 .8 7.500-2 10.500 4-1.500 5.600-6.500 4-10.500z"/>',
  Ring:'<path class="g2" d="M24 17a14.500 14.500 0 1 0 .01 0zm0 5a9.500 9.500 0 1 1-.01 0z" fill-rule="evenodd"/><path class="g1" d="M24 17A14.500 14.500 0 0 0 13 41l3.600-3.400A9.500 9.500 0 0 1 24 22z"/><path class="g4" d="M16 5h16l5 6-13 13L11 11z"/><path class="g1" d="M16 5h8l-4 6h-9z"/><path class="g3" d="M28 11h9L24 24z"/>'
};
// weapons stand upright here, 24 across and about 60 tall, and are drawn turned 45 degrees
const _pole=(a,b=50)=>`<path class="g4" d="M22.4 ${a}h3.200V${b}h-3.200z"/>`;
const RL_WEAPONART={
  thornwood:_pole(12)+'<path class="g2" d="M24-7C32 1 32 10 24 18 16 10 16 1 24-7z"/><path class="g1" d="M24-7C16 1 16 10 24 18z"/><path class="g3" d="M24 17c4-4 9-4 12-1-3 5-8 6-12 3-4 3-9 2-12-3 3-3 8-3 12 1z"/>',
  emberforged:_pole(-2)+'<path class="g2" d="M25.600 2C34-6 42-2 42 10s-8 18-16.400 10z"/><path class="g1" d="M22.400 2C14-6 6-2 6 10s8 18 16.400 10z"/><path class="g3" d="M20.500 0h7v22h-7zM24-9l3 9h-6z"/>',
  tidecaller:_pole(14)+'<path class="g2" d="M12-3l5 6v7c0 3 2 5 5 5V0l2-9 2 9v15c3 0 5-2 5-5V3l5-6v14c0 7-5 11-10 11h-4c-5 0-10-4-10-11z"/><path class="g1" d="M12-3l5 6v7c0 3 2 5 5 5V0l2-9v31h-2c-5 0-10-4-10-11z"/><path class="g3" d="M20 21h8v4h-8z"/>',
  sunspire:_pole(16)+'<path class="g1" d="M24-9l3.500 6.500L34-6l-1 7.500 7.500 1-5.500 5 5.500 5-7.500 1 1 7.500-6.500-3.500L24 24l-3.500-6.500L14 21l1-7.500-7.500-1 5.500-5-5.500-5 7.500-1-1-7.500 6.500 3.500z"/><path class="g2" d="M24 .5a7 7 0 1 0 .01 0z"/><path class="g3" d="M19.500 23h9v3.500h-9z"/>',
  duskweave:'<path class="g4" d="M21.500 22h5v24h-5z"/><path class="g2" d="M21 24C6 19 4 1 18-6c14-5 25 6 22 21C36 5 28 0 20 4c-7 4-5 13 5 16z"/><path class="g1" d="M21 24C6 19 4 1 18-6c5-1.800 9-1.500 13 .5C22-5 12 0 12 9c0 6 4 10 11 12z"/><path class="g3" d="M19.500 21h9v4h-9z"/>',
  frostbound:_pole(10)+'<path class="g2" d="M8-3h32v18H8z"/><path class="g1" d="M8-3h9v18H8z"/><path class="g3" d="M20-5h8v22h-8zM40 0l5 6-5 6z"/><path class="g1" d="M24 0l4 6-4 6-4-6z"/>',
  archivist:'<path class="g2" d="M24-9c10 9 11 26 2 40h-4C13 17 14 0 24-9z"/><path class="g1" d="M24-9v40h-2C13 17 14 0 24-9z"/><path class="g3" d="M23.200-4h1.600v36h-1.600zM15 14l7 6v3l-7.500-6zM33 14l-7 6v3l7.500-6z"/>'+_pole(30,41)+'<path class="g3" d="M20.500 40h7L24 52z"/>',
  wayfarer:'<path class="g2" d="M21 48l-2-30C14 8 18-6 24-6s10 14 5 24l-2 30z"/><path class="g1" d="M21 48l-2-30C14 8 18-6 24-6v54z"/><path class="g3" d="M20 34h8v3h-8zM20 40h8v3h-8z"/>',
  cinderhide:'<path class="g2" d="M19-4h17v25l-5 4H19z"/><path class="g1" d="M31-4h5v25l-5 4z"/><path class="g3" d="M22 0a2 2 0 1 0 .1 0z"/><path class="g4" d="M20 25h7v22h-7z"/>',
  saltworn:'<path class="g2" d="M21 30C18 12 22 0 34-8c3 15 1 28-6 38z"/><path class="g1" d="M34-8c3 15 1 28-6 38h-2C32 18 34 6 34-8z"/><path class="g3" d="M15 29h19v4H15z"/><path class="g4" d="M22 33h5v14h-5z"/>',
  pilgrim:_pole(4)+'<path class="g2" d="M24-8a10 10 0 1 0 .01 0zm0 5a5 5 0 1 1-.01 0z" fill-rule="evenodd"/><path class="g3" d="M20.500 13h7v4h-7z"/><path class="g1" d="M24-.5a2.500 2.500 0 1 0 .01 0z"/>',
  mistwalker:'<path class="g2" d="M19 28V6l5-13 5 13v22z"/><path class="g1" d="M19 28V6l5-13v35z"/><path class="g3" d="M15 27h18v4H15z"/><path class="g4" d="M21.500 31h5v14h-5z"/>',
  trapper:_pole(-4)+'<path class="g2" d="M25 0C32 1 36-3 38-5c3 8 3 17 0 25-3-4-7-6-13-6z"/><path class="g1" d="M38-5c3 8 3 17 0 25-1.500-2-3-3-4.500-4 2-6 2-12 0-18C35.500-3 37-4 38-5z"/><path class="g3" d="M20-1h6v16h-6z"/>',
  scribe:'<path class="g2" d="M21 26V0l3-9 3 9v26z"/><path class="g1" d="M21 26V0l3-9v35z"/><path class="g3" d="M17 26h14v3H17z"/><path class="g4" d="M22 29h4v13h-4z"/><path class="g2" d="M24 41a4 4 0 1 0 .01 0z"/>'};
// a crafted helm's crest, and the mark each region puts on its other pieces (about 12 across, centred on 0,0)
const RL_CRESTART={
  thornwood:'<path class="g4" d="M12 12C5 10 2 5 3-3l3 1c0 3 1 5 3 6l1-6 3 .5-.5 8zM36 12c7-2 10-7 9-15l-3 1c0 3-1 5-3 6l-1-6-3 .5.500 8z"/>',
  emberforged:'<path class="g1" d="M11 15C3 14-1 7 2-2c2 6 6 8 13 9zM37 15c8-1 12-8 9-17-2 6-6 8-13 9z"/>',
  tidecaller:'<path class="g1" d="M9 14L7 2l6 5 2-9 5 7 4-10 4 10 5-7 2 9 6-5-2 12c-9-6-21-6-30 0z"/>',
  sunspire:'<path class="g1" d="M24-6a18 9 0 1 0 .01 0zm0 3.500a14 5.500 0 1 1-.01 0z" fill-rule="evenodd"/>',
  duskweave:'<path class="g3" d="M24 0C10 2 5 14 5 30l5 6c0-14 4-23 14-26 10 3 14 12 14 26l5-6C43 14 38 2 24 0z"/><path class="g1" d="M27 2a6 6 0 1 0 4 9 5.500 5.500 0 0 1-4-9z"/>',
  frostbound:'<path class="g1" d="M8 15L6 1l6 7 3-12 5 10L24-6l4 10 5-10 3 12 6-7-2 14c-9-6-23-6-32 0z"/>',
  archivist:'<path class="g1" d="M22 9C14 10 7 15 5 23c5 0 7-2 8-5-1-3 0-5 3-4 1-3 3-4 6-5zM26 9c8 1 15 6 17 14-5 0-7-2-8-5 1-3 0-5-3-4-1-3-3-4-6-5z"/>'};
const RL_MARKART={
  thornwood:'<path d="M0-7C6-2 6 3 0 7-6 3-6-2 0-7z"/><path class="k" d="M-.6-3h1.200v10h-1.200z"/>',emberforged:'<path d="M0-8c1 4 6 5 5 11C4 7-4 7-5 3c0-3 2-4 2-6 1 1 2 1 2 2 1-2 1-5 1-7z"/>',
  tidecaller:'<path d="M0-8c4 5 5 7 5 10a5 5 0 0 1-10 0c0-3 1-5 5-10z"/>',sunspire:'<path d="M0-8l2 5 5-2-2 5 5 0-5 2 2 5-5-2-2 5-2-5-5 2 2-5-5-2 5 0-2-5 5 2z"/>',
  duskweave:'<path d="M2-7a7 7 0 1 0 5 10A6.500 6.500 0 0 1 2-7z"/>',frostbound:'<path d="M-1-8h2v5l4-3 1 2-4 3 4 3-1 2-4-3v5h-2V1l-4 3-1-2 4-3-4-3 1-2 4 3z"/>',
  archivist:'<path d="M-7-5c3-1 5-1 7 1 2-2 4-2 7-1V5C4 4 2 4 0 6-2 4-4 4-7 5z"/><path class="k" d="M-.5-4h1V6h-1z"/>'};
const RL_MARKAT={8:[[24,24,1]],9:[[24,27,.72]],10:[[14.500,30,.62],[33.500,30,.62]],11:[[21,29,.72]]};
// sets with pictures of real models, models/realm/gear/<set>-<slot>.webp: 1 = the six worn pieces (GEAR in realm-forge.js), 2 = the jewelry and belt too (the named sets, RL_FOUND), 3 = only the jewelry and belt (the labyrinth sets)
const RL_GEARPIC={thornwood:1,emberforged:1,tidecaller:1,sunspire:1,duskweave:1,frostbound:1,archivist:1,wayfarer:2,cinderhide:2,saltworn:2,pilgrim:2,mistwalker:2,trapper:2,scribe:2,swift:3,fury:3,vampire:3,vigor:3,guard:3,blade:3,focus:3,endure:3};
// set: draws the piece the way that set makes it
// data-it says what it is to the card in realm-peek.js. g: the piece itself, else it is one of its kind
const rlGearIcon=(s,set,g)=>{const q=RL_GEARPIC[set],it=set?` data-it="${g?rlPeekGear(g):`p|${set}|${s}`}"`:'';if(s<6?q>1:q<3)return`<img class="rl-gi pic"${it} src="models/realm/gear/${set}-${rlType(s)}.webp" alt="" draggable="false">`;const w=s===6&&RL_WEAPONART[set];return`<svg class="rl-gi"${it} viewBox="0 0 48 48" aria-hidden="true">${w?`<g transform="rotate(45 24 24) translate(24 25) scale(.86) translate(-24 -21)">${w}</g>`:(s===7&&RL_CRESTART[set]?`<g transform="translate(24 27) scale(.86) translate(-24 -24)">${RL_GEARART.Helm}${RL_CRESTART[set]}</g>`:RL_GEARART[RL_SLOTS[s].n]||'')+(RL_MARKART[set]?(RL_MARKAT[s]||[]).map(([x,y,k])=>`<g class="gm" transform="translate(${x} ${y}) scale(${k})">${RL_MARKART[set]}</g>`).join(''):'')}</svg>`};
