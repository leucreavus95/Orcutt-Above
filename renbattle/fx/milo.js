// Milo: everything he throws around is straw from his own bale, and the bale that flies is cut from his own model. All real shapes, made for the arena page of this champion and used as they are (renbattle/live-fx.js).
import {T,V,rnd,dot,sprite,EO,sstep,at} from '../live-fx.js';
export const GLOW=0xffe9b8;
// one line per skill: its clip and the moments when something happens, in seconds of the clip. at: it needs a target,
// run: he goes there (reach: how close, go: the last bit during the blow, along path; mid: to the middle of all he strikes; own: from `out` on he makes his own way home)
export const SKILLS=[{clip:'thrust',beats:[.30,.54],at:1,out:.70,run:{reach:1.46,go:.30,path:t=>sstep(t,.08,.29),own:1}},{clip:'haymaker',beats:[.35,.44],at:1,out:.86,run:{reach:1.40,go:.34,path:t=>sstep(t,.16,.42),mid:1,own:1}},{clip:'toss',beats:[.60,.88,1.41,2.52],at:1},{clip:'down',beats:[.72]}];
const T_DUST=Object.assign(dot([[0,'rgba(196,186,164,.5)'],[.55,'rgba(176,166,144,.2)'],[1,'rgba(160,150,130,0)']]),{dust:1});
// one stalk of straw, a little bent, 1 long
const GSTRAW=(()=>{const c=new T.QuadraticBezierCurve3(V(-.5,0,0),V(.05,.12,.03),V(.5,.02,0));return new T.TubeGeometry(c,5,.036,5,false)})();
const MSTRAW=[[0xd9b75a,0xc39a3c,0xe8cf86],[0xdcae44,0xc4922e,0xecc86c],[0xd6a336,0xb98425,0xf0cd6a]].map(l=>l.map(color=>new T.MeshStandardMaterial({color,roughness:.9})));
// where the bale leaves his fork at each stage, and where it comes back to him, as the clip has it
const K=[1.5,1.54,1.6],HOLD=[[-.9236,1.1745,-.1329,0,-.8205,-.5156,1.1451,0,.8509,.7777,.9598,0,.7366,1.4903,.3918,1],
  [-.9621,1.1995,-.0834,0,-.6086,-.3936,1.3587,0,1.0371,.8818,.72,0,.741,1.5523,.3431,1],
  [-1.0657,1.1864,.1295,0,-.4488,-.5592,1.4304,0,1.1059,.9164,.7052,0,.7907,1.6363,.2946,1]];
const back=k=>[-.9902*k,-.1397*k,0,0,.1397*k,-.9902*k,0,0,0,0,k,0,-.0993*k,1.4119*k,0,1];
// his bale, cut once from the model of each stage: the triangles that hang on its bone, seen from that bone
const DONE=new WeakMap();
function ownBale(sk){const src=sk.geometry,had=DONE.get(src);if(had)return had;const{position:P,normal:N,uv:U,skinIndex:J,skinWeight:W}=src.attributes,I=src.index,bi=sk.skeleton.bones.findIndex(b=>b.name==='Shell'),M=sk.skeleton.boneInverses[bi].clone().multiply(sk.bindMatrix),NM=new T.Matrix3().getNormalMatrix(M),mp=new Map(),p=[],n=[],u=[],x=[],v=V();
  const get=i=>{let r=mp.get(i);if(r!==undefined)return r;let w=0;for(let k=0;k<4;k++)if(J.getComponent(i,k)===bi)w+=W.getComponent(i,k);r=-1;if(w>.975){r=p.length/3;v.fromBufferAttribute(P,i).applyMatrix4(M);p.push(v.x,v.y,v.z);v.fromBufferAttribute(N,i).applyMatrix3(NM).normalize();n.push(v.x,v.y,v.z);u.push(U.getX(i),U.getY(i))}mp.set(i,r);return r};
  for(let i=0;i<I.count;i+=3){const a=get(I.getX(i)),b=get(I.getX(i+1)),c=get(I.getX(i+2));if(a>=0&&b>=0&&c>=0)x.push(a,b,c)}
  const o=new T.BufferGeometry();o.setAttribute('position',new T.Float32BufferAttribute(p,3));o.setAttribute('normal',new T.Float32BufferAttribute(n,3));o.setAttribute('uv',new T.Float32BufferAttribute(u,2));o.setIndex(x);DONE.set(src,o);return o}
// his bale is cut out and drawn once behind the loading picture, not at the moment he throws it (LFX.ready)
export const ready=sk=>[new T.Mesh(ownBale(sk),[].concat(sk.material)[0])];
export default E=>{const{FOES,ROWX,ROWZ,TG,stage,add,bone,tipAt,hitFoe,shake,halo,on,time,here,way,skin,put,clip,home,HOME,HOMEZ,sound}=E,STRAW=MSTRAW[stage-1],BACK=back(K[stage-1]),stalk=()=>{const m=new T.Mesh(GSTRAW,STRAW[Math.floor(Math.random()*3)]);m.castShadow=true;return m};
  function puff(p,n,s=.4,o={}){for(let i=0;i<n;i++){const q=sprite(T_DUST,false),v=(o.v||V(0,.5,0)).clone().add(V(rnd(o.sp??.4),rnd(.25),rnd(o.sp??.4))),L=(o.life||.8)*(.7+Math.random()*.6),R=o.r??.12;q.material.rotation=rnd(3);q.position.copy(at(p)).add(V(rnd(R),rnd(R),rnd(R)));q.scale.setScalar(.001);add(q,(f,dt)=>{v.multiplyScalar(1-1.5*dt);v.y+=(o.rise??.2)*dt;q.position.addScaledVector(v,dt);if(q.position.y<.06)q.position.y=.06;const k=f.t/L;q.scale.setScalar(s*(.4+.9*k));q.material.opacity=(1-k)**1.2*Math.min(1,k*8);return k<1})}}
  const dust=(p,n,s=.36,out=.7)=>{for(let i=0;i<n;i++){const a=i/n*6.283+rnd(.6);puff(p.clone().setY(.07),1,s,{v:V(Math.cos(a)*out*2,.15+Math.random()*.25,Math.sin(a)*out*2),sp:.2,life:.6,rise:.1})}};
  function scatter(p,n,sp=1.4,o={}){for(let i=0;i<n;i++){const b=stalk(),a=o.dir!==undefined?o.dir+rnd(o.fan||1.6):Math.random()*6.283,v=V(Math.cos(a)*sp,(o.up??1)*(.5+Math.random()),-Math.sin(a)*sp).multiplyScalar(.5+Math.random()*.7),s=(o.size||.29)*(.65+Math.random()*.7),r=[rnd(6),rnd(6),rnd(6)],w=4+Math.random()*6,R=o.r||.12;b.position.copy(at(p)).add(V(rnd(R),rnd(R),rnd(R)));let g0=0;add(b,(f,dt)=>{if(!g0){v.multiplyScalar(1-1.7*dt);v.y-=(o.g??3.4)*dt;v.y=Math.max(v.y,-1.5);b.position.addScaledVector(v,dt);b.rotation.set(r[0]+f.t*w*.4,r[1]+f.t*w,r[2]+f.t*w*.5);if(b.position.y<.02){b.position.y=.02;b.rotation.set(0,b.rotation.y,0);g0=f.t}}const k=g0?1-sstep(f.t,g0+.35,g0+.75):1;b.scale.setScalar(Math.max(.001,s*k*Math.min(1,f.t*14)));return k>0&&f.t<4})}}
  // a band of air behind the tines while the fork whips round
  function trail(L=.30,back=.42){const N=18,H=[],geo=new T.BufferGeometry(),pa=new Float32Array(N*6),ca=new Float32Array(N*8).fill(1),ix=[];for(let i=0;i<N-1;i++)ix.push(i*2,i*2+1,i*2+2,i*2+1,i*2+3,i*2+2);geo.setAttribute('position',new T.BufferAttribute(pa,3).setUsage(T.DynamicDrawUsage));geo.setAttribute('color',new T.BufferAttribute(ca,4).setUsage(T.DynamicDrawUsage));geo.setIndex(ix);const C=new T.Color(0xfff3d6),m=new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true,transparent:true,side:T.DoubleSide,depthWrite:false}));m.frustumCulled=false;
    add(m,(f,dt)=>{if(dt>0&&f.t<L){H.unshift([tipAt(.02),tipAt(-back)]);if(H.length>N)H.pop()}else if(dt>0)H.pop();if(H.length<2){if(f.t<L)return true;geo.dispose();m.material.dispose();return false}for(let i=0;i<N;i++){const h=H[Math.min(i,H.length-1)],u=i/(H.length-1),a=u<1?.55*(1-u)**1.3*Math.min(1,f.t*14):0;h[0].toArray(pa,i*6);h[1].toArray(pa,i*6+3);ca.set([C.r,C.g,C.b,a,C.r,C.g,C.b,0],i*8)}geo.attributes.position.needsUpdate=geo.attributes.color.needsUpdate=true;return true})}
  // the swing carries a gust of straw along the whole row, from his right to his left
  function gust(c,half,L=.9,n=95){for(let i=0;i<n;i++){const b=stalk(),u0=i/n,z0=half*(1.05-2.1*u0),t0=u0*.16,h=.28+Math.random()*.75,x=c.x-.55+Math.random()*.75,s=.40*(.7+Math.random()*.7),w=6+Math.random()*7,r=[rnd(6),rnd(6)],go=1.0+Math.random()*1.5;b.scale.setScalar(.001);add(b,f=>{const t=f.t-t0;if(t<0)return true;const k=t/L,e=EO(Math.min(1,k));b.position.set(x+.55*e+.12*Math.sin(t*7+i),Math.max(.02,h+.32*Math.sin(Math.PI*Math.min(1,k*1.25))-.75*k*k),c.z+z0-go*e);b.rotation.set(r[0]+t*w*.5,r[1]+t*w,.4*Math.sin(t*6+i));b.scale.setScalar(Math.max(.001,s*Math.min(1,k*10)*(1-sstep(k,.78,1))));return k<1})}}
  // a place seen from him where he stands now (sixteen numbers) -> the spot and the turn on the page
  const spot=E16=>{const h=here(),p=V(),q=new T.Quaternion();new T.Matrix4().makeRotationY(h.a).setPosition(h.p.x,0,h.p.z).multiply(new T.Matrix4().fromArray(E16)).decompose(p,q,V());return{p,q}};
  let tk=0;
  // the bale: off the fork, into the enemy, up in a high bow and back to him. His own is hidden by the clip for as long as this one flies
  function flyBale(F,d){const sk=skin(),m=new T.Mesh(ownBale(sk),[].concat(sk.material)[0]),a=spot(HOLD[stage-1]),b=spot(BACK),hit=F.at(.80).addScaledVector(d,-.36-F.w),T1=.37,T2=.895,ax=V(-d.z,0,d.x).normalize(),spin=new T.Quaternion(),q1=new T.Quaternion().setFromAxisAngle(ax,-2.6).multiply(a.q);m.castShadow=true;m.scale.setScalar(K[stage-1]);let struck=false;
    add(m,f=>{const t=f.t;if(t<T1){const k=t/T1;m.position.lerpVectors(a.p,hit,k);m.position.y+=.55*4*k*(1-k)*.5;spin.setFromAxisAngle(ax,-2.6*k);m.quaternion.copy(spin).multiply(a.q);tk+=1;if(tk%3===0)scatter(m.position,1,.5,{up:.2,r:.25})}
      else{if(!struck){struck=true;scatter(hit,30,2.3,{up:1.5,r:.3,size:.36});puff(hit,6,.6,{v:V(d.x*.7,.5,d.z*.7),r:.25});hitFoe();shake(.16)}
        const k=Math.min(1,(t-T1)/(T2-T1)),e=k;m.position.lerpVectors(hit,b.p,e);m.position.y+=1.35*4*k*(1-k);spin.setFromAxisAngle(ax,3.6*(1-k));m.quaternion.slerpQuaternions(q1,b.q,sstep(k,0,.8));if(k<.999)m.quaternion.premultiply(spin.setFromAxisAngle(ax,6.283*sstep(k,0,1)))}
      return on('toss')&&time()<2.297})}
  function beat(k,n){const c0=here().p.setY(0),F=k==='down'?null:TG(),d=F&&way(F),yaw=F&&Math.atan2(-d.z,d.x);
    if(k==='down'){dust(c0.clone().add(V(-.1,0,0)),10,.4,.8);scatter(c0.clone().add(V(-.3,.4,0)),12,1.2,{up:1.1,r:.25});shake(.06)}
    if(k==='thrust'&&n===0){const p=F.at(.80).addScaledVector(d,-.22-F.w);scatter(p,14,2.0,{dir:yaw,fan:2.4,up:.7});halo(p,.8,.22);dust(c0,5,.3,.5);hitFoe();shake(.11);}
    if(k==='thrust'&&n===1){scatter(tipAt(-.1),9,1.4,{dir:yaw,fan:3,up:1.9});F.flinch();shake(.05)}
    if(k==='haymaker'&&n===0){trail(.26);dust(c0,6,.32,.6)}
    if(k==='haymaker'&&n===1){// the straw goes along the row of those who still stand, all of them are hit at the same moment
      const zs=FOES.map(Q=>Q.at(0).z),half=(Math.max(...zs)-Math.min(...zs))/2+.35;gust(V(ROWX,0,ROWZ),half,.9,Math.round(30+half*24));FOES.forEach(Q=>scatter(Q.at(.75).add(V(-.15-Q.w,0,0)),6,1.6,{dir:1.4,fan:1.6,up:1.0}));hitFoe();shake(.13);}
    if(k==='toss'&&n===0){const p=bone('Shell').setY(0);dust(p,10,.36,.8);scatter(p.clone().setY(.3),10,1.3,{up:1.0,r:.25});shake(.07)}
    if(k==='toss'&&n===1){scatter(tipAt(-.05),10,1.3,{up:1.6});shake(.04)}
    if(k==='toss'&&n===2){tk=0;flyBale(F,d);dust(c0,5,.3,.5)}
    if(k==='toss'&&n===3){scatter(bone('Shell'),10,1.1,{up:.9,r:.25});dust(c0,6,.3,.6);shake(.05)}}
  // ---- the way home: he hops round, plants the butt of his pitchfork, swings himself up on it and flies home in a high bow, straw flying off his bale, turns to the front in the air and lands with a stomp. Same times as his clip (milo.ride.js): hop .10 to .34, on the fork .40 to .76, lands 1.36
  let vault=null;
  function goHome(){const h=here(),p=h.p.setY(0),to=V(HOME,0,HOMEZ),d=to.clone().sub(p),L=d.length();d.normalize();const b=Math.atan2(-d.z,d.x),left=(a,c)=>a+((c-a)%6.2832+6.2832)%6.2832,a1=left(h.a,b);
    vault={t:0,p,to,d,L,b,a0:h.a,a1,a2:left(a1,0),n:0};clip('ride',.18)}
  function wayHome(dt){const z=vault,b=z.t,t=z.t+=dt,past=x=>b<x&&t>=x,U=[1.5,1.54,1.6][stage-1],on=Math.min(z.L*.5,.72*U),k=Math.max(0,Math.min(1,(t-.40)/.36)),x=on*k**1.7+(z.L-on)*Math.max(0,Math.min(1,(t-.76)/.60)),q=z.p.clone().addScaledVector(z.d,x);
    put(q.x,q.z,z.a0+(z.a1-z.a0)*sstep(t,.09,.35)+(z.a2-z.a1)*sstep(t,.80,1.30));
    if(past(.34))dust(z.p.clone(),6,.3,.5);
    if(past(.40)){sound('fork-in');const f=z.p.clone().addScaledVector(z.d,.50*U).add(V(-z.d.z,0,z.d.x).multiplyScalar(.17*U)).setY(.04);scatter(f,12,1.5,{up:1.3,r:.1});dust(f,6,.3,.5);shake(.04)}
    if(past(.52))sound('fork-fly',.80);
    if(past(.76))scatter(bone('Shell'),9,1.2,{dir:z.b+Math.PI,fan:1.6,up:.6,r:.2});
    // stalks come loose from his bale all the way through the air
    if(t>.46&&t<1.34){z.n+=dt;while(z.n>.034){z.n-=.034;scatter(bone('Shell'),1,.55,{dir:z.b+Math.PI,fan:2,up:.25,r:.3,g:1.5})}}
    if(past(1.36)){sound('straw-land');const c=z.to.clone();dust(c,12,.42,.95);scatter(c.clone().setY(.25),14,1.5,{up:1.0,r:.25});shake(.09)}
    if(t>=1.90){vault=null;home()}}
  // ---- end of the way home
  return{beat,goHome,tick(dt){if(vault)wayHome(dt)}}};
