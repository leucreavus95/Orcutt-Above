// Varek: the fire in his furnace, sparks of iron, and a ring of cinders on the ground. Made for the arena page of this champion and used as it is there (renbattle/live-fx.js, renbattle/fx-kit.js).
import {T,V,rnd,EO,sstep,at} from '../live-fx.js';
import {kit,GRAIN,solid,warm} from '../fx-kit.js';
export const GLOW=0xff9a4a;
// one line per skill: its clip and the moments when something happens, in seconds of the clip. at: it needs a target, run: the way there (reach: how close, go: the last bit
// during the blow, along path), out: from here on the way home is the champion's own
export const SKILLS=[{clip:'hook',beats:[.36,.5,.76],at:1,out:.99,run:{loop:'charge',fly:1,own:1,reach:2.05,go:.65,path:t=>sstep(t,.14,.48)}},
  {clip:'cinder',beats:[.36,.42,1.3],at:1},
  {clip:'furnace',beats:[.2,.63],at:1,out:1.12,run:{loop:'charge',fly:1,own:1,reach:2,go:.85,path:t=>sstep(t,.18,.60)}},
  {clip:'down',beats:[.62,.74]}];
const INK=[0xb8391c,0xffc27a,.95,.75];
const MF=[solid(0xff7a2c,{flat:1,emi:.9}),solid(0xffc062,{flat:1,emi:1}),solid(0xc93c1a,{flat:1,emi:.8})];
const MCOAL=solid(0x2a2320,{flat:1,rough:.95});
// one tongue of fire: round, bending, dark at its foot and pale inside. 1 high
const TONGUE=[[0xd8431c,1],[0xff9430,.74],[0xffe49a,.46]].map(([c,k])=>{const P=[];for(let i=0;i<=12;i++){const u=i/12;P.push(new T.Vector2(.25*k*Math.sin(Math.PI*u**.62)*(1-.35*u)+.0005,u*(.55+.45*k)))}const g=new T.LatheGeometry(P,12);g.userData.c=c;return g});
const low=(p,y=0)=>p.setY(y);
// the weapon at each stage: its length, and the place of its bone
const SAW=[{L:.9,m:.34},{L:.9,m:.34},{L:.9,m:.34}];
export const ready=()=>warm(MF,MCOAL);
export default E=>{const{FOES,TG,ROWX,HOME,add,later,bone,hitFoe,shake,halo}=E,{puff,dust,bits,ME,facing,fwd,side,fling,trail,ROW,way}=kit(E,INK,SAW);
  // how far apart they stand
  const ZS=FOES.map(q=>q.at(0).z),GAP=ZS.length>1?(Math.max(...ZS)-Math.min(...ZS))/(ZS.length-1):1;
  const embers=(p,n,o={})=>{for(let i=0;i<n;i++)bits(GRAIN,MF[i%3],p,1,{size:.055,fall:2.2,...o})};
  const coals=(p,n,o={})=>bits(GRAIN,MCOAL,p,n,{size:.08,ax:1,ay:.8,...o});
  const smoke=(p,n,s=.4,o)=>puff(p,n,s,{rise:.7,life:1,...o});
  function flame(p,h,life,o={}){const g=new T.Group(),ph=rnd(6),M=TONGUE.map((G,i)=>{const m=new T.Mesh(G.clone(),new T.MeshBasicMaterial({color:G.userData.c,transparent:true,opacity:[.62,.8,.95][i],depthWrite:i===2,toneMapped:false}));m.renderOrder=3+i;g.add(m);return[m,G.attributes.position.array]});g.scale.setScalar(.0001);add(g,f=>{const u=f.t-(o.wait||0);if(u<0)return true;if(u>=life){for(const[m]of M){m.geometry.dispose();m.material.dispose()}return false}g.position.copy(at(p));const a=EO(Math.min(1,u/.12)),z=sstep(u,life*.5,life),s=h*a*(1-z)*(1+.07*Math.sin(u*31+ph));g.scale.set((o.w??1)*h*a*(1-z*.8)+.0001,s+.0001,(o.w??1)*h*a*(1-z*.8)+.0001);for(const[m,B]of M){const P=m.geometry.attributes.position;for(let i=0;i<P.count;i++){const y=B[i*3+1];P.setX(i,B[i*3]+(.16*Math.sin(y*4.4-u*13+ph)+(o.lean||0))*y*y);P.setZ(i,B[i*3+2]+.12*Math.cos(y*3.9-u*11+ph)*y*y)}P.needsUpdate=true}return true})}
  // a wall of fire: one closed body, thick at its foot and thin at its many uneven tips, which leap and lean as it burns. Three of them, one inside the
  // other: red, orange and pale. It runs along dir, w0 to w1 wide, h high
  function blaze(p,dir,w0,w1,h,life,go,wait=0){const NC=84,NR=7,g=new T.Group(),sh=rnd(9),K=[[0xcf3d18,0xf0692a,1,.66],[0xff8426,0xffa53c,.76,.86],[0xffcf6a,0xfff0b4,.50,.95]].map(([a,b,k,op],l)=>{const n=(NC+1)*NR*2,P=new Float32Array(n*3),C=new Float32Array(n*3),X=[],ca=new T.Color(a),cb=new T.Color(b),c=new T.Color();for(let i=0;i<=NC;i++)for(let r=0;r<NR*2;r++){const y=(r<NR?r:NR*2-1-r)/(NR-1);c.copy(cb).lerp(ca,l?y*.8:.35+.65*y).toArray(C,(i*NR*2+r)*3)}for(let i=0;i<NC;i++)for(let r=0;r<NR*2-1;r++){const q=i*NR*2+r,t=q+NR*2;X.push(q,t,q+1,t,t+1,q+1)}
      const G=new T.BufferGeometry();G.setAttribute('position',new T.BufferAttribute(P,3));G.setAttribute('color',new T.BufferAttribute(C,3));G.setIndex(X);const m=new T.Mesh(G,new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:op,depthWrite:l===2,side:T.DoubleSide,toneMapped:false}));m.renderOrder=3+l;m.frustumCulled=false;g.add(m);return{P,G,m,k,l}});
    const tip=(s,f,ph)=>(1-Math.abs(Math.sin(s*f+ph)))**1.25;g.rotation.y=Math.atan2(-dir.z,dir.x);
    add(g,f=>{const u=(f.t-wait)/life;g.visible=u>=0;if(u<0)return true;if(u>=1){for(const{G,m}of K){G.dispose();m.material.dispose()}return false}
      const t=f.t,run=EO(Math.min(1,u/.34)),W=w0+(w1-w0)*run,up=(.45+.55*run)*(1-sstep(u,.52,1)**1.3),fr=W*2.1;g.position.copy(p).addScaledVector(dir,go*run);
      for(const{P,G,m,k,l}of K){for(let i=0;i<=NC;i++){const s=i/NC*2-1,e=Math.max(0,1-Math.abs(s)**3.2),z=s*W/2*(1-.03*l),q=s*fr*.5;
          const H=h*up*k*e*(.34+.34*tip(q,1.7,sh+t*2.6)+.42*tip(q,2.9,sh*2-t*3.7)*(.6+.4*Math.sin(q*.9+sh+t*5))+.20*tip(q,5.3,sh*3+t*6.1))+.001,B=(.20-.045*l)*(.5+.5*up)*e;
          for(let r=0;r<NR*2;r++){const y=(r<NR?r:NR*2-1-r)/(NR-1),F=r<NR?1:-1,o=(i*NR*2+r)*3,b=B*Math.sin(Math.PI*(.24+.76*y)**.8+.0)*1.05+(y<1?.004:0);P[o]=F*b-.34*s*s*run+y*y*H*(-.32*(1-u)+.14*Math.sin(q*2.3+t*9+sh));P[o+1]=y*H;P[o+2]=z+.10*y*y*Math.sin(q*3.1-t*8+sh)}}
        G.attributes.position.needsUpdate=true}return true})}
  const ball_=(y=0)=>bone('P_ball',0,0,0).add(V(0,y,0));
  // the furnace burns while it flies: a tongue that stays behind it
  const burn=(T_,gap=.04,h=.34)=>{const n=Math.round(T_/gap);for(let i=0;i<n;i++)later(i*gap,()=>{flame(ball_(-.05),h,.26,{w:.95});if(i%2)embers(ball_(),1,{speed:.7,up:.8})})};
  function beat(k,n){const R=ROW(),N=R.length,F=TG();
    if(k==='down'){if(n===0)dust(ME(),7,.32,.7);else{dust(ME(.03),9,.34,.9);embers(ball_(),6,{speed:1.2,up:1});shake(.06)}}
    if(k==='hook'){if(n===0){dust(ME(),6,.34,.9);burn(.16);trail(ball_,.17,.11,{hold:.05,fade:.2,n:50})}
      if(n===1){const o=F.at(.8).addScaledVector(fwd(),-.22);halo(o,1.4,.2,0xffb070);embers(o,16,{dir:facing(),fan:3,speed:3,up:2,size:.065});coals(o,5,{dir:facing(),fan:3,speed:2});for(let i=0;i<5;i++)flame(o.clone().add(V(0,-.34+.17*i,0)).addScaledVector(side(),i%2?.17:-.17),.36,.36,{wait:.015*i});hitFoe();fling(F,.36,.12,.30);shake(.26)}
      if(n===2){const o=F.at(.7);embers(o,8,{dir:facing()+Math.PI,fan:1.6,speed:2.2,up:1.4});smoke(o,3,.3);F.flinch();fling(F,-.26,.05,.36);shake(.10)}}
    if(k==='cinder'){if(n===0){dust(ME(),8,.36,1)}
      if(n===1){burn(1.0,.045,.36);trail(ball_,1.0,.09,{life:.22,n:70});for(let i=0;i<30;i++)later(i*.033,()=>{const p=low(ball_(),0);flame(p,.24+.18*((i*5)%7)/6,.50,{w:1.7,lean:rnd(.2)});if(i%3===0)coals(p.clone().setY(.08),1,{speed:.7,up:.7});if(i%6===0)puff(p,1,.32,{life:.6})})}
      if(n===2){const o=ME(0),z1=(R[0].at(0).z+R[N-1].at(0).z)/2,Wd=N>1?Math.abs(R[N-1].at(0).z-R[0].at(0).z)+1.3:1.5,d=V(ROWX-HOME,0,z1-o.z),D=d.length();d.normalize();shake(.20);embers(ball_(),12,{dir:facing(),fan:1.8,speed:3.6,up:1.2});
        // one burning wave runs to the enemies and grows as it goes, a lower one close behind it, embers over both
        blaze(o.clone().addScaledVector(d,.95),d,.9,Wd,.92,1.10,D-1.15);blaze(o.clone().addScaledVector(d,.70),d,.7,Wd*.8,.60,1.0,D-1.35,.05);
        for(let i=0;i<8;i++)later(.03*i,()=>{const u=(i+1)/8,c=o.clone().addScaledVector(d,.95+(D-1.15)*u).setY(.35);for(let q=0;q<3;q++)embers(c.clone().add(V(0,0,rnd(.45)*Wd*u)),1,{speed:1.2,up:2});if(i%2)smoke(c.clone().add(V(0,.3,rnd(.4)*Wd*u)),1,.36)});
        R.forEach((E,j)=>later(.22+.015*j,()=>{const e=low(E.at(0));for(let i=0;i<6;i++){const a=i*1.047+.3;flame(e.clone().add(V(Math.cos(a)*.34,0,Math.sin(a)*.34)),.55+.16*(i%2),.75,{wait:i*.012})}embers(E.at(.6),7,{speed:1.6,up:2.4});smoke(E.at(1),2,.3);hitFoe();fling(E,.24,.09,.5);if(!j){shake(.18)}}))}}
    if(k==='furnace'){if(n===0){dust(ME(),9,.38,1.1);burn(.42,.035,.40);trail(ball_,.42,.13,{hold:.05,fade:.22,n:60})}
      if(n===1){const e=low(F.at(0)),o=low(ball_());shake(.34);halo(o.clone().setY(.3),2.2,.26,0xffb070);dust(o.clone().setY(.03),14,.46,1.6);coals(o.clone().setY(.1),12,{speed:2.6,up:2.8,size:.11});embers(o.clone().setY(.2),20,{speed:3,up:3.2,size:.07});
        for(let i=0;i<9;i++){const a=i*.698+.2;flame(e.clone().add(V(Math.cos(a)*.42,0,Math.sin(a)*.42)),.62+.2*(i%2),.62,{wait:i%3*.02})}flame(e,1.25,.75,{w:.8});
        for(let r=0;r<2;r++)for(let i=0;i<12;i++){const a=i*.5236+r*.26,q=.75+.5*r;flame(e.clone().add(V(Math.cos(a)*q,0,Math.sin(a)*q)),.30-.06*r,.42,{wait:.06+.07*r,w:1.1})}
        hitFoe();fling(F,.42,.24,.62);
        R.forEach(E=>{if(E!==F&&Math.abs(E.at(0).z-e.z)<GAP*1.3)later(.13,()=>{E.flinch();embers(E.at(.4),5,{speed:1.4,up:1.8});flame(low(E.at(0)).addScaledVector(fwd(),-.3),.5,.5);const d=Math.sign(E.at(0).z-e.z);later(0,()=>fling(E,.14,.05,.4))})})}}}
  // he drops the furnace, the blast throws him home, and he skids to his place
  const{goHome,tick}=way({clip:'blast',snd:[[.16,'blast-drop',.3],[.27,'blast-off',.7],[.92,'blast-skid',.6]],T:2.0,x0:.27,x1:1.36,turn:[.42,1.10],ease:w=>w<.6?w*1.30:.78+.22*(1-(1-(w-.6)/.4)**2),fx(z,t,past){
  if(past(.18)){coals(low(ball_(),.08),5,{speed:1.2,up:1});dust(low(ball_(),.03),5,.3,.7)}
  if(past(.27)){const p=low(ball_());shake(.24);halo(p.clone().setY(.4),2.1,.26,0xffb070);dust(p,12,.46,1.5);embers(p.clone().setY(.15),16,{speed:2.8,up:3,size:.065});coals(p.clone().setY(.1),8,{speed:2.4,up:2.6});for(let i=0;i<8;i++){const a=i*.785;flame(p.clone().add(V(Math.cos(a)*.3,0,Math.sin(a)*.3)),.62+.2*(i%2),.55,{wait:.01*i})}flame(p,1.0,.6,{w:.9});smoke(p.clone().setY(.5),5,.5)}
  if(t>.30&&t<.90&&(t*30|0)!==((z.k??-1))){z.k=t*30|0;flame(ball_(-.05),.30,.26);if(z.k%2)smoke(ball_(),1,.24,{life:.6})}
  if(past(.92)){dust(ME(.03),12,.42,1.2);shake(.12);embers(ball_(),5)}
  if(t>.92&&t<1.36&&(t*22|0)!==(z.q??-1)){z.q=t*22|0;for(const s of[.13,-.13])puff(ME(.05).addScaledVector(side(),s).addScaledVector(fwd(),.15),1,.28,{v:fwd().multiplyScalar(.9).setY(.25),life:.5,r:.05});const b=low(ball_(),.04);embers(b,2,{dir:facing(),fan:1.2,speed:1.3,up:1.1,size:.045})}}});
  return{beat,tick,goHome}};
