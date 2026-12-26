/* Varek, the furnace warden: an iron flail with a small furnace on seven links of chain. The pole is moved by keys, chain and ball follow by weight (sim below) */
Object.assign(DEF,{bw:0,bX:0,bY:0,bZ:0});
const FL_=.90,TIPY=(1-.012)*FL_-SM,SEG=.066*FL_,BR=[,.155,.222,.243][ST]*FL_,LAST=.048*FL_+BR,RCH=6*SEG+LAST,SIM={};
const uni=(a,b)=>arc(a,b);
// one clip: seven points on a string, the last one heavy. from = state to start with, wind = how much the run blows it back
EX.post=(fr,t,loop,name,Tn)=>{const n=fr.length,tip=f=>V(0,TIPY,0).multiplyScalar(f.o.rsc).applyQuaternion(f.p.D[IX.Saw]).add(f.p.W[IX.Saw]);
  const from=SIM[OPT.from?.[name]],T0=tip(fr[0]);let q,v,tw;if(from){q=from.q.map(a=>a.clone());v=from.v.map(a=>a.clone());tw=from.tw.map(a=>a.clone())}else{q=[T0.clone()];for(let i=1;i<8;i++)q.push(q[i-1].clone().add(V(.004*i,-(i<7?SEG:LAST),-.002)));v=q.map(()=>V())}
  const G=-7.5,wind=OPT.wind?.[name]||0,inv=[0,1,1,1,1,1,1,.06],len=i=>i<7?SEG:LAST;
  const step=(f,a,h,bw)=>{const old=q.map(x=>x.clone());q[0].copy(a);for(let i=1;i<8;i++){v[i].y+=G*h;v[i].x-=wind*h*(i<7?.6:1);v[i].multiplyScalar(Math.exp(-h*(i<7?3.0:.9)));q[i].addScaledVector(v[i],h)}
    if(bw>0)q[7].lerp(V(f.o.bX,f.o.bY,f.o.bZ),1-(1-bw)**(h*240));
    for(let k=0;k<26;k++){for(let i=1;i<8;i++){const d=q[i].clone().sub(q[i-1]),l=d.length()||1e-6,c=(l-len(i))/l,w=inv[i]+inv[i-1];if(i===7&&0)continue;q[i-1].addScaledVector(d,c*inv[i-1]/w);q[i].addScaledVector(d,-c*inv[i]/w)}
      const d0=q[7].clone().sub(q[0]),L0=d0.length();if(L0>RCH*.998)q[7].copy(q[0]).addScaledVector(d0,RCH*.998/L0);
      for(let i=1;i<8;i++){const fl=i<7?.014:BR+.002;if(q[i].y<fl)q[i].y=fl}
      if(k%5===4){for(const e of BW.el)for(const i of[7,5,3]){const r=i===7?BR+.035:.030,D=f.p.D[IX[e[0]]],W0=f.p.W[IX[e[0]]],l=q[i].clone().sub(W0).applyQuaternion(D.clone().invert());l.x-=e[1];l.y-=e[2];const m=Math.hypot(l.x/(e[3]+r),l.y/(e[4]+r),l.z/(e[5]+r));if(m<1){l.multiplyScalar(1+(1/Math.max(m,.3)-1)*.6);l.x+=e[1];l.y+=e[2];q[i].copy(l.applyQuaternion(D).add(W0))}}
        for(const s of'LR')for(const[A,B]of[['_Thigh','_Calf'],['_Calf','_Foot']]){const a1=f.p.W[IX[s+A]],vv=f.p.W[IX[s+B]].clone().sub(a1);for(const i of[7,4]){const r=(i===7?BR:.012)+.090,k2=cl(q[i].clone().sub(a1).dot(vv)/vv.lengthSq(),0,1),c=a1.clone().addScaledVector(vv,k2),d=q[i].clone().sub(c),L=d.length();if(L<r&&L>1e-5)q[i].addScaledVector(d,(r-L)/L*.6)}}}}
    for(let i=1;i<8;i++){v[i].copy(q[i]).sub(old[i]).multiplyScalar(1/h);if(q[i].y<=(i<7?.016:BR+.004)){v[i].x*=.86;v[i].z*=.86}const sp=v[i].length();if(sp>14)v[i].multiplyScalar(14/sp)}};
  const up=i=>q[i].clone().sub(q[i+1]).normalize();if(!tw){tw=[];for(let i=0;i<7;i++)tw.push(uni(V(0,1,0),up(i)))}
  const turn=()=>{for(let i=0;i<7;i++){const u=up(i),c=V(0,1,0).applyQuaternion(tw[i]);tw[i]=uni(c,u).multiply(tw[i]).normalize();if(u.y>-.2){const g=uni(V(0,1,0),u);tw[i].slerp(g,.03)}}};
  const N=8,run=(rec)=>{for(let i=0;i<n;i++){const f=fr[i],a=tip(f),b=i?tip(fr[i-1]):loop?tip(fr[n-1]):a,h=(i?t[i]-t[i-1]:t[1]-t[0])/N;if(i||loop)for(let k=1;k<=N;k++){step(f,b.clone().lerp(a,k/N),h,f.o.bw);turn()}if(rec)rec(i)}};
  const st=()=>({q:q.map(a=>a.clone()),v:v.map(a=>a.clone()),tw:tw.map(a=>a.clone())});
  if(!from)for(let k=0;k<(loop?0:420);k++){step(fr[0],T0,1/240,0);for(const x of v)x.multiplyScalar(.985);turn()}
  const R0=[];if(loop){for(let k=0;k<Math.ceil(3.2/Tn);k++)run();run(i=>R0[i]=st());const R1=[];run(i=>R1[i]=st());// close the loop
      for(let i=0;i<n;i++){const k=ss(.55,1,i/(n-1)),a=R0[i],b=i===n-1?R0[0]:R0[i];if(i===n-1)R0[i]=R0[0];else if(k>0)a.q.forEach((x,j)=>x.add(R0[0].q[j].clone().sub(R1[0].q[j]).multiplyScalar(k)))}}
  else run(i=>R0[i]=st());
  const G0=SIM.idle;if(!loop&&(OPT.back||[]).includes(name)&&G0)for(let i=0;i<n;i++){const k=ss(Tn-.42,Tn,t[i]);if(k>0){R0[i].q.forEach((x,j)=>x.lerp(G0.q[j],k));R0[i].tw.forEach((x,j)=>x.slerp(G0.tw[j],k))}}
  SIM[name]=loop?R0[0]:R0[n-1];SIM[name+'_all']=R0;const s=FL_;
  fr.forEach((f,i)=>{const r=R0[i];r.q[0]=tip(f);for(let j=0;j<7;j++){const nm=j<6?'P_link'+j:'P_ball',k=IX[nm],u=r.q[j].clone().sub(r.q[j+1]).normalize();f.p.D[k]=uni(V(0,1,0).applyQuaternion(r.tw[j]),u).multiply(r.tw[j]);f.p.W[k]=j<6?r.q[j].clone().addScaledVector(u,-.030*s):r.q[7].clone().addScaledVector(u,P_BALL)}})};
const P_BALL=bp('P_ball').y-(bp('Saw').y-SM+(1-.012-.030-6*.066-.018)*FL_-BR);
OPT.from={};OPT.wind={run:3,charge:4,blast:-5};OPT.back=['hit'];
EX.clear=1;EX.clearS='hook,furnace'.split(',');stand({...at(.235,.44,0),ty:66,tp:16},{tp:8});idle();OPT.sg={gR:.16,gL:.36};gaits({sho:pk(fit({...GUARD,hlean:12,clean:12,nlean:4,...OPT.sg,...at(.20,.62,.09),ty:-10,tp:128},{...LL,ty:16,tp:16,br:20},{room:.01,hit:22,keep:.3}))});
const HB={gR:.16,gL:.38},CHG={...GUARD,...SHO,hy:-.034*KK,hx:.010,hlean:14,clean:12,nlean:4,Lx:.03,Rx:-.02,sw:20};
Object.assign(OPT.from,{hook:'charge',furnace:'charge',cinder:'idle',blast:'hook',hit:'idle',down:'idle'});OPT.back.push('cinder','blast');
// the ball: keys [t, how hard it is led, x, y, z]
const BK_=K=>{const f=keyedN(K.map(([t,...v])=>[t,v]));return(o,t)=>{const v=f(cl(t,K[0][0],K[K.length-1][0]));o.bw=Math.max(0,v[0]);o.bX=v[1];o.bY=v[2];o.bZ=v[3]}};
// Chainhook Strike: the ball goes once round over his head, flies out on its chain, and he tears it back
{const W=fit({...GUARD,...FS,...HB,hx:-.03,hy:-.045*KK,hyaw:-12,cyaw:-24,hlean:-2,clean:-8,nlean:4,...at(.15,.78,.10),ty:-20,tp:112,br:0},LD2,FW),H=fit({...GUARD,...FS,...HB,hx:.07,hy:-.08*KK,hyaw:6,cyaw:12,hlean:16,clean:12,nlean:0,...at(.31,.55,.03),ty:2,tp:14,br:0,Ra:26},LD2,FW),Y=fit({...GUARD,...FS,...HB,hx:-.05,hy:-.07*KK,hyaw:-14,cyaw:-28,hlean:-10,clean:-10,nlean:8,...at(.18,.60,.11),ty:-14,tp:62,br:0,La:-12},LD2,FW);
 const k=keyed(DEF,auto([[0,{all:CHG}],[.24,{all:W}],[.36,{all:W}],[.50,{all:H}],[.60,{all:{...H,hy:H.hy-.008,tp:H.tp+4}}],[.80,{all:Y}],[1.06,{all:{...Y,hy:Y.hy+.006}}]])),b=BK_([[.10,0,-.3,.8,.3],[.22,.5,-.50,1.05,.42],[.32,.55,.10,1.30,.0],[.40,.6,-.42,1.12,-.18],[.445,.6,.12,1.34,-.05],[.50,.75,1.30,.52,.0],[.56,.7,1.36,.42,0],[.66,.0,1.1,.3,0]]);bake('hook',1.06,t=>{const o=k(t);b(o,t);return o},0,{fps:60,at:[.50]})}
// Cinder Sweep: a whole turn with the ball at the end of its chain; it draws a ring of cinders over the ground
{const WU=fit({...GUARD,...FS,...HB,hy:-.06*KK,hyaw:-16,cyaw:-28,hlean:4,clean:2,...at(.24,.54,.17),ty:-74,tp:24,br:0},LD2,FW),RO=fit({...GUARD,...HB,hy:-.055*KK,hlean:-9,clean:-7,nlean:6,...at(.37,.56,.0),ty:-8,tp:18,br:0,Lx:.02,Rx:-.02},LD2,FW),E=fit({...GUARD,...FS,...HB,hx:.02,hy:-.05*KK,hyaw:12,cyaw:22,hlean:4,clean:2,...at(.30,.58,-.08),ty:46,tp:34,br:0,Ra:14},LD2,FW);
 const k=keyed(DEF,auto([[0,{all:GUARD}],[.36,{all:WU}],[.62,{all:RO}],[1.30,{all:RO}],[1.56,{all:E}],[1.76,{all:E}],[2.44,{all:GUARD}]])),sp=pchip([.34,.62,.86,1.10,1.32,1.50],[0,90,290,520,690,720]),f=pchip([.30,.56,1.30,1.50,1.66],[0,.5,.55,.35,0]);
 bake('cinder',2.44,t=>{const o=k(t);o.spin=sp(t);const w=ss(.42,.56,t)*(1-ss(1.28,1.42,t)),a=o.spin*R;o.Ly=.022*w*Math.max(0,S(a));o.Ry=.022*w*Math.max(0,-S(a));o.bw=f(t);const r=1.36*KK**.3,q=a+.12;o.bX=r*Math.cos(q);o.bZ=-r*S(q);o.bY=mix(.42,.30,ss(.7,1.2,t));o.sw=12*w;return o},0,{fps:60,at:[1.10]})}
// Furnace Break: up off the ground, the ball swings over behind him, and the whole furnace comes down
{const W=fit({...GUARD,...FS,...HB,hx:-.02,hy:-.085*KK,hyaw:-10,cyaw:-20,hlean:10,clean:4,...at(.16,.56,.13),ty:-40,tp:70,br:0},LD2,FW),UP=fit({...GUARD,air:1,hlean:-8,clean:-16,nlean:4,...HB,...at(.17,.90,.02),ty:2,tp:118,br:0,Lx:-.03,Rx:.05,Ly:.06,Ry:.10,La:38,Ra:18},LD2,FW),D=fit({...GUARD,...FS,...HB,hx:.05,hy:-.10*KK,hlean:24,clean:18,nlean:-2,...at(.35,.44,.03),ty:2,tp:-4,br:0,La:20},LD2,FW),Y=fit({...GUARD,...FS,...HB,hx:-.02,hy:-.075*KK,hyaw:-10,cyaw:-20,hlean:2,clean:2,...at(.20,.52,.10),ty:-6,tp:34,br:0},LD2,FW);
 const k=keyed(DEF,auto([[0,{all:CHG}],[.18,{all:W}],[.40,{all:UP}],[.50,{all:{...UP,tp:UP.tp-6}}],[.63,{all:D}],[.70,{all:{...D,hy:D.hy-.012}}],[.94,{all:D}],[1.20,{all:Y}]])),b=BK_([[.10,0,-.5,.5,.3],[.24,.4,-.75,.45,.30],[.38,.6,-.70,1.15,.10],[.50,.7,-.15,1.75,.0],[.57,.8,.75,1.45,0],[.63,.95,1.25,BR,.0],[.74,.9,1.25,BR,0],[.95,0,1.2,BR,0]]);
 bake('furnace',1.20,t=>{const o=k(t);b(o,t);o.air=ss(.22,.30,t)*(1-ss(.55,.61,t));const u=cl((t-.22)/.40,0,1);o.fy=.34*KK*4*u*(1-u);return o},0,{fps:60,at:[.63]})}
// the way home: he drops the furnace at the enemy's feet, the blast throws him back in a high arc, and he lands and skids to his place with the ball dragging after him
{const Tn=2.0,E0=fit({...GUARD,...FS,...HB,hx:-.02,hy:-.06*KK,hyaw:-8,cyaw:-16,hlean:0,clean:-2,...at(.20,.62,.08),ty:-8,tp:58,br:0},LD2,FW),D=fit({...GUARD,...FS,...HB,hx:.02,hy:-.085*KK,hlean:14,clean:10,nlean:-2,...at(.30,.50,.03),ty:2,tp:4,br:0},LD2,FW),FLY=fit({...GUARD,air:1,...HB,hlean:-20,clean:12,nlean:14,...at(.29,.56,.03),ty:2,tp:24,br:0,Lx:.06,Rx:.10,Ly:.07,Ry:.04,La:-14,Ra:-22},LD2,FW),SK=fit({...GUARD,...HB,hx:-.01,hy:-.125*KK,hlean:20,clean:10,nlean:-6,...at(.31,.50,.03),ty:4,tp:4,br:0,Lx:.10*KK,Rx:-.10*KK,Ra:34,La:-6,Lz:-.01,Rz:.02},LD2,FW),UP={...GUARD,hy:-.04*KK,hlean:5,clean:3};
 const k=keyed(DEF,auto([[0,{all:E0}],[.20,{all:D}],[.27,{all:{...D,hy:D.hy-.01}}],[.44,{all:FLY}],[.74,{all:FLY}],[.92,{all:SK}],[1.04,{all:{...SK,hy:SK.hy-.012}}],[1.36,{all:SK}],[1.68,{all:UP}],[Tn,{all:GUARD}]])),b=BK_([[.0,0,.9,.4,0],[.10,.4,.85,.55,0],[.20,.8,1.12,BR,0],[.27,.6,1.12,BR,0],[.36,0,1.1,.3,0]]);
 bake('blast',Tn,t=>{const o=k(t);b(o,t);o.air=ss(.27,.32,t)*(1-ss(.84,.90,t));const u=cl((t-.27)/.62,0,1);o.fy=.36*KK*4*u*(1-u);o.sw=-14*bump(t,.6,.35);return o},0,{fps:60})}
hit();down();

writeFileSync(process.argv[3],JSON.stringify(clips));writeFileSync(process.argv[3].replace(".json","-speeds.json"),JSON.stringify(speeds));
