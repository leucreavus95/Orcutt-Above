/* Kasim, the dune duelist: an hourglass hammer as tall as he is. He drags it through the sand, whirls with it, and surfs home on it over a wave of sand */
stand({...at(.255,.44,0),ty:78,tp:34});idle();OPT.sg={gR:.16,gL:.32};gaits();
const HB={gR:.15,gL:.28},DR=HB,FZ={Lz:bp('R_Foot').z*.92,Rz:-bp('R_Foot').z*.92},CHG={...GUARD,...SHO,hy:-.034*KK,hx:.010,hlean:14,clean:12,nlean:4,Lx:.03,Rx:-.02,sw:20};
// Sandshear: the hammer drags behind him through the sand and comes up through the enemy in one rising blow
{const CO=fit({...GUARD,...FS,...DR,hx:-.01,hy:-.085*KK,hyaw:-28,cyaw:-40,hlean:12,clean:8,nlean:2,...at(0.150,.36,.17),ty:-98,tp:-10,br:0},LD2,FW),
 LO=fit({...GUARD,...FS,...HB,hx:.02,hy:-.080*KK,hyaw:-6,cyaw:-12,hlean:10,clean:8,nlean:2,...at(0.270,.34,.12),ty:-52,tp:-14,br:0,La:8},LD2,FW),
 HT=fit({...GUARD,...FS,...HB,hx:.045,hy:-.040*KK,hyaw:8,cyaw:12,hlean:4,clean:2,nlean:0,...at(.36,.54,.10),ty:8,tp:14,br:0,Ra:20},LD2,FW),
 FN=fit({...GUARD,...FS,...HB,hx:.050,hy:-.012*KK,hyaw:20,cyaw:30,hlean:-6,clean:-10,nlean:-6,...at(0.250,.76,-.07),ty:62,tp:82,br:0,Ra:34},LD2,FW);
 const k=keyed(DEF,auto([[0,{all:CHG}],[.16,{all:CO}],[.27,{all:LO}],[.35,{all:HT}],[.47,{all:FN}],[.60,{all:{...FN,by:FN.by+.012,ty:FN.ty+8,tp:FN.tp+8}}],[.82,{all:{...FN,hy:FN.hy-.012,tp:FN.tp+4}}]]));
 bake('shear',.82,k,0,{fps:60,at:[.16,.27,.35,.47]})}
// Twin Dune Cuts: one level blow from the right, he lets it carry him round once, and it comes down from above
{const W1=fit({...GUARD,...FS,...HB,hx:-.02,hy:-.05*KK,hyaw:-20,cyaw:-34,hlean:4,clean:2,nlean:2,...at(0.170,.52,.17),ty:-98,tp:22,br:90},LD2,FW),H1=fit({...GUARD,...FS,...HB,hx:.045,hy:-.055*KK,hyaw:8,cyaw:14,hlean:10,clean:8,nlean:3,...at(.30,.48,.03),ty:-2,tp:4,br:90,Ra:18},LD2,FW),
 F1=fit({...GUARD,...HB,hx:.03,hy:-.035*KK,hyaw:20,cyaw:30,hlean:2,clean:0,nlean:0,...at(0.250,.56,-.10),ty:74,tp:30,br:90,Ra:20},LD2,FW),
 UP=fit({...GUARD,air:1,hlean:-6,clean:-14,nlean:2,...HB,...at(0.220,.88,.02),ty:6,tp:122,br:0,Lx:-.03,Rx:.05,Ly:.05,Ry:.08,La:34,Ra:16},LD2,FW),
 H2=fit({...GUARD,...FS,hx:.050,hy:-.080*KK,hlean:20,clean:16,nlean:4,...HB,...at(.36,.48,.05),ty:6,tp:-4,br:0,La:18},LD2,FW),F2={...H2,hy:H2.hy-.012,by:H2.by-.012,tp:H2.tp-3};
 const k=keyed(DEF,auto([[0,{all:CHG}],[.15,{all:W1}],[.33,{all:H1}],[.46,{all:F1}],[.60,{br:20}],[.74,{all:UP}],[.82,{all:{...UP,tp:UP.tp-10}}],[.93,{all:H2}],[1.0,{all:{...H2,hy:H2.hy-.008}}],[1.24,{all:H2}]]));
 bake('twin',1.24,t=>{const o=k(t);o.spin=360*even(.40,.80,t,.35);o.air=ss(.46,.56,t)*(1-ss(.84,.92,t));const u=cl((t-.46)/.46,0,1);o.fy=.20*KK*4*u*(1-u);return o},0,{fps:60,at:[.33,.93]})}
// Dust Devil: he throws himself round with the hammer at arm's length, faster and faster, and drives it into the sand
{const WU=fit({...GUARD,...FS,...HB,hy:-.06*KK,hyaw:-18,cyaw:-30,hlean:6,clean:4,...at(0.170,.48,.16),ty:-96,tp:8,br:90},LD2,FW),RO=fit({...GUARD,...HB,hy:-.05*KK,hlean:-8,clean:-6,nlean:4,...at(.31,.52,.0),ty:-14,tp:6,br:90,Lx:.02,Rx:-.02},LD2,FW),RH={...RO,by:RO.by+.05,tp:16},
 UP=fit({...GUARD,air:1,hlean:-8,clean:-14,nlean:2,...HB,...at(0.220,.90,.0),ty:2,tp:112,br:0,La:36,Ra:20,Ly:.06,Ry:.09,Lx:-.03,Rx:.05},LD2,FW),SL=fit({...GUARD,...FS,hx:.045,hy:-.095*KK,hlean:22,clean:16,nlean:2,...HB,...at(.36,.46,.04),ty:4,tp:-5,br:0,La:20},LD2,FW);
 const k=keyed(DEF,auto([[0,{all:GUARD}],[.28,{all:WU}],[.52,{all:RO}],[1.12,{all:RH}],[1.30,{all:UP}],[1.38,{all:{...UP,tp:UP.tp-8}}],[1.49,{all:SL}],[1.56,{all:{...SL,hy:SL.hy-.01}}],[1.86,{all:SL}],[2.12,{all:{...GUARD,hy:-.03*KK,by:GUARD.by+.03}}],[2.40,{all:GUARD}]])),sp=pchip([.26,.50,.78,1.0,1.18,1.36],[0,150,560,900,1060,1080]);
 bake('devil',2.40,t=>{const o=k(t);o.spin=sp(t);const w=ss(.30,.45,t)*(1-ss(1.08,1.18,t)),a=o.spin*R;o.Ly=.022*w*Math.max(0,S(a*1));o.Ry=.022*w*Math.max(0,-S(a*1));o.air=ss(1.14,1.22,t)*(1-ss(1.40,1.47,t));const u=cl((t-1.14)/.34,0,1);o.fy=.24*KK*4*u*(1-u);o.sw=14*w;return o},0,{fps:60,at:[.78,1.49]})}
// the way home: he drops the hammer flat, hops on, and surfs back over the sand, the big head in front, low and sideways like on a board
{const Tn=2.0,RD=[,.138,.180,.200][ST],AU=Math.asin((RD-.03)/.82),HA=x=>.034+(.34+x-.10)*Math.tan(AU),HOP={...GUARD,ron:0,lon:0,hy:-.02,hlean:4,clean:0,fx:.05,fz1:.13,fz:.14,lx:.05,ly:.13,lz:-.14,La:30,Ra:30,Ly:.10,Ry:.10,Lx:.0,Rx:.0},
 SU={...GUARD,ron:0,lon:0,hy:-.085*KK,hyaw:-52,hlean:9,clean:4,cyaw:14,croll:0,nyaw:-2,nlean:4,Lx:.115*KK,Rx:-.110*KK,...FZ,Lyaw:-62,Ryaw:-70,fx:.10,fz1:.17,fz:.12,lx:.10,ly:.16,lz:-.16,rpy:-.7,sw:16},OFF={...HOP,hlean:-6,clean:-6,La:10,Ra:6,Ly:.05,Ry:.07,Lx:.05,Rx:.02,sw:4};
 const E0=fit({...GUARD,...FS,...HB,hx:.04,hy:-.07*KK,hlean:14,clean:10,...at(.40,.52,.13),ty:-6,tp:2,br:0},LD2,FW);
 const k=keyed(DEF,auto([[0,{all:{...E0}}],[.10,{all:{...E0,hy:E0.hy-.01}}],[.30,{all:HOP}],[.50,{all:SU}],[.95,{all:{...SU,hy:SU.hy+.012,hlean:12,croll:5}}],[1.28,{all:{...SU,hlean:7,croll:-4}}],[1.52,{all:OFF}],[1.66,{all:{...GUARD,hy:-.075*KK,hlean:10,clean:7,ron:0,lon:0,fx:.05,fz1:.05}}],[1.78,{all:{...GUARD,hy:-.045*KK}}],[Tn,{all:GUARD}]]));
 bake('surf',Tn,t=>{const o=k(t);o.spin=180*even(.10,.42,t)+180*even(1.34,1.68,t);o.air=ss(.13,.20,t)*(1-ss(.42,.48,t))+ss(1.36,1.42,t)*(1-ss(1.60,1.66,t));
  o.ron=t<.6?1-ss(.10,.18,t):ss(1.62,1.74,t);o.lon=t<.6?1-ss(.08,.16,t):ss(1.66,1.80,t);const r=ss(.42,.48,t)*(1-ss(1.36,1.44,t)),b=.010*S(t*9);
  o.fy=.15*KK*Math.max(0,bump(t,.29,.17))+(HA(0)+.012+b)*r+.17*KK*bump(t,1.50,.16);o.Ly=o.Ly*(1-r)+(HA(o.Lx)+.012+b)*r;o.Ry=o.Ry*(1-r)+(HA(o.Rx)+.012+b)*r;
  // the hammer: flat under his feet and turned the way he goes, then kicked up into his fists
  const q=ss(.08,.24,t)*(1-ss(1.42,1.72,t));o.rab=q;o.rfl=1;const e=ss(.12,.40,t);o.ax=mix(.30,-.10,e)+.58*ss(1.31,1.47,t);o.ay=t<1.3?HA(.10)+b+.04*bump(t,.2,.12):HA(.10)+(RC0.y+GUARD.by+.16*KK-HA(.10))*ss(1.42,1.64,t);o.az=mix(.0,0,e);o.aya=180*e+(t>1.3?180*ss(1.32,1.50,t):0);o.api=AU/R*q+(t>1.3?66*ss(1.42,1.60,t):0);o.aro=90*ss(.1,.3,t)*(1-ss(1.4,1.62,t));o.gsc=1;return o},0,{fps:60})}
hit();down();

writeFileSync(process.argv[3],JSON.stringify(clips));writeFileSync(process.argv[3].replace(".json","-speeds.json"),JSON.stringify(speeds));
