// Thorne: his carved gauntlets stand up as totems, his antlers go ahead of him as a spirit, and the leaves of his cloak ride the wind. All real shapes, made for the arena page of this champion and used as they are (renbattle/live-fx.js).
import {T,V,rnd,dot,sprite,EO,sstep,at} from '../live-fx.js';
export const GLOW=0x7ff0d2;
// one line per skill: its clip and the moments when something happens, in seconds of the clip. at: it needs a target,
// run: he charges there with a gait of his own (loop; reach: how close, go: the last bit during the blow, along path; fly: the effects begin with the run; own: from `out` on he makes his own way home)
export const SKILLS=[{clip:'gore',beats:[.13,.27],at:1,out:.70,run:{loop:'rush',fly:1,reach:1.50,go:.34,path:t=>sstep(t,0,.13)-.10*sstep(t,.55,.85),own:1}},{clip:'totem',beats:[.62,.86]},{clip:'tempest',beats:[.42,.78,1.24],at:1},{clip:'down',beats:[.95]}];
const T_DUST=Object.assign(dot([[0,'rgba(188,176,146,.5)'],[.55,'rgba(166,154,124,.2)'],[1,'rgba(150,140,110,0)']]),{dust:1}),T_WISP=dot([[0,'rgba(200,255,240,.55)'],[.5,'rgba(120,236,208,.22)'],[1,'rgba(80,210,180,0)']]);
// one leaf of his cloak: broad, pointed, folded along the rib, 1 long
const GLEAF=(()=>{const N=8,p=[],x=[];for(let i=0;i<=N;i++){const u=i/N,w=.27*Math.sin(Math.PI*u**.75)*(1-.2*u),y=.15*Math.sin(u*3.1);for(const k of[-1,0,1])p.push(u-.5,y+(k?.35*w:0),k*w)}for(let i=0;i<N;i++)for(const k of[0,1]){const a=i*3+k;x.push(a,a+1,a+3,a+1,a+4,a+3)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(x);g.computeVertexNormals();return g})();
// his leaves at each stage, the spirit he sends ahead, and the post and the copper bands that hold its faces
const MLEAF=[[0x6d7f2c,0x55661f,0x86943a],[0x2c6a45,0x1f5236,0x4b8658],[0x2a7058,0x1d5745,0x3f9478]].map(l=>l.map(color=>new T.MeshStandardMaterial({color,roughness:.85,side:T.DoubleSide})));
const MGHOST=new T.MeshStandardMaterial({color:0x8ff5da,emissive:0x35c9a6,emissiveIntensity:.75,roughness:.6,transparent:true,opacity:.5}),MPOST=new T.MeshStandardMaterial({color:0x40331f,roughness:.9}),MBAND=new T.MeshStandardMaterial({color:0x9c6b45,roughness:.42});
// where the gauntlet and the antlers sit on their bones: R, c: the gauntlet's own axes and middle, lo, hi: its ends, r: its half width, cut: where the antlers begin
const CUT={1:{R:[.7584,.3399,.5562,-.279,.9404,-.1943,-.5891,-.0078,.808],c:[-.0034,.0009,.0091],lo:-.1622,hi:-.0083,r:.0546,cut:.137},2:{R:[.8166,.4433,.3696,-.3361,.8858,-.3199,-.4692,.137,.8724],c:[-.0014,.0049,.015],lo:-.1703,hi:-.006,r:.0667,cut:.134},3:{R:[.6976,.4606,.5488,-.4953,.8635,-.0952,-.5177,-.2054,.8305],c:[.0048,.0049,.0192],lo:-.1592,hi:.0019,r:.0713,cut:.133}};
// what his totems are made of: his own right gauntlet and his own antlers, cut once from the model of each stage. Only the half with the
// face is kept: two of them back to back make a pole that looks both ways. FORM: how wide the pole is towards the faces and to the sides, at its foot and at its top
const FORM={1:[.052,.056,.052,.056],2:[.050,.064,.066,.066],3:[.052,.073,.073,.075]};
const join=L=>{const g=new T.BufferGeometry();L=L.map(o=>o.index?o.toNonIndexed():o);for(const[k,n]of[['position',3],['normal',3]])g.setAttribute(k,new T.Float32BufferAttribute(L.flatMap(o=>[...o.attributes[k].array]),n));return g};
// the wooden post inside the two faces: a core from foot to lid, a stave over the joint on each side; and the copper bands round its foot and its top
function post(st){const[x0,z0,x1,z1]=FORM[st],c=CUT[st],h=c.hi-c.lo,at_=(g,y,x,z)=>g.scale(x,1,z).translate(0,y,0);
  const core=new T.CylinderGeometry(1,1,h*.985,22),P=core.attributes.position;for(let i=0;i<P.count;i++){const u=P.getY(i)/(h*.985)+.5;P.setXYZ(i,P.getX(i)*(x0+(x1-x0)*u)*.74,u*h*.985,P.getZ(i)*(z0+(z1-z0)*u)*.74)}core.computeVertexNormals();
  const stave=d=>new T.CylinderGeometry(.027,.027,h*.975,9).scale(1,1,.62).rotateX(Math.atan2(z1-z0,h)*d).translate(0,h*.485,d*((z0+z1)/2-.010));
  const ring=(y,x,z,t)=>at_(new T.LatheGeometry([[.66,0],[.985,0],[1.03,.15],[1.03,.85],[.985,1],[.66,1]].map(([r,v])=>new T.Vector2(r,v*t)),28),y,x,z),t=st===3?.034:.026,u=1-t/h;
  return{GPOST:join([core,stave(1),stave(-1)]),GBAND:join([ring(-.002,x0+.004,z0+.006,.026),ring(h*u,x0+(x1-x0)*u+.003,z0+(z1-z0)*u+.007,t)])}}
const DONE=new WeakMap();
function carved(sk){const src=sk.geometry,had=DONE.get(src);if(had)return had;const c=CUT[sk.userData.stage],{position:P,normal:N,uv:U,skinIndex:J,skinWeight:W}=src.attributes,I=src.index;
  const piece=(name,ok)=>{const bi=sk.skeleton.bones.findIndex(b=>b.name===name),M=sk.skeleton.boneInverses[bi].clone().multiply(sk.bindMatrix),NM=new T.Matrix3().getNormalMatrix(M),mp=new Map(),p=[],n=[],u=[],x=[],v=V();
    const get=i=>{let r=mp.get(i);if(r!==undefined)return r;let w=0;for(let k=0;k<4;k++)if(J.getComponent(i,k)===bi)w+=W.getComponent(i,k);v.fromBufferAttribute(P,i).applyMatrix4(M);r=-1;if(w>.975&&ok(v)){r=p.length/3;p.push(v.x,v.y,v.z);v.fromBufferAttribute(N,i).applyMatrix3(NM).normalize();n.push(v.x,v.y,v.z);u.push(U.getX(i),U.getY(i))}mp.set(i,r);return r};
    for(let i=0;i<I.count;i+=3){const a=get(I.getX(i)),b=get(I.getX(i+1)),d=get(I.getX(i+2));if(a>=0&&b>=0&&d>=0)x.push(a,b,d)}
    const o=new T.BufferGeometry();o.setAttribute('position',new T.Float32BufferAttribute(p,3));o.setAttribute('normal',new T.Float32BufferAttribute(n,3));o.setAttribute('uv',new T.Float32BufferAttribute(u,2));o.setIndex(x);return o};
  const GFACE=piece('R_Forearm',()=>true).translate(-c.c[0],-c.c[1],-c.c[2]).applyMatrix4(new T.Matrix4().makeBasis(V(...c.R.slice(0,3)),V(...c.R.slice(3,6)),V(...c.R.slice(6,9))).transpose()).translate(0,-c.lo,0),q=GFACE.attributes.position,i=GFACE.index.array,k=[];
  // what is torn at the cuts goes: below the foot band, above the lid (the horns of stage 2 stay), and past the staves
  const[,z0,,z1]=FORM[sk.userData.stage],h=c.hi-c.lo,horns=sk.userData.stage===2,keep=j=>{const x=q.getX(j),y=q.getY(j),z=Math.abs(q.getZ(j));return y>.008&&!(horns&&y<.05&&z>.054)&&(y<h-[0,.004,.004,.018][sk.userData.stage]||horns&&x>.045)&&(z<z0+(z1-z0)*y/h+.002||horns&&y>h*.6)};
  for(let t=0;t<i.length;t+=3)if(q.getX(i[t])+q.getX(i[t+1])+q.getX(i[t+2])>-.012&&keep(i[t])&&keep(i[t+1])&&keep(i[t+2]))k.push(i[t],i[t+1],i[t+2]);GFACE.setIndex(k);
  const GANT=piece('Head',v=>v.y>c.cut);GANT.computeBoundingBox();const b=GANT.boundingBox;GANT.translate(-(b.min.x+b.max.x)/2,-c.cut,0);
  const map=[].concat(sk.material)[0].map,all={...post(sk.userData.stage),GFACE,GANT,MWOOD:new T.MeshStandardMaterial({map,roughness:.85,metalness:0,side:T.DoubleSide,emissive:0x1f8f78,emissiveMap:map,emissiveIntensity:.8})};DONE.set(src,all);return all}
// his pieces are cut out and drawn once behind the loading picture, not in the middle of his charge (LFX.ready)
export const ready=sk=>{const{GFACE,GANT,GPOST,GBAND,MWOOD}=carved(sk);return[[GANT,MGHOST],[GANT,MWOOD],[GFACE,MWOOD],[GPOST,MPOST],[GBAND,MBAND]].map(([g,m])=>new T.Mesh(g,m))};
export default E=>{const{HOME,HOMEZ,FOES,MATES,ROWX,ROWZ,TG,stage,add,later,bone,hitFoe,shake,halo,on,time,here,way,put,clip,home,leg,skin,sound}=E,LEAVES=MLEAF[stage-1];
  function puff(p,n,s=.4,o={}){for(let i=0;i<n;i++){const q=sprite(o.tex||T_WISP,false),v=(o.v||V(0,.5,0)).clone().add(V(rnd(o.sp??.4),rnd(.25),rnd(o.sp??.4))),L=(o.life||.8)*(.7+Math.random()*.6),R=o.r??.12;q.material.rotation=rnd(3);q.position.copy(at(p)).add(V(rnd(R),rnd(R),rnd(R)));q.scale.setScalar(.001);add(q,(f,dt)=>{v.multiplyScalar(1-1.5*dt);v.y+=(o.rise??.2)*dt;q.position.addScaledVector(v,dt);if(q.position.y<.06)q.position.y=.06;const k=f.t/L;q.scale.setScalar(s*(.4+.9*k));q.material.opacity=(1-k)**1.2*Math.min(1,k*8);return k<1})}}
  const dust=(p,n,s=.36,out=.7)=>{for(let i=0;i<n;i++){const a=i/n*6.283+rnd(.6);puff(p.clone().setY(.07),1,s,{tex:T_DUST,v:V(Math.cos(a)*out*2,.15+Math.random()*.25,Math.sin(a)*out*2),sp:.2,life:.6,rise:.1})}};
  const leaf=()=>{const m=new T.Mesh(GLEAF,LEAVES[Math.floor(Math.random()*3)]);m.castShadow=true;return m};
  // leaves thrown off, that sail down and lie still for a moment
  function scatter(p,n,sp=1.4,o={}){for(let i=0;i<n;i++){const b=leaf(),a=o.dir!==undefined?o.dir+rnd(o.fan||1.6):Math.random()*6.283,v=V(Math.cos(a)*sp,(o.up??1)*(.5+Math.random()),-Math.sin(a)*sp).multiplyScalar(.5+Math.random()*.7),s=(o.size||.17)*(.7+Math.random()*.6),r=[rnd(6),rnd(6)],w=3+Math.random()*4,ph=rnd(6);b.position.copy(at(p)).add(V(rnd(.12),rnd(.12),rnd(.12)));let g0=0;add(b,(f,dt)=>{if(!g0){v.multiplyScalar(1-2.0*dt);v.y-=(o.g??2.2)*dt;v.y=Math.max(v.y,-.9);b.position.addScaledVector(v,dt);b.position.x+=Math.sin(f.t*5+ph)*.25*dt;b.rotation.set(r[0]+f.t*w,r[1]+f.t*w*.7,0);if(b.position.y<.035){b.position.y=.035;b.rotation.set(0,b.rotation.y,0);g0=f.t}}const k=g0?1-sstep(f.t,g0+.25,g0+.6):1;b.scale.setScalar(Math.max(.001,s*k*Math.min(1,f.t*12)));return k>0&&f.t<4})}}
  // a totem: n carved faces on top of each other, his antlers above them. 1 face is c.hi-c.lo high before scaling
  function totemPole(n,s){const c=CUT[stage],{GFACE,GANT,GPOST,GBAND,MWOOD}=carved(skin()),g=new T.Group(),h=(c.hi-c.lo)*s;for(let i=0;i<n;i++){const k=1-.13*i,y=i?h*(1-.03)*(i===1?1:1.87):0,tier=[[GFACE,MWOOD],[GFACE,MWOOD],[GPOST,MPOST],[GBAND,MBAND]].map(([q,w])=>{const m=new T.Mesh(q,w);m.scale.setScalar(s*k);m.position.y=y;m.castShadow=m.receiveShadow=true;return m});tier[1].rotation.y=Math.PI;g.add(...tier);g.userData.top=y+h*k*.985}
    const a=new T.Mesh(GANT,MWOOD);a.castShadow=true;a.scale.setScalar(s*.52);a.position.y=g.userData.top-.01;g.add(a);g.userData.r=c.r*s;g.userData.h=g.userData.top+.24*s*.52;return g}
  // it comes up out of the ground, stands, and sinks back
  function raise(p,yaw,n,s,o={}){const g=totemPole(n,s),H=g.userData.h,L=o.life||2.4,up=o.up||.3,down=.42;g.position.copy(p).setY(-H);g.rotation.y=yaw;let q=0;add(g,(f,dt)=>{const u=o.rise?o.rise(f.t):EO(Math.min(1,f.t/up)),w=sstep(f.t,L-down,L);g.position.y=-H*(1-u)-H*1.03*w*w+(o.rise?0:.05*Math.exp(-Math.max(0,f.t-up)*9)*Math.sin(Math.max(0,f.t-up)*30));g.rotation.z=.02*Math.sin(f.t*31)*(1-u);q+=dt;if((u<.97||w>0)&&q>.05){q=0;const a=rnd(6),r=g.userData.r+.06;puff(V(p.x+Math.cos(a)*r,.08,p.z+Math.sin(a)*r),1,.26,{tex:T_DUST,v:V(Math.cos(a)*.7,.25,Math.sin(a)*.7),life:.55,rise:.05})}g.userData.up=u*(1-w);return f.t<L});return g}
  // his antlers as a spirit: they leave his head, grow a little and fade as they pass through
  function ghost(from,to,o={}){const L=o.life||.42,m=new T.Mesh(carved(skin()).GANT,MGHOST.clone());m.renderOrder=5;m.rotation.order='YXZ';add(m,f=>{const k=f.t/L,u=EO(Math.min(1,k));m.position.lerpVectors(at(from),at(to),u);m.rotation.set(0,o.yaw||0,(o.pitch0??-1.2)+((o.pitch1??-1.2)-(o.pitch0??-1.2))*u);m.scale.setScalar((o.size||2)*(.75+.35*u));m.material.opacity=.62*Math.min(1,k*9)*(1-sstep(k,.45,1));if(k>=1){m.material.dispose();return false}return true})}
  // a thin ribbon of wind that runs round an oval, bright in the middle and gone at both ends
  function ribbon(c,rx_,rz_,y,a0,turn,L,w=.05,o={}){const N=36,geo=new T.BufferGeometry(),pa=new Float32Array(N*6),ca=new Float32Array(N*8).fill(1),ix=[];for(let i=0;i<N-1;i++)ix.push(i*2,i*2+1,i*2+2,i*2+1,i*2+3,i*2+2);geo.setAttribute('position',new T.BufferAttribute(pa,3).setUsage(T.DynamicDrawUsage));geo.setAttribute('color',new T.BufferAttribute(ca,4).setUsage(T.DynamicDrawUsage));geo.setIndex(ix);const C=new T.Color(0xbff5e4),m=new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true,transparent:true,side:T.DoubleSide,depthWrite:false}));m.frustumCulled=false;add(m,f=>{const k=f.t/L,R=.35+.65*EO(Math.min(1,k*2.4)),head=a0+turn*k;for(let i=0;i<N;i++){const u=i/(N-1),a=head-u*1.5*Math.sign(turn),b=Math.sin(Math.PI*u),yy=y+.10*Math.sin(a*2+a0)+.18*k,x=c.x+Math.cos(a)*rx_*R,z=c.z+Math.sin(a)*rz_*R,h=w*b;pa.set([x,yy-h,z,x,yy+h,z],i*6);const al=.5*b*Math.min(1,k*6)*(1-sstep(k,.6,1));for(const e of[0,4])ca.set([C.r,C.g,C.b,e?al:al*.35],i*8+e)}geo.attributes.position.needsUpdate=geo.attributes.color.needsUpdate=true;if(k>=1){geo.dispose();m.material.dispose();return false}return true})}
  // a gale: leaves race round an oval, spread from its middle and are let go at the end
  function gale(c,rx_,rz_,n,L,o={}){for(let i=0;i<n;i++){const b=leaf(),a0=Math.random()*6.283,sp=(4.6+Math.random()*2.2)*(o.dir||1),r=.55+Math.random()*.55,y0=.10+Math.random()*(o.high||1.0),s=(o.size||.19)*(.65+Math.random()*.7),t0=Math.random()*.22,w=rnd(7),w0=rnd(6);b.scale.setScalar(.001);add(b,f=>{const t=f.t-t0;if(t<0)return true;const k=t/L,R=r*(.15+.85*EO(Math.min(1,k*2.6))),a=a0+sp*(t-.12*t*t),y=y0*Math.min(1,.25+k*2.2)+.09*Math.sin(t*5+w0)-.5*Math.max(0,k-.8)*y0*3;b.position.set(c.x+Math.cos(a)*rx_*R,Math.max(.03,y),c.z+Math.sin(a)*rz_*R);b.rotation.set(w0+t*w,-a-1.57,w0*.5+t*w*.6);b.scale.setScalar(Math.max(.001,s*Math.min(1,k*9)*(1-sstep(k,.84,1))));return k<1})}}
  // the ward: leaves of his cloak that circle a friend
  function ward(Q,n=11,L=2.0){for(let i=0;i<n;i++){const b=leaf(),a0=i/n*6.283,y=.42+.52*((i*5)%n)/n,s=.23*(.85+Math.random()*.3);b.scale.setScalar(.001);add(b,f=>{const t=f.t-i*.02;if(t<0)return true;const k=t/L,a=a0+t*2.6,r=(.56+Q.w)*(1+.7*(1-EO(Math.min(1,t/.35))));b.position.copy(Q.at(y)).add(V(Math.cos(a)*r,.04*Math.sin(t*3+i),Math.sin(a)*r));b.rotation.set(.0,-a-1.57,.55+.15*Math.sin(t*4+i));b.scale.setScalar(Math.max(.001,s*Math.min(1,t*6)*(1-sstep(k,.82,1))));return k<1})}}
  // he turns toward his team for the ward, so the totem stands beside him and not hidden behind him. side: where most of his friends are
  let tk=0,did=0;const TURN=.75,K=[1.9,1.94,2][stage-1],side=MATES.reduce((s,Q)=>s+Q.at(0).z-HOMEZ,0)<-.05?-1:1,brow=()=>bone('Head',0,CUT[stage].cut,0);
  function tick(dt){const L=leg(),t=time();
    // the charge: dust under his hooves, leaves off his cloak
    if(L&&L.n==='in'){tk+=dt;while(tk>.045){tk-=.045;const p=here().p.setY(.08).add(V(rnd(.2),0,rnd(.25)));puff(p,1,.26,{tex:T_DUST,v:V(0,.2,0),life:.5});if(Math.random()<.55)scatter(p.setY(.75),1,.9,{up:.5})}}
    if(on('totem')){const k=sstep(t,.05,.34)*(1-sstep(t,1.62,1.92));if(k>0){did=-1;put(HOME,HOMEZ,-side*TURN*k)}else if(t>1.92&&did<1){did=1;put()}}
    else if(did<0){did=1;put()}   // the move was over before he had turned back all the way
    // wind gathers in the antlers while he calls
    if(on('tempest')&&t<1.25){tk+=dt;if(tk>.07){tk=0;puff(()=>brow().add(V(0,.16,rnd(.45))),1,.20,{v:V(0,.35,0),sp:.15,r:.04,life:.5})}}
    if(bound)wayHome(dt)}
  // ---- the way home: one giant leap of a stag. He gathers himself, springs off both hooves in a burst of leaves, turns toward home on the way up and to the front on the way down, leaves streaming off his cloak, and lands deep on his own spot. Same times as his clip (thorne.ride.js): off the ground .30, down 1.22
  let bound=null;
  function goHome(){const h=here(),p=h.p.setY(0),to=V(HOME,0,HOMEZ),d=to.clone().sub(p),L=d.length();d.normalize();const b=Math.atan2(-d.z,d.x),left=(a,c)=>a+((c-a)%6.2832+6.2832)%6.2832,a1=left(h.a,b);
    bound={t:0,p,to,d,L,b,a0:h.a,a1,a2:left(a1,0),n:0};clip('ride',.16)}
  function wayHome(dt){const z=bound,b=z.t,t=z.t+=dt,past=x=>b<x&&t>=x,k=Math.max(0,Math.min(1,(t-.28)/.91)),q=z.p.clone().addScaledVector(z.d,z.L*(k<.12?k*k/.2112:k>.88?1-(1-k)**2/.2112:(k-.06)/.88));
    put(q.x,q.z,z.a0+(z.a1-z.a0)*sstep(t,.14,.50)+(z.a2-z.a1)*sstep(t,.76,1.20));
    if(past(.30)){sound('leap-off');dust(z.p.clone(),10,.40,.9);scatter(z.p.clone().setY(.12),12,1.9,{dir:z.b+Math.PI,fan:3.4,up:1.5});gale(z.p.clone(),.7,.7,9,.55,{high:1.0});shake(.06)}
    // leaves come off his cloak all along the bow, and hang in the air a moment
    if(t>.34&&t<1.20){z.n+=dt;while(z.n>.030){z.n-=.030;scatter(()=>here().p.setY(0).add(V(0,bone('Hip').y+rnd(.25),rnd(.2))),1,.7,{dir:z.b+Math.PI,fan:2,up:.35,g:1.3,size:.19})}}
    if(past(.36))sound('leap-fly',.84);
    if(past(1.22)){sound('leap-down');const c=z.to.clone();dust(c,14,.46,1.15);scatter(c.clone().setY(.15),16,1.8,{up:1.3});gale(c,.95,.95,14,.75,{high:.7});shake(.12)}
    if(t>=1.90){bound=null;home()}}
  // ---- end of the way home
  function beat(k,n){const c0=here().p.setY(0);
    if(k==='down'){const p=c0.clone().add(V(.35,0,0));dust(p,10,.4,.8);scatter(p.setY(.2),9,1.3,{up:1.3});shake(.06)}
    if(k==='gore'){const F=TG(),d=way(F),yaw=Math.atan2(-d.z,d.x),b=-F.w;
     if(n===0){const p=F.at(.72).addScaledVector(d,b-.25);ghost(brow().addScaledVector(d,.05),F.at(.78).addScaledVector(d,.75),{yaw,pitch0:-1.35,pitch1:-1.25,size:K*1.12,life:.40});scatter(p,9,2.0,{dir:yaw,fan:2.6,up:.8});dust(c0,5,.3,.5);F.flinch();shake(.10);}
     else{const p=F.at(.8).addScaledVector(d,b-.2);ghost(F.at(.62).addScaledVector(d,b-.12),F.at(1.0).addScaledVector(d,.22),{yaw,pitch0:-1.1,pitch1:-.1,size:K*1.0,life:.46});scatter(p,13,1.8,{dir:yaw,fan:3.4,up:1.7});puff(p,5,.5,{v:V(d.x*.6,.7,d.z*.6)});hitFoe();shake(.12);}}
    if(k==='totem'&&n===0){const c=bone('L_Hand').add(bone('R_Hand')).multiplyScalar(.5).setY(0);dust(c,9,.36,.8);scatter(c.clone().setY(.08),7,1.2,{up:1.1});shake(.09);}
    if(k==='totem'&&n===1){// the pole follows his fists out of the ground, his friends get their ring of leaves when it stands
      const c=c0.clone().add(V(Math.cos(TURN),0,side*Math.sin(TURN)).multiplyScalar(.53*K));raise(c,-side*TURN,2,K*1.45,{life:3.0,rise:t=>sstep(t,0,.44)});later(.46,()=>{shake(.05);halo(c.clone().setY(.5),1.3,.4);scatter(c.clone().setY(.95),8,1.1,{up:.9});for(const Q of MATES)ward(Q);hitFoe()})}
    if(k==='tempest'){const c=V(ROWX,0,ROWZ),zs=FOES.map(Q=>Q.at(0).z),R=1.35+(Math.max(...zs)-Math.min(...zs))/2,s=n?-1:1;
      if(n<2){const h=brow();for(let i=0;i<3;i++)later(i*.04,()=>ribbon(c0.clone().add(V(.35,0,0)),.75+.2*i,.85+.2*i,1.02-.16*i,s*-1.2,s*3.6,.55,.05));scatter(h,8,2.0,{dir:0,fan:2.6,up:.5});gale(c0.clone().add(V(.5,0,0)),.8,1.0,12,.62,{dir:s,high:1.1});shake(.03)}
      else{// it stands in front of the row, in a gap between two of them where he doesn't hide it from the camera behind him
        const w=Math.max(...FOES.map(Q=>Q.w)),o=[...zs].sort((q,r)=>q-r),gaps=[o[0]-.95,...o.slice(1).map((q,i)=>q-o[i]>.9?(q+o[i])/2:NaN),o[o.length-1]+.95].filter(q=>q===q),bad=q=>Math.abs(q-c.z)+(Math.abs(q-HOMEZ*1.4)<.9?9:0),p=V(c.x-1.05-w,0,gaps.sort((q,r)=>bad(q)-bad(r))[0]);raise(p,0,3,K*1.12,{life:2.3,up:.20});dust(p,12,.42,1.1);gale(c,1.15,R,72,1.55,{dir:1,high:1.05,size:.29});for(let i=0;i<7;i++)later(i*.10,()=>ribbon(c,1.0+rnd(.25),R*(.86+.05*i),.22+.13*i,i*1.9,5.2,.85,.075));
        later(.20,()=>{FOES.forEach(Q=>{scatter(Q.at(.5),5,1.7,{up:1.3})});hitFoe();shake(.16);})}}}
  return{beat,tick,goHome}};
