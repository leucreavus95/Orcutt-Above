/* Rio, the grand maestro: two great cymbals, one in each hand; the left one mirrors the right one, plus the d.. channels */
const LB={...LL,bz:.05,ty:16,tp:8,by:.06,bx:.08};
stand({...at(.13,.44,.285),ty:-34,tp:88},LB);idle();gaits({rb:pk(fit({...GUARD,hlean:8,clean:8,...at(.13,.46,.285),ty:-34,tp:84},LB,FW)),sho:pk(fit({...GUARD,hlean:14,clean:12,nlean:4,...at(.10,.47,.30),ty:-46,tp:80},LB,FW))});
const CHG={...GUARD,...SHO,hy:-.034*KK,hx:.010,hlean:14,clean:12,nlean:4,Lx:.03,Rx:-.02,sw:20},LP={...LB,bz:.04,ty:14,tp:12,bx:.06},f2=(p,l)=>fit(p,l||LP,FW);
// one side forward, the other one back: the d.. channels move only the left hand
const PU=f2({...GUARD,...FS,hx:.055,hy:-.055*KK,hyaw:14,cyaw:26,hlean:12,clean:8,...at(.34,.55,.07),ty:0,tp:86,dbx:-.24,dby:-.03,dbz:.17,dty:-40,Ra:28}),PL={...PU,hyaw:-14,cyaw:-26,bx:PU.bx+PU.dbx,by:PU.by+PU.dby,bz:PU.bz+PU.dbz,ty:PU.ty+PU.dty,dbx:-PU.dbx,dby:-PU.dby,dbz:-PU.dbz,dty:-PU.dty,Lx:-FS.Lx,Rx:-FS.Rx,Ra:4,La:4,Lyaw:14,Ryaw:16};
const OPEN=f2({...GUARD,...at(.11,.60,.33),ty:-46,tp:92}),ZZ={dbx:0,dby:0,dbz:0,dty:0,dtp:0,dbr:0};
// Rapid Lunge: two blows on the beat, right and left, straight off the run
{const k=keyed(DEF,[[0,{all:CHG}],[.13,{all:{...PL,hx:.0,hlean:12}}],[.24,{all:PU}],[.31,{all:{...PU,hx:PU.hx+.008}}],[.46,{all:{...PL,hx:.075,hlean:14}}],[.54,{all:{...PL,hx:.080,hlean:14}}],[.84,{all:{...GUARD,hy:-.05*KK,hlean:4}}]]);bake('lunge',.84,k,0,{fps:60,at:[.24,.46]})}
const CL=(p,y)=>f2({...GUARD,...p,...at(.27,y,.075),ty:86,tp:90},{...LP,bz:.0,ty:3,tp:3});
// Sonic Note Volley: three clashes, low, middle and high; he sways into each one
{const O1={...OPEN,by:OPEN.by-.12,hy:-.045*KK,hlean:6,clean:4},C1=CL({hy:-.06*KK,hlean:10,clean:8,croll:6},.44),O2={...OPEN,hy:-.02*KK,croll:-3},C2=CL({hy:-.045*KK,hlean:6,clean:4,croll:-6},.56),O3={...OPEN,by:OPEN.by+.12,hlean:-4,clean:-8,nlean:-8,hy:.0,La:10,Ra:10},C3=CL({hy:-.004,hlean:-3,clean:-7,nlean:-10,La:14,Ra:14},.80);
 const k=keyed(DEF,[[0,{all:GUARD}],[.24,{all:O1}],[.38,{all:C1}],[.42,{all:C1}],[.60,{all:O2}],[.74,{all:C2}],[.78,{all:C2}],[.98,{all:O3}],[1.12,{all:C3}],[1.16,{all:C3}],[1.42,{all:O3}],[1.92,{all:GUARD}]]);bake('notes',1.92,k,0,{fps:60,at:[.38,.74,1.12]})}
// Rhythm Burst: a quick turn, a leap, and both cymbals crash together over his head and open wide in front of him
{const C={...OPEN,by:OPEN.by-.14,hy:-.085*KK,hlean:12,clean:8,nlean:2},U={...OPEN,air:1,by:OPEN.by+.14,hlean:-6,clean:-12,nlean:-4,La:34,Ra:16,Lx:-.03,Rx:.05,Ly:.06,Ry:.10},X=CL({...FS,hx:.03,hy:-.085*KK,hlean:14,clean:10,nlean:-6},.60),E={...OPEN,...FS,hx:.02,hy:-.07*KK,hlean:4,clean:-4,nlean:-10,by:OPEN.by+.02};
 const k=keyed(DEF,[[0,{all:GUARD}],[.30,{all:C}],[.66,{all:U}],[.80,{all:U}],[.96,{all:X}],[1.03,{all:{...X,hy:X.hy-.01}}],[1.24,{all:E}],[1.56,{all:E}],[2.10,{all:GUARD}]]);bake('burst',2.10,t=>{const o=k(t);o.spin=360*even(.28,.84,t,.35);o.air=ss(.42,.52,t)*(1-ss(.88,.94,t));const u=cl((t-.42)/.52,0,1);o.fy=.26*KK*4*u*(1-u);return o},0,{fps:60,at:[.96]})}
// the way home: two spinning leaps, arms wide, a clash on each landing, and a bow that ends in his stance
{const Tn=2.0,LA={...OPEN,by:OPEN.by-.06,hy:-.075*KK,hlean:10,clean:7},FL={...OPEN,air:1,hlean:-2,clean:-4,La:40,Ra:14,Lx:-.09,Rx:.06,Ly:.05,Ry:.13},FL2={...OPEN,air:1,hlean:-2,clean:-4,La:14,Ra:40,Lx:.06,Rx:-.09,Ly:.13,Ry:.05,by:OPEN.by+.05},X=CL({hy:-.075*KK,hlean:9,clean:6},.56);
 const k=keyed(DEF,[[0,{all:{...GUARD,hy:-.05*KK,hlean:4}}],[.14,{all:LA}],[.36,{all:FL}],[.56,{all:FL}],[.74,{all:X}],[.80,{all:X}],[.88,{all:LA}],[1.10,{all:FL2}],[1.30,{all:FL2}],[1.48,{all:X}],[1.54,{all:X}],[1.72,{all:{...GUARD,hy:-.03*KK}}],[Tn,{all:GUARD}]]);
 bake('step',Tn,t=>{const o=k(t);o.spin=360*even(.12,.72,t,.35)+360*even(.86,1.46,t,.35);const h=(a,b)=>{const u=cl((t-a)/(b-a),0,1);return 4*u*(1-u)};o.fy=KK*(.17*h(.18,.72)+.17*h(.90,1.46));o.air=ss(.18,.26,t)*(1-ss(.64,.71,t))+ss(.90,.98,t)*(1-ss(1.38,1.45,t));o.sw=12*(h(.18,.72)+h(.90,1.46));return o},0,{fps:60})}
hit();down({lie:.012,ax0:.20,push:.12,fall:[[.22,[GUARD.tp,GUARD.ty,GUARD.br]],[.46,[140,-20,0]],[.66,[178,-10,0]],[.76,[172,-10,0]],[.88,[180,-10,0]]]});

writeFileSync(process.argv[3],JSON.stringify(clips));writeFileSync(process.argv[3].replace(".json","-speeds.json"),JSON.stringify(speeds));
