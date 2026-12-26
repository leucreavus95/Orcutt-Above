/* Rowan, the standard-bearer: a war banner on a long pole. He waves it, plants it, sweeps with it, and vaults home over it */
stand({...at(.255,.44,0),ty:80,tp:52},{tp:10});idle();gaits({rb:pk(fit({...GUARD,hlean:8,clean:8,...at(.235,.50,.02),ty:62,tp:58},LL,FW)),sho:pk(fit({...GUARD,hlean:12,clean:12,nlean:4,...at(.26,.50,.10),ty:14,tp:24},{...LL,ty:12,tp:12},FW))});
const HB={gR:.28,gL:.48},CHG={...GUARD,...SHO,hy:-.034*KK,hx:.010,hlean:12,clean:12,nlean:4,Lx:.03,Rx:-.02,sw:20};
// Rally Standard: up with the flag, two wide waves over his head, and the pole comes down on the ground
{const CR=fit({...GUARD,hy:-.05*KK,hlean:8,clean:6,nlean:2,...at(.24,.42,.04),ty:40,tp:60},LD2,FW),A=fit({...GUARD,hy:-.004,hlean:-3,clean:-5,nlean:-8,...HB,...at(.22,.72,.03),ty:-60,tp:62,Ra:10,Lx:-.02,Rx:.03},LD2,FW),B=fit({...A,ty:62,tp:62,cyaw:16,hyaw:6,croll:-3},LD2,FW),A2={...A,cyaw:-16,hyaw:-6,croll:3},
 UP=fit({...GUARD,air:1,hlean:-3,clean:-8,nlean:-10,...HB,...at(.22,.80,.05),ty:10,tp:92,Ly:.05,Ry:.05,La:26,Ra:26},LD2,FW),PL=fit({...GUARD,...FS,hx:.02,hy:-.045*KK,hlean:4,clean:2,nlean:-8,gR:.36,gL:.62,...at(.30,.40,.07),ty:10,tp:90},{...LD2,ty:4,tp:4},FW);
 const k=keyed(DEF,auto([[0,{all:GUARD}],[.22,{all:CR}],[.50,{all:A2}],[.80,{all:B}],[1.08,{all:A2}],[1.32,{all:UP}],[1.48,{all:PL}],[1.54,{all:{...PL,hy:PL.hy-.008}}],[1.92,{all:PL}],[2.36,{all:GUARD}]]));
 bake('rally',2.36,t=>{const o=k(t);o.air=ss(1.18,1.26,t)*(1-ss(1.40,1.47,t));const u=cl((t-1.18)/.29,0,1);o.fy=.13*KK*4*u*(1-u);o.tw=10*S(t*6)*bump(t,.8,.5);o.rfl=0;return o},0,{fps:60,at:[1.48]})}
// Banner Feint: the cloth sweeps past the enemy's eyes, then the point follows straight through
{const S0=fit({...GUARD,...FS,...HB,hx:-.01,hy:-.05*KK,hyaw:-14,cyaw:-30,hlean:4,clean:2,...at(.27,.52,.13),ty:-60,tp:24},LD2,FW),S1=fit({...GUARD,...FS,...HB,hx:.02,hy:-.05*KK,hyaw:10,cyaw:22,hlean:6,clean:3,...at(.30,.56,-.06),ty:52,tp:22},LD2,FW),
 BK=fit({...GUARD,...FS,hx:-.045,hy:-.07*KK,hyaw:-8,cyaw:-20,hlean:0,clean:-2,gR:.30,gL:.50,...at(.22,.53,.17),ty:10,tp:6},LD2,FW),TH=fit({...GUARD,...FS,hx:.07,hy:-.08*KK,hyaw:8,cyaw:16,hlean:16,clean:12,nlean:2,gR:.26,gL:.44,...at(.35,.52,.13),ty:8,tp:3,Ra:26},LD2,FW);
 const k=keyed(DEF,auto([[0,{all:CHG}],[.18,{all:S0}],[.42,{all:S1}],[.60,{all:BK}],[.66,{all:BK}],[.76,{all:TH}],[.84,{all:{...TH,hx:TH.hx+.006}}],[1.06,{all:TH}]]));bake('feint',1.06,k,0,{fps:60,at:[.30,.76]})}
// Commanding Sweep: a whole turn with the pole held far out, the flag streaming across all of them
{const W=fit({...GUARD,...FS,...HB,hx:-.01,hy:-.06*KK,hyaw:-18,cyaw:-34,hlean:4,clean:2,...at(.24,.52,.17),ty:-76,tp:10},LD2,FW),M=fit({...GUARD,...FS,...HB,hx:.04,hy:-.055*KK,hlean:8,clean:4,hyaw:4,cyaw:6,...at(.37,.54,.13),ty:8,tp:7,Ra:14},LD2,FW),E=fit({...GUARD,...FS,...HB,hx:.03,hy:-.03*KK,hyaw:16,cyaw:28,hlean:0,clean:-2,...at(.22,.62,-.07),ty:72,tp:34,Ra:18},LD2,FW);
 const k=keyed(DEF,auto([[0,{all:GUARD}],[.30,{all:W}],[.58,{all:M}],[1.02,{all:M}],[1.24,{all:E}],[1.42,{all:{...E,tp:E.tp+6}}],[1.90,{all:GUARD}]])),sp=pchip([.34,.58,1.06,1.22],[0,40,350,360]);
 bake('sweep',1.90,t=>{const o=k(t);o.spin=sp(t);const w=ss(.40,.50,t)*(1-ss(1.0,1.12,t)),a=o.spin*R;o.Ly=.025*w*Math.max(0,S(a));o.Ry=.025*w*Math.max(0,-S(a));o.sw=12*w;return o},0,{fps:60,at:[1.10]})}
// the way home: he turns, sets the foot of the pole down before him, swings up over it with his feet first, and lands at his place
{const Tn=1.9,PR=fit({...GUARD,hy:-.05*KK,hlean:8,clean:6,gR:.52,gL:.70,...at(.23,.54,.06),ty:4,tp:112,br:0},{...LD2,tp:8,ty:4},FW),HG=fit({...GUARD,air:1,hlean:-34,clean:-6,nlean:-10,gR:.64,gL:.84,...at(.24,.74,.04),ty:4,tp:96,br:0,Lx:.10,Rx:.06,Ly:.10,Ry:.06,La:-10,Ra:-14},{...LD2,bx:.16,by:.16},FW),
 OV=fit({...GUARD,air:1,hlean:12,clean:-4,nlean:6,gR:.56,gL:.76,...at(.27,.56,.06),ty:20,tp:66,br:0,La:30,Ra:22,Ly:.05,Ry:.08,Lx:.02,Rx:-.03},LD2,FW),LA={...GUARD,hy:-.085*KK,hlean:12,clean:8,nlean:0,Lx:-.03,Rx:.04},E0=fit({...GUARD,...FS,hy:-.04*KK,hlean:4,...at(.26,.46,.03),ty:44,tp:40},LD2,FW);
 const g=(a,b,q)=>{const o={};for(const c in DEF)o[c]=mix(a[c]??DEF[c],b[c]??DEF[c],q);return fit(o,{...LD2,ty:10,tp:10},FW)},M1=g(PR,HG,.5),M2=g(HG,OV,.5);
 const k=keyed(DEF,auto([[0,{all:E0}],[.34,{all:PR}],[.44,{all:{...PR,hy:PR.hy-.02}}],[.58,{all:M1}],[.72,{all:HG}],[.85,{all:M2}],[.98,{all:{...OV}}],[1.22,{all:LA}],[1.30,{all:{...LA,hy:LA.hy-.006}}],[1.58,{all:{...GUARD,hy:-.03*KK}}],[Tn,{all:GUARD}]]));
 bake('vault',Tn,t=>{const o=k(t);o.spin=180*even(.02,.34,t)+180*even(.76,1.18,t);o.air=ss(.44,.52,t)*(1-ss(1.14,1.21,t));const u=cl((t-.45)/.76,0,1);o.fy=.36*KK*Math.sin(Math.PI*u**.9)**1.1;o.sw=10*bump(t,.9,.5);return o},0,{fps:60})}
hit();down({push:.10});

writeFileSync(process.argv[3],JSON.stringify(clips));writeFileSync(process.argv[3].replace(".json","-speeds.json"),JSON.stringify(speeds));
