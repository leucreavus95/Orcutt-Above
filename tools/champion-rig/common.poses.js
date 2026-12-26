/* ---- what all the new champions share: how loose things hang, standing, running, getting hit, falling. A champion's own file may set OPT before (see head) ---- */
const OPT={};EX.soft=/Tail|Flap|Tl\d|Cape|Saw|P_/;EX.elbows=1;EX.turn=8;const cl=T.MathUtils.clamp;
Object.assign(DEF,{flp:0,tl:0,tcu:0,cp:0,rpx:-.45,rpy:-.85,rpz:.45,lpx:-.45,lpy:-.85,lpz:-.45});
const CH=bp('Spine02'),KX=(BW.arm+.05)/.36,KK=BW.leg/.265,NT=Object.keys(IX).filter(n=>/^Tl\d/.test(n)).length,HASC=IX.Cape1!=null,HUP=bp('Hip').y;
// loose things: the coat's back (Tail), its front (Flap), the tail (Tl1..), the cape (Cape1..3). Each later piece follows a little less and later
const TFL=Math.min(.035,BW.tailtip?BW.tailtip[1]+.012:0);
EX.bones=(set,o,{C,Hd,W})=>{const g=1-o.air*.6;
 set('Tail',Hd.clone().multiply(ax(Z,cl(-(o.sw||0)*.5-Math.max(0,o.up||0)*.6+g*Math.max(0,o.hlean)*.5-Math.max(0,-o.hy-.03)*120-o.tl,-42,26))).multiply(ax(Y,cl((o.tw||0)*.4,-12,12))));
 set('Flap',Hd.clone().multiply(ax(Z,g*cl(o.hlean+Math.min(38,Math.max(0,-o.hy-.03)*330)+(o.sw||0)*.3,-6,50)+o.flp)).multiply(ax(Y,cl((o.tw||0)*.3,-8,8))));
 // the tail never goes into the ground: it lifts just as much as it needs
 if(NT){const run=x=>{let q=Hd.clone().multiply(ax(Z,cl(g*o.hlean*.8,-20,40)));for(let i=1;i<=NT;i++){const k=i/NT;q=q.clone().multiply(ax(Y,cl((o.tw||0)*(.35+.5*k),-16,16)+(o.twv||0)*S((o.tph||0)-i*.8)*(.5+k))).multiply(ax(Z,cl(-(o.sw||0)*.42-(o.up||0)*.3,-17,14)-((o.tcu||0)+x)/NT));set('Tl'+i,q)}let m=9;for(let i=2;i<=NT;i++)m=Math.min(m,W[IX['Tl'+i]].y);const e=V(...BW.tailtip).sub(P[IX['Tl'+NT]]).applyQuaternion(q).add(W[IX['Tl'+NT]]);return Math.min(m,e.y)};
  const m0=run(0);if(o.fy+o.tilt<.02&&m0<TFL){let a=0,b=120;for(let i=0;i<9;i++){const c=(a+b)/2;run(c)<TFL?a=c:b=c}run(b)}}
 if(HASC){const c0=Hd.clone().slerp(C,.35);let r=C.clone();const L=o.hlean+o.clean;for(let i=1;i<=3;i++){r=r.clone().multiply(ax(Z,(i===1?cl(L*(1-o.air*.7),-4,60):0)+cl(-(o.sw||0)*(i===1?.75:.30)-(o.up||0)*.35-o.cp/3-(i===1?Math.max(0,-L)*.2:0),-34,i===1?0:12))).multiply(ax(Y,cl((o.tw||0)*.18,-6,6)));set('Cape'+i,r)}}};
const keyedN=K=>{const f=K[0][1].map((_,i)=>pchip(K.map(k=>k[0]),K.map(k=>k[1][i])));return t=>f.map(g=>g(t))};
const even=(a,b,t,r=.3)=>{const x=cl((t-a)/(b-a),0,1),v=1/(1-r);return x<r?v*x*x/(2*r):x>1-r?1-v*(1-x)**2/(2*r):v*(x-r/2)};
// place of the weapon's bone between the fists, measured from the shoulders in arm lengths (Kael's numbers), so short arms hold it closer
const SHY=bp('R_Upperarm').y,XB=BW.body[4]+BW.body[0],at=(x,y,z=0)=>({bx:Math.max(x*KX,0)+XB*.12-RC0.x,by:SHY+(y-.64)*KX-RC0.y,bz:z-RC0.z});
const LL={bx:.08,by:.08,bz:.08,ty:12,tp:10},FW={room:.004,hit:16,keep:.35},LD2={...LL,bx:.12,by:.12,bz:.11,ty:20,tp:14};
const FS={Lx:-.075*KK,Rx:.095*KK,Lz:.0,Rz:-.010,Lyaw:26,Ryaw:6};
const mid=(a,b,q=.5)=>{const o={};for(const c in DEF)o[c]=mix(a[c]??DEF[c],b[c]??DEF[c],q);return o};
// between two full keys that lie far apart the weapon may run into him or out of reach: there an extra key is put in and fitted
const auto=(K,lim=5)=>{const R=[];K.forEach((k,i)=>{R.push(k);const n=K[i+1];if(!n||!k[1].all||!n[1].all||n[0]-k[0]<.08)return;const L=n[0]-k[0]>.26?[.33,.67]:[.5];for(const q of L){const m=mid(k[1].all,n[1].all,q);if(m.ron<.99||m.lon<.99||m.rab)continue;fit(m,{},{cost:1});if(fit.last<lim)continue;R.push([k[0]+(n[0]-k[0])*q,{all:fit(m,{...LL,ty:9,tp:9},{...FW,keep:.8})}])}});return R};
let GUARD,RUNB,SHO;
function stand(p0,lim){GUARD=fit({...DEF,hy:-.014*KK,hlean:2,clean:1,...at(.255,.435,.0),ty:78,tp:36,Lx:.006,Rx:-.006,...p0},{...LL,ty:10,tp:8,br:14,...lim},FW);return GUARD}
function idle(Tn=4.8,look){look=look||[[0,0,0,0],[.9,0,0,0],[1.12,-16,2,-5],[2.0,-16,2,-5],[2.24,12,-1,6],[3.05,12,-1,6],[3.32,3,3,-6],[3.9,3,3,-6],[4.16,0,0,0],[4.8,0,0,0]];const c=i=>pchip(look.map(l=>l[0]),look.map(l=>l[i])),yw=c(1),pl=c(2),rl=c(3);
 bake('idle',Tn,t=>{const a=TAU*t/Tn,b=S(2*a),w=S(a),o={...GUARD};o.hy+=-.002+.0035*S(2*a-.3);o.hx+=.002*w;o.hz+=.003*S(a+.5);o.hroll=.4*w;o.hyaw+=.7*S(a-.3);o.cyaw+=1.0*S(a-.8);o.clean+=1.2*S(2*a-.9);o.breathe=.004*b;o.nyaw+=yw(t)+S(a-1.2);o.nlean+=pl(t)+S(2*a-1.4);o.nroll+=rl(t);
  o.by+=.004*S(2*a-1.2);o.bx+=.002*S(2*a);o.tp+=1.2*S(2*a-1.5);o.ty+=1.0*S(2*a);o.sw=2*S(2*a-1.6);o.tw=5*S(a-1.7);o.twv=4;o.tph=a*2;o.tl=2*S(2*a-1.9);return o},1)}
const pk=f=>({gR:f.gR??DEF.gR,gL:f.gL??DEF.gL,bx:f.bx,by:f.by,bz:f.bz,ty:f.ty,tp:f.tp,br:f.br});
// g: run and charge numbers a champion changes; rb, sho: how the weapon is carried in the run and in the charge
function gaits({run={},charge={},walk={},rb,sho}={}){RUNB=rb||pk(fit({...GUARD,hlean:8,clean:8,...at(.235,.50,.02),ty:70,tp:46},LL,FW));SHO=sho||pk(fit({...GUARD,hlean:12,clean:12,nlean:4,...(OPT.sg||{}),...at(.21,.63,.075),ty:14,tp:114},{...LL,ty:16,tp:14,br:20},{room:.01,hit:22,keep:.3}));
 gait('run',{T:.47,st:.29,A:.112*KK,off:0,from:.45,strike:10,push:40,lift:.055*KK,dip:.026*KK,bob:-.012*KK,bobph:TAU*.25,sway:.004,hipY:8,chest:8,hipZ:1.5,lean:14,nod:1.6,roll:.7,in:.012,toe:4,fwd:.0,sw:.012,wsw:.6,bw:2,...run,base:{...RUNB,sw:18,twv:5,...run.base}},GUARD);
 gait('charge',{T:.42,st:.22,A:.124*KK,off:0,from:.40,strike:10,push:46,lift:.065*KK,dip:.036*KK,bob:-.018*KK,bobph:TAU*.21,sway:.004,hipY:8,chest:6,hipZ:1.8,lean:22,nod:2,roll:.6,in:.010,toe:2,fwd:.010,sw:.010,wsw:.6,bw:2,...charge,base:{...SHO,sw:24,twv:5,...charge.base}},GUARD);
 gait('walk',{T:.86,st:.6,A:.066*KK,off:0,from:.45,strike:12,push:24,lift:.026*KK,dip:.016*KK,bob:.005*KK,bobph:.25,sway:.004,hipY:4,chest:3,hipZ:1.1,lean:4,nod:2,roll:.4,in:.010,toe:5,fwd:.004,sw:.004,wsw:.4,bw:.8,...walk,base:{sw:5,...walk.base}},GUARD)}
function hit(d={}){const k=keyed(DEF,[[0,{all:GUARD}],[.09,{hx:-.030,hy:-.026*KK,hlean:-4,clean:-8,croll:3,nlean:-11,nroll:6,bx:GUARD.bx-.006,by:GUARD.by+.02,tp:GUARD.tp+8,...d}],[.24,{hx:-.026,hy:-.040*KK,hlean:6,clean:6,croll:-1,nlean:9,nroll:-3,bx:GUARD.bx+.006,by:GUARD.by-.006,tp:GUARD.tp-3}],[.46,{hx:-.014,hy:-.026*KK,nlean:4}],[.85,{all:GUARD}]]);bake('hit',.85,k,0,{fps:60})}
// knees give way; the weapon slips from the fists and falls flat in front (fall: keys of its angles [up, side, roll], z height it lies at)
// how the weapon really comes to rest on flat ground: the roll and pitch with its weight lowest (never on its edge, never half in the ground)
const restOf=(yaw,ro)=>{let b=[9];const P9=BW.saw.pts.map(a=>V(...a));for(let r=ro-180;r<ro+180;r+=6)for(let p=-30;p<=30;p+=3){const q=ax(Z,p-90).multiply(ax(Y,r));let m=0,l=9;for(const a of P9){const y=a.clone().applyQuaternion(q).y;m+=y;l=Math.min(l,y)}const c=m/P9.length-l+.012*Math.abs(r-ro)/180;if(c<b[0])b=[c,p,r]}return b};
function down({lie=.03,fall=null,flat=0,ax0=.26,push=.16,aside=0}={}){const SW={...GUARD,hx:-.022,hy:-.026*KK,hlean:-4,clean:-8,croll:4,nlean:-11,nroll:8,by:GUARD.by+.02,tp:GUARD.tp+8,Lx:.03,Rx:-.02},KN={...GUARD,hx:-.012,hy:-.130*KK,hlean:6,clean:8,croll:-3,nlean:14,nroll:-6,La:58,Ra:58,Lx:-.100*KK,Rx:-.095*KK,ron:0,lon:0,fx:.02,fz1:-.02,fz:.0,lx:.02,ly:-.02,lz:.0},
 LI={...KN,hx:-.018,hy:-.168*KK,hlean:14,clean:18,croll:-4,nlean:26,nroll:-8,nyaw:-6,La:70,Ra:70,Lx:-.138*KK,Rx:-.133*KK,fx:.04,fz1:-.05,fz:-.02,lx:.04,ly:-.05,lz:.02};
 if(!fall||flat){const y=fall?fall[fall.length-1][1][1]:70,[,p,r]=restOf(y,fall?fall[fall.length-1][1][2]:90);fall=[[.22,[GUARD.tp,GUARD.ty,GUARD.br]],[.44,[mix(GUARD.tp,p,.55),y+2,mix(GUARD.br,r,.45)]],[.66,[p+2,y,mix(GUARD.br,r,.94)]],[.74,[p+4,y,r]],[.84,[p,y,r]]];lie=.0;console.log('rest',p,r)}
 const k=keyed(DEF,[[0,{all:GUARD}],[.24,{all:SW}],[.62,{all:KN}],[.74,{all:{...KN,hy:KN.hy-.006,nlean:18}}],[1.24,{all:LI}],[1.38,{all:{...LI,hy:LI.hy+.003,nlean:24}}],[1.66,{all:LI}],[2.6,{all:LI}]]),f=keyedN(fall||[[.22,[GUARD.tp,GUARD.ty,GUARD.br]],[.44,[20,72,20]],[.66,[2,70,80]],[.74,[5,70,86]],[.84,[0,70,90]]]);
 bake('down',2.6,t=>{const o=k(t);o.ron=o.lon=1-ss(.24,.34,t);const a=f(cl(t,.22,.84));if(t>.22){o.rab=ss(.24,.40,t);o.ax=ax0*KK+push*ss(.24,.66,t);o.az=RC0.z+GUARD.bz-.02+aside*ss(.24,.66,t);const u=cl((t-.24)/.42,0,1),y0=RC0.y+GUARD.by;o.ay=Math.max(lie,y0+(lie-y0)*u*u)+.02*bump(t,.74,.08);o.api=a[0];o.aya=a[1];o.aro=a[2]}return o},0,{fps:60,smooth:.05,noTail:1,floor:t=>0})}
