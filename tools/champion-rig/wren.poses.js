/* Wren, the greenwood ranger: a great slingshot in her left hand, a stone in her right */
Object.assign(DEF,{pz:0,so:1});
// pz = 1: the pouch is pulled by the right hand; so = 1: the stone lies in the right hand, 0: it is gone (shot)
const FR={ron:0,fx:.10,fz1:.055,fz:-.055,rpx:-.7,rpy:-.4,rpz:.55,gR:.15,gL:.15},LB={...LL,bz:.04,ty:10,tp:6,by:.05,bx:.06},STO=V(.038,.004,-.028);
EX.parts=(o,{W,D,P,C})=>{const h=IX.R_Hand,Dh=D[h],pal=W[h].clone().add(GOFF.clone().add(STO).applyQuaternion(Dh)),i=IX.P_pouch,s=IX.P_stone;const p0=W[i].clone();W[i].lerp(pal,o.pz);W[s]=pal.clone();D[s]=Dh.clone();o.ssx=Math.max(.001,o.so)};
stand({...FR,...at(.205,.70,-.155),ty:12,tp:84},LB);idle();gaits({rb:{...FR,...pk(fit({...GUARD,...FR,hlean:8,clean:8,...at(.205,.70,-.14),ty:10,tp:78},LB,FW))},sho:{...FR,...pk(fit({...GUARD,...FR,hlean:12,clean:12,nlean:4,...at(.20,.68,-.13),ty:10,tp:70},LB,FW))}});
// hand: turns fx, fz1, fz until the palm lies at a place in the room (g is given the pose as it stands)
const reach=(o0,g)=>{const o={...o0};for(let i=0;i<14;i++){const p=pose({...o,pz:0}),h=IX.R_Hand,pal=p.W[h].clone().add(GOFF.clone().add(STO).applyQuaternion(p.D[h])),d=g(p).sub(pal).applyQuaternion(p.D[IX.Spine02].clone().invert());o.fx+=d.x*.85;o.fz1+=d.y*.85;o.fz+=d.z*.85}return o};
const POU=p=>p.W[IX.P_pouch].clone(),UPR={rpx:-.35,rpy:-.25,rpz:.9},LS={...LB,bz:.05,by:.06,bx:.07,ty:3,tp:4};
// aiming: the fork at arm's length, the right shoulder back. tl = turn of the fork, up = how high she aims
const BR=+(process.env.BR||90);const aim9=(q)=>fit({...GUARD,...FR,...UPR,...FS,hy:-.035*KK,hx:-.01,hyaw:-14,cyaw:-26,hlean:-1,clean:-3,...at(.30,.55,.05),ty:-90,tp:24,br:BR,...q},LS,FW);
// how far to draw: the place nearest to the wished one where pouch and stone are clear of the body and the hand gets there
const PULL=(A,pull)=>{let best=null,bs=9;for(const dz of[0,.03,.06,.09,.12,-.03,-.06])for(const dx of[0,.04,.08,.12,-.04])for(const dy of[0,-.04,.04,-.08,.08]){const v=[pull[0]+dx,pull[1]+dy,pull[2]+dz],w=Math.abs(dz)*.8+Math.abs(dx)+Math.abs(dy);if(w>=bs)continue;const G2=p=>POU(p).add(V(...v)),o=reach({...A,...UPR,hx:A.hx-.02,cyaw:A.cyaw-6},G2),p0=pose({...o,pz:0}),h=IX.R_Hand,e=G2(p0).distanceTo(p0.W[h].clone().add(GOFF.clone().add(STO).applyQuaternion(p0.D[h]))),m=clearOf({...o,pz:1},null,1),q=w+Math.max(0,m.d-.012)*60+Math.max(0,e-.01)*20;if(q<bs){bs=q;best=[v.map(x=>+x.toFixed(3)),+m.d.toFixed(3),+e.toFixed(3)]}}console.log('   PULL',pull,'->',...best);return best[0]};
const shot=(name,A,Tn,tm,pull0,q={})=>{const pull=PULL(A,pull0);// tm: at the pouch, drawn, let go, stone in the hand again
  const L={...reach({...A,...UPR},POU),pz:1},PB=reach({...A,...UPR,hx:A.hx-.02,cyaw:A.cyaw-6},p=>POU(p).add(V(...pull))),D={...PB,pz:1},Rr={...PB,pz:0,so:0,hx:A.hx-.035,clean:A.clean-4,fx:PB.fx-.05,fz:PB.fz+.03},BG={...A,so:0,fx:.0,fz1:.05,fz:-.02},A0={...A,fx:.09,fz1:.08,fz:-.04};
  const[a,b,c,d]=tm,k=keyed(DEF,[[0,{all:GUARD}],[a-.16,{all:A0}],[a,{all:L}],[b,{all:D}],[c,{all:{...D,fx:D.fx-.008}}],[c+.11,{all:Rr}],[c+.36,{all:Rr}],[d,{all:BG}],[Tn,{all:GUARD}]]);
  bake(name,Tn,t=>{const o=k(t);const w=t-c;// the band: with the hand until she lets go, then it whips forward and trembles
   if(t>=a&&t<=c)o.pz=1;else if(t<a)o.pz=0;else o.pz=0;o.ph=t>=a?(t<=c?1:Math.exp(-w*11)*Math.cos(w*62)*(w>0?1:0)):0;o.so=t<=c?1:t<d?0:1;o.lap=c;return o},0,{fps:60,at:[c]})};
// after the shot the pouch swings on by itself: ph = part of the last pull
Object.assign(DEF,{ph:0,ssx:1});SZ.P_stone='ssx';const P0=EX.parts;EX.parts=(o,x)=>{const i=IX.P_pouch,r=x.W[i].clone();P0(o,x);if(o.pz<.5&&o.ph)x.W[i].copy(r).add(V(-.16*o.ph,-.02*o.ph,0).applyQuaternion(x.D[IX.Saw]))};
{const A=aim9({});shot('shot',A,2.1,[.42,.86,1.12,1.70],[-.34,0,.03])}
{const A=aim9({...at(.30,.52,.05),hy:-.06*KK,hlean:4,clean:2,tp:14});shot('triple',A,1.9,[.36,.66,.84,1.44],[-.30,0,.03])}
{const A=aim9({...at(.22,.80,.03),tp:18,br:BR-50,hlean:-10,clean:-12,nlean:-16,hy:-.03*KK});shot('rain',A,2.2,[.44,.86,1.06,1.74],[-.22,-.24,.05])}
hit();down({push:.23});

writeFileSync(process.argv[3],JSON.stringify(clips));writeFileSync(process.argv[3].replace(".json","-speeds.json"),JSON.stringify(speeds));
