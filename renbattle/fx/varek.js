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
// many tongues of fire at once, drawn as one: each is round, glows pale inside and red at its rim, and its edge, foot and tip fade out softly
const GFIRE=(()=>{const P=[];for(let i=0;i<=14;i++){const u=i/14;P.push(new T.Vector2(.25*Math.sin(Math.PI*u**.60)*(1-.30*u)+.0005,u))}return new T.LatheGeometry(P,14)})();
const MFIRE=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.FrontSide,toneMapped:false,vertexShader:`attribute vec4 aF;varying vec3 vN,vP;varying float vY,vA,vH;
void main(){float y=position.y,p=aF.x,t=aF.y;vec3 q=position;q.x+=(.20*sin(y*4.2-t*12.+p)+.07*sin(y*9.-t*19.+p*2.))*y*y;q.z+=(.20*cos(y*3.7-t*10.+p)+.06*sin(y*8.-t*17.+p*3.))*y*y;
mat4 m=modelViewMatrix*instanceMatrix;vec4 e=m*vec4(q,1.);vP=e.xyz;vN=mat3(m)*(normal/max(vec3(1e-4),vec3(dot(instanceMatrix[0].xyz,instanceMatrix[0].xyz),dot(instanceMatrix[1].xyz,instanceMatrix[1].xyz),dot(instanceMatrix[2].xyz,instanceMatrix[2].xyz))));vY=y;vA=aF.z;vH=aF.w;gl_Position=projectionMatrix*e;}`,
  fragmentShader:`varying vec3 vN,vP;varying float vY,vA,vH;
void main(){float f=abs(dot(normalize(vN),normalize(-vP))),h=.30+f*.62-vY*.95+vH;vec3 c=mix(vec3(.66,.05,.006),vec3(1.,.17,.012),smoothstep(-.1,.28,h));c=mix(c,vec3(1.,.36,.035),smoothstep(.22,.55,h));c=mix(c,vec3(1.,.70,.22),smoothstep(.55,.95,h));
gl_FragColor=vec4(c,vA*smoothstep(.12,.88,f)*smoothstep(0.,.18,vY)*(1.-.65*smoothstep(.55,1.,vY)));
#include <colorspace_fragment>
}`});
const fires=n=>{const g=GFIRE.clone();g.setAttribute('aF',new T.InstancedBufferAttribute(new Float32Array(n*4),4));const m=new T.InstancedMesh(g,MFIRE,n);m.frustumCulled=false;m.renderOrder=3;return m};
export const ready=()=>[...warm(MF,MCOAL),fires(1)];
export default E=>{const{FOES,TG,ROWX,HOME,add,later,bone,hitFoe,shake,halo}=E,{puff,dust,bits,ME,facing,fwd,side,fling,trail,ROW,way}=kit(E,INK,SAW);
  // how far apart they stand
  const ZS=FOES.map(q=>q.at(0).z),GAP=ZS.length>1?(Math.max(...ZS)-Math.min(...ZS))/(ZS.length-1):1;
  const embers=(p,n,o={})=>{for(let i=0;i<n;i++)bits(GRAIN,MF[i%3],p,1,{size:.055,fall:2.2,...o})};
  const coals=(p,n,o={})=>bits(GRAIN,MCOAL,p,n,{size:.08,ax:1,ay:.8,...o});
  const smoke=(p,n,s=.4,o)=>puff(p,n,s,{rise:.7,life:1,...o});
  function flame(p,h,life,o={}){const g=new T.Group(),ph=rnd(6),M=TONGUE.map((G,i)=>{const m=new T.Mesh(G.clone(),new T.MeshBasicMaterial({color:G.userData.c,transparent:true,opacity:[.62,.8,.95][i],depthWrite:i===2,toneMapped:false}));m.renderOrder=3+i;g.add(m);return[m,G.attributes.position.array]});g.scale.setScalar(.0001);add(g,f=>{const u=f.t-(o.wait||0);if(u<0)return true;if(u>=life){for(const[m]of M){m.geometry.dispose();m.material.dispose()}return false}g.position.copy(at(p));const a=EO(Math.min(1,u/.12)),z=sstep(u,life*.5,life),s=h*a*(1-z)*(1+.07*Math.sin(u*31+ph));g.scale.set((o.w??1)*h*a*(1-z*.8)+.0001,s+.0001,(o.w??1)*h*a*(1-z*.8)+.0001);for(const[m,B]of M){const P=m.geometry.attributes.position;for(let i=0;i<P.count;i++){const y=B[i*3+1];P.setX(i,B[i*3]+(.16*Math.sin(y*4.4-u*13+ph)+(o.lean||0))*y*y);P.setZ(i,B[i*3+2]+.12*Math.cos(y*3.9-u*11+ph)*y*y)}P.needsUpdate=true}return true})}
  // L: the tongues. p: where (or a function of the time), h: how high, w: how fat, wait, life. They flare up, flicker, and burn down each in its own time
  const QM=new T.Matrix4(),QQ=new T.Quaternion(),QV=V();
  function fire(L){const m=fires(L.length),A=m.geometry.attributes.aF,end=Math.max(...L.map(q=>(q.wait||0)+q.life));L.forEach(q=>q.f=rnd(6));
    add(m,f=>{L.forEach((q,i)=>{const t=f.t-(q.wait||0),u=t/q.life;let a=0,s=.0001;if(u>0&&u<1){a=EO(Math.min(1,t/.13))*(1-sstep(u,.45,1));s=q.h*(.35+.65*EO(Math.min(1,t/.18)))*(1-.55*sstep(u,.45,1))}
      const p=typeof q.p==='function'?q.p(Math.max(0,t)):q.p,w=s*(q.w??1),k=1+.13*Math.sin(t*17+q.f)+.08*Math.sin(t*29+q.f*2);m.setMatrixAt(i,QM.compose(p,QQ,QV.set(w,s*k,w)));A.setXYZW(i,q.f,t,a*(q.a??1),(q.hot||0)-.35*sstep(u,.5,1))});m.instanceMatrix.needsUpdate=A.needsUpdate=true;
      if(f.t>=end){m.geometry.dispose();m.dispose();return false}return true})}
  // a wave of fire: tongues in three rows, high and red behind, low and pale in front. It runs from o along d and spreads to Wd as it goes; at its ends it gets low and thin
  function wave(o,d,D,Wd){const L=[],z=V(-d.z,0,d.x),go=(s,x,r)=>{const g=V();return t=>{const k=EO(Math.min(1,t/.36));return g.copy(o).addScaledVector(d,.55+(D-.75)*k+x-.22*s*s*k).addScaledVector(z,s*(.45+(Wd/2-.45)*k)+r)}},n=Math.max(6,Math.min(14,Math.round(Wd/.30)));
    for(let r=0;r<3;r++){const m=n-2*r;for(let i=0;i<=m;i++){const s=Math.max(-1,Math.min(1,((i+.5*(r%2))/m*2-1)*.98+rnd(.05))),e=1-Math.abs(s)**2.6;L.push({p:go(s,.18-.20*r+rnd(.06),0),h:(.40+.60*e)*[1.12,.92,.64][r]*(.80+.42*Math.random()),w:[1.05,1.25,1.7][r]+.25*Math.random(),hot:[-.26,.0,.24][r],a:.45+.55*e,wait:.02*r,life:.95+.35*Math.random()-.2*(1-e)})}}
    fire(L);for(let i=0;i<5;i++){const s=(i-2)/2.6,p=go(s,0,0);later(.05*(i%3),()=>{const t0=.05*(i%3);let t=t0;halo(()=>p(t+=.016).clone().setY(.28),1.5,.75,0xff6a20)})}}
  const ball_=(y=0)=>bone('P_ball',0,0,0).add(V(0,y,0));
  // the furnace burns while it flies: a tongue that stays behind it
  const burn=(T_,gap=.04,h=.34)=>{const n=Math.round(T_/gap);for(let i=0;i<n;i++)later(i*gap,()=>{flame(ball_(-.05),h,.26,{w:.95});if(i%2)embers(ball_(),1,{speed:.7,up:.8})})};
  function beat(k,n){const R=ROW(),N=R.length,F=TG();
    if(k==='down'){if(n===0)dust(ME(),7,.32,.7);else{dust(ME(.03),9,.34,.9);embers(ball_(),6,{speed:1.2,up:1});shake(.06)}}
    if(k==='hook'){if(n===0){dust(ME(),6,.34,.9);burn(.16);trail(ball_,.17,.11,{hold:.05,fade:.2,n:50})}
      if(n===1){const o=F.at(.8).addScaledVector(fwd(),-.22);halo(o,1.4,.2,0xffb070);embers(o,16,{dir:facing(),fan:3,speed:3,up:2,size:.065});coals(o,5,{dir:facing(),fan:3,speed:2});for(let i=0;i<5;i++)flame(o.clone().add(V(0,-.34+.17*i,0)).addScaledVector(side(),i%2?.17:-.17),.36,.36,{wait:.015*i});hitFoe();fling(F,.36,.12,.30);shake(.26)}
      if(n===2){const o=F.at(.7);embers(o,8,{dir:facing()+Math.PI,fan:1.6,speed:2.2,up:1.4});smoke(o,3,.3);F.flinch();fling(F,-.26,.05,.36);shake(.10)}}
    if(k==='cinder'){if(n===0){dust(ME(),8,.36,1)}
      if(n===1){burn(1.0,.045,.36);trail(ball_,1.0,.09,{life:.22,n:70});let q0=null;for(let i=0;i<30;i++)later(i*.033,()=>{const p=low(ball_(),0),L=[];for(let k=0;k<3;k++){const q=q0?q0.clone().lerp(p,(k+1)/3):p.clone();if(k<2&&!q0)continue;L.push({p:q.add(V(rnd(.05),0,rnd(.05))),h:.30+.26*Math.random(),w:1.35,life:.42+.2*Math.random(),wait:.011*k,a:.85})}q0=p.clone();fire(L);if(i%3===0)coals(p.clone().setY(.08),1,{speed:.7,up:.7});if(i%6===0)puff(p,1,.32,{life:.6})})}
      if(n===2){const o=ME(0),z1=(R[0].at(0).z+R[N-1].at(0).z)/2,Wd=N>1?Math.abs(R[N-1].at(0).z-R[0].at(0).z)+1.3:1.5,d=V(ROWX-HOME,0,z1-o.z),D=d.length();d.normalize();shake(.20);embers(ball_(),12,{dir:facing(),fan:1.8,speed:3.6,up:1.2});
        // one burning wave runs to the enemies and grows as it goes, with embers over it
        wave(o,d,D,Wd);
        for(let i=0;i<8;i++)later(.03*i,()=>{const u=(i+1)/8,c=o.clone().addScaledVector(d,.95+(D-1.15)*u).setY(.35);for(let q=0;q<3;q++)embers(c.clone().add(V(0,0,rnd(.45)*Wd*u)),1,{speed:1.2,up:2});if(i%2)smoke(c.clone().add(V(0,.3,rnd(.4)*Wd*u)),1,.36)});
        R.forEach((E,j)=>later(.22+.015*j,()=>{const e=low(E.at(0));fire(Array.from({length:7},(_,i)=>{const a=i*.898+.3;return{p:e.clone().add(V(Math.cos(a)*.34,0,Math.sin(a)*.34)),h:.62+.30*Math.random(),w:1.05,life:.75+.2*Math.random(),wait:i*.012}}));embers(E.at(.6),7,{speed:1.6,up:2.4});smoke(E.at(1),2,.3);hitFoe();fling(E,.24,.09,.5);if(!j){shake(.18)}}))}}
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
