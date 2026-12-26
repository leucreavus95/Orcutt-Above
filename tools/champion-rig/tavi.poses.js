/* Tavi, the star watcher: a spyglass as long as he is tall, its three tubes slide into each other */
Object.assign(DEF,{ex:0});
// ex = 1: pushed together. The left fist rides on the middle tube
const E1=.17*.80,E2=.25*.80;
EX.parts=(o,{W,D})=>{const u=V(0,-1,0).applyQuaternion(D[IX.Saw]);W[IX.P_tube1].addScaledVector(u,E1*o.ex);W[IX.P_tube2].addScaledVector(u,(E1+E2)*o.ex)};
EX.gp=(s,h,o,{RW,RQ,SM})=>({p:RW.clone().add(V(0,h-SM-(s==='L'?E1*o.ex:0),0).applyQuaternion(RQ)),d:V(0,1,0).applyQuaternion(RQ)});
EX.clear=['charge','jab','spring'];EX.clearS='jab'.split(',');stand({...at(.265,.44,0),ty:74,tp:34});idle();gaits();
const HB={gR:.10,gL:.38},CHG={...GUARD,...SHO,hy:-.034*KK,hx:.010,hlean:14,clean:12,nlean:4,Lx:.03,Rx:-.02,sw:20};
// Spyglass Jab: he slides the tubes together on the way in, and they shoot out into the enemy
{const B=fit({...GUARD,...FS,...HB,hx:-.045,hy:-.07*KK,hyaw:-12,cyaw:-26,hlean:4,clean:0,...at(.25,.52,.10),ty:0,tp:6,br:0,ex:1},LD2,FW),H=fit({...GUARD,...FS,...HB,hx:.07,hy:-.075*KK,hyaw:6,cyaw:14,hlean:16,clean:11,nlean:0,...at(.33,.54,.04),ty:0,tp:4,br:0,ex:0,Ra:28},LD2,FW),R2=fit({...GUARD,...FS,...HB,hx:.0,hy:-.06*KK,hyaw:-6,cyaw:-12,hlean:6,clean:4,...at(.33,.54,.07),ty:4,tp:20,br:0,ex:.35},LD2,FW);
 const k=keyed(DEF,auto([[0,{all:CHG}],[.20,{all:B}],[.28,{all:{...B,hx:B.hx-.006}}],[.37,{all:H}],[.48,{all:{...H,hx:H.hx+.004}}],[.80,{all:R2}]]));bake('jab',.80,k,0,{fps:60,at:[.37]})}
// Chart the Stars: he puts the glass to his eye, draws it out, and follows the sky from one side to the other
{const EYE={...GUARD,gR:.05,gL:.19,hx:-.02,hy:-.02*KK,hlean:-4,clean:-6,nlean:-12,cyaw:14,hyaw:6,nyaw:8,...at(.43,.89,-.045),ty:4,tp:20,br:0,ex:0,La:0,Ra:6},E0={...EYE,ex:.5},E2=EYE,E3={...E2,hyaw:-10,cyaw:-12,nyaw:-20,ty:EYE.ty-26,croll:2},E4={...E3,hyaw:-2,cyaw:0,nyaw:-4,ty:EYE.ty-16,tp:EYE.tp+6,nlean:EYE.nlean-4};
 const k=keyed(DEF,auto([[0,{all:GUARD}],[.38,{all:E0}],[.48,{all:E0}],[.70,{all:E2}],[.84,{all:E2}],[1.24,{all:E3}],[1.44,{all:E4}],[1.60,{all:E4}],[1.72,{ex:.5}],[1.96,{all:fit({...GUARD,...at(.38,.60,.0),ty:36,tp:36,ex:.2},LD2,FW)}],[2.24,{all:GUARD}]]));bake('chart',2.24,k,0,{fps:60,at:[1.44]})}
// Falling Stars: he points the glass at the sky, stirs it once, and pulls the stars down with it
{const U1=fit({...GUARD,...HB,hy:-.05*KK,hlean:-2,clean:-6,nlean:-10,hyaw:-8,cyaw:-16,...at(.20,.66,.08),ty:-30,tp:70,br:0},LD2,FW),U2=fit({...GUARD,...HB,hx:.0,hy:.0,hlean:-6,clean:-12,nlean:-16,...at(.20,.84,.03),ty:6,tp:96,br:0,La:20,Ra:20},LD2,FW),U3=fit({...U2,ty:40,tp:72,hyaw:8,cyaw:14},LD2,FW),D=fit({...GUARD,...FS,...HB,hx:.05,hy:-.09*KK,hlean:20,clean:14,nlean:-4,...at(.33,.48,.03),ty:2,tp:-4,br:0,La:18},LD2,FW);
 const k=keyed(DEF,auto([[0,{all:GUARD}],[.34,{all:U1}],[.62,{all:U2}],[.84,{all:U3}],[1.04,{all:U2}],[1.22,{all:D}],[1.30,{all:{...D,hy:D.hy-.01}}],[1.60,{all:D}],[2.14,{all:GUARD}]]));bake('fall',2.14,k,0,{fps:60,at:[1.22]})}
// the way home: he sets the pushed-in glass on the ground, its end down, the tubes shoot open and throw him back home in one high somersault
{const Tn=1.95,E0=fit({...GUARD,...FS,...HB,hy:-.05*KK,hlean:4,clean:3,...at(.21,.54,.08),ty:4,tp:22,br:0,ex:.35},LD2,FW),P={...GUARD,gR:.25,gL:.46,hx:-.03,hy:-.115*KK,hlean:14,clean:12,nlean:-10,...at(.24,.02,.03),ty:4,tp:100,br:0,ex:1,Lx:-.02,Rx:.02},X=fit({...GUARD,air:1,gR:.25,gL:.46,hx:.0,hlean:-4,clean:2,nlean:-4,...at(.24,.20,.03),ty:4,tp:98,br:0,ex:0,Lx:.02,Rx:.06,Ly:.03,Ry:.03,La:20,Ra:20},{...LD2,tp:6},FW),TU=fit({...GUARD,air:1,...HB,hlean:2,clean:16,nlean:16,...at(.25,.48,.04),ty:60,tp:10,br:0,ex:.8,Lx:.06,Rx:.08,Ly:.17*KK,Ry:.15*KK,La:14,Ra:14},LD2,FW),LA={...GUARD,hy:-.09*KK,hlean:13,clean:9,Lx:-.02,Rx:.03};
 const k=keyed(DEF,auto([[0,{all:E0}],[.24,{all:P}],[.33,{all:{...P,hy:P.hy-.012}}],[.42,{all:X}],[.50,{all:X}],[.74,{all:TU}],[1.0,{all:TU}],[1.30,{all:LA}],[1.37,{all:{...LA,hy:LA.hy-.006}}],[1.62,{all:{...GUARD,hy:-.03*KK}}],[Tn,{all:GUARD}]])),HP=bp('BoneRoot').y,sp=pchip([.46,.62,.98,1.20],[0,60,310,360]);
 bake('spring',Tn,t=>{const o=k(t),q=ss(.46,.64,t)*(1-ss(1.04,1.22,t)),u=cl((t-.34)/.93,0,1);o.tilt=sp(t);o.air=ss(.34,.40,t)*(1-ss(1.20,1.27,t));o.fy=.62*KK*4*u*(1-u)+(HP+.06)*q;o.hy=mix(o.hy,-HP-.06,q);o.rfl=t>.42&&t<1.4?1:0;o.sw=10*bump(t,.8,.4);return o},0,{fps:60})}
hit();down();

writeFileSync(process.argv[3],JSON.stringify(clips));writeFileSync(process.argv[3].replace(".json","-speeds.json"),JSON.stringify(speeds));
