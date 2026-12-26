/* Bram, the living gate: a round shield as wide as he is, on his left arm */
const FR={ron:0,fx:.05,fz1:.05,fz:-.02,rpx:-.6,rpy:-.5,rpz:.6,gR:.34,gL:.34},LB={...LL,bz:.04,ty:8,tp:6,by:.06,bx:.08};
EX.clear=0;stand({...FR,...at(.265,.40,-.13),ty:14,tp:88},LB);idle();gaits({rb:{...FR,...pk(fit({...GUARD,...FR,hlean:8,clean:8,...at(.27,.44,-.09),ty:8,tp:86},LB,FW))},sho:{...FR,...pk(fit({...GUARD,...FR,hlean:14,clean:12,nlean:4,...at(.27,.47,-.03),ty:0,tp:82},LB,FW))},run:{wsw:.1},charge:{wsw:.1}});
const CHG={...GUARD,...SHO,hy:-.034*KK,hx:.010,hlean:16,clean:12,nlean:4,Lx:.03,Rx:-.02,sw:20},BH={fx:.06,fz1:.09,fz:-.06},LS={...LB,bz:.05,ty:10,tp:8};
// Tusker Bash: low behind the shield, and up into the enemy with shoulder, legs and all his weight
{const C=fit({...GUARD,...FR,...FS,hx:-.05,hy:-.075*KK,hlean:16,clean:8,cyaw:22,hyaw:12,nlean:-2,...at(.25,.38,-.06),ty:-4,tp:78,...BH},LS,FW),H=fit({...GUARD,...FR,...FS,hx:.10,hy:-.045*KK,hlean:18,clean:8,cyaw:-14,hyaw:-8,nlean:-10,...at(.33,.52,-.04),ty:4,tp:80,Ra:32,fx:-.02,fz1:.05,fz:.0},LS,FW),U=fit({...GUARD,...FR,...FS,hx:.09,hy:-.015*KK,hlean:4,clean:-4,cyaw:-18,hyaw:-10,nlean:-14,...at(.30,.62,-.05),ty:6,tp:100,Ra:36,fx:-.03,fz1:.05,fz:.0},LS,FW);
 const k=keyed(DEF,[[0,{all:CHG}],[.18,{all:C}],[.24,{all:C}],[.35,{all:H}],[.50,{all:U}],[.62,{all:U}],[.88,{all:{...GUARD,hy:-.04*KK,hlean:5}}]]);bake('bash',.88,k,0,{fps:60,at:[.35]})}
// Shield Brace: he lifts the gate, drives its rim into the ground and sets his shoulder behind it
const RIM=.345*.92;
const PLH=(RC=>fit({...GUARD,...FR,...FS,hx:.02,hy:-.095*KK,hlean:14,clean:8,cyaw:14,hyaw:8,nlean:-6,...at(.30,.34,.09),ty:0,tp:84,fx:.10,fz1:.08,fz:-.10},{...LS,by:.03},FW))();
{const U=fit({...GUARD,...FR,hy:-.0,hlean:-4,clean:-8,nlean:-8,...at(.26,.60,-.08),ty:4,tp:98,La:12,Ra:12,...BH},LS,FW);
 const k=keyed(DEF,[[0,{all:GUARD}],[.36,{all:U}],[.46,{all:U}],[.62,{all:PLH}],[.70,{all:{...PLH,hy:PLH.hy-.012}}],[1.40,{all:{...PLH,hy:PLH.hy-.004}}],[1.95,{all:GUARD}]]);bake('brace',1.95,k,0,{fps:60,at:[.62]})}
// Hold the Line: his fist on the shield, twice, like a drum; then up, a roar, and the gate falls shut
{const A=fit({...GUARD,...FR,...FS,hy:-.03*KK,hlean:4,clean:2,cyaw:-16,hyaw:-6,...at(.27,.46,-.07),ty:-24,tp:86},LS,FW),O={...A,fx:.02,fz1:.16,fz:.10},HT={...A,fx:.24,fz1:.16,fz:-.10,cyaw:4,hyaw:2,hlean:7},U=fit({...GUARD,...FR,air:1,hlean:-6,clean:-14,nlean:-16,...at(.25,.74,-.05),ty:0,tp:106,La:30,Ra:20,Ly:.04,Ry:.07,...BH},LS,FW);
 const k=keyed(DEF,[[0,{all:GUARD}],[.24,{all:O}],[.36,{all:HT}],[.40,{all:HT}],[.58,{all:O}],[.70,{all:HT}],[.75,{all:HT}],[1.06,{all:U}],[1.16,{all:U}],[1.32,{all:{...PLH,hlean:20}}],[1.40,{all:{...PLH,hy:PLH.hy-.015,hlean:18}}],[1.80,{all:PLH}],[2.40,{all:GUARD}]]);bake('line',2.40,t=>{const o=k(t);o.air=ss(.90,.98,t)*(1-ss(1.24,1.30,t));const u=cl((t-.90)/.41,0,1);o.fy=.16*KK*4*u*(1-u);return o},0,{fps:60,at:[.36,.70,1.32]})}
// the way home: he tucks in behind his shield and rolls home like a wheel, over and over, and comes up on his feet
{const Tn=1.95,HP=bp('BoneRoot').y,RB=.50,E0={...GUARD,hy:-.04*KK,hlean:5},CR=fit({...GUARD,...FR,hx:-.02,hy:-.085*KK,hlean:10,clean:16,nlean:22,...at(.27,.42,-.05),ty:0,tp:84,...BH},LS,FW),TU=fit({...GUARD,...FR,air:1,hlean:4,clean:34,nlean:52,...at(.26,.46,-.02),ty:0,tp:60,Lx:.10*KK,Rx:.10*KK,Ly:.15*KK,Ry:.15*KK,La:10,Ra:10,Lz:.02,Rz:-.02,fx:.16,fz1:.10,fz:-.10},{...LS,bx:.10,by:.12,tp:20},FW),LA={...GUARD,hy:-.09*KK,hlean:14,clean:10};
 const k=keyed(DEF,[[0,{all:E0}],[.20,{all:CR}],[.36,{all:TU}],[1.28,{all:TU}],[1.48,{all:LA}],[1.55,{all:{...LA,hy:LA.hy-.006}}],[Tn,{all:GUARD}]]),sp=pchip([.20,.36,.60,1.10,1.32,1.46],[0,60,250,640,715,720]);
 bake('roll',Tn,t=>{const o=k(t),q=ss(.22,.38,t)*(1-ss(1.26,1.44,t));o.tilt=sp(t);o.air=ss(.20,.30,t)*(1-ss(1.38,1.46,t));o.hy=mix(o.hy,-HP-.10,q);o.hx=mix(o.hx,-.06,q);o.fy=RB*q+.03*Math.abs(S(t*9))*q;o.rfl=q>.02?1:0;o.sw=6*q;return o},0,{fps:60,nohit:1})}
hit();down({lie:.03,ax0:.34,push:ST===3?.40:.33,aside:.15,fall:[[.22,[GUARD.tp,GUARD.ty,GUARD.br]],[.48,[130,8,0]],[.68,[178,4,0]],[.78,[171,4,0]],[.92,[180,4,0]]]});

writeFileSync(process.argv[3],JSON.stringify(clips));writeFileSync(process.argv[3].replace(".json","-speeds.json"),JSON.stringify(speeds));
