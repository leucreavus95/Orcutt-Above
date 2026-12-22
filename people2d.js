/* Flat drawings of the Realm's story people (Odette, Bram, Jory, Hazel) and the painted stand-ins for heroes.
   Students are 3D now: see student.js and student3d.js. */
// what the story people wear (heroes' clothes are in HITEM, realm-art.js)
const PITEM={
 'top-tee':{d:{k:'tee',c1:'#e9e4dc',c2:'#bdb6ab'}},
 'head-none':{d:{k:'none'}},
 'acc-none':{d:{k:'none'}},
 'top-cardigan-green':{d:{k:'cardigan',c1:'#5b6b3a',c2:'#efe3cc'}},
 'top-overalls':{d:{k:'overalls',c1:'#3d6bb5',c2:'#f4efe7'}},
 'top-hood-uv':{d:{k:'hoodie',c1:'#7a3cff',c2:'#ff4dd8'}},
 'top-denim':{d:{k:'denim',c1:'#3d6bb5',c2:'#f4efe7'}},
 'head-fedora-tan':{d:{k:'fedora',c:'#e3c98f',a:'#1b2a5c'}},
 'acc-glasses-round':{d:{k:'glasses',c:'#22202a',round:1}},
 'acc-scarf-red':{d:{k:'scarf',c:'#d7263d'}}};
const SKINS=['#f6dccb','#efcbb0','#e3b896','#d6a47e','#c48d64','#ad7650','#94603d','#7a4c2f','#5f3923','#45281a'];
const SHAPE_P=[[34,24,132,8,147],[35,30,135,14,146],[35,20,129,5,148],[31,23,136,9,151],[36,28,131,13,145],[36,21,127,3,149],[37,32,134,15,145]];
function topSVG(d,u){
  if(typeof rlTopSVG==='function'){const r=rlTopSVG(d,u);if(r)return r}
  const body='M22 220 C22 178 56 162 100 162 C144 162 178 178 178 220Z';
  switch(d.k){
   case'hoodie':return`<path d="${body}" fill="${d.c1}"/><path d="M66 172 Q100 206 134 172 Q124 156 100 156 Q76 156 66 172Z" fill="#000" opacity=".22"/><path d="M90 190 V214 M110 190 V214" stroke="${d.c2}" stroke-width="3" stroke-linecap="round"/>`;
   case'denim':return`<path d="${body}" fill="${d.c1}"/><path d="M84 162 L100 220 L116 162 Q100 170 84 162Z" fill="${d.c2}"/><path d="M86 161 L70 170 L86 190 L95 178Z M114 161 L130 170 L114 190 L105 178Z" fill="${shade(d.c1,-.18)}" stroke="${shade(d.c1,.3)}" stroke-width="1" stroke-dasharray="2 2"/><rect x="58" y="192" width="22" height="15" rx="2" fill="none" stroke="${shade(d.c1,.3)}" stroke-width="1.2" stroke-dasharray="2 2"/><rect x="120" y="192" width="22" height="15" rx="2" fill="none" stroke="${shade(d.c1,.3)}" stroke-width="1.2" stroke-dasharray="2 2"/><circle cx="69" cy="196" r="1.8" fill="#d9b36a"/><circle cx="131" cy="196" r="1.8" fill="#d9b36a"/><path d="M96 178 L100 220 M104 178 L100 220" stroke="${shade(d.c1,-.35)}" stroke-width="1.5"/>`;
   case'overalls':return`<path d="${body}" fill="${d.c2}"/><path d="M82 164 Q100 182 118 164" fill="none" stroke="${shade(d.c2,-.2)}" stroke-width="4"/><path d="M72 186 H128 V220 H72Z" fill="${d.c1}"/><path d="M76 188 L60 166 M124 188 L140 166" stroke="${d.c1}" stroke-width="10" stroke-linecap="round"/><rect x="88" y="194" width="24" height="14" rx="2" fill="none" stroke="${shade(d.c1,.3)}" stroke-width="1.3" stroke-dasharray="2 2"/><circle cx="77" cy="190" r="3" fill="#ffd60a"/><circle cx="123" cy="190" r="3" fill="#ffd60a"/>`;
   case'cardigan':return`<path d="${body}" fill="${d.c2}"/><path d="M82 164 Q100 180 118 164" fill="none" stroke="${shade(d.c2,-.2)}" stroke-width="3"/><path d="M22 220 C22 178 56 162 86 162 L96 220Z" fill="${d.c1}"/><path d="M178 220 C178 178 144 162 114 162 L104 220Z" fill="${d.c1}"/><path d="M86 162 L96 220 M114 162 L104 220" stroke="${shade(d.c1,-.3)}" stroke-width="2"/>${[184,198,212].map(y=>`<circle cx="${90+(y-184)*.12}" cy="${y}" r="2.4" fill="${shade(d.c1,.35)}"/>`).join('')}<rect x="54" y="198" width="18" height="12" rx="2" fill="${shade(d.c1,-.1)}"/>`;
   default:return`<path d="${body}" fill="${d.c1}"/><path d="M82 164 Q100 182 118 164" fill="none" stroke="${d.c2}" stroke-width="5"/>`;
  }
}
function hairSVG(st,c){
  const cap='M63 102 Q60 55 100 55 Q140 55 137 102 Q131 79 100 76 Q69 79 63 102Z';
  const swoop='M61 104 Q54 51 100 51 Q148 51 139 104 Q135 86 121 78 Q96 91 72 80 Q64 90 61 104Z';
  const P=(d,o)=>`<path d="${d}" fill="${c}"${o?` opacity="${o}"`:''}/>`;
  const MID='M62 104 Q57 53 100 53 Q143 53 138 104 Q133 85 119 77 Q107 72 100 79 Q93 72 81 77 Q67 85 62 104Z',BANG='M61 100 Q56 50 100 50 Q144 50 139 100 L137 91 Q100 95 63 91Z';
  let back='',front='';
  switch(st){
   case 0:front=P(cap);break;
   case 1:front=P(swoop);break;
   case 2:front=[[67,84,12],[78,68,13],[96,60,14],[114,62,13],[128,72,12],[134,88,10],[100,72,14],[86,64,10],[120,82,9]].map(q=>`<circle cx="${q[0]}" cy="${q[1]}" r="${q[2]}" fill="${c}"/>`).join('');break;
   case 3:back=`<circle cx="100" cy="84" r="52" fill="${c}"/>`;front=P(cap);break;
   case 4:back=P('M56 98 Q54 47 100 47 Q146 47 144 98 L148 176 L52 176Z');front=P(swoop);break;
   case 5:front=`<circle cx="100" cy="47" r="14" fill="${c}"/>`+P(cap);break;
   case 6:front=P(cap)+[112,124,136,148,160].map(y=>`<circle cx="59" cy="${y}" r="6" fill="${c}"/><circle cx="141" cy="${y}" r="6" fill="${c}"/>`).join('');break;
   case 8:back=P('M60 96 Q56 54 100 51 Q144 54 140 96 L142 128 Q136 131 131 124 L131 98 L69 98 L69 124 Q64 131 58 128Z');front=P('M62 104 Q57 53 100 53 Q143 53 138 104 Q133 85 119 77 Q107 72 100 79 Q93 72 81 77 Q67 85 62 104Z')+`<path d="M100 56 L100 78" stroke="#000" stroke-opacity=".25" stroke-width="1.5"/>`;break;
   case 9:front=P('M65.5 106 Q61 70 72 62 L76 80 Q69 86 68 106Z',.4)+P('M134.5 106 Q139 70 128 62 L124 80 Q131 86 132 106Z',.4)+P('M68 90 Q63 50 100 47 Q137 50 132 90 Q129 76 119 72.5 Q110 70.5 104 73 Q100 70 94 72.5 Q82 70.5 74 76 Q69 81 68 90Z')+[[80,58,84,70],[90,53,92,66],[101,51,101,64],[111,53,109,66],[120,58,116,70]].map(q=>`<path d="M${q[0]} ${q[1]} L${q[2]} ${q[3]}" stroke="#fff" stroke-opacity=".12" stroke-width="1.6" stroke-linecap="round"/>`).join('');break;
   case 10:back=P('M126 62 Q162 64 157 110 Q155 140 146 154 Q149 120 140 94 Q135 77 124 70Z')+`<rect x="126" y="64" width="9" height="7" rx="2" transform="rotate(30 130 67)" fill="#ff5fa2"/>`;front=P('M63 102 Q58 54 100 54 Q142 54 137 102 Q133 78 100 72 Q72 74 63 102Z');break;
   case 11:back=P('M57 100 Q54 49 100 49 Q146 49 143 100 L145 140 Q131 145 127 133 L127 104 L73 104 L73 133 Q69 145 55 140Z');front=P('M61 100 Q57 52 100 52 Q143 52 139 100 L135 86 Q100 91 65 86Z');break;
   case 12:front=P('M63 100 Q56 70 66 62 L63 47 L78 57 L81 41 L94 55 L102 38 L110 55 L122 43 L124 59 L139 53 L134 68 Q144 78 137 100 Q131 80 100 77 Q69 80 63 100Z');break;
   case 14:front=P('M62 100 Q58 72 66 62 L56 36 L80 52 L82 22 L97 47 L107 16 L114 47 L132 26 L128 55 L148 48 L137 70 Q144 82 138 100 Q132 80 100 76 Q68 80 62 100Z');break;
   case 15:front=P(cap,.32)+P('M89 80 Q84 58 84 40 L80 26 L92 33 L95 14 L103 28 L112 16 L113 34 L121 30 L116 46 Q115 62 111 80 Q100 74 89 80Z');break;
   case 16:front=P('M61 104 Q55 52 96 50 Q146 50 139 104 Q134 82 118 76 Q98 72 82 62 Q70 78 61 104Z')+`<path d="M80 52 Q77 57 80 62" stroke="#000" stroke-opacity=".3" stroke-width="1.6" fill="none"/>`;break;
   case 17:back=`<circle cx="69" cy="58" r="16" fill="${c}"/><circle cx="131" cy="58" r="16" fill="${c}"/>`;front=P(cap)+`<path d="M60 56 Q68 48 78 54 M122 54 Q132 48 140 56" stroke="#000" stroke-opacity=".22" stroke-width="2" fill="none"/>`;break;
   case 18:back=P('M60 92 Q38 104 42 146 Q46 168 58 174 Q52 146 66 116Z')+P('M140 92 Q162 104 158 146 Q154 168 142 174 Q148 146 134 116Z')+`<rect x="52" y="104" width="10" height="7" rx="3" fill="#ff5fa2" transform="rotate(-25 57 107)"/><rect x="138" y="104" width="10" height="7" rx="3" fill="#ff5fa2" transform="rotate(25 143 107)"/>`;front=P(MID)+`<path d="M100 56 L100 78" stroke="#000" stroke-opacity=".25" stroke-width="1.5"/>`;break;
   case 19:back=P('M56 98 Q50 47 100 47 Q150 47 144 98 Q154 118 144 138 Q156 158 146 180 L54 180 Q44 158 56 138 Q46 118 56 98Z');front=P(MID)+`<path d="M100 56 L100 78" stroke="#000" stroke-opacity=".25" stroke-width="1.5"/>`;break;
   case 20:back=P('M57 100 Q54 49 100 49 Q146 49 143 100 L146 148 Q100 156 54 148Z');front=P(BANG);break;
   case 21:front=P(cap,.5)+P('M66 78 Q60 48 102 44 Q146 46 141 74 Q136 70 126 70 Q108 66 92 72 Q78 76 70 86Z')+`<path d="M76 66 Q96 52 124 54 M80 74 Q100 62 132 64" stroke="#fff" stroke-opacity=".18" stroke-width="2" fill="none" stroke-linecap="round"/>`;break;
   case 22:front=P(cap)+[72,82,91,100,109,118,128].map(x=>`<path d="M${100+(x-100)*.55} 57 L${x} 80" stroke="#000" stroke-opacity=".32" stroke-width="2.2" stroke-linecap="round"/>`).join('');break;
   case 23:back=P('M57 100 Q52 50 100 48 Q148 50 143 100 L148 130 L138 124 L140 146 L126 132 L128 150 L118 138 L82 138 L72 150 L74 132 L60 146 L62 124 L52 130Z');front=P('M61 100 Q56 52 100 50 Q144 52 139 100 L134 84 L126 92 L120 80 L110 90 L102 78 L92 90 L84 80 L76 92 L68 84Z');break;
   case 24:front=P('M62 100 Q58 54 100 52 Q142 54 138 96 Q132 74 110 70 Q96 82 74 88 Q66 92 62 100Z');break;
   case 25:front=P(cap)+[[70,70],[80,62],[91,57],[102,55],[113,57],[123,62],[132,70],[75,78],[86,68],[97,64],[108,64],[119,68],[128,78]].map(q=>`<ellipse cx="${q[0]}" cy="${q[1]-6}" rx="4.4" ry="8" fill="${c}"/><path d="M${q[0]-2} ${q[1]-11} L${q[0]+2} ${q[1]-6} L${q[0]-2} ${q[1]-1}" stroke="#000" stroke-opacity=".25" stroke-width="1.2" fill="none"/>`).join('');break;
   case 26:back=P('M57 98 Q54 48 100 48 Q146 48 143 98 Q151 116 142 134 L58 134 Q49 116 57 98Z');front=P('M62 104 Q57 52 100 51 Q143 52 138 104 Q134 84 116 76 Q106 74 100 82 Q94 74 84 76 Q66 84 62 104Z');break;
   case 27:back=P('M56 98 Q54 47 100 47 Q146 47 144 98 L148 176 L52 176Z');front=P(BANG);break;
   case 28:front=P('M62 98 Q58 52 100 50 Q142 52 138 98 Q134 74 100 68 Q66 74 62 98Z')+`<path d="M74 70 Q88 58 110 56 M80 76 Q96 64 122 62 M70 82 Q84 74 100 70" stroke="#fff" stroke-opacity=".2" stroke-width="2" fill="none" stroke-linecap="round"/>`;break;
   case 29:back=`<circle cx="100" cy="44" r="25" fill="${c}"/>`;front=P(cap)+`<path d="M86 56 Q100 50 114 56" stroke="#000" stroke-opacity=".25" stroke-width="3" fill="none"/>`;break;
   case 13:back=[56,63,70,130,137,144].map((x,i)=>`<path d="M${x} 84 L${x+(i<3?-2:2)} ${150+(i%3)*8}" stroke="${c}" stroke-width="7.5" stroke-linecap="round"/>`).join('');front=P(cap)+[[74,72],[86,64],[100,61],[114,64],[126,72]].map(q=>`<path d="M${q[0]} ${q[1]-3} L${q[0]} ${q[1]+9}" stroke="#000" stroke-opacity=".22" stroke-width="2" stroke-linecap="round"/>`).join('');break;
  }
  return{back,front};
}
function headSVG(d){
  if(typeof rlHeadSVG==='function'){const r=rlHeadSVG(d);if(r)return r}
  switch(d.k){
   case'fedora':return`<path d="M68 78 Q66 46 84 42 Q100 50 116 42 Q134 46 132 78Z" fill="${d.c}"/><rect x="67" y="66" width="66" height="10" fill="${d.a}"/><path d="M42 80 Q100 64 158 80 Q100 92 42 80Z" fill="${shade(d.c,-.12)}"/>`;
   default:return'';
  }
}
function accSVG(d){
  const s3=`stroke-width="3" stroke-linecap="round"`;
  switch(d.k){
   case'glasses':return(d.round?`<circle cx="84" cy="105" r="11" fill="#fff" fill-opacity=".14" stroke="${d.c}" stroke-width="3"/><circle cx="116" cy="105" r="11" fill="#fff" fill-opacity=".14" stroke="${d.c}" stroke-width="3"/>`:`<rect x="72" y="95" width="24" height="19" rx="4" fill="#fff" fill-opacity=".14" stroke="${d.c}" stroke-width="3"/><rect x="104" y="95" width="24" height="19" rx="4" fill="#fff" fill-opacity=".14" stroke="${d.c}" stroke-width="3"/>`)+`<path d="M96 104 H104" stroke="${d.c}" ${s3}/>`;
   case'scarf':return`<path d="M112 178 L127 172 L131 208 L116 211Z" fill="${d.c}"/><path d="M112 178 L127 172 L131 208 L116 211Z" fill="#000" opacity=".18"/><path d="M73 157 Q100 176 127 157 L129 174 Q100 193 71 174Z" fill="${d.c}"/>`;
   default:return'';
  }
}
const BODYP='M22 220 C22 178 56 162 100 162 C144 162 178 178 178 220Z',BODY_ACC=['bowtie','scarf','chain','medal','tie','pearls','neckphones','lanyard','whistle','backpack','pins'];
function facePath(sh){const[w,jw,jy,cw,ch]=SHAPE_P[sh]||SHAPE_P[0];return`M100 61 C${100-w*.68} 61 ${100-w} 74 ${100-w} 98 C${100-w} 114 ${100-jw-1} ${jy-9} ${100-jw} ${jy} Q${100-cw-3} ${ch} 100 ${ch} Q${100+cw+3} ${ch} ${100+jw} ${jy} C${100+jw+1} ${jy-9} ${100+w} 114 ${100+w} 98 C${100+w} 74 ${100+w*.68} 61 100 61Z`}
function personSVG(eq,sprite){
  const u='a'+(++_n),skin=SKINS[eq.skin]||SKINS[3],hcol=HAIRC[eq.hairc]||HAIRC[0],ex=eq.face|0,sh=eq.shape|0,es=eq.eyes|0,ec=EYEC[eq.eyec|0]||EYEC[0],bs=eq.brows|0,ns=eq.nose|0,dt=eq.det|0;
  const it=(id,fb)=>(PITEM[id]||HITEM[id]||ITEM[id]||PITEM[fb]).d;
  const hd=it(eq.head,'head-none'),covers=['beanie','cap','capback','bucket','hardhat','propeller','cowboy','fedora','frog','viking','chef','pombeanie','santa','rl_hood','rl_helm','rl_feather','rl_witch'].includes(hd.k);
  const hr=hairSVG(eq.hair|0,`url(#${u}hr)`),capF=hairSVG(0,`url(#${u}hr)`).front,front=covers?((eq.hair|0)===7?'':capF):hr.front;
  const ac=it(eq.acc,'acc-none'),onBody=BODY_ACC.includes(ac.k);
  const W=(SHAPE_P[sh]||SHAPE_P[0])[0],fp=facePath(sh);
  const skL=shade(skin,.14),skD=shade(skin,-.18),skDD=shade(skin,-.36),lip=mixHex(skin,'#a8505a',.42),lipD=shade(lip,-.32),bcol=shade(hcol,-.15);
  const defs=`<defs><radialGradient id="${u}hl" cx=".42" cy=".34" r=".55"><stop offset="0" stop-color="#fff" stop-opacity=".2"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
<linearGradient id="${u}ct" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${skDD}" stop-opacity=".5"/><stop offset=".22" stop-color="${skDD}" stop-opacity="0"/><stop offset=".78" stop-color="${skDD}" stop-opacity="0"/><stop offset="1" stop-color="${skDD}" stop-opacity=".55"/></linearGradient>
<linearGradient id="${u}jw" x1="0" y1="0" x2="0" y2="1"><stop offset=".62" stop-color="${skDD}" stop-opacity="0"/><stop offset="1" stop-color="${skDD}" stop-opacity=".35"/></linearGradient>
<linearGradient id="${u}nk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${skDD}"/><stop offset=".55" stop-color="${skD}"/><stop offset="1" stop-color="${skin}"/></linearGradient>
<linearGradient id="${u}hr" x1="0" y1="0" x2=".3" y2="1"><stop offset="0" stop-color="${shade(hcol,.22)}"/><stop offset=".55" stop-color="${hcol}"/><stop offset="1" stop-color="${shade(hcol,-.4)}"/></linearGradient>
<linearGradient id="${u}sh" x1=".15" y1="0" x2=".85" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".2"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".42"/></linearGradient>
<radialGradient id="${u}ir" cx=".42" cy=".38"><stop offset="0" stop-color="${shade(ec,.35)}"/><stop offset=".65" stop-color="${ec}"/><stop offset="1" stop-color="${shade(ec,-.55)}"/></radialGradient>
<radialGradient id="${u}bl"><stop offset="0" stop-color="#e25c6c" stop-opacity=".3"/><stop offset="1" stop-color="#e25c6c" stop-opacity="0"/></radialGradient>
<radialGradient id="${u}sp" cx=".5" cy=".42" r=".6"><stop offset="0" stop-color="#fff" stop-opacity=".24"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
<radialGradient id="${u}vg" cx=".5" cy=".45" r=".78"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".55"/></radialGradient>
<clipPath id="${u}fc"><path d="${fp}"/></clipPath></defs>`;
  // eyes: [upper lid rise, lower lid drop, outer-corner tilt, crease]
  const ES=[[4.8,2.6,.8,1],[5.6,3.6,0,1],[4,2.4,.2,2],[4.2,2.2,2,1],[3.6,2,.6,1],[6.2,4,.2,1],[3.1,2.6,-.4,2.2],[4,1.7,3.2,1],[4.6,2.6,-1.8,1],[3.8,2.2,.4,0]][es]||[4.8,2.6,.8,1];
  let up=ES[0];up*=({4:.85,5:.55,7:1.3,10:.78,12:1.08,13:.55})[ex]||1;
  const shut=sd=>ex===6||(ex===8&&sd>0);
  const eye=(cx,sd)=>{if(shut(sd)){const o=cx+6.8*sd,i=cx-6.8*sd;return`<path d="M${i} 108 Q${cx} 100 ${o} ${108-ES[2]*.5}" fill="none" stroke="#18100e" stroke-width="2" stroke-linecap="round"/><path d="M${o} ${108-ES[2]*.5} l${1.8*sd} -1.4" stroke="#18100e" stroke-width="1.3" stroke-linecap="round"/>`}const o=cx+6.8*sd,i=cx-6.8*sd,y=107,t=ES[2],d=`M${i} ${y} Q${cx} ${y-up*2} ${o} ${y-t} Q${cx} ${y+ES[1]*2} ${i} ${y}Z`,cid=u+'e'+(sd>0?'r':'l');
    return`<clipPath id="${cid}"><path d="${d}"/></clipPath><path d="${d}" fill="#eee8e1"/><g clip-path="url(#${cid})"><circle cx="${cx+.4*sd}" cy="${y-up*.35+.6}" r="3.3" fill="url(#${u}ir)"/><circle cx="${cx+.4*sd}" cy="${y-up*.35+.6}" r="1.45" fill="#0b0807"/><path d="M${i-2} ${y-9} H${o+2} V${y-up+.4} Q${cx} ${y-up*2+1.8} ${i} ${y}Z" fill="#000" opacity=".1"/></g><circle cx="${cx-.9}" cy="${y-up*.35-.6}" r=".85" fill="#fff" opacity=".9"/><path d="M${i} ${y} Q${cx} ${y-up*2} ${o} ${y-t}" fill="none" stroke="#18100e" stroke-width="1.7" stroke-linecap="round"/><path d="M${o} ${y-t} l${1.6*sd} ${-1.1}" stroke="#18100e" stroke-width="1.2" stroke-linecap="round"/>${ES[3]?`<path d="M${i+1*sd} ${y-up*2-1.4-ES[3]} Q${cx} ${y-up*2-3.4-ES[3]} ${o-.5*sd} ${y-t-2.6-ES[3]*.6}" fill="none" stroke="${skDD}" stroke-width="${ES[3]>1?1.3:.9}" opacity=".5" stroke-linecap="round"/>`:''}<path d="M${i+1*sd} ${y+.8} Q${cx} ${y+ES[1]*2+.6} ${o-.6*sd} ${y-t+.8}" fill="none" stroke="${skDD}" stroke-width=".8" opacity=".4"/>`};
  // brows: thickness, arch, tilt; expression shifts
  const BS=[[2.6,2.4,0],[3.8,2,0],[1.7,2.4,0],[2.5,4.4,0],[2.8,.6,0],[4.8,1.8,0],[2.4,3.6,0],[1.5,.3,0],[2.6,2.4,0]][bs]||[2.6,2.4,0];
  const lift=[0,.4,0,1,-.6,-.2,.8,3.4,.5,.6,-1.3,-.3,1.4,-.5][ex]||0,knit=({4:1.8,10:2.6,12:-2.6,11:.8})[ex]||0,smirk=(ex===2||ex===13)?2.4:ex===8?1.4:0;
  const brow=(cx,sd)=>{const i=cx-7.5*sd,o=cx+8*sd,y=96.5-lift;return`<path d="M${i} ${y+knit} Q${cx} ${y-BS[1]-(sd>0?smirk:0)} ${o} ${y+1.2-(sd>0?smirk*.6:0)}" stroke="${bcol}" stroke-width="${BS[0]}" fill="none" stroke-linecap="round"/><path d="M${i} ${y+knit+.4} Q${cx-2*sd} ${y-BS[1]*.7+.6} ${cx+2*sd} ${y-BS[1]*.8+.8}" stroke="${bcol}" stroke-width="${BS[0]*1.35}" fill="none" stroke-linecap="round" opacity=".55"/>${bs===8&&sd>0?`<path d="M${cx+2.5} ${y-BS[1]-4} L${cx+4.5} ${y+3}" stroke="${skin}" stroke-width="2.2"/>`:''}`};
  const nose=[`<path d="M101 106 Q98.8 114 99.6 117.4" stroke="${skD}" stroke-width="1.4" fill="none" stroke-linecap="round" opacity=".8"/><path d="M96.4 118.4 Q100 120.4 103.6 118.4" stroke="${skDD}" stroke-width="1.3" fill="none" stroke-linecap="round" opacity=".6"/>`,
    `<path d="M101.6 99 L99.4 116.4" stroke="${skD}" stroke-width="1.4" fill="none" stroke-linecap="round" opacity=".75"/><path d="M95.4 118.6 Q97 120.8 100 120.4 Q103 120.8 104.6 118.6" stroke="${skDD}" stroke-width="1.4" fill="none" stroke-linecap="round" opacity=".6"/><circle cx="97.2" cy="119.2" r=".9" fill="${skDD}" opacity=".5"/><circle cx="102.8" cy="119.2" r=".9" fill="${skDD}" opacity=".5"/>`,
    `<path d="M101 104 Q99 113 98.6 116" stroke="${skD}" stroke-width="1.5" fill="none" stroke-linecap="round" opacity=".75"/><path d="M93.2 117.6 Q95 121.6 100 121 Q105 121.6 106.8 117.6" stroke="${skDD}" stroke-width="1.5" fill="none" stroke-linecap="round" opacity=".6"/><path d="M93.4 117.4 Q92 115.4 94.2 113.8 M106.6 117.4 Q108 115.4 105.8 113.8" stroke="${skDD}" stroke-width="1.1" fill="none" opacity=".45"/>`,
    `<path d="M102 98 Q103.4 106 100.6 110 L99.6 116.6" stroke="${skD}" stroke-width="1.5" fill="none" stroke-linecap="round" opacity=".8"/><path d="M95.6 118.6 Q98 121.4 100.4 120.6 Q103 121.2 104.4 118.4" stroke="${skDD}" stroke-width="1.4" fill="none" stroke-linecap="round" opacity=".65"/>`,
    `<path d="M100.6 108 Q99.6 113 99.8 115" stroke="${skD}" stroke-width="1.2" fill="none" stroke-linecap="round" opacity=".7"/><ellipse cx="100" cy="117.6" rx="3.6" ry="2.6" fill="${skL}" opacity=".7"/><path d="M96.2 118.6 Q100 121.2 103.8 118.6" stroke="${skDD}" stroke-width="1.3" fill="none" stroke-linecap="round" opacity=".6"/>`,
    `<path d="M101.8 97 L102.6 112 L99 118.6" stroke="${skD}" stroke-width="1.5" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity=".8"/><path d="M96 118.8 Q98 120.6 100 119.6 Q102.4 120.4 104 118.4" stroke="${skDD}" stroke-width="1.3" fill="none" stroke-linecap="round" opacity=".6"/>`][ns]||'';
  const mY=129.5,MO=[[0,0],[1.6,1.6],[0,2.6],[0,0],[-1.2,-1.2],[-.4,-.2],[0,0],[0,0],[1.9,1.9],[1.6,1.6],[-.5,-.5],[0,0],[-1.9,-1.9],[0,2.8]][ex]||[0,0];
  const mouth=ex===6?`<path d="M88.5 ${mY-2.5} Q100 ${mY+14} 111.5 ${mY-2.5} Q100 ${mY-.4} 88.5 ${mY-2.5}Z" fill="#3e1820"/><path d="M90.5 ${mY-1.8} Q100 ${mY+.8} 109.5 ${mY-1.8} L108.5 ${mY+.8} Q100 ${mY+2.8} 91.5 ${mY+.8}Z" fill="#f2ede6"/><path d="M93 ${mY+8} Q100 ${mY+4} 107 ${mY+8} Q100 ${mY+11.5} 93 ${mY+8}Z" fill="#e2687a"/><path d="M88.5 ${mY-2.5} Q100 ${mY+14} 111.5 ${mY-2.5}" fill="none" stroke="${lipD}" stroke-width="1.4"/>`
    :ex===7?`<ellipse cx="100" cy="${mY+2.5}" rx="4.6" ry="5.8" fill="#3e1820"/><ellipse cx="100" cy="${mY+2.5}" rx="4.6" ry="5.8" fill="none" stroke="${lip}" stroke-width="2"/>`
    :ex===11?`<ellipse cx="100.5" cy="${mY+1}" rx="5" ry="3.4" fill="${lip}"/><path d="M95.6 ${mY+1} Q100.5 ${mY-.6} 105.4 ${mY+1}" stroke="${lipD}" stroke-width="1.2" fill="none"/><ellipse cx="101" cy="${mY+2.2}" rx="1.8" ry=".7" fill="#fff" opacity=".3"/>`
    :ex===3?`<path d="M90.5 ${mY-1.5} Q100 ${mY+8.5} 109.5 ${mY-1.5} Q100 ${mY+.6} 90.5 ${mY-1.5}Z" fill="#3e1820"/><path d="M92 ${mY-.9} Q100 ${mY+1.6} 108 ${mY-.9} L107.2 ${mY+1.2} Q100 ${mY+3} 92.8 ${mY+1.2}Z" fill="#f2ede6"/><path d="M90.5 ${mY-1.5} Q100 ${mY+8.5} 109.5 ${mY-1.5}" fill="none" stroke="${lipD}" stroke-width="1.4"/><path d="M94 ${mY+5.6} Q100 ${mY+7.4} 106 ${mY+5.6}" stroke="${lip}" stroke-width="1.8" fill="none" stroke-linecap="round" opacity=".7"/>`
    :`<path d="M91.5 ${mY-MO[0]} Q95 ${mY-2.4} 100 ${mY-1.2} Q105 ${mY-2.4} 108.5 ${mY-MO[1]} Q100 ${mY+.6} 91.5 ${mY-MO[0]}Z" fill="${lipD}" opacity=".85"/><path d="M92.5 ${mY-MO[0]*.8+.4} Q100 ${mY+5.2} 107.5 ${mY-MO[1]*.8+.4} Q100 ${mY+1.4} 92.5 ${mY-MO[0]*.8+.4}Z" fill="${lip}"/><path d="M91.5 ${mY-MO[0]} Q100 ${mY+1.2} 108.5 ${mY-MO[1]}" stroke="${shade(lipD,-.3)}" stroke-width="1.2" fill="none" stroke-linecap="round"/><ellipse cx="100.5" cy="${mY+2.8}" rx="2.6" ry=".9" fill="#fff" opacity=".22"/>`+(ex===9?`<path d="M99 ${mY+.4} Q98.6 ${mY+8.5} 103 ${mY+8.4} Q107 ${mY+8} 106 ${mY}Z" fill="#e2687a" stroke="#b84a5c" stroke-width="1"/><path d="M102.4 ${mY+1.5} L102.6 ${mY+5.5}" stroke="#b84a5c" stroke-width=".8"/>`:'');
  const det=[``,
    [[86,116],[90,118.5],[94,116.4],[106,116.4],[110,118.5],[114,116],[89,114],[111,114],[98,112],[102,112.6]].map(q=>`<circle cx="${q[0]}" cy="${q[1]}" r=".75" fill="${skDD}" opacity=".7"/>`).join(''),
    `<circle cx="113.5" cy="124.5" r="1.2" fill="${shade(skin,-.6)}"/>`,
    `<ellipse cx="80" cy="118" rx="8" ry="5.5" fill="url(#${u}bl)"/><ellipse cx="120" cy="118" rx="8" ry="5.5" fill="url(#${u}bl)"/>`,
    `<g clip-path="url(#${u}fc)"><path d="M60 118 Q80 126 100 124 Q120 126 140 118 L140 160 L60 160Z" fill="${shade(hcol,-.1)}" opacity=".22"/><path d="M90 124.6 Q100 122.6 110 124.6" stroke="${shade(hcol,-.1)}" stroke-opacity=".3" stroke-width="3"/></g>`,
    `<path d="M87 128 Q86 131.5 88.5 133.5 M113 128 Q114 131.5 111.5 133.5" stroke="${skDD}" stroke-width="1.3" fill="none" stroke-linecap="round" opacity=".55"/>`,
    `<g transform="rotate(-28 121 119)"><rect x="113" y="115.5" width="16" height="7" rx="3.5" fill="#f1cf9e" stroke="#c9a26c" stroke-width=".8"/><rect x="118.5" y="116.5" width="5" height="5" rx="1" fill="#e2b984"/><circle cx="115.6" cy="119" r=".5" fill="#c9a26c"/><circle cx="126.4" cy="119" r=".5" fill="#c9a26c"/></g>`,
    `<path d="M91 125.5 Q95.5 121.6 100 123.6 Q104.5 121.6 109 125.5 Q104.5 124.4 100 125.6 Q95.5 124.4 91 125.5Z" fill="${shade(hcol,-.1)}"/>`,
    `<g clip-path="url(#${u}fc)"><path d="M56 94 L71 94 Q71 112 80 120 Q88 124.5 100 122.6 Q112 124.5 120 120 Q129 112 129 94 L144 94 L144 162 L56 162Z" fill="${shade(hcol,-.08)}" opacity=".94"/><path d="M56 94 L71 94 Q71 112 80 120 Q88 124.5 100 122.6 Q112 124.5 120 120 Q129 112 129 94 L144 94 L144 162 L56 162Z" fill="none" stroke="${shade(hcol,-.35)}" stroke-width="1.2" opacity=".5"/>${[[76,128],[84,136],[92,141],[100,143],[108,141],[116,136],[124,128],[70,116],[130,116],[80,122],[120,122]].map(q=>`<path d="M${q[0]} ${q[1]-3} l${(q[0]-100)*.04} 4" stroke="${shade(hcol,-.4)}" stroke-width="1.3" opacity=".45" stroke-linecap="round"/>`).join('')}<path d="M100 135.5 l-1.6 4 h3.2Z" fill="${skin}" opacity=".0"/></g>`,
    `<ellipse cx="80" cy="118" rx="8" ry="5.5" fill="url(#${u}bl)"/><ellipse cx="120" cy="118" rx="8" ry="5.5" fill="url(#${u}bl)"/>`+[[86,116],[90,118.5],[94,116.4],[106,116.4],[110,118.5],[114,116],[89,114],[111,114],[98,112],[102,112.6]].map(q=>`<circle cx="${q[0]}" cy="${q[1]}" r=".75" fill="${skDD}" opacity=".7"/>`).join('')][dt]||'';
  const ear=(sd)=>{const x=100+sd*(W+2.5);return`<ellipse cx="${x}" cy="106" rx="5.6" ry="8.4" fill="${skin}"/><ellipse cx="${x}" cy="106" rx="5.6" ry="8.4" fill="${skDD}" opacity=".18"/><path d="M${x-sd*1.2} 101 Q${x+sd*2.6} 105 ${x-sd*.4} 111.5" stroke="${skDD}" stroke-width="1.3" fill="none" opacity=".5" stroke-linecap="round"/>`};
  const shine=[0,1,4,5,6,8,11,20,24,27,28].includes(eq.hair|0)&&front&&!covers?`<path d="M78 66 Q97 55 120 63" stroke="#fff" stroke-opacity=".22" stroke-width="2.6" fill="none" stroke-linecap="round"/>`:'';
  return`<svg class="av" viewBox="0 0 200 220" role="img" aria-label="Avatar" style="--d:-${(Math.random()*4).toFixed(2)}s">${defs}${sprite?'':bannerSVG(it(eq.banner,'ban-slate'),u)+`<rect width="200" height="220" fill="url(#${u}sp)"/><rect width="200" height="220" fill="url(#${u}vg)"/>`}<g class="av-hb">${hr.back}</g>
<g class="av-body">${topSVG(it(eq.top,'top-tee'),u)}<path d="${BODYP}" fill="url(#${u}sh)"/><path d="M50 202 Q56 187 66 180 M150 202 Q144 187 134 180" stroke="#000" stroke-opacity=".2" stroke-width="2" fill="none" stroke-linecap="round"/><ellipse cx="100" cy="166" rx="18" ry="5.5" fill="#000" opacity=".3"/><path d="M88 128 L87.5 165 Q100 170 112.5 165 L112 128Z" fill="url(#${u}nk)"/><path d="M93 150 Q100 156 107 150" stroke="${skDD}" stroke-opacity=".25" stroke-width="1.5" fill="none"/>${onBody?accSVG(ac):''}</g>
<g class="av-head">${ear(-1)}${ear(1)}<path d="${fp}" fill="${skin}"/><path d="${fp}" fill="url(#${u}ct)"/><path d="${fp}" fill="url(#${u}jw)"/><path d="${fp}" fill="url(#${u}hl)"/><g clip-path="url(#${u}fc)"><path d="M${100-W} 112 Q${100-W+8} 120 ${100-W+14} 124 M${100+W} 112 Q${100+W-8} 120 ${100+W-14} 124" stroke="${skDD}" stroke-opacity=".18" stroke-width="4" fill="none" stroke-linecap="round"/>${(eq.hair|0)===7?'':`<rect x="60" y="74" width="80" height="8" fill="${skDD}" opacity=".14"/>`}</g>${det}${front}${shine}<g class="av-eyes">${eye(86.5,-1)}${eye(113.5,1)}</g>${brow(86.5,-1)}${brow(113.5,1)}${nose}<path d="M98.6 122.6 Q100 124 101.4 122.6" stroke="${skDD}" stroke-opacity=".3" stroke-width="1" fill="none"/>${mouth}<path d="M95 ${mY+7.5} Q100 ${mY+9} 105 ${mY+7.5}" stroke="${skDD}" stroke-opacity=".2" stroke-width="1.2" fill="none"/>${onBody?'':accSVG(ac)}${headSVG(hd)}</g>${sprite?'':`<g class="av-pet">${petSVG(it(eq.pet,'pet-none'))}</g>`}</svg>`;
}
